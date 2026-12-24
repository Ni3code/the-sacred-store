import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { DialCodePicker } from "./DialCodePicker";
import { Checkout } from "../commerce/Checkout";
import { markets, marketForRegion, subtotal, unitPrice } from "../../data/markets";
import { navGroups } from "../../data/catalog";
import { Drawer, Icon, IconButton } from "../../design-system/primitives";

const showGlobalSearch = false;
const demoCode = "123456";
const resendDelay = 30_000;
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

export function SiteHeader({ home, drawer, setDrawer, navigate, cartCount, savedCount, account, region }) {
  const [menuAudience, setMenuAudience] = useState("women");
  const [megaMenuDismissed, setMegaMenuDismissed] = useState(false);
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
    <header className={`site-header ${home ? "site-header--hero" : ""} ${megaMenuDismissed ? "site-header--mega-dismissed" : ""}`}>
      <nav className="desktop-nav" aria-label="Primary" onPointerEnter={() => setMegaMenuDismissed(false)} onFocusCapture={() => setMegaMenuDismissed(false)}>
        <button onPointerEnter={() => setMenuAudience("women")} onFocus={() => setMenuAudience("women")} onClick={() => navigateFromHeader("/collections/women")}>Women</button>
        <button onPointerEnter={() => setMenuAudience("men")} onFocus={() => setMenuAudience("men")} onClick={() => navigateFromHeader("/collections/men")}>Men</button>
        <button onPointerEnter={() => setMenuAudience("kids")} onFocus={() => setMenuAudience("kids")} onClick={() => navigateFromHeader("/collections/kids")}>Kids</button>
        <button className="nav-community" onClick={() => navigateFromHeader("/pages/community")}>Join community</button>
      </nav>
      <IconButton label="Open menu" name="menu" className="mobile-menu" onClick={() => openHeaderDrawer("menu")}/>
      <Wordmark onClick={() => navigateFromHeader("/")}/>
      <div className="header-actions">
        <button className="country-button" onClick={() => openHeaderDrawer("country")}><Icon name="globe" size={15}/><span>{regionCode}</span></button>
        {showGlobalSearch && <IconButton label="Search" name="search" onClick={() => openHeaderDrawer("search")}/>}
        <IconButton label={account ? "View account" : "Sign in"} name="user" className="account-button" onClick={() => account ? navigateFromHeader("/account") : openHeaderDrawer("account")}/>
        <IconButton label={`Wishlist with ${savedCount} items`} name="bookmark" onClick={() => openHeaderDrawer("wishlist")}><Icon name="bookmark"/><span className="cart-count">{savedCount}</span></IconButton>
        <IconButton label={`Cart with ${cartCount} items`} name="bag" onClick={() => openHeaderDrawer("cart")}><Icon name="bag"/><span className="cart-count">{cartCount}</span></IconButton>
      </div>
      <div className="mega-menu">
        <div className="mega-menu__links">
          {Object.entries(navGroups).map(([title, links]) => <div className="mega-menu__group" key={title}><strong>{title}</strong>{links.map(link => <button key={link} onClick={() => navigateFromHeader(title === "Stories" ? "/pages/mission" : `/collections/${menuAudience}`)}>{link}</button>)}</div>)}
        </div>
        <button className="mega-menu__feature" onClick={() => navigateFromHeader(`/collections/${menuAudience}`)} aria-label={menuAudience === "kids" ? "Explore the upcoming kids collection" : `Shop ${menuAudience}'s designs`}>
          {menuAudience !== "kids" && <img src={menuAudience === "men" ? "/assets/pangaia/category-tshirts.jpg" : "/assets/pangaia/category-activewear.jpg"} alt={`The Sacred ${menuAudience}'s edit`}/>}
          <span>{menuAudience === "kids" ? "A little something is on its way" : "Design of the month"} <Icon name="arrow" size={16}/></span>
        </button>
      </div>
    </header>
  </>;
}

