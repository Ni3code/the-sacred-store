import { test } from "node:test";
import assert from "node:assert/strict";
import { markets, subtotal, unitPrice } from "../src/data/markets.js";
import { resolveCart } from "../src/data/orders.js";
import { prepareOrder, paymentReceived, createPayment, checkoutOptions } from "../server/payments.mjs";

const env = {
  STORE_URL:"https://example.org", ORDERS_DB:":memory:", PAYMENT_MODE:"test",
  STRIPE_SECRET_KEY:"sk_test_example", RAZORPAY_KEY_ID:"rzp_test_example", RAZORPAY_KEY_SECRET:"dummy",
  ...Object.fromEntries(markets.map(m => ["SHIPPING_" + m.currency, "5"])),
};
const lines = [{ id:"women-classic-white", size:"M", selectedVariant:"ivory", qty:2, price:1 }];
const cart = resolveCart(lines);
const delivery = { name:"Test", phone:"+91 9876543210", email:"test@example.org", street:"1 Example", city:"City", state:"State", postcode:"12345" };

test("Regional totals use rounded unit prices", () => {
  assert.deepEqual(markets.map(m => unitPrice(cart[0],m)), [7650,70,90,330,121,137]);
  for (const market of markets) {
    const total = subtotal(cart,market);
    assert.equal(total, unitPrice(cart[0],market)*2);
  }
});

test("Checkout rejects forged prices, invalid variants and unconfigured live orders", () => {
  assert.throws(() => prepareOrder({ country:"IN", lines, delivery, provider:"stripe", amount:2 }, env));
  for (const change of [{size:"bad"}, {qty:-1}, {selectedVariant:"bad"}, {id:"none"}]) {
    assert.throws(() => resolveCart([{...lines[0], ...change}]));
  }
  assert.throws(() => resolveCart([...lines,...lines]));
  assert.equal(checkoutOptions({...env, PAYMENT_MODE:"live", STRIPE_SECRET_KEY:"sk_live_example"}, markets[0]).stripe,false);
});

for (const provider of ["stripe","razorpay"]) {
  test(provider + " checkout and server verification for all markets with simulated responses", async () => {
    for (const market of markets) {
      const amount = (subtotal(cart,market) + (market.code === "IN" ? 0 : 5))*100;
      const order = prepareOrder({country:market.code, delivery, lines, amount}, {...env, ["PAYMENT_PROVIDERS_" + market.code]:provider});
      const {paymentId} = await createPayment(order,env,async (url,{body})=>{
        if (provider === "stripe") {
          assert.equal(body.get("line_items[0][price_data][currency]"),market.currency.toLowerCase());
          assert.equal(Number(body.get("line_items[0][price_data][unit_amount]")) * 2 + order.shipping,amount);
          return Response.json({id:"test",url:"https://checkout.stripe.com/example"});
        }
        assert.equal(JSON.parse(body).amount,amount);
        assert.equal(JSON.parse(body).currency,market.currency);
        return Response.json({id:"test",short_url:"https://rzp.io/example"});
      });
      const paid = provider === "stripe"
        ? {id:paymentId,currency:market.currency.toLowerCase(),payment_status:"paid",amount_total:amount,client_reference_id:order.id,livemode:false}
        : {id:paymentId,currency:market.currency,status:"paid",amount_paid:amount,amount,reference_id:order.id};
      const verify = overrides => paymentReceived({...order,paymentId},env,async()=>Response.json({...paid,...overrides}));
      assert.equal(await verify({}),true);
      assert.equal(await verify({amount_paid:0,amount_total:0}),false);
      assert.equal(await verify({reference_id:"wrong",client_reference_id:"wrong"}),false);
      assert.equal(await verify({currency:"ZZZ"}),false);
    }
  });
}

