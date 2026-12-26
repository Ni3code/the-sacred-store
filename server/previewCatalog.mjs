// Test checkout fixtures only. The storefront reads its catalog from Medusa.
import { studioEdit } from "./studioEdit.js";

const productImages = {
  one: "/assets/the-sacred/washed-black-tee.jpg",
  two: "/assets/the-sacred/ivory-tee.jpg",
  three: "/assets/the-sacred/grey-story-tee.jpg",
  four: "/assets/pangaia/category-tshirts.jpg",
  five: "/assets/pangaia/category-activewear.jpg",
  six: "/assets/pangaia/category-new.jpg",
  seven: "/assets/the-sacred/blue-story-sweat.jpg",
  eight: "/assets/pangaia/product-04.jpg",
  nine: "/assets/the-sacred/story-fold.jpg",
  ten: "/assets/the-sacred/tee-duo.jpg",
  eleven: "/assets/pangaia/product-07.jpg",
  twelve: "/assets/pangaia/category-hoodies.jpg",
  thirteen: "/assets/pangaia/product-01.jpg",
  fourteen: "/assets/pangaia/product-05.jpg",
  fifteen: "/assets/pangaia/product-06.jpg",
  sixteen: "/assets/pangaia/product-08.jpg",
};

const galleryImages = [
  "/assets/pangaia/product-01-detail.jpg",
  "/assets/pangaia/product-02.jpg",
  "/assets/pangaia/product-03.jpg",
  "/assets/pangaia/editorial-colours.jpg",
  "/assets/pangaia/category-trackpants.jpg",
  "/assets/products/black-tee.png",
  "/assets/products/ivory-tee.png",
  "/assets/editorial/folding-story.png",
];

const colourVariants = {
  ink: { name: "Washed Black", token: "ink", image: "/assets/the-sacred/washed-black-tee.jpg" },
  charcoal: { name: "Charcoal", token: "charcoal", image: "/assets/pangaia/product-01.jpg" },
  stone: { name: "Soft Stone", token: "stone", image: "/assets/pangaia/product-05.jpg" },
  mist: { name: "Mist Grey", token: "mist", image: "/assets/the-sacred/grey-story-tee.jpg" },
  ivory: { name: "Soft Ivory", token: "ivory", image: "/assets/the-sacred/ivory-tee.jpg" },
  sand: { name: "Warm Sand", token: "sand", image: "/assets/pangaia/product-03.jpg" },
  cobalt: { name: "Cobalt Blue", token: "cobalt", image: "/assets/pangaia/category-tshirts.jpg" },
  navy: { name: "Midnight Navy", token: "navy", image: "/assets/pangaia/category-hoodies.jpg" },
  sky: { name: "Sky Blue", token: "sky", image: "/assets/pangaia/category-new.jpg" },
  merlot: { name: "Merlot", token: "merlot", image: "/assets/pangaia/product-08.jpg" },
  rose: { name: "Wild Rose", token: "rose", image: "/assets/pangaia/product-04.jpg" },
  sage: { name: "Pale Sage", token: "sage", image: "/assets/pangaia/product-07.jpg" },
  clay: { name: "Sunset Clay", token: "clay", image: "/assets/pangaia/product-06.jpg" },
};

