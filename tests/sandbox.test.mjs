import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { sandboxCheckout } from "../server/sandbox.mjs";
import { savedAddresses } from "../src/data/addressValidation.js";

const env = {VERCEL_ENV:"preview", PAYMENT_MODE:"test", RAZORPAY_KEY_ID:"rzp_test_example", RAZORPAY_KEY_SECRET:randomUUID()};
const input = {
  country:"IN", amount:382500,
  lines:[{id:"kids-everyday-white", selectedVariant:"ivory", size:"6–7Y", qty:1}],
  delivery:{name:"Test", phone:"+91 9876543210", street:"Test street", city:"City", state:"State", postcode:"560001"},
};
function request(path, body, cookie="", origin="https://preview.example") {
  return new Request("https://preview.example/api/" + path, {
    headers:{origin, cookie, "content-type":"application/json"},
    method:body ? "POST" : "GET", body:body ? JSON.stringify(body) : undefined,
  });
}

test("Sandbox accepts only preview test credentials and India", async () => {
  const quote = async (settings, country="IN") =>
    (await sandboxCheckout(request("checkout?country="+country), settings)).json();
  assert.equal((await quote(env)).provider,"razorpay");
  assert.equal((await quote(env)).shipping,0);
  assert.equal((await quote({...env,SHIPPING_INR:"90"})).shipping,90);
  assert.equal((await quote(env,"US")).provider,null);
  for (const change of [{VERCEL_ENV:"production"}, {PAYMENT_MODE:"live"}, {RAZORPAY_KEY_ID:"rzp_live_example"}, {RAZORPAY_KEY_SECRET:""}]) {
    assert.equal((await quote({...env,...change})).provider,null);
    assert.equal((await sandboxCheckout(request("create-order",input),{...env,...change})).status,503);
  }
});

test("Preview rejects tampering and verifies capture across independent requests", async () => {
  let captured = false;
  let reads = 0;
  const gateway = {
    orders:{create:async data => ({...data,id:"order_1"})},
    payments:{fetch:async id => {
      reads++;
      return {id,order_id:"order_1",amount:input.amount,currency:"INR",status:captured ? "captured" : "authorized"};
    }},
  };
  const route = (...args) => sandboxCheckout(request(...args),env,gateway);
  assert.equal((await route("create-order",input,"","https://other.example")).status,403);
  assert.equal((await route("create-order",{...input,amount:99})).status,400);
  const created = await route("create-order",input);
  const order = await created.json();
  assert.equal(created.status,200);
  assert.equal(order.amount,input.amount);
  assert.equal(order.order_id,"order_1");
  const cookie = created.headers.get("set-cookie").split(";")[0];
  assert.match(created.headers.get("set-cookie"), /Secure; HttpOnly/);
  const resultUrl = "payment/" + order.id;
  const fields = {razorpay_order_id:"order_1",razorpay_payment_id:"pay_1",
    razorpay_signature:createHmac("sha256",env.RAZORPAY_KEY_SECRET).update("order_1|pay_1").digest("hex")};
  for (const invalid of [{}, {...fields, razorpay_order_id:"order_2"}, {...fields,razorpay_signature:"0".repeat(64)}]) {
    assert.equal((await route("verify-payment",invalid,cookie)).status,400);
  }
  assert.equal((await route("verify-payment",fields)).status,400);
  assert.equal((await route("verify-payment",fields,cookie.replace("=", "=X"))).status,400);
  assert.equal((await (await route(resultUrl,null,cookie)).json()).paid,false);
  assert.equal(reads,0);
  const pending = await route("verify-payment",fields,cookie);
  assert.equal(pending.status,202);
  assert.equal((await pending.json()).success,false);
  captured = true;
  const verifiedCookie = pending.headers.get("set-cookie").split(";")[0];
  assert.equal((await (await route(resultUrl,null,verifiedCookie)).json()).paid,true);
  assert.equal((await (await route("verify-payment",fields,verifiedCookie)).json()).success,true);
  assert.equal((await route(resultUrl)).status,404);
});

test("Sandbox hides provider errors and distinguishes authentication failures", async () => {
  for (const status of [401,500]) {
    const gateway = {orders:{create:async()=>{throw {statusCode:status, detail:"private"};}}};
    const response = await sandboxCheckout(request("create-order",input),env,gateway);
    assert.equal(response.status,status);
    assert.doesNotMatch(await response.text(),/private/);
  }
});

test("Previously saved addresses retain customer entries in order", () => {
  const addresses = [{phone:"+91 00000 00101"},input.delivery,{phone:"+910000000104"}];
  assert.deepEqual(savedAddresses(addresses),[input.delivery]);
  assert.deepEqual(savedAddresses(undefined),[]);
});
