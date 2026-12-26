import { createHmac, timingSafeEqual } from "node:crypto";
import { markets } from "../src/data/markets.js";
import { checkoutOptions, createPayment, paymentReceived, prepareOrder, validSignature } from "./payments.mjs";

// Preview functions are stateless. Bind the server-created test order to this
// browser for 30 minutes without retaining the address, name or contact details.
const cookiePrefix = "__Host-sacred-test-";
const ttl = 1800;
const json = (status, body, cookie) => Response.json(body, { status, headers:{
  "Cache-Control":"private, no-store", ...(cookie ? {"Set-Cookie":cookie} : {}),
} });

function mac(data, secret) {
  return createHmac("sha256", secret).update("sacred-preview-v1:" + data).digest();
}

function seal(order, secret) {
  const data = Buffer.from(JSON.stringify(order)).toString("base64url");
  const value = data + "." + mac(data, secret).toString("base64url");
  return cookiePrefix + order.paymentId + "=" + value + "; Max-Age=" + ttl + "; Path=/; Secure; HttpOnly; SameSite=Lax";
}

function recover(request, secret, match) {
  for (const cookie of (request.headers.get("cookie") || "").split(/;\s*/)) {
    if (!cookie.startsWith(cookiePrefix)) continue;
    const [name, value] = cookie.split("=");
    const [data, signature] = (value || "").split(".");
    if (!data || !signature) continue;
    const received = Buffer.from(signature, "base64url");
    if (received.length !== 32 || !timingSafeEqual(received, mac(data, secret))) continue;
    const order = JSON.parse(Buffer.from(data, "base64url").toString());
    if (name === cookiePrefix + order.paymentId && order.expires > Date.now() && match(order)) return order;
  }
}

export async function sandboxCheckout(request, settings, gateway) {
  const { pathname, origin, searchParams } = new URL(request.url);
  const path = pathname.replace(/^\/api\//, "");
  const get = request.method === "GET";
  const secret = settings.RAZORPAY_KEY_SECRET;
  const enabled = settings.VERCEL_ENV === "preview" && settings.PAYMENT_MODE === "test" &&
    settings.RAZORPAY_KEY_ID?.startsWith("rzp_test_") && Boolean(secret);
  const env = {
    STORE_URL:origin, PAYMENT_MODE:enabled ? "test" : undefined,
    RAZORPAY_KEY_ID:settings.RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET:secret,
    PAYMENT_PROVIDERS_IN:"razorpay", SHIPPING_INR:settings.SHIPPING_INR ?? "0",
  };
  const unavailable = { success:false, error:"Payment service unavailable" };
  if (get && path === "orders") return json(200, {orders:[]});
  if (request.method === "DELETE" && path === "orders") return json(200, {});
  if (get && path === "checkout") {
    const market = markets.find(m => m.code === searchParams.get("country"));
    if (!market) return json(400, {});
    return json(200, { ...checkoutOptions(env, market, true), sandbox:settings.VERCEL_ENV === "preview" });
  }
  if (!enabled) return json(503, unavailable);
  try {
    if (get && path.startsWith("payment/")) {
      const order = recover(request, secret, entry => entry.id === path.slice(8));
      if (!order) return json(404, {});
      const paid = await paymentReceived(order, env, fetch, gateway);
      return json(200, {paid, live:false});
    }
    if (!["create-order", "verify-payment"].includes(path)) return json(404, {});
    if (request.method !== "POST") return json(405, {});
    if (request.headers.get("origin") !== origin ||
        request.headers.get("content-type")?.split(";")[0] !== "application/json") return json(403, {});
    const raw = await request.text();
    if (raw.length > 16000) return json(413, {});
    let input;
    try { input = JSON.parse(raw); } catch { return json(400, {success:false}); }
    if (path === "create-order") {
      let order;
      try { order = prepareOrder(input, env, true); } catch { return json(400, {error:"Invalid order"}); }
      const { paymentId, ...checkout } = await createPayment(order, env, fetch, gateway);
      const {id, amount, currency, provider} = order;
      return json(200, {id, ...checkout}, seal({id, paymentId, amount, currency, provider, expires:Date.now()+ttl*1000}, secret));
    }
    const order = recover(request, secret, entry => entry.paymentId === input?.razorpay_order_id);
    if (!order || !validSignature(order.paymentId, input, secret) ||
        (order.razorpayPaymentId && order.razorpayPaymentId !== input.razorpay_payment_id)) {
      return json(400, {success:false, error:"Invalid payment details"});
    }
    order.razorpayPaymentId = input.razorpay_payment_id;
    const paid = await paymentReceived(order, env, fetch, gateway);
    return json(paid ? 200 : 202, {id:order.id, success:paid, pending:!paid}, seal(order, secret));
  } catch (error) {
    return json(error?.statusCode === 401 ? 401 : 500, unavailable);
  }
}
