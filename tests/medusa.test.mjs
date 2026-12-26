import { test } from "node:test";
import assert from "node:assert/strict";
import { menuFeatures, navGroups, productsForCollection } from "../src/data/catalog.js";
import { storeClient, selectedId, toLines, toProduct, variantPrice } from "../src/data/medusa.js";
import { markets, unitPrice } from "../src/data/markets.js";

const item = (id, colour, size, qty, price) => ({
  id, options: [{ option_id: "color", value: colour }, { option_id: "size", value: size }],
  manage_inventory: true, inventory_quantity: qty,
  calculated_price: { calculated_amount: price, currency_code: "inr" },
});
const record = {
  id: "p1", title: "Test", thumbnail: "/test.jpg", categories: [{ handle: "women" }],
  options: [{ id: "color", title: "Colour" }, { id: "size", title: "Size" }],
  variants: [item("a","White","S",0,100), item("b","Black","M",2,125.50), item("c","Black","L",1,140)],
};

test("Medusa prices and stock are specific to region, colour and size", () => {
  const product = toProduct(record, "INR");
  assert.equal(toProduct(record, "USD"), null);
  assert.deepEqual(product.audiences, ["women"]);
  assert.deepEqual(product.availableSizes, ["M","L"]);
  assert.equal(unitPrice(product, markets[0]), 125.50);
  assert.throws(() => unitPrice(product, markets[1]));
  const [black, white] = product.variants;
  assert.equal(variantPrice(black, "L"), 140);
  assert.equal(selectedId({ ...product, selectedVariant: black.token, size: "L" }), "c");
  assert.equal(selectedId({ ...product, selectedVariant: white.token, size: "S" }), undefined);
  assert.equal(selectedId({ ...product, selectedVariant: black.token, size: "S" }), undefined);
});

test("A missing price or image never falls back to prototype inventory", () => {
  assert.equal(toProduct({ ...record, thumbnail: null }, "INR"), null);
  assert.equal(toProduct({ ...record, variants: [{ calculated_price: null }] }, "INR"), null);
  assert.equal(toProduct({ ...record, variants: [record.variants[0]] }, "INR").availability, "Sold out");
});

test("Cart restoration uses the returned line ID, price and exact option", () => {
  const cart = { currency_code: "inr", items: [
    { id: "line", variant_id: "c", product_id: "p1", quantity: 2, unit_price: 130 },
  ] };
  const products = [toProduct(record, "INR")];
  const [line] = toLines(cart, products, markets[0]);
  assert.deepEqual([line.cartKey, line.price, line.color, line.size, line.qty], ["line",130,"Black","L",2]);
  assert.throws(() => toLines(cart, products, markets[1]));
});

test("Collections page through Medusa independently of stock and use exact handles", async t => {
  const collections = [
    { handle: "professions", title: "Professions" },
    { handle: "zodiac-signs", title: "Zodiac Signs" },
    { handle: "chhatrapati-edition", title: "Chhatrapati Edition" },
  ];
  const data = {
    regions: [{ id: "india", currency_code: "inr", countries: [{ iso_2: "in" }] }],
    collections,
    products: [{ ...record, collection: collections[0] }, { ...record, id: "p2", collection: null }],
  };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { pathname, searchParams } = new URL(url);
    assert.equal(options.credentials, "omit");
    assert.equal(options.headers["x-publishable-api-key"], "pk_test");
    const resource = pathname.split("/").pop();
    if (resource === "products") {
      assert.equal(searchParams.get("region_id"), "india");
      assert.match(searchParams.get("fields"), /\*collection/);
      assert.match(searchParams.get("fields"), /\+metadata/);
    }
    const offset = Number(searchParams.get("offset"));
    return Response.json({ [resource]: data[resource].slice(offset, offset + 1), count: data[resource].length });
  });
  const client = storeClient("pk_test");
  const catalog = await client.catalog(markets[0]);
  assert.deepEqual(catalog.collections, collections);
  assert.equal(navGroups(catalog.collections).Collections[2].path, "/collections/chhatrapati-edition");
  const matches = key => productsForCollection(catalog.products, key).map(p => p.id);
  assert.deepEqual(matches("professions"), ["p1"]);
  assert.deepEqual(matches("zodiac-signs"), []);
  assert.deepEqual(matches("unknown"), []);
  assert.deepEqual(matches("women"), ["p1", "p2"]);
  assert.deepEqual(matches("kids"), []);
  assert.deepEqual(matches("all"), ["p1", "p2"]);
  data.products = [];
  const empty = await client.catalog(markets[0]);
  assert.deepEqual(empty.products, []);
  assert.deepEqual(empty.collections, collections);
  await assert.rejects(client.catalog(markets[1]), /Missing region/);
});