test("Node checkout stores the order and verifies the return with the provider", async t => {
  const {storeServer} = await import("../server/store.mjs");
  const {Readable} = await import("node:stream");
  let reference;
  let verified = false;
  const server = storeServer({...env, PAYMENT_PROVIDERS_IN:"stripe"}, async (url, options) => {
    if (options.method === "POST") {
      reference = options.body.get("client_reference_id");
      return Response.json({id:"session",url:"https://checkout.stripe.com/example"});
    }
    return Response.json({id:"session",client_reference_id:reference,amount_total:1530000,
      currency:"inr",livemode:false,payment_status:verified ? "paid" : "unpaid"});
  });
  t.after(() => server.emit("close"));
  function route(url, input) {
    const req = Readable.from(input ? [JSON.stringify(input)] : []);
    req.headers = {origin:env.STORE_URL,"content-type":"application/json"};
    req.method = input ? "POST" : "GET";
    req.url = url;
    return new Promise(resolve => {
      server.emit("request",req,{writeHead(status) { return {end(body) { resolve({status,...JSON.parse(body)}); }}; }});
    });
  }
  assert.equal((await route("/api/checkout?country=IN")).stripe,true);
  const result = await route("/api/checkout",{country:"IN",provider:"stripe",delivery,amount:1530000,lines});
  assert.equal(result.status,200);
  assert.equal(result.id,reference);
  const path = "/api/payment/" + reference;
  assert.equal((await route(path)).paid,false);
  verified = true;
  assert.deepEqual(await route(path),{status:200,paid:true,live:false});
  assert.equal((await route("/api/payment/unknown")).status,404);
});

test("Delivery details retain the mobile number and respect regional address fields", () => {
  function prepare(country, changes) {
    const total = subtotal(cart, markets.find(m => m.code === country));
    return prepareOrder({country, lines, provider:"stripe", delivery:{...delivery,...changes},
      amount:(total + (country === "IN" ? 0 : 5))*100}, env);
  }
  assert.equal(prepare("IN", {}).address.phone, delivery.phone);
  for (const country of ["GB","SG"]) assert.equal(prepare(country,{state:""}).address.state,"");
  assert.equal(prepare("AE",{postcode:""}).address.postcode,"");
  for (const field of ["state","postcode","phone","name","street","city"]) {
    assert.throws(() => prepare("IN",{[field]:""}), /Invalid address/);
  }
});

test("Live payment rejects sample address phone numbers", () => {
  const live = {...env, PAYMENT_MODE:"live", APPROVED_PRICES:"yes", STRIPE_SECRET_KEY:"sk_live_example"};
  const input = {country:"IN", lines, delivery, provider:"stripe", amount:1530000};
  assert.equal(prepareOrder(input, live).live, true);
  assert.throws(() => prepareOrder({...input, delivery:{...delivery, phone:"+91 00000 00101"}}, live), /Invalid phone/);
});

test("Server routes by delivery market, ignoring client gateway choices", () => {
  for (const market of markets) {
    const provider = market.code === "IN" ? "razorpay" : "stripe";
    const amount = (subtotal(cart,market) + (market.code === "IN" ? 0 : 5))*100;
    const order = prepareOrder({country:market.code, provider:"other", delivery, lines, amount}, env);
    assert.equal(order.provider, provider);
  }
  assert.equal(checkoutOptions({...env,RAZORPAY_KEY_SECRET:""},markets[0]).provider,"stripe");
  assert.equal(checkoutOptions({...env,STRIPE_SECRET_KEY:""},markets[2]).provider,null);
  assert.equal(checkoutOptions({...env,PAYMENT_PROVIDERS_US:"unavailable,razorpay"},markets[2]).provider,"razorpay");
});

test("Checkout matches the saved delivery country and uses the sign-in contact before the shipping phone", async () => {
  const {deliveryMarket,receiptContact,maskContact}=await import("../src/data/checkout.js");
  const account = {method:"whatsapp", value:"+44 7700 900123", country:"Singapore", addresses:[{country:"Australia"}]};
  assert.equal(deliveryMarket(account,markets[0]).code,"AU");
  assert.equal(deliveryMarket({...account,addresses:[]},markets[0]).code,"SG");
  assert.equal(deliveryMarket(null,markets[1]).code,"GB");
  const contact = receiptContact(account,delivery);
  assert.deepEqual(contact,{channel:"sms",value:"+447700900123"});
  assert.equal(maskContact(contact),"•••• 0123");
  assert.equal(receiptContact(null,delivery).value,"+919876543210");
  assert.equal(receiptContact({method:"email",value:"owner@example.org"},delivery).value,"owner@example.org");
  const input = {country:"IN",delivery:{...delivery,email:undefined},lines,amount:1530000,contact};
  const order = prepareOrder(input,env);
  assert.deepEqual(order.contact,contact);
  assert.throws(()=>prepareOrder({...input,contact:{channel:"sms",value:"bad"}},env));
  await createPayment(order,env,async (url,{body}) => {
    assert.equal(JSON.parse(body).customer.contact,contact.value);
    return Response.json({id:"p",short_url:"https://rzp.io/example"});
  });
});

