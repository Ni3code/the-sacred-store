// Medusa v2 returns amounts in major currency units. Never apply prototype FX rates.
export function toProduct(record, currency) {
  const options = new Map(record.options.map(o => [o.id, o.title.trim().toLowerCase()]));
  const images = [...(record.images || [])].sort((a,b) => (a.rank ?? 0) - (b.rank ?? 0)).map(i => i.url).filter(Boolean);
  const details = record.metadata || {};
  // Show published designs before local pricing is set, but never sell unpriced sizes.
  const preview = details.concept === true && record.variants.every(variant =>
    variant.calculated_price == null && variant.manage_inventory === true &&
    !variant.allow_backorder && Number.isFinite(variant.inventory_quantity));
  const groups = new Map();
  for (const variant of record.variants) {
    const price = variant.calculated_price;
    if (!preview && (price?.currency_code?.toUpperCase() !== currency || !Number.isFinite(price.calculated_amount))) continue;
    const values = Object.fromEntries(variant.options.map(o => [options.get(o.option_id), o.value]));
    const name = values.colour || values.color || record.subtitle || record.title;
    const size = values.size || (record.variants.length === 1 ? "One size" : variant.title);
    if (!size) continue;
    const gallery = variant.images?.map(i => i.url).filter(Boolean) ?? [];
    const image = variant.thumbnail || gallery[0] || record.thumbnail || images[0];
    if (!image) continue;
    if (!groups.has(name)) groups.set(name, {
      name, image, swatch: details.swatches?.[name], images: gallery.length ? gallery : images,
      token: variant.id, choices: [], availableSizes: [],
    });
    const group = groups.get(name);
    const stocked = variant.manage_inventory === false || variant.allow_backorder === true || variant.inventory_quantity > 0;
    group.inStock = Boolean(group.inStock || stocked);
    const available = !preview && stocked;
    group.choices.push({ id: variant.id, size, price: price?.calculated_amount ?? null, available });
    if (available) group.availableSizes.push(size);
  }
  const variants = [...groups.values()].sort((a,b) => Number(b.inStock) - Number(a.inStock));
  if (!variants.length) return null;
  const sizeOrder = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  for (const variant of variants) {
    if (variant.choices.every(choice => sizeOrder.includes(choice.size))) {
      variant.choices.sort((a,b) => sizeOrder.indexOf(a.size) - sizeOrder.indexOf(b.size));
      variant.availableSizes = variant.choices.filter(c => c.available).map(c => c.size);
    }
  }
  const availableSizes = [...new Set(variants.flatMap(v => v.availableSizes))];
  const first = variants[0];
  return {
    medusa: true, id: record.id, name: record.title, currency, description: record.description,
    fit: details.fit, care: details.care, composition: details.composition, concept: details.concept === true,
    category: record.type?.value || "T-shirts", story: record.collection?.title || "",
    collectionHandle: record.collection?.handle || "",
    audiences: record.categories?.map(c => c.handle) ?? [],
    tone: "paper", color: first.name, image: first.image, images: first.images,
    variants, availableSizes, availability: first.inStock ? "In stock" : "Sold out",
    price: variantPrice(first, "M"),
  };
}

export function variantPrice(variant, size) {
  const options = variant.choices;
  return (options.find(c => c.available && c.size === size) || options.find(c => c.available) || options[0]).price;
}

export function selectedId(product) {
  return product.variants.find(v => v.token === product.selectedVariant)?.choices
    .find(c => c.size === product.size && c.available)?.id;
}

export function toLines(cart, products, market) {
  if (cart.currency_code.toUpperCase() !== market.currency) throw new Error("Cart currency changed");
  return cart.items.map(line => {
    const product = products.find(p => p.id === line.product_id);
    const variant = product?.variants.find(v => v.choices.some(c => c.id === line.variant_id));
    return {
      medusa: true, id: line.product_id, cartKey: line.id, name: line.product_title || line.title,
      color: variant?.name || "", size: variant?.choices.find(c => c.id === line.variant_id).size || line.variant_title,
      price: line.unit_price, currency: market.currency, qty: line.quantity,
      image: variant?.image || line.thumbnail, tone: "paper",
    };
  });
}

export function storeClient(key, base = "http://127.0.0.1:9000") {
  async function request(path, body, method = body ? "POST" : "GET") {
    const response = await fetch(base + "/store/" + path, {
      method, credentials: "omit", signal: AbortSignal.timeout(15000),
      headers: {
        ...(key ? { "x-publishable-api-key": key } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw Object.assign(new Error("Store request failed"), { status: response.status });
    return response.json();
  }
  async function pages(resource, params, map) {
    const result = [];
    let offset = 0;
    while (true) {
      const query = new URLSearchParams({ ...params, offset, limit: 50 });
      const page = await request(resource + "?" + query);
      const rows = page[resource];
      result.push(...rows.map(map).filter(Boolean));
      offset += rows.length;
      if (!rows.length || offset >= page.count) return result;
    }
  }
  async function catalog(market) {
    const [{ regions }, collections] = await Promise.all([
      request("regions?limit=100"),
      pages("collections", { order: "created_at" }, ({ handle, title }) => handle && title && { handle, title }),
    ]);
    const region = regions.find(r => r.currency_code.toUpperCase() === market.currency &&
      r.countries.some(c => c.iso_2.toUpperCase() === market.code));
    if (!region) throw new Error("Missing region");
    const products = await pages("products", {
      region_id: region.id, order: "-created_at",
      fields: "+metadata,*collection,*categories,*variants.calculated_price,+variants.inventory_quantity,*variants.images",
    }, record => toProduct(record, market.currency));
    return { products, collections, region };
  }
  return { request, catalog };
}
