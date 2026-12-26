import { useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import { MarketPrice } from "../components/commerce/MarketPrice";
import { Accordion } from "../design-system/primitives";
import { ProductCard } from "../components/commerce/ProductCard";
import { Reviews } from "../components/commerce/Reviews";
import { shareProduct } from "../utils/shareProduct";

export function ProductPage({ id, commerce, ...actions }) {
  const catalog = commerce.products;
  const product = catalog.find(item => item.id === id);
  if (!product) return <main className="collection-empty" role="status">
    <h2>{commerce?.loading ? "Loading product…" : commerce?.error || "This product is unavailable in your region."}</h2>
    <button onClick={() => actions.navigate("/collections/all")}>Explore the collection</button>
  </main>;
  return <ProductDetails product={product} products={catalog} {...actions}/>;
}

function ProductDetails({ product, products, navigate, addToCart, savedIds, toggleSaved }) {
  const [variantIndex, setVariantIndex] = useState(0);
  const activeVariant = product.variants?.[variantIndex] || { name: product.color, token: product.swatches?.[0] || "ink", image: product.image };
  const gallery = [
    activeVariant.image,
    ...(activeVariant.images ?? product.images ?? [product.image]),
  ].filter((image, imageIndex, images) => images.indexOf(image) === imageIndex);
  const sizes = activeVariant.availableSizes ?? product.availableSizes;
  const unpricedStock = activeVariant.inStock && product.price == null;
  const allSizes = activeVariant.choices?.map(choice => choice.size) || sizes;
  const [preferred, setSize] = useState("M");
  const size = sizes.includes(preferred) ? preferred : sizes[0];
  const [shareStatus, setShareStatus] = useState("");
  const saved = savedIds.includes(product.id);
  const handleShare = async () => setShareStatus(await shareProduct(product, activeVariant.name));
  return <main className="product-page">
    <div className="breadcrumbs"><button onClick={() => navigate("/")}>Home</button><span>·</span><button onClick={() => navigate("/collections/" + (product.collectionHandle || "all"))}>{product.story || "All T-shirts"}</button><span>·</span><span>{product.name}</span></div>
    <section className="product-main">
      <div className="product-gallery">{gallery.map((src,i) => <a className="tone-paper" href={src} target="_blank" rel="noopener noreferrer" key={src}><img src={src} loading={i < 2 ? "eager" : "lazy"} alt={`${product.name} view ${i+1} of ${gallery.length}`}/><span>{String(i+1).padStart(2,"0")}</span></a>)}</div>
      <div className="product-info">
        <p className="product-story">{product.story}</p>
        <div className="product-info__heading"><h1>{product.name}</h1><div className="product-info__actions"><button type="button" className={saved ? "is-saved" : ""} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} onClick={() => toggleSaved(product.id)}><Bookmark size={18} fill={saved ? "currentColor" : "none"}/></button><button type="button" aria-label="Share this product" onClick={handleShare}><Share2 size={18}/></button></div></div>
        <p className="product-price">{product.price == null ? "Pricing unavailable in this region" : <MarketPrice product={product} variant={activeVariant} size={size}/>}</p>
        <p className="sr-only" aria-live="polite">{shareStatus}</p>
        {product.description && <p className="tee-description">{product.description}</p>}
        <div className="variant-block"><p>Colour: {activeVariant.name}</p><div className="swatches" role="group" aria-label="Choose colour">{product.variants?.map((variant, index) => <button type="button" style={variant.choices ? { backgroundColor: variant.swatch || variant.name } : undefined} className={`product-card__swatch product-card__swatch--${variant.token} ${index === variantIndex ? "is-active" : ""}`} aria-label={variant.name} aria-pressed={index === variantIndex} onClick={() => setVariantIndex(index)} key={variant.token}/>)}</div></div>
        <div className="size-head"><span>Size</span></div>
        <div className="size-grid">{allSizes.map(x => <button disabled={!sizes.includes(x)} className={size===x ? "active" : ""} onClick={()=>setSize(x)} key={x}>{x}</button>)}</div>
        {size ? <button className="add-button" onClick={()=>addToCart({...product,size,color:activeVariant.name,image:activeVariant.image,selectedVariant:activeVariant.token})}>Buy Now <span><MarketPrice product={product} variant={activeVariant} size={size}/></span></button> : <button className="add-button" disabled>{unpricedStock ? "Unavailable in this region" : "Sold out"}</button>}
        {product.concept && <p className="fit-note">Design preview. Images are digital mockups.</p>}
        {product.fit && <Accordion title="Size & fit" defaultOpen><p>{product.fit}</p></Accordion>}
        {product.composition && <Accordion title="Materials"><p>{product.composition}</p></Accordion>}
        {product.care && <Accordion title="Care"><p>{product.care}</p></Accordion>}
        <Accordion title="Delivery & returns">{!size && <p>{unpricedStock ? "This design is in stock but isn’t available for delivery to this country." : "This colour is currently sold out. Delivery is unavailable."}</p>}<button className="text-button" onClick={() => navigate("/pages/terms")}>Store terms and policies</button></Accordion>
        <Reviews productId={product.id}/>
      </div>
    </section>
    {products.length > 1 && <section className="complete-look section-pad"><div className="section-heading"><div><p>Wear the story</p><h2>You may also like</h2></div></div><div className="product-rail__track">{products.filter(x=>x.id!==product.id).sort((a,b) => Number(b.collectionHandle === product.collectionHandle) - Number(a.collectionHandle === product.collectionHandle)).slice(0,4).map(x=><ProductCard key={x.id} product={x} onNavigate={navigate} onQuickAdd={addToCart} saved={savedIds.includes(x.id)} onToggleSaved={toggleSaved}/>)}</div></section>}
  </main>;
}
