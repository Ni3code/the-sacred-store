import { Activity, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { SiteFooter, SiteHeader, GlobalDrawers } from "./components/layout/SiteChrome";
import { HomePage } from "./pages/HomePage";
import { CollectionPage } from "./pages/CollectionPage";
import { ProductPage } from "./pages/ProductPage";
import { MissionPage } from "./pages/MissionPage";
import { CommunityPage } from "./pages/CommunityPage";
import { AccountPage } from "./pages/AccountPage";
import { PolicyPage } from "./pages/PolicyPage";
import { ColorSystemPage } from "./pages/ColorSystemPage";
import { TypographySystemPage } from "./pages/TypographySystemPage";
import { ElevationSystemPage } from "./pages/ElevationSystemPage";
import { IconSystemPage } from "./pages/IconSystemPage";
import { ComponentSystemPage } from "./pages/ComponentSystemPage";
import { ConfirmationPreview, PaymentResult, ReceiptPage } from "./components/commerce/Checkout";
import { MarketContext } from "./components/commerce/MarketPrice";
import { marketForRegion, markets } from "./data/markets";
import { orderLines, resolveCart } from "./data/orders";
import { products } from "./data/catalog";

function currentRoute() { return window.location.pathname || "/"; }

function readCart() {
  try { return resolveCart(JSON.parse(window.localStorage.getItem("the-sacred-cart") || "[]")); }
  catch { return []; }
}

function readAccount() {
  try {
    const saved = window.localStorage.getItem("the-sacred-demo-account");
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return { method: "email", value: saved };
    }
  } catch {
    return null;
  }
}

function readRegion() {
  try { return marketForRegion(window.localStorage.getItem("the-sacred-region")).label; }
  catch { return markets[0].label; }
}

