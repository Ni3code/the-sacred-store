// Prototype merchandise using the user's supplied studio images.
// Names, prices and size runs are preview data, not approved Shopify inventory.
const asset = (name) => `/assets/the-sacred/studio-edit/${name}.jpg`;
const adultSizes = ["XS", "S", "M", "L", "XL"];
const kidsSizes = ["4–5Y", "6–7Y", "8–9Y", "10–11Y"];
const entries = [
  { id: "women-classic-white", name: "Women's Classic T-Shirt", audience: "women", price: 90, media: "women-classic-white", sizes: adultSizes },
  { id: "women-fitted-white", name: "Women's Fitted T-Shirt", audience: "women", price: 90, media: "women-fitted-white", sizes: adultSizes },
  { id: "men-classic-white", name: "Men's Classic T-Shirt", audience: "men", price: 90, media: "men-classic-white", sizes: adultSizes },
  { id: "kids-everyday-white", name: "Kids' Everyday T-Shirt", audience: "kids", price: 45, media: "kids-everyday-white", sizes: kidsSizes },
  { id: "kids-relaxed-white", name: "Kids' Relaxed T-Shirt", audience: "kids", price: 45, media: "kids-relaxed-white", sizes: kidsSizes },
];

export const studioEdit = entries.map(({ media, sizes, ...product }) => {
  // Reserve image two for a verified matching product-only shot.
  // Alternate model photos stay bundled but are not substitutes for packshots.
  const images = [asset(`${media}-01`)];
  return {
    ...product,
    story: "The studio edit",
    category: "Essential T-shirts",
    meta: "1 colour",
    swatches: ["ivory"],
    color: "White",
    currency: "USD",
    tone: "paper",
    image: images[0],
    images,
    variants: [{ name: "White", token: "ivory", image: images[0] }],
    availableSizes: sizes,
    availability: "In stock",
    source: "shared-studio-edit",
  };
});
