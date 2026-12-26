import { test } from "node:test";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { markets, subtotal, unitPrice } from "../src/data/markets.js";
import { resolveCart } from "../server/previewCatalog.mjs";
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
        assert.fail("Razorpay should use the Orders SDK");
      }, { orders:{ create:async data => {
        assert.deepEqual(data,{amount,currency:market.currency,receipt:order.id});
        return {id:"order_test",...data};
      }} });
      const paid = provider === "stripe"
        ? {id:paymentId,currency:market.currency.toLowerCase(),payment_status:"paid",amount_total:amount,client_reference_id:order.id,livemode:false}
        : {id:"pay_test",currency:market.currency,status:"captured",amount,order_id:paymentId};
      const verify = overrides => paymentReceived({...order,paymentId,razorpayPaymentId:"pay_test"},env,
        async()=>Response.json({...paid,...overrides}), {payments:{fetch:async()=>({...paid,...overrides})}});
      assert.equal(await verify({}),true);
      assert.equal(await verify({amount:0,amount_total:0}),false);
      assert.equal(await verify({order_id:"wrong",client_reference_id:"wrong"}),false);
      assert.equal(await verify({currency:"ZZZ"}),false);
    }
  });
}

async function testRoutes(t, config, request, gateway) {
  const {storeServer} = await import("../server/store.mjs");
  const {Readable} = await import("node:stream");
  const server = storeServer(config, request, gateway);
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
  return route;
}

test("Node checkout stores the order and verifies the return with the provider", async t => {
  let reference;
  let verified = false;
  const route = await testRoutes(t, {...env, PAYMENT_PROVIDERS_IN:"stripe"}, async (url, options) => {
    if (options.method === "POST") {
      reference = options.body.get("client_reference_id");
      return Response.json({id:"session",url:"https://checkout.stripe.com/example"});
    }
    return Response.json({id:"session",client_reference_id:reference,amount_total:1530000,
      currency:"inr",livemode:false,payment_status:verified ? "paid" : "unpaid"});
  });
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
  await createPayment(order,env,fetch,{orders:{create:async data => {
    assert.equal("customer" in data,false);
    return {id:"order_test",...data};
  }}});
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

test("Standard Checkout verifies only signed, captured payments for the stored order", async t => {
  let captured = false;
  let reads = 0;
  const gateway = {
    orders:{create:async data => ({...data,id:"order_1"})},
    payments:{fetch:async id => {
      reads++;
      return {id,order_id:"order_1",amount:1530000,currency:"INR",status:captured ? "captured" : "authorized"};
    }},
  };
  const route = await testRoutes(t,env,fetch,gateway);
  const input = {country:"IN",delivery,lines,amount:1530000};
  for (const amount of [99, 100, "1530000", null]) {
    assert.equal((await route("/api/create-order",{...input,amount})).status,400);
  }
  const result = await route("/api/create-order",input);
  assert.deepEqual(result,{status:200,id:result.id,order_id:"order_1",key_id:env.RAZORPAY_KEY_ID,amount:input.amount,currency:"INR"});
  const path = "/api/payment/" + result.id;
  const verify = fields => route("/api/verify-payment",fields);
  const fields = {
    razorpay_order_id:result.order_id, razorpay_payment_id:"pay_1",
    razorpay_signature:createHmac("sha256",env.RAZORPAY_KEY_SECRET).update("order_1|pay_1").digest("hex"),
  };
  for (const change of [{razorpay_signature:"0".repeat(64)},{razorpay_signature:"bad"},
    {razorpay_payment_id:"pay_2"},{razorpay_order_id:"order_unknown"},
    ...Object.keys(fields).map(key=>({[key]:undefined}))]) {
    assert.equal((await verify({...fields,...change})).status,400);
  }
  assert.equal((await route(path)).paid,false);
  assert.equal(reads,0);
  assert.deepEqual(await verify(fields),{status:202,success:false,pending:true,id:result.id});
  captured = true;
  assert.deepEqual(await verify(fields),{status:200,success:true,pending:false,id:result.id});
  assert.equal((await verify(fields)).success,true);
  assert.equal((await verify({...fields,razorpay_signature:"bad"})).status,400);
  assert.equal((await route(path)).paid,true);
  assert.equal(reads,2);
});

test("Razorpay errors expose only safe messages and distinguish failed authentication",async t => {
  for (const [statusCode,status] of [[401,401],[400,500],[503,500]]) {
    const route = await testRoutes(t,env,fetch,{orders:{create:async()=>{throw {statusCode,error:"private"};}}});
    const result = await route("/api/create-order",{country:"IN",delivery,lines,amount:1530000});
    assert.deepEqual(result,{status,success:false,error:"Payment service unavailable"});
  }
  await assert.rejects(createPayment({provider:"razorpay",amount:99},env),/Invalid amount/);
});

test("Razorpay modal passes the server order and handles success, cancellation and failure",async () => {
  const {openCheckout} = await import("../src/components/commerce/razorpay.js");
  const order = {order_id:"order_1",amount:1530000,currency:"INR",key_id:env.RAZORPAY_KEY_ID};
  const payment = {razorpay_order_id:"order_1",razorpay_payment_id:"pay_1",razorpay_signature:"signature"};
  for (const action of ["cancel","fail","success"]) {
    class Checkout {
      constructor(options) {
        assert.equal(options.order_id,order.order_id);
        assert.equal(options.amount,order.amount);
        assert.equal(options.key,order.key_id);
        assert.equal(options.prefill.email,delivery.email);
        this.options = options;
      }
      on(event,fn) { assert.equal(event,"payment.failed"); this.failed = fn; }
      open() {
        if (action === "fail") this.failed();
        if (action === "success") this.options.handler(payment);
        this.options.modal.ondismiss();
      }
    }
    const outcome = await openCheckout(Checkout,order,delivery,{channel:"email",value:delivery.email});
    assert.deepEqual(outcome,action === "success" ? {payment} : action === "fail" ? {failed:true} : {cancelled:true});
  }
});

test("Razorpay SDK sends the correct Orders API request and fetches the signed payment",async () => {
  const {razorpayClient} = await import("../server/payments.mjs");
  const client = razorpayClient(env);
  const order = prepareOrder({country:"IN",delivery,lines,amount:1530000},env);
  const requests = [];
  client.api.rq.defaults.adapter = async config => {
    requests.push([config.method,config.baseURL + config.url]);
    if (config.method === "post") {
      const body = JSON.parse(config.data);
      assert.deepEqual(body,{amount:order.amount,currency:"INR",receipt:order.id});
      return {data:{...body,id:"order_test"}};
    }
    return {data:{id:"pay_test",order_id:"order_test",amount:order.amount,currency:"INR",status:"captured"}};
  };
  const {paymentId} = await createPayment(order,env,fetch,client);
  assert.equal(await paymentReceived({...order,paymentId,razorpayPaymentId:"pay_test"},env,fetch,client),true);
  assert.deepEqual(requests,[
    ["post","https://api.razorpay.com/v1/orders"],
    ["get","https://api.razorpay.com/v1/payments/pay_test"],
  ]);
});
