import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { deliverReceipts, markPaid, receiptFor, setupReceipts } from "./receipts.mjs";
import { markets } from "../src/data/markets.js";
import { checkoutOptions, createPayment, paymentReceived, prepareOrder } from "./payments.mjs";

const root = fileURLToPath(new URL("../dist/client/", import.meta.url));
const types = { ".js":"text/javascript", ".html":"text/html", ".css":"text/css", ".jpg":"image/jpeg",
  ".png":"image/png", ".woff":"font/woff", ".woff2":"font/woff2", ".svg":"image/svg+xml" };

function servePage(path, res) {
  const file = path.startsWith("/assets/") ? resolve(root, path.slice(1)) : root + "index.html";
  if (!file.startsWith(root) || !types[extname(file)] || !statSync(file, { throwIfNoEntry:false })?.isFile()) {
    return res.writeHead(404).end();
  }
  res.writeHead(200, { "Content-Type": types[extname(file)], "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" });
  createReadStream(file).on("error", () => res.destroy()).pipe(res);
}

function openOrders(path) {
  if (!path) return null;
  if (path !== ":memory:" && (resolve(path) + sep).startsWith(root)) throw new Error("Keep orders outside the public folder");
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, details TEXT NOT NULL, paymentId TEXT UNIQUE,
    status TEXT DEFAULT 'pending', created INTEGER NOT NULL, checked INTEGER DEFAULT 0
  )`);
  setupReceipts(db);
  return db;
}

export function storeServer(env, request = fetch) {
  const db = openOrders(env.ORDERS_DB);
  function deliver() {
    deliverReceipts(db, env, request).catch(() => console.warn("Receipt processing deferred"));
  }
  async function verify(row) {
    if (row.status === "paid") return true;
    if (!row.paymentId) return false;
    const order = JSON.parse(row.details);
    if (!checkoutOptions(env, markets.find(m => m.code === order.country))[order.provider] ||
        order.live !== (env.PAYMENT_MODE === "live")) return false;
    db.prepare("UPDATE orders SET checked=? WHERE id=?").run(Date.now(), row.id);
    const paid = await paymentReceived({ ...order, paymentId:row.paymentId }, env, request);
    if (paid) {
      markPaid(db, row.id);
      deliver();
    }
    return paid;
  }

  // Reconcile abandoned redirects without trusting a client callback.
  const timer = db && setInterval(() => {
    deliver();
    const rows = db.prepare(`SELECT * FROM orders WHERE status='pending' AND paymentId IS NOT NULL
      AND created>? AND checked<? ORDER BY checked LIMIT 10`).all(Date.now() - 7*86400000, Date.now() - 300000);
    for (const row of rows) verify(row).catch(() => console.warn("Payment check deferred", row.id));
  }, 60000);

  const server = createServer(async (req, res) => {
    const json = (status, body) => res.writeHead(status, { "Content-Type":"application/json", "Cache-Control":"no-store" }).end(JSON.stringify(body));
    try {
      const { pathname, searchParams } = new URL(req.url, "http://localhost");
      if (pathname === "/api/checkout" && req.method === "GET") {
        const market = markets.find(m => m.code === searchParams.get("country"));
        return market ? json(200, checkoutOptions(env, market)) : json(400, {});
      }
      if (pathname === "/api/checkout" && req.method === "POST") {
        if (!db || !env.STORE_URL) return json(503, {});
        if (req.headers.origin !== new URL(env.STORE_URL).origin || req.headers["content-type"] !== "application/json") return json(403, {});
        let body = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 16000) return json(413, {});
        }
        let order;
        try { order = prepareOrder(JSON.parse(body), env); } catch { return json(400, {}); }
        db.prepare("INSERT INTO orders(id,details,created) VALUES(?,?,?)").run(order.id, JSON.stringify(order), Date.now());
        const { paymentId, url } = await createPayment(order, env, request);
        db.prepare("UPDATE orders SET paymentId=? WHERE id=?").run(paymentId, order.id);
        return json(200, { url, id:order.id });
      }
      if (pathname.startsWith("/api/payment/") && req.method === "GET") {
        const row = db?.prepare("SELECT * FROM orders WHERE id=?").get(pathname.slice("/api/payment/".length));
        if (!row) return json(404, {});
        const paid = await verify(row);
        const receipt = paid && db.prepare("SELECT shipment FROM receipts WHERE orderId=?").get(row.id);
        const shipment = receipt?.shipment ? JSON.parse(receipt.shipment) : undefined;
        return json(200, { paid, live:JSON.parse(row.details).live, shipment });
      }
      if (pathname.startsWith("/api/receipt/") && req.method === "GET") {
        const receipt = db && receiptFor(db, pathname.slice("/api/receipt/".length));
        return receipt ? json(200,receipt) : json(404,{});
      }
      if (pathname.startsWith("/api/")) return json(404, {});
      if (!["GET","HEAD"].includes(req.method)) return res.writeHead(405).end();
      return servePage(pathname, res);
    } catch { return json(502, {}); }
  });
  server.on("close", () => { clearInterval(timer); db?.close(); });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.umask(0o077);
  const port = Number(process.env.PORT || 3000);
  storeServer(process.env).listen(port, process.env.HOST || "127.0.0.1", () => console.log("The Sacred listening on port", port));
}