test("Only verified live orders send documents, once, with private links and a trusted tracking update", async t => {
  const {DatabaseSync} = await import("node:sqlite");
  const {setupReceipts,markPaid,receiptFor,deliverReceipts,assignShipment} = await import("../server/receipts.mjs");
  const db = new DatabaseSync(":memory:");
  t.after(()=>db.close());
  db.exec("CREATE TABLE orders(id TEXT PRIMARY KEY,details TEXT,status TEXT DEFAULT 'pending')");
  setupReceipts(db);
  const config = {...env,PAYMENT_MODE:"live",BREVO_API_KEY:"fake",BREVO_FROM_EMAIL:"sender@example.org",BREVO_SMS_SENDER:"Sacred"};
  const messages = [];
  const mock = async (url,options)=>{ messages.push([url,JSON.parse(options.body)]); return Response.json({messageId:"test"}); };
  const order=prepareOrder({country:"IN",lines,delivery,amount:1530000},env);
  for (const [id, live, contact] of [["sandbox",false,order.contact],["paid",true,order.contact],["phone",true,{channel:"sms",value:"+447700900123"}]]) {
    db.prepare("INSERT INTO orders(id,details) VALUES(?,?)").run(id,JSON.stringify({...order,id,live,contact}));
  }
  assert.throws(()=>assignShipment(db,"paid",{courier:"Courier",awb:"123",trackingUrl:"https://example.org/t"}));
  markPaid(db,"sandbox");
  await deliverReceipts(db,config,mock);
  assert.equal(messages.length,0);
  markPaid(db,"paid");
  markPaid(db,"paid");
  await Promise.all([deliverReceipts(db,config,mock),deliverReceipts(db,config,mock)]);
  assert.equal(messages.length,1);
  assert.equal(messages[0][1].to[0].email,delivery.email);
  const token=messages[0][1].textContent.split("/receipt/")[1];
  const receipt=receiptFor(db,token);
  assert.equal(receipt.amount,1530000);
  assert.equal(receipt.currency,"INR");
  assert.equal(receipt.address,undefined);
  assert.equal(receipt.contact,undefined);
  assert.equal(receiptFor(db,"paid"),null);
  markPaid(db,"phone");
  await deliverReceipts(db,config,mock);
  assert.equal(messages.length,2);
  assert.equal(messages[1][1].recipient,"447700900123");
  assert.match(messages[1][1].content,/receipt\//);
  assert.throws(()=>assignShipment(db,"paid",{courier:"Courier",awb:"123",trackingUrl:"javascript:void(0)"}));
  assignShipment(db,"paid",{courier:"Courier",awb:"123",trackingUrl:"https://example.org/t"});
  assert.equal(JSON.parse(db.prepare("SELECT shipment FROM receipts WHERE orderId='paid'").get().shipment).awb,"123");
});

test("Address errors are field-specific and respect the selected country", async () => {
  const {addressErrors} = await import("../src/data/addressValidation.js");
  const valid={country:"India",name:"Test User",phone:"9876543210",street:"Test Road",building:"42",postal:"560001",city:"Bengaluru",state:"Karnataka"};
  assert.deepEqual(addressErrors(valid),{});
  const errors = addressErrors({country:"India",name:"  ",phone:"123",postal:"000000"});
  assert.deepEqual(Object.keys(errors),["name","phone","postal","building","street","city","state"]);
  assert.equal(addressErrors({...valid,phone:"12345678"}).phone,"Enter a 10-digit mobile number.");
  assert.deepEqual(addressErrors({...valid,country:"United Kingdom",street:"",postal:"SW1A 1AA",state:""}),{});
  assert.deepEqual(addressErrors({...valid,country:"United Arab Emirates",postal:""}),{});
});
