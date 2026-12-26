import { Activity, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { SiteFooter, SiteHeader, GlobalDrawers } from "./components/layout/SiteChrome";
import { menuFeatures } from "./data/catalog";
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
import { PaymentResult, ReceiptPage } from "./components/commerce/Checkout";
import { MarketContext } from "./components/commerce/MarketPrice";
import { marketForRegion, markets } from "./data/markets";
import { savedAddresses } from "./data/addressValidation";
import { useWishlist } from "./components/commerce/useWishlist";
import { store, useMedusa } from "./components/commerce/useMedusa";

function currentRoute() {
  const path = window.location.pathname;
  return path === "/collections/special-chhatrapati-edition" ? "/collections/chhatrapati-edition" : path;
}

function readAccount() {
  try {
    const saved = localStorage.getItem("the-sacred-profile") ?? localStorage.getItem("the-sacred-demo-account");
    if (!saved) return {};
    const profile = JSON.parse(saved);
    return { ...profile, addresses: savedAddresses(profile.addresses) };
  } catch {
    return {};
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
  const [viewingAccount, setViewingAccount] = useState(() => currentRoute() === "/account");
  const [drawer, setDrawer] = useState(null);
  const [region, setRegionState] = useState(readRegion);
  const commerce = useMedusa(marketForRegion(region));
  const cart = commerce.lines;
  const catalog = commerce.products;
  const features = useMemo(() => menuFeatures(catalog), [catalog]);
  const [savedIds, setSavedIds] = useState(readSavedItems);
  const [communityMember] = useState(readCommunityMembership);

  // Keep the shopping page mounted while the shopper visits their account.
  function showPage(path) {
    setViewingAccount(path === "/account");
    if (path !== "/account") setRoute(path);
    setDrawer(null);
  }

  useEffect(() => {
    // Let the browser restore scroll against the destination page's height.
    const onPop = () => flushSync(() => showPage(currentRoute()));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => { document.body.classList.toggle("no-scroll", Boolean(drawer)); }, [drawer]);


  useEffect(() => {
    try { window.localStorage.setItem("the-sacred-saved-items", JSON.stringify(savedIds)); }
    catch { /* Saved items remain available for this visit. */ }
  }, [savedIds]);


  const setAccount = (nextAccount) => {
    setAccountState(nextAccount ?? {});
    try {
      localStorage.setItem("the-sacred-profile", JSON.stringify(nextAccount ?? {}));
      localStorage.removeItem("the-sacred-demo-account");
    } catch {
      // The profile still works for this visit when browser storage is unavailable.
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

  const clearProfile = () => {
    setAccount(null);
    if (window.history.state?.fromStore) {
      window.history.back();
    } else {
      window.history.replaceState({}, "", "/");
      showPage("/");
    }
  };

  const addToCart = product => {
    setDrawer("cart");
    return commerce.add(product);
  };
  const updateCart = commerce.change;
  const wishlist = useWishlist(store, savedIds, setSavedIds);
  const toggleSaved = wishlist.toggle;
  const cartCount = useMemo(() => cart.reduce((sum,item)=>sum+item.qty,0), [cart]);
  const savedItems = useMemo(() => catalog.filter((product) => savedIds.includes(product.id)), [savedIds, catalog]);
  const isHome = !viewingAccount && route === "/";
  if (route === "/design-system" || route === "/design-system/components") return <ComponentSystemPage products={catalog} navigate={navigate}/>;
  if (route === "/design-system/colors") return <ColorSystemPage navigate={navigate}/>;
  if (route === "/design-system/typography") return <TypographySystemPage navigate={navigate}/>;
  if (route === "/design-system/elevation") return <ElevationSystemPage navigate={navigate}/>;
  if (route === "/design-system/icons") return <IconSystemPage navigate={navigate}/>;
  let page = <HomePage commerce={commerce} navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved} communityMember={communityMember}/>;
  if (route.startsWith("/collections")) page = <CollectionPage commerce={commerce} key={route} collectionKey={route.split("/")[2] || "all"} navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved}/>;
  if (route.startsWith("/products/")) page = <ProductPage commerce={commerce} key={route} id={route.split("/").pop()} navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved}/>;
  if (route.startsWith("/pages/")) page = <MissionPage navigate={navigate}/>;
  if (route === "/pages/community") page = <CommunityPage navigate={navigate}/>;
  if (route === "/pages/privacy") page = <PolicyPage type="privacy" navigate={navigate}/>;
  if (route === "/pages/terms") page = <PolicyPage type="terms" navigate={navigate}/>;
  if (route.startsWith("/receipt/")) page = <ReceiptPage key={route} token={route.split("/")[2]}/>;
  if (route.startsWith("/payment/")) page = <PaymentResult key={route} id={route.split("/")[2]} navigate={navigate}/>;

  return <MarketContext.Provider value={marketForRegion(region)}><div className="app-shell">
    <SiteHeader features={features} route={route} collections={commerce.collections} home={isHome} drawer={drawer} setDrawer={setDrawer} navigate={navigate} cartCount={cartCount} savedCount={savedItems.length} region={region}/>
    {wishlist.error && <p role="alert" className="wishlist-error">{wishlist.error} <button onClick={wishlist.refresh}>Refresh wishlist</button></p>}
    <Activity mode={viewingAccount ? "hidden" : "visible"}>{page}</Activity>
    {viewingAccount && <AccountPage account={account} setAccount={setAccount} savedItems={savedItems}
      cartCount={cartCount} onOpenCart={() => setDrawer("cart")}
      toggleSaved={toggleSaved} navigate={navigate} addToCart={addToCart} openRegion={() => setDrawer("country")} onClearProfile={clearProfile}/>}
    <SiteFooter collections={commerce.collections} navigate={navigate} openRegion={() => setDrawer("country")} region={region}/>
    <GlobalDrawers feature={features.all} commerce={commerce} account={account} drawer={drawer} setDrawer={setDrawer} navigate={navigate} cart={cart} updateCart={updateCart} savedItems={savedItems} toggleSaved={toggleSaved} setProfile={setAccount} region={region} setRegion={setRegion}/>
  </div></MarketContext.Provider>;
}
