import { useState } from "react";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { ProductCard } from "../components/commerce/ProductCard";
import { AccountTabs } from "../components/account/AccountTabs";
import { Accordion, BlockButton, IconButton, PillButton, StatusBadge, TextField } from "../design-system/primitives";
import { DesignSystemLayout } from "../design-system/DesignSystemLayout";

export function ComponentSystemPage({ navigate, products }) {
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState("Tracking");
  const addPreview = (product) => setNotice(`${product.name} added to preview cart.`);

  return <DesignSystemLayout
    active="/design-system/components"
    title="Commerce components"
    description="Production-minded building blocks for a premium, accessible storefront."
    navigate={navigate}
  >
    <section className="system-board component-section">
      <header className="system-board__header"><div><p>Actions</p><h2>Buttons</h2></div><p>Clear hierarchy, generous touch targets and minimal motion across purchase and editorial actions.</p></header>
      <div className="component-row component-row--actions">
        <div><span>Primary</span><PillButton variant="dark">Shop the edit</PillButton></div>
        <div><span>Secondary</span><PillButton variant="outline-dark">Read the story</PillButton></div>
        <div className="component-demo--dark"><span>On image</span><PillButton variant="outline">Discover</PillButton></div>
        <div><span>Full width</span><BlockButton>Add to bag</BlockButton></div>
      </div>
      <div className="component-row component-row--icons">
        <div><span>Icon actions</span><div><IconButton label="Search"><Search size={19}/></IconButton><IconButton label="Wishlist"><Heart size={19}/></IconButton><IconButton label="Shopping bag"><ShoppingBag size={19}/></IconButton></div></div>
        <div><span>Status</span><div><StatusBadge>New</StatusBadge><StatusBadge tone="success">In stock</StatusBadge><StatusBadge tone="warning">Low stock</StatusBadge><StatusBadge tone="error">Sold out</StatusBadge></div></div>
      </div>
    </section>

    <section className="system-board component-section">
      <header className="system-board__header"><div><p>Navigation</p><h2>Order tabs</h2></div><p>The selected tab has a warm neutral fill one shade darker than the page, with a royal-blue icon, label and underline.</p></header>
      <AccountTabs active={activeTab} onSelect={setActiveTab}/>
    </section>

    <section className="system-board component-section">
      <header className="system-board__header"><div><p>Form controls</p><h2>Inputs</h2></div><p>Quiet fields for search, account, newsletter and checkout-adjacent flows.</p></header>
      <div className="component-form-grid">
        <TextField label="Email address" type="email" placeholder="name@example.com" help="Used for order updates and early access."/>
        <TextField label="Discount code" placeholder="SACRED10" state="success" message="Code applied"/>
        <TextField label="WhatsApp number" type="tel" placeholder="+91 98765 43210" state="error" message="Enter a valid mobile number"/>
      </div>
    </section>

    <section className="system-board component-section">
      <header className="system-board__header"><div><p>Disclosure</p><h2>Accordion</h2></div><p>For product details, care, delivery, returns and concise supporting information.</p></header>
      <div className="component-accordion">
        <Accordion title="Materials & care" defaultOpen><p>240 GSM organic cotton jersey. Wash cool with similar colours and reshape while damp.</p></Accordion>
        <Accordion title="Delivery & returns"><p>Delivery estimates are shown after region selection. Returns are accepted within 14 days.</p></Accordion>
        <Accordion title="Fit & sizing"><p>Relaxed unisex fit. Choose your usual size or size down for a closer silhouette.</p></Accordion>
      </div>
    </section>

    <section className="system-board component-section product-card-specimen">
      <header className="system-board__header"><div><p>Merchandising</p><h2>Product card</h2></div><p>The live 3:4 card used by the storefront, with multiple images, quick add and compact product metadata.</p></header>
      <div className="product-card-specimen__layout">
        <div className="product-card-specimen__card">{products.length ? <ProductCard product={products[0]} onNavigate={navigate} onQuickAdd={addPreview}/> : "No products available."}</div>
        <div className="product-card-specimen__anatomy">
          <ol><li><span>01</span>3:4 product media</li><li><span>02</span>Multiple-image controls</li><li><span>03</span>Quick add action</li><li><span>04</span>Name, colour count and price</li></ol>
          <aside className="shopify-map"><span>Shopify mapping</span><p><code>card-product.liquid</code> + product media array + product-form quick add. Content stays connected to the product object rather than hard-coded markup.</p></aside>
          {notice && <p className="component-notice" role="status">{notice}</p>}
        </div>
      </div>
    </section>
  </DesignSystemLayout>;
}
