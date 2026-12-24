import { useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import { products } from "../data/catalog";
import { MarketPrice } from "../components/commerce/MarketPrice";
import { Accordion } from "../design-system/primitives";
import { ProductCard } from "../components/commerce/ProductCard";
import { shareProduct } from "../utils/shareProduct";

export function ProductPage({ id, navigate, addToCart, savedIds, toggleSaved }) {
  const product = products.find(item => item.id === id) || products[0];
  const [variantIndex, setVariantIndex] = useState(0);
  const activeVariant = product.variants?.[variantIndex] || { name: product.color, token: product.swatches?.[0] || "ink", image: product.image };
  const gallery = [
    activeVariant.image,
    ...(product.images || [product.image]),
  ].filter((image, imageIndex, images) => images.indexOf(image) === imageIndex).slice(0, 4);
  const [size, setSize] = useState(() => product.availableSizes.includes("M") ? "M" : product.availableSizes[0]);
  const [shareStatus, setShareStatus] = useState("");
  const saved = savedIds.includes(product.id);
  const handleShare = async () => setShareStatus(await shareProduct(product, activeVariant.name));
  return <main className="product-page">
    <div className="breadcrumbs"><button onClick={() => navigate("/")}>Home</button><span>·</span><button onClick={() => navigate("/collections/all")}>T-Shirts</button><span>·</span><span>{product.name}</span></div>
    <section className="product-main">
      <div className="product-gallery">{gallery.map((src,i) => <button className="tone-paper" key={i}><img src={src} alt={`${product.name} view ${i+1}`}/><span>{String(i+1).padStart(2,"0")}</span></button>)}</div>
      <div className="product-info">
        <p className="product-story">{product.story}</p>
        <div className="product-info__heading"><h1>{product.name}</h1><div className="product-info__actions"><button type="button" className={saved ? "is-saved" : ""} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} onClick={() => toggleSaved(product.id)}><Bookmark size={18} fill={saved ? "currentColor" : "none"}/></button><button type="button" aria-label="Share this product" onClick={handleShare}><Share2 size={18}/></button></div></div>
        <p className="product-price"><MarketPrice product={product}/></p>
        <p className="sr-only" aria-live="polite">{shareStatus}</p>
        <div className="impact-icons"><span>● Responsible materials</span><span>● Designed for longevity</span></div>
        <div className="variant-block"><p>Colour: {activeVariant.name}</p><div className="swatches" role="group" aria-label="Choose colour">{product.variants?.map((variant, index) => <button type="button" className={`product-card__swatch product-card__swatch--${variant.token} ${index === variantIndex ? "is-active" : ""}`} aria-label={variant.name} aria-pressed={index === variantIndex} onClick={() => setVariantIndex(index)} key={variant.token}/>)}</div></div>
        <div className="size-head"><span>Size</span><button>Size guide</button></div>
        <div className="size-grid">{product.availableSizes.map(x => <button className={size===x ? "active" : ""} onClick={()=>setSize(x)} key={x}>{x}</button>)}</div>
        <p className="fit-note">Relaxed fit. Choose your usual size.</p>
        <button className="add-button" onClick={()=>addToCart({...product,size,color:activeVariant.name,image:activeVariant.image,selectedVariant:activeVariant.token})}>Buy Now <span><MarketPrice product={product}/></span></button>
        <Accordion title="The story" defaultOpen><p>A considered wardrobe piece designed around softness, structure and a long useful life.</p></Accordion><Accordion title="Size & fit"><p>Choose from the available sizes above. Measurements will be added with the final collection.</p></Accordion><Accordion title="Care & composition"><p>Responsibly selected fibres. Wash cool and dry naturally.</p></Accordion><Accordion title="Delivery & returns"><p>Worldwide delivery and 14-day returns available.</p></Accordion>
      </div>
    </section>
    <section className="complete-look section-pad"><div className="section-heading"><div><p>Wear the story</p><h2>You may also like</h2></div></div><div className="product-rail__track">{products.filter(x=>x.id!==product.id).slice(0,4).map(x=><ProductCard key={x.id} product={x} onNavigate={navigate} onQuickAdd={addToCart} saved={savedIds.includes(x.id)} onToggleSaved={toggleSaved}/>)}</div></section>
    <section className="material-story"><div><p>Material</p><h2>This T-shirt is made from long-staple organic cotton.</h2><p>Softness with structure. The dense 260 GSM jersey is cut to age beautifully, holding its shape and its story through repeated wear.</p></div><div className={`tone-${product.tone}`}><img src={activeVariant.image} alt={`${product.name} in ${activeVariant.name}`}/></div></section>
  </main>;
}

