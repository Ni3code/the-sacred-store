export function navGroups(collections) {
  return {
    Shop: ["All", "Women", "Men", "Kids"].map(label => ({ label: label === "All" ? "All T-shirts" : label, path: "/collections/" + label.toLowerCase() })),
    Collections: collections.map(({ title, handle }) => ({ label: title, path: "/collections/" + handle })),
    Sacred: [{ label: "Our story", path: "/pages/mission" }, { label: "Join community", path: "/pages/community" }],
    Help: [{ label: "Privacy policy", path: "/pages/privacy" }, { label: "Terms", path: "/pages/terms" }],
  };
}

export const formatPrice = (amount, currency = "INR") =>
  new Intl.NumberFormat(currency === "USD" ? "en-US" : "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);


export const collectionViews = {
  home: { title: "The New Edition", description: "Discover The Sacred T-shirts. Everyday shapes, thoughtful details and stories to make your own." },
  all: { title: "Shop all T-shirts", description: "Explore our T-shirts in considered materials and relaxed silhouettes. Find a design that feels like you." },
  women: { title: "Women's T-shirts", description: "Explore our women's T-shirt edit. Relaxed shapes, everyday essentials and designs with a story to tell." },
  men: { title: "Men's T-shirts", description: "Discover our men's T-shirt edit. Considered fabrics, easy silhouettes and stories made to be worn." },
  kids: { title: "Kids' T-shirts", emptyMessage: "Coming soon" },
};

export function productsForCollection(products, key) {
  if (key === "home" || key === "all") return products;
  if (["women", "men", "kids"].includes(key)) return products.filter(p => p.audiences.includes(key));
  return products.filter(p => p.collectionHandle === key);
}

export function menuFeatures(products) {
  const features = {};
  const usedImages = new Set();
  for (const key of ["men", "women", "kids", "all"]) {
    const candidates = productsForCollection(products, key).filter(product => product.image);
    const stocked = candidates.filter(product => product.availability === "In stock");
    const pool = stocked.length ? stocked : candidates;
    const feature = pool.find(product => !usedImages.has(product.image)) ?? pool[0];
    if (feature) {
      features[key] = feature;
      usedImages.add(feature.image);
    }
  }
  return features;
}