function AccountLoginPanel({ open, onAuthenticated, market }) {
  const [phoneCountry, setPhoneCountry] = useState(market);
  const [method, setMethod] = useState("email");
  const [step, setStep] = useState("details");
  const [value, setValue] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useLayoutEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const { href } = window.location;
    const top = window.scrollY;
    return () => {
      // The phone keyboard or OTP autofocus can move the underlying page.
      if (window.location.href !== href) return;
      opener?.focus({ preventScroll: true });
      if (window.scrollY !== top) window.scrollTo({ top, behavior: "instant" });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setPhoneCountry(market);
    setMethod("email");
    setStep("details");
    setValue("");
    setCode("");
    setError("");
    setStatus("");
  }, [open, market]);

  const changeMethod = (nextMethod) => {
    setMethod(nextMethod);
    setValue("");
    setCode("");
    setError("");
    setStatus("");
    setStep("details");
  };

  const resendDeadlines = useRef(new Map());
  const codeInput = useRef(null);
  const [remaining, setRemaining] = useState(0);
  const destination = method === "email" ? value : `${phoneCountry.dial} ${value}`;
  const recipient = destination.replace(/\s/g, "").toLowerCase();
  const deadline = resendDeadlines.current.get(recipient) || 0;

  useEffect(() => {
    if (!open || step !== "code" || !deadline) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) {
        window.clearInterval(timer);
        resendDeadlines.current.delete(recipient);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, step, deadline, recipient]);

  const startCooldown = () => {
    const now = Date.now();
    const until = deadline > now ? deadline : now + resendDelay;
    resendDeadlines.current.set(recipient, until);
    setRemaining(Math.ceil((until - now) / 1000));
    setError("");
    setCode("");
  };

  const resendCode = () => {
    if (remaining > 0 || deadline > Date.now()) return;
    startCooldown();
    setStatus("Demo code ready. No message was sent.");
    codeInput.current?.focus();
  };

  const requestCode = (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }
    startCooldown();
    setStatus("");
    setStep("code");
  };

  const verifyCode = (event) => {
    event.preventDefault();
    if (code !== demoCode) {
      setError("Incorrect code. Try again.");
      codeInput.current?.select();
      return;
    }

    const normalizedValue = destination.trim();
    onAuthenticated({ method, value: normalizedValue });
  };

  return <div className="account-panel">
    {step === "details" ? <>
      <p className="account-panel__eyebrow">The Sacred account</p>
      <h3>Sign in or register.</h3>
      <p>Choose where you’d like to receive your one-time sign-in code.</p>
      <div className="account-method-tabs" role="tablist" aria-label="Sign-in method">
        <button type="button" role="tab" aria-selected={method === "email"} className={method === "email" ? "is-active" : ""} onClick={() => changeMethod("email")}>Email</button>
        <button type="button" role="tab" aria-selected={method === "whatsapp"} className={method === "whatsapp" ? "is-active" : ""} onClick={() => changeMethod("whatsapp")}>WhatsApp</button>
      </div>
      <form className="account-panel__form" onSubmit={requestCode} noValidate>
        <label htmlFor="drawer-account-value">{method === "email" ? "Email address" : "WhatsApp number"}</label>
        {method === "email" ? <input id="drawer-account-value" type="email" autoComplete="email" required value={value} onChange={(event) => setValue(event.target.value)} placeholder="you@example.com"/> : <div className="account-phone-field">
          <DialCodePicker value={phoneCountry} onChange={setPhoneCountry}/>
          <input id="drawer-account-value" type="tel" inputMode="numeric" autoComplete="tel-national"
            pattern={`(?:[ ]*[0-9]){7,${16-phoneCountry.dial.length}}[ ]*`} maxLength={18} required value={value}
            onChange={event => setValue(event.target.value.replace(/[^0-9 ]/g, ""))}
            placeholder={phoneCountry.code === "IN" ? "98765 43210" : "Phone number"}/>
        </div>}
        <button className="block-button" type="submit">Send one-time code <Icon name="arrow" size={15}/></button>
        <small>No password needed. This preview doesn’t send a real message or share your details.</small>
      </form>
    </> : <form className="account-panel__form account-code" onSubmit={verifyCode}>
      <div>
        <h3>Enter the 6-digit code we sent to <bdi>{destination.trim()}</bdi></h3>
        <div className="account-panel__destination">
          <span className="type-caption">Preview only. No message sent.</span>
          <button type="button" onClick={() => setStep("details")}>
            Change {method === "email" ? "email" : "number"}
          </button>
        </div>
      </div>
      <div>
        <input ref={codeInput} className="otp-input" id="drawer-account-code" aria-label="One-time code"
          aria-describedby={error ? "code-hint code-error" : "code-hint"} aria-invalid={Boolean(error)}
          type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}"
          required autoFocus value={code} placeholder="000000"
          onChange={event => { setCode(event.target.value.replace(/\D/g, "")); setError(""); setStatus(""); }}/>
        <div className="account-panel__actions">
          <small id="code-hint">Demo code <strong>{demoCode}</strong></small>
          <button type="button" disabled={remaining > 0} onClick={resendCode}>
            {remaining > 0 ? `Resend in 0:${String(remaining).padStart(2, "0")}` : "Resend code"}
          </button>
        </div>
        {error && <p className="account-form-error" id="code-error" role="alert">{error}</p>}
        {status && <p className="account-form-status" role="status">{status}</p>}
      </div>
      <button className="block-button" type="submit" disabled={code.length !== 6}>Verify and continue <Icon name="arrow" size={15}/></button>
    </form>}
  </div>;
}

