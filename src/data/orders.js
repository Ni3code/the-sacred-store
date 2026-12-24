import { products } from "./catalog.js";

// Store and submit only item identifiers. Rebuild every price from the catalogue.
export function orderLines(cart) {
  return cart.map(({ id, selectedVariant, size, qty }) => ({ id, selectedVariant, size, qty }));
}

export function resolveCart(lines) {
  if (!Array.isArray(lines) || lines.length > 100) throw new Error("Invalid bag");
  const seen = new Set();
  return lines.map(({ id, selectedVariant, size, qty }) => {
    const product = products.find(item => item.id === id);
    const variant = product?.variants.find(item => item.token === selectedVariant);
    const cartKey = `${id}-${selectedVariant}-${size}`;
    if (!variant || !product.availableSizes.includes(size) || product.availability === "Sold out" ||
        !Number.isSafeInteger(qty) || qty < 1 || qty > 99 || seen.has(cartKey)) {
      throw new Error("Invalid order item");
    }
    seen.add(cartKey);
    return { ...product, selectedVariant, size, qty, cartKey, color: variant.name, image: variant.image };
  });
}

export function whatsappLink(number, message) {
  const digits = number?.replace(/[\s()+-]/g, "");
  return /^[1-9]\d{6,14}$/.test(digits)
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : null;
}