function readSavedItems() {
  try {
    const saved = JSON.parse(window.localStorage.getItem("the-sacred-saved-items") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function readCommunityMembership() {
  try { return window.localStorage.getItem("the-sacred-community-member") === "true"; }
  catch { return false; }
}

export function App() {
  const [account, setAccountState] = useState(readAccount);
  const [route, setRoute] = useState(() => currentRoute() === "/account" ? "/" : currentRoute());
  const [viewingAccount, setViewingAccount] = useState(() => currentRoute() === "/account" && Boolean(account));
  const [drawer, setDrawer] = useState(null);
  const [cart, setCart] = useState(readCart);
  const [region, setRegionState] = useState(readRegion);
  const [savedIds, setSavedIds] = useState(readSavedItems);
  const [communityMember] = useState(readCommunityMembership);

  // Keep the shopping page mounted while the shopper visits their account.
  function showPage(path) {
    const needsLogin = path === "/account" && !account;
    if (needsLogin) {
      window.history.replaceState({}, "", "/");
      path = "/";
    }
    setViewingAccount(path === "/account");
    if (path !== "/account") setRoute(path);
    setDrawer(needsLogin ? "account" : null);
  }

  useEffect(() => {
    // Let the browser restore scroll against the destination page's height.
    const onPop = () => flushSync(() => showPage(currentRoute()));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [account]);

  useEffect(() => { document.body.classList.toggle("no-scroll", Boolean(drawer)); }, [drawer]);

  useEffect(() => {
    if (currentRoute() === "/account" && !account) showPage("/account");
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem("the-sacred-saved-items", JSON.stringify(savedIds)); }
    catch { /* Saved items remain available for this visit. */ }
  }, [savedIds]);

  useEffect(() => {
    try { window.localStorage.setItem("the-sacred-cart", JSON.stringify(orderLines(cart))); }
    catch { /* The bag remains available in memory. */ }
  }, [cart]);

  const setAccount = (nextAccount) => {
    setAccountState(nextAccount);
    try {
      if (nextAccount) window.localStorage.setItem("the-sacred-demo-account", JSON.stringify(nextAccount));
      else window.localStorage.removeItem("the-sacred-demo-account");
    } catch {
      // The preview still works for this visit when browser storage is unavailable.
    }
  };

  const setRegion = (nextRegion) => {
    setRegionState(nextRegion);
    try { window.localStorage.setItem("the-sacred-region", nextRegion); }
    catch { /* The region still updates for this visit. */ }
  };

  const navigate = (path) => {
    if (path === "/account" && viewingAccount) return;
    window.history.pushState(path === "/account" ? { fromStore: true } : {}, "", path);
    showPage(path);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const signOut = () => {
    setAccount(null);
    if (window.history.state?.fromStore) {
      window.history.back();
    } else {
      window.history.replaceState({}, "", "/");
      showPage("/");
    }
  };

  const addToCart = product => {
    setCart(items => {
      const size = product.size || "M";
      const selectedVariant = product.selectedVariant || "default";
      const cartKey = `${product.id}-${selectedVariant}-${size}`;
      const found = items.find(item => item.cartKey === cartKey);
      return found ? items.map(item => item === found ? {...item, qty:Math.min(99, item.qty+1)} : item) : [...items, {...product, size, selectedVariant, cartKey, qty:1}];
    });
    setDrawer("cart");
  };

  const updateCart = (cartKey, delta) => setCart(items => items.map(item => item.cartKey === cartKey ? {...item, qty:Math.min(99, item.qty+delta)} : item).filter(item => item.qty > 0));
  const toggleSaved = (id) => setSavedIds((items) => items.includes(id) ? items.filter((itemId) => itemId !== id) : [...items, id]);
  const cartCount = useMemo(() => cart.reduce((sum,item)=>sum+item.qty,0), [cart]);
  const savedItems = useMemo(() => products.filter((product) => savedIds.includes(product.id)), [savedIds]);
  const isHome = !viewingAccount && route === "/";
  if (route === "/design-system" || route === "/design-system/components") return <ComponentSystemPage navigate={navigate}/>;
  if (route === "/design-system/colors") return <ColorSystemPage navigate={navigate}/>;
  if (route === "/design-system/typography") return <TypographySystemPage navigate={navigate}/>;
  if (route === "/design-system/elevation") return <ElevationSystemPage navigate={navigate}/>;
  if (route === "/design-system/icons") return <IconSystemPage navigate={navigate}/>;
  let page = <HomePage navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved} communityMember={communityMember}/>;
  if (route.startsWith("/collections")) page = <CollectionPage key={route} collectionKey={route.split("/").pop()} navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved}/>;
  if (route.startsWith("/products/")) page = <ProductPage id={route.split("/").pop()} navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved}/>;
  if (route.startsWith("/pages/")) page = <MissionPage navigate={navigate}/>;
  if (route === "/pages/community") page = <CommunityPage navigate={navigate}/>;
  if (route === "/pages/privacy") page = <PolicyPage type="privacy" navigate={navigate}/>;
  if (route === "/pages/terms") page = <PolicyPage type="terms" navigate={navigate}/>;
  if (import.meta.env.DEV && route === "/design-system/checkout-confirmation") page = <ConfirmationPreview/>;
  if (route.startsWith("/receipt/")) page = <ReceiptPage key={route} token={route.split("/")[2]}/>;
  if (route.startsWith("/payment/")) page = <PaymentResult key={route} id={route.split("/")[2]} navigate={navigate} setCart={setCart}/>;

  return <MarketContext.Provider value={marketForRegion(region)}><div className="app-shell">
    <SiteHeader home={isHome} drawer={drawer} setDrawer={setDrawer} navigate={navigate} cartCount={cartCount} savedCount={savedIds.length} account={account} region={region}/>
    <Activity mode={viewingAccount ? "hidden" : "visible"}>{page}</Activity>
    {viewingAccount && <AccountPage account={account} setAccount={setAccount} savedItems={savedItems}
      cartCount={cartCount} onOpenCart={() => setDrawer("cart")}
      toggleSaved={toggleSaved} navigate={navigate} addToCart={addToCart} openRegion={() => setDrawer("country")} onSignOut={signOut} onOpenLogin={() => setDrawer("account")}/>}
    <SiteFooter showNewsletter={viewingAccount || route !== "/pages/community"} navigate={navigate} openRegion={() => setDrawer("country")} region={region}/>
    <GlobalDrawers account={account} drawer={drawer} setDrawer={setDrawer} navigate={navigate} cart={cart} updateCart={updateCart} savedItems={savedItems} toggleSaved={toggleSaved} onAuthenticated={setAccount} region={region} setRegion={setRegion}/>
  </div></MarketContext.Provider>;
}
