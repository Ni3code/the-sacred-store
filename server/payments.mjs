import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "node:crypto";
import { markets, subtotal, unitPrice } from "../src/data/markets.js";
import { isPlaceholderPhone } from "../src/data/addressValidation.js";
import { resolveCart } from "./previewCatalog.mjs";

const endpoints = {
  stripe: "https://api.stripe.com/v1/checkout/sessions",
  // Read-only reconciliation for older payment links. New orders use Standard Checkout.
  razorpay: "https://api.razorpay.com/v1/payment_links",
};

export function checkoutOptions(env, market, sandbox = false) {
  const fee = env[`SHIPPING_${market.currency}`];
  const shipping = /^\d{1,6}$/.test(fee) ? Number(fee) : null;
  const live = env.PAYMENT_MODE === "live";
  const enabled = shipping !== null && Boolean(env.ORDERS_DB || (sandbox && !live)) &&
    (live ? env.APPROVED_PRICES === "yes" && env.STORE_URL?.startsWith("https://") : env.PAYMENT_MODE === "test") &&
    Boolean(env.STORE_URL);
  const available = {
    stripe: Boolean(enabled && env.STRIPE_SECRET_KEY?.startsWith(live ? "sk_live_" : "sk_test_")),
    razorpay: Boolean(enabled && env.RAZORPAY_KEY_SECRET && env.RAZORPAY_KEY_ID?.startsWith(live ? "rzp_live_" : "rzp_test_")),
  };
  const priority = env["PAYMENT_PROVIDERS_" + market.code] ??
    (market.code === "IN" ? "razorpay,stripe" : "stripe");
  const provider = priority.split(",").map(name => name.trim()).find(name => available[name] === true);
  return { shipping, live, ...available, provider: provider ?? null };
}

