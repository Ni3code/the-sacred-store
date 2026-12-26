import { useState } from "react";
import { MarketPrice } from "../commerce/MarketPrice";

function SavedProduct({ product, navigate, toggleSaved, addToCart }) {
  const [size, setSize] = useState("");
  const [colour, setColour] = useState(product.variants[0].token);
  const variant = product.variants.find(item => item.token === colour) ?? product.variants[0];
  const sizes = variant.availableSizes ?? product.availableSizes;
  return <article className="profile-product">
    <img src={variant.image} alt=""/>
    <div>
      <button className="profile-link" onClick={() => navigate("/products/" + product.id)}>{product.name}</button>
      {product.variants.length > 1
        ? <select aria-label={"Colour for " + product.name} value={colour} onChange={event => { setColour(event.target.value); setSize(""); }}>
          {product.variants.map(item => <option key={item.token} value={item.token}>{item.name}</option>)}
        </select>
        : <p>{variant.name}</p>}
      <MarketPrice product={product} variant={variant} size={size}/>
    </div>
    <form className="profile-actions" onSubmit={event => {
      event.preventDefault();
      addToCart({ ...product, image: variant.image, color: variant.name, selectedVariant: variant.token, size });
    }}>
      {!sizes.length || product.availability === "Sold out" ? <span>{variant.inStock ? "Unavailable in this region" : "Sold out"}</span> : <>
        <select aria-label={"Size for " + product.name} required value={size} onChange={event => setSize(event.target.value)}>
          <option disabled value="">Size</option>
          {sizes.map(value => <option key={value}>{value}</option>)}
        </select>
        <button className="block-button">Add to cart</button>
      </>}
      <button type="button" className="profile-link" onClick={() => toggleSaved(product.id)}>Remove</button>
    </form>
  </article>;
}

export function SavedItems({ items, ...actions }) {
  return <section>
    <h2>Wishlist ({items.length})</h2>
    {items.map(product => <SavedProduct key={product.id} product={product} {...actions}/>)}
    {!items.length && <div className="profile-stack">
      <p>Bookmark a T-shirt to save it here.</p>
      <button className="secondary-button" onClick={() => actions.navigate("/collections/all")}>Explore the collection</button>
    </div>}
  </section>;
}
