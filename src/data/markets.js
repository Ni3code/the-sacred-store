// Preview price factors for the USD catalogue, not live exchange rates.
// Approve the regional prices before accepting real orders.
export const markets = [
  { country: "India", code: "IN", flag: "🇮🇳", dial: "+91", currency: "INR", locale: "en-IN", factor: 85 },
  { country: "United Kingdom", code: "GB", flag: "🇬🇧", dial: "+44", currency: "GBP", locale: "en-GB", factor: 0.78 },
  { country: "United States", code: "US", flag: "🇺🇸", dial: "+1", currency: "USD", locale: "en-US", factor: 1 },
  { country: "United Arab Emirates", code: "AE", flag: "🇦🇪", dial: "+971", currency: "AED", locale: "en-AE", factor: 3.67 },
  { country: "Singapore", code: "SG", flag: "🇸🇬", dial: "+65", currency: "SGD", locale: "en-SG", factor: 1.34 },
  { country: "Australia", code: "AU", flag: "🇦🇺", dial: "+61", currency: "AUD", locale: "en-AU", factor: 1.52 },
].map(market => {
  const { country, currency, locale } = market;
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 2,
    currencyDisplay: ["SGD", "AUD", "AED"].includes(currency) ? "code" : "symbol",
  });
  return { ...market, label: `${country} · ${currency}`, format: formatter.format };
});

export function marketForRegion(region) {
  return markets.find(market => market.label === region) ?? markets[0];
}

export function unitPrice(product, market) {
  if (product.medusa && product.currency === market.currency) return product.price;
  if (product.medusa) throw new Error("Cart currency mismatch");
  if (product.currency !== "USD") throw new Error("Expected USD catalogue price");
  return Math.round(product.price * market.factor);
}

export function subtotal(items, market) {
  return items.reduce((total, item) => total + unitPrice(item, market) * item.qty, 0);
}
