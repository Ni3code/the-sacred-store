import { MarketPrice } from "./MarketPrice";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, ShoppingBag } from "lucide-react";
import { QuickShopDialog } from "./QuickShopDialog";

export function ProductCardLayout({ media, children, className = "", tone = "paper" }) {
  return <article className={`product-card ${className}`}>
    <div className={`product-card__media tone-${tone}`}>{media}</div>
    <div className="product-card__copy">{children}</div>
  </article>;
}

export function ProductCard({ product, onNavigate, onQuickAdd, saved = false, onToggleSaved = () => {} }) {
  const variants = product.variants?.length ? product.variants : [{ name: product.color, token: product.swatches?.[0] || "ink", image: product.image }];
  const [variantIndex, setVariantIndex] = useState(0);
  const activeVariant = variants[variantIndex];
  const images = [activeVariant.image, ...(product.images || [])].filter((image, index, allImages) => allImages.indexOf(image) === index);
  const [imageIndex, setImageIndex] = useState(0);
  const [quickSize, setQuickSize] = useState(() => product.availableSizes.includes("M") ? "M" : product.availableSizes[0]);
  const [quickShopOpen, setQuickShopOpen] = useState(false);
  const touchStart = useRef(null);
  const swiped = useRef(false);
  const moveImage = (direction) => setImageIndex((current) => (current + direction + images.length) % images.length);
  const selectVariant = (index) => {
    setVariantIndex(index);
    setImageIndex(0);
  };
  const selectedProduct = { ...product, color: activeVariant.name, image: activeVariant.image, selectedVariant: activeVariant.token, size: quickSize };
  return <>
    <ProductCardLayout tone={product.tone} media={<>
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <button className="product-card__image-button" onClick={() => { if (swiped.current) { swiped.current = false; return; } onNavigate(`/products/${product.id}`); }}
        onTouchStart={(event) => { swiped.current = false; touchStart.current = { x:event.touches[0].clientX, y:event.touches[0].clientY }; }}
        onTouchEnd={(event) => { const start = touchStart.current; if (!start) return; const dx = event.changedTouches[0].clientX - start.x; const dy = event.changedTouches[0].clientY - start.y; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped.current = true; moveImage(dx < 0 ? 1 : -1); } touchStart.current = null; }}
        onKeyDown={(event) => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); moveImage(event.key === "ArrowRight" ? 1 : -1); } }}
        aria-label={`View ${product.name}`}><img key={images[imageIndex]} src={images[imageIndex]} alt={`${product.name} view ${imageIndex + 1} of ${images.length}`}/></button>
      <button type="button" className="product-card__mobile-shop" aria-label={`Choose size for ${product.name}`} aria-haspopup="dialog" onClick={() => setQuickShopOpen(true)}><ShoppingBag size={18}/></button>
      {images.length > 1 && <div className="product-card__image-dots" aria-hidden="true">{images.map((image,index) => <span className={index === imageIndex ? "is-active" : ""} key={image}/>)}</div>}
      {images.length > 1 && <>
        <div className="product-card__gallery-nav">
          <button type="button" onClick={() => moveImage(-1)} aria-label={`Previous image of ${product.name}`}><ArrowLeft size={15}/></button>
          <button type="button" onClick={() => moveImage(1)} aria-label={`Next image of ${product.name}`}><ArrowRight size={15}/></button>
        </div>
      </>}
      <div className="quick-add">
        <button type="button" className="quick-add__cart" aria-label={`Add ${product.name}, size ${quickSize}, to cart`} title="Add to cart" onClick={() => onQuickAdd(selectedProduct)}><ShoppingBag size={16}/></button>
        <button className="quick-add__submit" onClick={() => onQuickAdd(selectedProduct)}>Buy Now</button>
        <div className="quick-add__sizes" role="group" aria-label="Add a size to cart">{product.availableSizes.map((size) => <button type="button" className={quickSize === size ? "is-active" : ""} aria-label={`Add size ${size} to cart`} onClick={() => { setQuickSize(size); onQuickAdd({ ...selectedProduct, size }); }} key={size}>{size}</button>)}</div>
      </div>
    </>}>
      <div className="product-card__heading">
        <button className="product-card__details" onClick={() => onNavigate(`/products/${product.id}`)}><strong>{product.name}</strong></button>
        <div className="product-card__actions">
          <button type="button" className={saved ? "is-saved" : ""} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={saved} title={saved ? "Remove from wishlist" : "Add to wishlist"} onClick={() => onToggleSaved(product.id)}><Bookmark size={15} fill={saved ? "currentColor" : "none"}/></button>
        </div>
      </div>
      <span className="product-card__meta">
        <span className="product-card__swatches" role="group" aria-label="Choose colour">
          {variants.map((variant, index) => <button type="button" className={`product-card__swatch product-card__swatch--${variant.token} ${index === variantIndex ? "is-active" : ""}`} aria-label={`Show ${product.name} in ${variant.name}`} aria-pressed={index === variantIndex} onClick={() => selectVariant(index)} key={variant.token}/>) }
        </span>
        <small><MarketPrice product={product}/></small>
      </span>
    </ProductCardLayout>
    {quickShopOpen && <QuickShopDialog product={product} variants={variants} variantIndex={variantIndex} selectVariant={selectVariant} onClose={() => setQuickShopOpen(false)} onAdd={(size) => { setQuickShopOpen(false); setQuickSize(size); onQuickAdd({ ...selectedProduct, size }); }} onNavigate={onNavigate} saved={saved} onToggleSaved={onToggleSaved}/>}
  </>;
}