function orderContact(contact) {
  const { channel, value } = contact;
  if (typeof value !== "string" || value.length > 180) throw new Error("Invalid receipt destination");
  if (channel === "email" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { channel, value };
  if (channel === "sms" && /^\+[1-9]\d{6,14}$/.test(value)) return { channel, value };
  throw new Error("Invalid receipt destination");
}

export function prepareOrder(input, env, sandbox = false) {
  const market = markets.find(entry => entry.code === input.country);
  const { delivery } = input;
  if (!market) throw new Error("Invalid selection");
  const options = checkoutOptions(env, market, sandbox);
  const { provider } = options;
  if (!provider) throw new Error("Payment unavailable");
  const cart = resolveCart(input.lines);
  if (!cart.length) throw new Error("Empty bag");
  const address = {};
  for (const field of ["name", "phone", "street", "city", "state", "postcode"]) {
    const value = delivery[field]?.trim() ?? "";
    const optional = (field === "postcode" && market.code === "AE") ||
      (field === "state" && ["GB", "SG"].includes(market.code));
    if ((!value && !optional) || value.length > 180) throw new Error("Invalid address");
    address[field] = value;
  }
  const contact = orderContact(input.contact ?? (delivery.email ? {channel:"email", value:delivery.email} : {channel:"sms", value:"+" + address.phone.replace(/\D/g, "")}));
  const phone = address.phone.replace(/\D/g, "");
  if (!/^\d{7,15}$/.test(phone) || isPlaceholderPhone(phone)) throw new Error("Invalid phone");
  const shipping = market.code === "IN" && subtotal(cart, market) > 5000 ? 0 : options.shipping;
  const amount = (subtotal(cart, market) + shipping) * 100;
  if (!Number.isSafeInteger(amount) || amount < 100 || input.amount !== amount) throw new Error("Price changed");
  const items = cart.map(item => ({
    id: item.id, name: item.name, color: item.color, size: item.size,
    qty: item.qty, unit: unitPrice(item, market) * 100,
  }));
  return { id: crypto.randomUUID(), provider, address, contact, country: market.code, items,
    currency: market.currency, amount, shipping: shipping * 100, live: options.live };
}

function authorization(provider, env) {
  if (provider === "stripe") return "Bearer " + env.STRIPE_SECRET_KEY;
  return "Basic " + Buffer.from(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET).toString("base64");
}

export function razorpayClient(env) {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return null;
  const client = new Razorpay({ key_id:env.RAZORPAY_KEY_ID, key_secret:env.RAZORPAY_KEY_SECRET });
  client.api.rq.defaults.timeout = 15000;
  return client;
}

// Bind the callback to the order ID saved at creation, never an untrusted client ID.
export function validSignature(orderId, input, secret) {
  const { razorpay_payment_id:paymentId, razorpay_signature:signature } = input;
  if (!secret || orderId !== input.razorpay_order_id ||
      typeof paymentId !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
      typeof signature !== "string" || !/^[a-fA-F0-9]{64}$/.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(orderId + "|" + paymentId).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export async function createPayment(order, env, request = fetch, gateway) {
  const { id, provider, currency, amount, contact } = order;
  if (provider === "razorpay") {
    if (!Number.isSafeInteger(amount) || amount < 100) throw new Error("Invalid amount");
    const client = gateway ?? razorpayClient(env);
    const data = await client.orders.create({ amount, currency, receipt:id });
    if (!/^order_[a-zA-Z0-9]+$/.test(data.id) || data.amount !== amount ||
        data.currency !== currency || data.receipt !== id) throw new Error("Invalid Razorpay order");
    return { paymentId:data.id, order_id:data.id, amount, currency, key_id:env.RAZORPAY_KEY_ID };
  }

  const origin = new URL(env.STORE_URL).origin;
  const callback = origin + "/payment/" + id;
  const headers = { Authorization:authorization(provider, env), "Idempotency-Key":id };
  const body = new URLSearchParams({
    mode: "payment", client_reference_id: id,
    success_url: callback, cancel_url: origin + "/payment/cancel",
    "adaptive_pricing[enabled]": "false",
  });
  if (contact.channel === "email") body.set("customer_email", contact.value);
  const lines = order.items.map(item => ({
    ...item, name: [item.name, item.color, item.size].join(" / "),
  }));
  if (order.shipping) lines.push({ name: "Shipping", unit: order.shipping, qty: 1 });
  lines.forEach((line, index) => {
    const key = `line_items[${index}]`;
    body.set(key + "[price_data][currency]", currency.toLowerCase());
    body.set(key + "[price_data][product_data][name]", line.name);
    body.set(key + "[price_data][unit_amount]", line.unit);
    body.set(key + "[quantity]", line.qty);
  });
  const result = await request(endpoints[provider], { method: "POST", headers, body, signal: AbortSignal.timeout(15000) });
  if (!result.ok) throw new Error("Payment setup failed");
  const data = await result.json();
  const url = new URL(data.url);
  if (!data.id || url.protocol !== "https:" || url.hostname !== "checkout.stripe.com") throw new Error("Invalid checkout");
  return { paymentId: data.id, url: url.href };
}

// A return URL alone never establishes that a payment was made.
export async function paymentReceived(order, env, request = fetch, gateway) {
  const { provider, paymentId, amount, currency, id, razorpayPaymentId } = order;
  if (provider === "razorpay" && paymentId.startsWith("order_")) {
    // Only the signature-checked callback can persist this payment ID.
    if (!razorpayPaymentId) return false;
    const client = gateway ?? razorpayClient(env);
    const data = await client.payments.fetch(razorpayPaymentId);
    return data.id === razorpayPaymentId && data.order_id === paymentId &&
      data.status === "captured" && data.amount === amount && data.currency === currency;
  }
  const result = await request(endpoints[provider] + "/" + encodeURIComponent(paymentId), {
    headers: { Authorization: authorization(provider, env) }, signal: AbortSignal.timeout(10000),
  });
  if (!result.ok) throw new Error("Verification unavailable");
  const data = await result.json();
  if (data.id !== paymentId || data.currency?.toUpperCase() !== currency) return false;
  return provider === "stripe"
    ? data.client_reference_id === id && data.payment_status === "paid" && data.amount_total === amount && data.livemode === order.live
    : data.reference_id === id && data.status === "paid" && data.amount === amount && data.amount_paid === amount;
}
