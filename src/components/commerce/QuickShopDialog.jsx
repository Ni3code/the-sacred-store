import { useEffect, useRef } from "react";
import { Bookmark, X } from "lucide-react";
import { MarketPrice } from "./MarketPrice";

export function QuickShopDialog({ product, variants, variantIndex, selectVariant, onClose, onAdd, onNavigate, saved, onToggleSaved }) {
  const dialog = useRef(null);
  const variant = variants[variantIndex] ?? variants[0];
  const sizes = variant.availableSizes ?? product.availableSizes;
  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => { element.close(); document.body.style.overflow = previousOverflow; };
  }, []);
  return <dialog ref={dialog} className="quick-shop" aria-labelledby={`quick-shop-${product.id}`} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="quick-shop__content">
      <button className="quick-shop__close" aria-label="Close size selection" onClick={onClose} autoFocus><X size={20}/></button>
      <div className="quick-shop__summary"><img src={variant.image} alt={`${product.name} in ${variant.name}`}/><div><h2 id={`quick-shop-${product.id}`}>{product.name}</h2><p><MarketPrice product={product} variant={variant} size="M"/></p></div></div>
      <div className="quick-shop__colour"><p>Colour: {variant.name}</p><div className="product-card__swatches" role="group" aria-label="Choose colour">{variants.map((item,index) => <button style={item.choices ? { backgroundColor: item.name } : undefined} className={`product-card__swatch product-card__swatch--${item.token} ${index === variantIndex ? "is-active" : ""}`} aria-label={item.name} aria-pressed={index === variantIndex} key={item.token} onClick={() => selectVariant(index)}/>)}</div></div>
      <p className="quick-shop__size-label">{sizes.length ? "Choose a size to add to your cart" : "Sold out"}</p>
      <div className="quick-shop__sizes" role="group" aria-label="Add a size to cart">{sizes.map(size => <button key={size} onClick={() => onAdd(size)} aria-label={`Add size ${size} to cart`}>{size}</button>)}</div>
      <div className="quick-shop__links"><button aria-pressed={saved} className={saved ? "is-saved" : ""} onClick={() => onToggleSaved(product.id)}><Bookmark size={16} fill={saved ? "currentColor" : "none"}/>{saved ? "In wishlist" : "Add to wishlist"}</button><button onClick={() => { onClose(); onNavigate(`/products/${product.id}`); }}>View details</button></div>
    </div>
  </dialog>;
}