export function SiteFooter({ navigate, openRegion, region, showNewsletter = true }) {
  const footerRoute = (title) => title === "Stories" ? "/pages/mission" : "/collections/all";
  return <footer className="site-footer">
    {showNewsletter && <section className="newsletter"><div className="newsletter__copy"><p>Want to enter The Sacred circle?</p><h2>New stories, considered objects and early access, sent thoughtfully.</h2></div><form onSubmit={e => e.preventDefault()}><input type="email" aria-label="Email" placeholder="Email address"/><button>Subscribe <Icon name="arrow" size={16}/></button></form></section>}
    <div className="footer-grid">
      {Object.entries(navGroups).map(([title, links]) => <div key={title}><strong>{title}</strong>{links.map((link) => <button key={link} onClick={() => navigate(footerRoute(title))}>{link}</button>)}</div>)}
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

export function GlobalDrawers({ account, drawer, setDrawer, navigate, cart, updateCart, savedItems, toggleSaved, onAuthenticated, region, setRegion }) {
  const close = () => setDrawer(null);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (!signedIn) return;
    const timer = window.setTimeout(() => setSignedIn(false), 2500);
    return () => window.clearTimeout(timer);
  }, [signedIn]);

  function finishSignIn(identity) {
    onAuthenticated(identity);
    close();
    setSignedIn(true);
  }

  const market = marketForRegion(region);
  const countries = markets.map(item => item.label);
  return <>
    <Drawer open={drawer === "menu"} side="left" title="Menu" onClose={close} wide>
      <div className="mobile-nav">
        <button className="text-button" onClick={() => setDrawer("country")}>{market.country} / {market.currency}</button>
        <div className="mobile-nav__primary">{["Women", "Men", "Kids"].map((item) => <button key={item} onClick={() => { close(); navigate(`/collections/${item.toLowerCase()}`); }}>{item}<Icon name="arrow" size={15}/></button>)}</div>
        {Object.entries(navGroups).map(([title, links]) => <details className="mobile-nav__group" key={title} open={title === "Shop"}><summary>{title}<Icon name="down" size={16}/></summary>{links.map(link => <button key={link} onClick={() => { close(); navigate(title === "Stories" ? "/pages/mission" : "/collections/all"); }}>{link}</button>)}</details>)}
        <button className="mobile-nav__community" onClick={() => { close(); navigate("/pages/community"); }}>Join community <Icon name="arrow" size={15}/></button>
      </div>
      <button className="drawer-feature" onClick={() => { close(); navigate("/collections/all"); }}><img src="/assets/pangaia/category-activewear.jpg" alt="The Sacred design of the month"/><span>Design of the month <Icon name="arrow" size={15}/></span></button>
    </Drawer>
    {showGlobalSearch && <Drawer open={drawer === "search"} side="right" title="Search" onClose={close} wide>
      <div className="search-panel"><label><Icon name="search"/><input autoFocus={drawer === "search"} placeholder="What are you looking for?"/></label><p>Popular searches</p>{["Heavyweight T-shirts", "Story editions", "Washed black", "Natural white"].map(x => <button key={x} onClick={() => { close(); navigate("/collections/all"); }}>{x}<Icon name="arrow" size={15}/></button>)}</div>
    </Drawer>}
    <Drawer open={drawer === "country"} side="right" title="Country / region" onClose={close}>
      <p className="drawer-intro">Choose a delivery country to see prices in its currency.</p>
      <div className="country-list">{countries.map((country) => <button key={country} className={region === country ? "selected" : ""} onClick={() => { setRegion(country); close(); }}>{country}<span>{region === country ? "✓" : ""}</span></button>)}</div>
    </Drawer>
    <div role="status" className="sign-in-notice">
      {signedIn && account && !drawer && <span><Check size={16} aria-hidden="true"/>You’re signed in</span>}
    </div>
    <Drawer open={drawer === "account"} side="right" title="Account" onClose={close}>
      <AccountLoginPanel market={market} open={drawer === "account"} onAuthenticated={finishSignIn}/>
    </Drawer>
    <Drawer open={drawer === "wishlist"} side="right" title={`Wishlist (${savedItems.length})`} onClose={close}>
      {savedItems.length === 0 ? <div className="empty-cart"><Icon name="bookmark" size={38}/><h3>Your wishlist is empty</h3><p>Bookmark a T-shirt to save it here.</p><button className="block-button" onClick={() => { close(); navigate("/collections/all"); }}>Explore the collection</button></div> : <div className="saved-lines">{savedItems.map((item) => <article key={item.id}><button className={`saved-thumb tone-${item.tone}`} onClick={() => { close(); navigate(`/products/${item.id}`); }}><img src={item.image} alt=""/></button><div><strong>{item.name}</strong><span>{market.format(unitPrice(item, market))}</span><button onClick={() => { close(); navigate(`/products/${item.id}`); }}>View item</button><button className="saved-remove" onClick={() => toggleSaved(item.id)}>Remove</button></div></article>)}</div>}
    </Drawer>
    <Drawer open={drawer === "checkout"} side="right" title="Checkout" onClose={close}>
      {(drawer === "checkout" || drawer === "cart") && cart.length > 0 &&
        <Checkout cart={cart} market={market} account={account} open={drawer === "checkout"}
          saveAddresses={addresses => onAuthenticated({ ...account, addresses })} setRegion={setRegion}
          goBack={() => setDrawer("cart")}/>}
    </Drawer>
    <Drawer open={drawer === "cart"} side="right" title={`Your cart (${cart.reduce((s, x) => s + x.qty, 0)})`} onClose={close}>
      {cart.length === 0 ? <div className="empty-cart"><Icon name="bag" size={38}/><h3>Your cart is empty</h3><p>Stories are waiting to be worn.</p><button className="block-button" onClick={() => { close(); navigate("/collections/all"); }}>Explore T-Shirts</button></div> : <div className="cart-lines"><div className="cart-lines__items">{cart.map(item => <article key={item.cartKey}><div className={`cart-thumb tone-${item.tone}`}><img src={item.image} alt=""/></div><div><strong>{item.name}</strong><small>{item.color} / {item.size || "M"}</small><span>{market.format(unitPrice(item, market))}</span><div className="quantity"><button onClick={() => updateCart(item.cartKey, -1)}>−</button><span>{item.qty}</span><button disabled={item.qty >= 99} onClick={() => updateCart(item.cartKey, 1)}>+</button></div></div></article>)}</div><div className="cart-checkout"><div className="cart-summary"><span>Subtotal</span><strong>{market.format(subtotal(cart, market))}</strong></div><button className="cart-continue" onClick={close}>Add more items</button><button className="block-button" onClick={() => setDrawer("checkout")}>Checkout</button><small>Review delivery and payment options at checkout.</small></div></div>}
    </Drawer>
  </>;
}