test("Production uses the sales channel at the proxy without browser credentials", async t => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://admin.thesacred.store/store/collections");
    assert.equal(options.credentials, "omit");
    assert.deepEqual(options.headers, {});
    return Response.json({ collections: [] });
  });
  await storeClient(undefined, "https://admin.thesacred.store").request("collections");
});

test("A zero-stock design keeps its gallery, price and size options without allowing purchases", () => {
  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const images = ["shirt", "front", "back", "art", "neck"].map((url, rank) => ({url, rank}));
  const product = toProduct({ ...record, thumbnail: "shirt", images: images.toReversed(),
    collection: { title: "Chhatrapati Edition", handle: "chhatrapati-edition" },
    metadata: { swatches: { Charcoal: "#323232" }, concept: true, fit: "Oversized" },
    variants: sizes.toReversed().map(size => item("v"+size, "Charcoal", size, 0, 7999)) }, "INR");
  assert.deepEqual(product.images, images.map(i => i.url));
  assert.deepEqual(product.variants[0].choices.map(c => c.size), sizes);
  assert.deepEqual(product.availableSizes, []);
  assert.equal(product.availability, "Sold out");
  assert.equal(product.price, 7999);
  assert.equal(product.concept, true);
  assert.equal(product.variants[0].swatch, "#323232");
  assert.equal(selectedId({ ...product, size: "M", selectedVariant: "vXS" }), undefined);
});

test("Sold-out concepts remain visible without a regional price and cannot be purchased", () => {
  const variant = { ...item("v", "Black", "M", 0, 7999), calculated_price: null };
  const design = { ...record, metadata: { concept: true }, variants: [variant] };
  const preview = toProduct(design, "GBP");
  assert.equal(preview.price, null);
  assert.equal(preview.availability, "Sold out");
  assert.deepEqual(preview.variants[0].availableSizes, []);
  assert.equal(selectedId({ ...preview, selectedVariant: "v", size: "M" }), undefined);
  assert.equal(toProduct({ ...design, metadata: {} }, "GBP"), null);
  const stocked = toProduct({ ...design, variants: [{ ...variant, inventory_quantity: 1 }] }, "GBP");
  assert.equal(stocked.availability, "In stock");
  assert.equal(stocked.variants[0].inStock, true);
  assert.equal(stocked.price, null);
  assert.deepEqual(stocked.availableSizes, []);
  assert.equal(selectedId({ ...stocked, selectedVariant: "v", size: "M" }), undefined);
  for (const change of [{allow_backorder: true}, {manage_inventory: false}]) {
    assert.equal(toProduct({ ...design, variants: [{ ...variant, ...change }] }, "GBP"), null);
  }
  const priced = toProduct(record, "INR");
  assert.deepEqual(productsForCollection([preview, priced], "all").map(p => p.availability), ["Sold out", "In stock"]);
});

test("Menu photos prefer different in-stock designs and respect audience assignments", () => {
  const design = { audiences: ["women", "men"], availability: "In stock" };
  const features = menuFeatures([
    { ...design, availability: "Sold out", image: "old" },
    { ...design, image: "one" }, { ...design, image: "two" }, { ...design, image: "three" },
  ]);
  assert.equal(features.kids, undefined);
  assert.deepEqual(new Set([features.men.image, features.women.image, features.all.image]), new Set(["one", "two", "three"]));
  assert.deepEqual(menuFeatures([]), {});
  const women = { audiences: ["women"], image: "women-only", availability: "Sold out" };
  assert.deepEqual(menuFeatures([women]), { women, all: women });
});
