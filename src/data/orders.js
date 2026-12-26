// Store and submit only item identifiers. Rebuild every price from the catalogue.
export function orderLines(cart) {
  return cart.map(({ id, selectedVariant, size, qty }) => ({ id, selectedVariant, size, qty }));
}

export function whatsappLink(number, message) {
  const digits = number?.replace(/[\s()+-]/g, "");
  return /^[1-9]\d{6,14}$/.test(digits)
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : null;
}