const productCatalog = [
  { id: "origin", name: "The Origin Oversized T-Shirt", story: "Chapter 01", meta: "4 colors", swatches: ["ink", "stone", "ivory", "cobalt"], color: "Washed Black", price: 95, currency: "USD", image: productImages.one, tone: "paper" },
  { id: "silence", name: "Inner Quiet Heavyweight T-Shirt", story: "Chapter 01", meta: "3 colors", swatches: ["ivory", "sand", "charcoal"], color: "Soft Ivory", price: 90, currency: "USD", image: productImages.two, tone: "paper" },
  { id: "sun", name: "First Light Story T-Shirt", story: "Chapter 01", meta: "2 colors", swatches: ["mist", "ivory"], color: "Mist Grey", price: 98, currency: "USD", image: productImages.three, tone: "paper" },
  { id: "earth", name: "Common Ground Graphic T-Shirt", story: "Chapter 01", meta: "4 colors", swatches: ["cobalt", "sky", "ink", "ivory"], color: "Cobalt Blue", price: 105, currency: "USD", image: productImages.four, tone: "paper" },
  { id: "river", name: "Still Water Relaxed T-Shirt", story: "Chapter 02", meta: "3 colors", swatches: ["ink", "charcoal", "mist"], color: "Ink Black", price: 92, currency: "USD", image: productImages.five, tone: "paper" },
  { id: "night", name: "Afterglow Long Sleeve T-Shirt", story: "Chapter 02", meta: "2 colors", swatches: ["ivory", "sand"], color: "Natural White", price: 110, currency: "USD", image: productImages.six, tone: "paper" },
  { id: "seed", name: "Blue Hour Story Sweatshirt", story: "Chapter 02", meta: "3 colors", swatches: ["cobalt", "navy", "sky"], color: "Electric Blue", price: 125, currency: "USD", image: productImages.seven, tone: "paper" },
  { id: "fire", name: "Wild Bloom Rib T-Shirt", story: "Chapter 02", meta: "2 colors", swatches: ["merlot", "rose"], color: "Festival Fuchsia", price: 108, currency: "USD", image: productImages.eight, tone: "paper" },
  { id: "memory", name: "The Archive Essential T-Shirt", story: "Chapter 03", meta: "4 colors", swatches: ["ivory", "sand", "stone", "ink"], color: "Warm Ivory", price: 88, currency: "USD", image: productImages.nine, tone: "paper" },
  { id: "temple", name: "Sacred Space Unisex T-Shirt", story: "Chapter 03", meta: "2 colors", swatches: ["ivory", "charcoal"], color: "Ivory / Charcoal", price: 102, currency: "USD", image: productImages.ten, tone: "paper" },
  { id: "moss", name: "New Growth Oversized T-Shirt", story: "Chapter 03", meta: "3 colors", swatches: ["sage", "ivory", "ink"], color: "Mineral Green", price: 98, currency: "USD", image: productImages.eleven, tone: "paper" },
  { id: "tide", name: "Deep Tide Boxy T-Shirt", story: "Chapter 03", meta: "4 colors", swatches: ["navy", "cobalt", "sky", "ivory"], color: "Midnight Navy", price: 95, currency: "USD", image: productImages.twelve, tone: "paper" },
  { id: "echo", name: "Echoes Graphic T-Shirt", story: "Chapter 04", meta: "2 colors", swatches: ["mist", "charcoal"], color: "Grey Marl", price: 110, currency: "USD", image: productImages.thirteen, tone: "paper" },
  { id: "stone", name: "Soft Stone Heavyweight T-Shirt", story: "Chapter 04", meta: "4 colors", swatches: ["stone", "sand", "ivory", "ink"], color: "Stone Escape", price: 105, currency: "USD", image: productImages.fourteen, tone: "paper" },
  { id: "field", name: "Open Field Story T-Shirt", story: "Chapter 04", meta: "3 colors", swatches: ["clay", "sand", "ivory"], color: "Sunset Clay", price: 102, currency: "USD", image: productImages.fifteen, tone: "paper" },
  { id: "air", name: "Clear Air Essential T-Shirt", story: "Chapter 04", meta: "4 colors", swatches: ["sage", "mist", "ivory", "stone"], color: "Pale Sage", price: 90, currency: "USD", image: productImages.sixteen, tone: "paper" },
];

const sizeRuns = [
  ["XS", "S", "M", "L", "XL"],
  ["S", "M", "L", "XL", "XXL"],
  ["XS", "S", "M", "L"],
  ["M", "L", "XL", "XXL"],
];

const getProductCategory = (name) => {
  if (name.includes("Sweatshirt")) return "Sweatshirts";
  if (name.includes("Long Sleeve")) return "Long sleeves";
  if (name.includes("Story")) return "Story T-shirts";
  if (name.includes("Graphic")) return "Graphic T-shirts";
  if (name.includes("Oversized")) return "Oversized T-shirts";
  return "Essential T-shirts";
};

// Explicit prototype merchandising assignments. Never reuse adult stock for Kids.
const audienceAssignments = {
  women: ["origin", "sun", "river", "night", "fire", "echo", "field"],
  men: ["silence", "earth", "seed", "memory", "temple", "moss", "tide", "stone", "air"],
};

const legacyProducts = productCatalog.map((product, index) => ({
  ...product,
  category: getProductCategory(product.name),
  audience: Object.keys(audienceAssignments).find((key) => audienceAssignments[key].includes(product.id)),
  availableSizes: sizeRuns[index % sizeRuns.length],
  availability: index % 5 === 0 ? "Low stock" : "In stock",
  variants: product.swatches.map((token) => colourVariants[token]),
  images: [
    product.image,
    galleryImages[index % galleryImages.length],
    galleryImages[(index + 3) % galleryImages.length],
  ].filter((image, imageIndex, images) => images.indexOf(image) === imageIndex),
}));

const products = [...studioEdit, ...legacyProducts];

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
