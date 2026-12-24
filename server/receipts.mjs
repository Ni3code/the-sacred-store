import { randomBytes } from "node:crypto";

export function setupReceipts(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS receipts (
    orderId TEXT PRIMARY KEY REFERENCES orders(id), token TEXT UNIQUE NOT NULL,
    issued INTEGER NOT NULL, attempts INTEGER DEFAULT 0, retryAt INTEGER DEFAULT 0,
    sent INTEGER, shipment TEXT
  )`);
}

// Mark paid and issue exactly one document even if the callback and timer overlap.
export function markPaid(db, id) {
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("UPDATE orders SET status='paid' WHERE id=?").run(id);
    db.prepare("INSERT OR IGNORE INTO receipts(orderId,token,issued) VALUES(?,?,?)")
      .run(id, randomBytes(24).toString("base64url"), Date.now());
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function receiptFor(db, token) {
  const row = db.prepare(`SELECT details,issued FROM receipts JOIN orders ON orders.id=receipts.orderId
    WHERE token=? AND status='paid' AND issued>?`).get(token, Date.now() - 90*86400000);
  if (!row) return null;
  const { id, currency, amount, items, shipping, live } = JSON.parse(row.details);
  return { id, currency, amount, items, shipping, issued:row.issued, live };
}

export async function sendReceipt(order, token, env, request) {
  const { contact, amount, currency } = order;
  const link = new URL("/receipt/" + token, env.STORE_URL).href;
  const message = "The Sacred received " + currency + " " + (amount/100).toFixed(2) +
    ". View your receipt, invoice and delivery updates: " + link;
  const email = contact.channel === "email";
  const body = email ? {
    sender:{name:"The Sacred", email:env.BREVO_FROM_EMAIL}, to:[{email:contact.value}],
    subject:"Your receipt and invoice from The Sacred", textContent:message,
  } : {sender:env.BREVO_SMS_SENDER, recipient:contact.value.slice(1), content:message};
  const response = await request("https://api.brevo.com/v3/" + (email ? "smtp/email" : "transactionalSMS/send"), {
    method:"POST", headers:{"api-key":env.BREVO_API_KEY, "Content-Type":"application/json"},
    body:JSON.stringify(body), redirect:"error", signal:AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Receipt submission failed");
}

// Keep notification delivery independent of the checkout response.
export async function deliverReceipts(db, env, request) {
  if (env.PAYMENT_MODE !== "live" || !env.BREVO_API_KEY) return;
  const rows = db.prepare(`SELECT orderId,token,attempts,details FROM receipts JOIN orders ON orders.id=orderId
    WHERE status='paid' AND sent IS NULL AND attempts<8 AND retryAt<=? AND issued>?
    AND json_extract(details,'$.live')=1 ORDER BY retryAt LIMIT 20`).all(Date.now(),Date.now()-7*86400000);
  for (const row of rows) {
    const order = JSON.parse(row.details);
    const configured = order.contact?.channel === "email" ? env.BREVO_FROM_EMAIL : env.BREVO_SMS_SENDER;
    const next = Date.now() + (configured ? 60000 * 2**row.attempts : 3600000);
    const claim = db.prepare(`UPDATE receipts SET attempts=attempts+?,retryAt=?
      WHERE orderId=? AND sent IS NULL AND retryAt<=?`).run(configured ? 1 : 0, next, row.orderId, Date.now());
    if (!claim.changes || !configured || !order.contact) continue;
    try {
      await sendReceipt(order, row.token, env, request);
      db.prepare("UPDATE receipts SET sent=? WHERE orderId=?").run(Date.now(), row.orderId);
    } catch {
      console.warn("Check receipt delivery for order", row.orderId);
    }
  }
}

export function assignShipment(db, orderId, {courier, awb, trackingUrl, provider}) {
  const url = new URL(trackingUrl);
  if (!courier?.trim() || !awb?.trim() || url.protocol !== "https:" || url.username || url.password) {
    throw new Error("A courier, tracking ID and HTTPS tracking URL are required");
  }
  const shipment = JSON.stringify({courier, awb, trackingUrl:url.href, provider});
  if (!db.prepare("UPDATE receipts SET shipment=? WHERE orderId=?").run(shipment, orderId).changes) {
    throw new Error("No verified order with this ID");
  }
}
