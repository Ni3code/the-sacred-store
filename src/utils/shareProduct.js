export async function shareProduct(product, colourName) {
  const url = `${window.location.origin}/products/${product.id}`;
  const title = colourName ? `${product.name} in ${colourName}` : product.name;

  try {
    if (navigator.share) {
      await navigator.share({ title, text: `Discover ${title} from The Sacred.`, url });
      return "Shared";
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return "Link copied";
    }
  } catch (error) {
    if (error?.name === "AbortError") return "";
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return "Link copied";
    }
  }

  return "Copy the product link from your browser";
}
