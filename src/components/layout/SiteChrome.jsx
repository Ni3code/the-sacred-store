import { useEffect, useState } from "react";
import { Checkout } from "../commerce/Checkout";
import { markets, marketForRegion, subtotal, unitPrice } from "../../data/markets";
import { navGroups } from "../../data/catalog";
import { Drawer, Icon, IconButton } from "../../design-system/primitives";

const showGlobalSearch = false;
const promotions = [
  { message: "Complimentary shipping in India on orders over ₹5,000", action: "shop" },
  { message: "Choose your delivery country and currency", action: "region" },
];

function AnnouncementBar({ navigate, setDrawer, market }) {
  const [activePromotion, setActivePromotion] = useState(0);
  const promotion = market.code === "IN" ? promotions[activePromotion] : promotions[1];

  useEffect(() => {
    if (market.code !== "IN") return;
    const timer = window.setInterval(() => {
      setActivePromotion((current) => (current + 1) % promotions.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [market]);

  const openPromotion = () => {
    if (promotion.action === "region") setDrawer("country");
    else navigate("/collections/all");
  };

  return <div className="announcement" aria-label="Promotions">
    <button key={activePromotion} onClick={openPromotion}>{promotion.message}<Icon name="arrow" size={13}/></button>
  </div>;
}

function Wordmark({ inverse = false, onClick }) {
  return <button className={`wordmark ${inverse ? "wordmark--inverse" : ""}`} onClick={onClick} aria-label="The Sacred home">
    <img src="/assets/brand/the-sacred.png" alt="The Sacred"/>
    <span>THE SACRED</span>
  </button>;
}

export function SiteHeader({ collections, route, home, drawer, setDrawer, navigate, cartCount, savedCount, region }) {
  const [menuAudience, setMenuAudience] = useState("women");
  const [megaMenuDismissed, setMegaMenuDismissed] = useState(false);
  const groups = navGroups(collections);
  const market = marketForRegion(region);
  const regionCode = market.code === "GB" ? "UK" : market.code;

  const dismissMegaMenu = () => setMegaMenuDismissed(true);
  const navigateFromHeader = (path) => {
    dismissMegaMenu();
    navigate(path);
  };
  const openHeaderDrawer = (name) => {
    dismissMegaMenu();
    setDrawer(name);
  };

  return <>
    <AnnouncementBar navigate={navigate} setDrawer={setDrawer} market={market}/>
    <header onKeyDown={event => { if (event.key === "Escape") dismissMegaMenu(); }} className={`site-header ${home ? "site-header--hero" : ""} ${megaMenuDismissed ? "site-header--mega-dismissed" : ""}`}>
      <nav className="desktop-nav" aria-label="Primary">
        {groups.Shop.slice(1).map(({ label, path }) => {
          const showMenu = () => {
            setMenuAudience(label.toLowerCase());
            setMegaMenuDismissed(false);
          };
          return <button key={path} aria-current={route === path ? "page" : undefined} onPointerEnter={showMenu} onFocus={showMenu} onClick={() => navigateFromHeader(path)}>{label}</button>;
        })}
        <button className="nav-community" onClick={() => navigateFromHeader("/pages/community")}>Join community</button>
      </nav>
      <IconButton label="Open menu" name="menu" className="mobile-menu" onClick={() => openHeaderDrawer("menu")}/>
      <Wordmark onClick={() => navigateFromHeader("/")}/>
      <div className="header-actions">
        <button className="country-button" onClick={() => openHeaderDrawer("country")}><Icon name="globe" size={15}/><span>{regionCode}</span></button>
        {showGlobalSearch && <IconButton label="Search" name="search" onClick={() => openHeaderDrawer("search")}/>}
        <IconButton label="View account" name="user" className="account-button" onClick={() => navigateFromHeader("/account")}/>
        <IconButton label={`Wishlist with ${savedCount} items`} name="bookmark" onClick={() => openHeaderDrawer("wishlist")}><Icon name="bookmark"/><span className="cart-count">{savedCount}</span></IconButton>
        <IconButton label={`Cart with ${cartCount} items`} name="bag" onClick={() => openHeaderDrawer("cart")}><Icon name="bag"/><span className="cart-count">{cartCount}</span></IconButton>
      </div>
      <div className="mega-menu">
        <div className="mega-menu__links">
          {Object.entries(groups).map(([title, links]) => <div className="mega-menu__group" key={title}>
            <strong>{title}</strong>
            {links.map(({ label, path }) => <button key={path} onClick={() => navigateFromHeader(path)}>{label}</button>)}
          </div>)}
        </div>
        <button className="mega-menu__feature" onClick={() => navigateFromHeader(`/collections/${menuAudience}`)} aria-label={menuAudience === "kids" ? "Explore the upcoming kids collection" : `Shop ${menuAudience}'s designs`}>
          {menuAudience !== "kids" && <img src={menuAudience === "men" ? "/assets/pangaia/category-tshirts.jpg" : "/assets/pangaia/category-activewear.jpg"} alt={`The Sacred ${menuAudience}'s edit`}/>}
          <span>{menuAudience === "kids" ? "A little something is on its way" : "Explore the collection"} <Icon name="arrow" size={16}/></span>
        </button>
      </div>
    </header>
  </>;
}

export function SiteFooter({ collections, navigate, openRegion, region }) {
  return <footer className="site-footer">
    <div className="footer-grid">
      {Object.entries(navGroups(collections)).map(([title, links]) => <div key={title}><strong>{title}</strong>{links.map((link) => <button key={link.path} onClick={() => navigate(link.path)}>{link.label}</button>)}</div>)}
    </div>
    <div className="footer-base"><div className="footer-legal"><button onClick={() => navigate("/pages/privacy")}>Privacy policy</button><button onClick={() => navigate("/pages/terms")}>Terms</button></div><span>© 2026 The Sacred</span><button className="footer-region" onClick={openRegion}>{region?.replace(" · ", " / ") || "India / INR"}<Icon name="down" size={12}/></button></div>
    <button className="footer-wordmark" onClick={() => navigate("/")} aria-label="The Sacred home">
      <svg viewBox="46 219 1706 219" aria-hidden="true" focusable="false">
        <defs><mask id="footer-wordmark-mask" style={{ maskType: "alpha" }} x="46" y="219" width="1706" height="219" maskUnits="userSpaceOnUse"><image href="/assets/brand/the-sacred.png" width="1873" height="484"/></mask></defs>
        <rect x="46" y="219" width="1706" height="219" fill="currentColor" mask="url(#footer-wordmark-mask)"/>
      </svg>
    </button>
  </footer>;
}

export function GlobalDrawers({ commerce, account, drawer, setDrawer, navigate, cart, updateCart, savedItems, toggleSaved, setProfile, region, setRegion }) {
  const close = () => setDrawer(null);
  const market = marketForRegion(region);
  const groups = navGroups(commerce.collections);
  const countries = markets.map(item => item.label);
  return <>
    <Drawer open={drawer === "menu"} side="left" title="Menu" onClose={close} wide>
      <div className="mobile-nav">
        <button className="text-button" onClick={() => setDrawer("country")}>{market.country} / {market.currency}</button>
        <div className="mobile-nav__primary">{groups.Shop.slice(1).map(({ label, path }) =>
          <button key={path} onClick={() => { close(); navigate(path); }}>{label}<Icon name="arrow" size={15}/></button>)}</div>
        {Object.entries(groups).map(([title, links]) => <details className="mobile-nav__group" key={title} open={title === "Collections"}>
          <summary>{title}<Icon name="down" size={16}/></summary>
          {links.map(({ label, path }) => <button key={path} onClick={() => { close(); navigate(path); }}>{label}</button>)}
        </details>)}
        <button className="mobile-nav__community" onClick={() => { close(); navigate("/pages/community"); }}>Join community <Icon name="arrow" size={15}/></button>
      </div>
      <button className="drawer-feature" onClick={() => { close(); navigate("/collections/all"); }}><img src="/assets/pangaia/category-activewear.jpg" alt="The Sacred collection"/><span>Explore the collection <Icon name="arrow" size={15}/></span></button>
    </Drawer>
    {showGlobalSearch && <Drawer open={drawer === "search"} side="right" title="Search" onClose={close} wide>
      <div className="search-panel"><label><Icon name="search"/><input autoFocus={drawer === "search"} placeholder="What are you looking for?"/></label><p>Popular searches</p>{["Heavyweight T-shirts", "Story editions", "Washed black", "Natural white"].map(x => <button key={x} onClick={() => { close(); navigate("/collections/all"); }}>{x}<Icon name="arrow" size={15}/></button>)}</div>
    </Drawer>}
    <Drawer open={drawer === "country"} side="right" title="Country / region" onClose={close}>
      <p className="drawer-intro">Choose a delivery country to see prices in its currency.{commerce && " Each country has its own saved bag."}</p>
      <div className="country-list">{countries.map((country) => <button key={country} className={region === country ? "selected" : ""} onClick={() => { setRegion(country); close(); }}>{country}<span>{region === country ? "✓" : ""}</span></button>)}</div>
    </Drawer>
    <Drawer open={drawer === "wishlist"} side="right" title={`Wishlist (${savedItems.length})`} onClose={close}>
      {savedItems.length === 0 ? <div className="empty-cart"><Icon name="bookmark" size={38}/><h3>Your wishlist is empty</h3><p>Bookmark a T-shirt to save it here.</p><button className="block-button" onClick={() => { close(); navigate("/collections/all"); }}>Explore the collection</button></div> : <div className="saved-lines">{savedItems.map((item) => <article key={item.id}><button className={`saved-thumb tone-${item.tone}`} onClick={() => { close(); navigate(`/products/${item.id}`); }}><img src={item.image} alt=""/></button><div><strong>{item.name}</strong><span>{item.price == null ? "Sold out" : market.format(unitPrice(item, market))}</span><button onClick={() => { close(); navigate(`/products/${item.id}`); }}>View item</button><button className="saved-remove" onClick={() => toggleSaved(item.id)}>Remove</button></div></article>)}</div>}
    </Drawer>
    <Drawer open={drawer === "checkout"} side="right" title="Checkout" onClose={close}>
      {(drawer === "checkout" || drawer === "cart") && cart.length > 0 &&
        <Checkout commerce={commerce} cart={cart} market={market} account={account} open={drawer === "checkout"}
          saveAddresses={addresses => setProfile({ ...account, addresses })} setRegion={setRegion}
          goBack={() => setDrawer("cart")}/>}
    </Drawer>
    <Drawer open={drawer === "cart"} side="right" title={`Your cart (${cart.reduce((s, x) => s + x.qty, 0)})`} onClose={close}>
      {commerce?.error && <p role="alert">{commerce.error} <button className="checkout-link" onClick={commerce.retry}>Refresh bag</button></p>}
      {commerce?.busy && <p role="status">Updating your bag…</p>}
      {cart.length === 0 ? commerce?.busy ? null : <div className="empty-cart"><Icon name="bag" size={38}/><h3>Your cart is empty</h3><p>Stories are waiting to be worn.</p><button className="block-button" onClick={() => { close(); navigate("/collections/all"); }}>Explore T-Shirts</button></div> : <div className="cart-lines"><div className="cart-lines__items">{cart.map(item => <article key={item.cartKey}><div className={`cart-thumb tone-${item.tone}`}><img src={item.image} alt=""/></div><div><strong>{item.name}</strong><small>{item.color} / {item.size || "M"}</small><span>{market.format(unitPrice(item, market))}</span><div className="quantity"><button disabled={commerce?.busy} onClick={() => updateCart(item.cartKey, -1)}>−</button><span>{item.qty}</span><button disabled={commerce?.busy || item.qty >= 99} onClick={() => updateCart(item.cartKey, 1)}>+</button></div></div></article>)}</div><div className="cart-checkout"><div className="cart-summary"><span>Subtotal</span><strong>{market.format(subtotal(cart, market))}</strong></div><button className="cart-continue" onClick={close}>Add more items</button><button disabled={commerce?.busy || !cart.length} className="block-button" onClick={() => setDrawer("checkout")}>Checkout</button><small>Review delivery and payment options at checkout.</small></div></div>}
    </Drawer>
  </>;
}

