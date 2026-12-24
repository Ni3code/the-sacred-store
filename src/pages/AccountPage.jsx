import { useContext, useRef, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { MarketContext } from "../components/commerce/MarketPrice";
import { markets } from "../data/markets";
import { OptionPicker } from "../design-system/OptionPicker";
import { Orders } from "../components/account/Orders";
import { Addresses } from "../components/account/Addresses";
import { SavedItems } from "../components/account/SavedItems";
import { PicturePicker, ProfilePicture } from "../components/account/ProfilePicture";
import { AccountBreadcrumbs, AccountOverview } from "../components/account/AccountOverview";
import { sampleAddresses } from "../data/accountPreview";

const countries = markets.map(({ country, flag }) => ({ value: country, label: country, flag }));

function AccountDetails({ account, update }) {
  const [saved, setSaved] = useState(false);
  const market = useContext(MarketContext);
  const [country, setCountry] = useState(account.country ?? market.country);
  const emailLogin = account.method === "email";
  return <form className="profile-form" onChange={() => setSaved(false)} onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    update({ name: data.get("name").trim(), contact: data.get("contact").trim(), country });
    setSaved(true);
  }}>
    <h2>Account details</h2>
    <PicturePicker picture={account.picture} onChange={picture => update({ picture })}/>
    <label>Full name<input name="name" autoComplete="name" required pattern=".*\S.*" defaultValue={account.name}/></label>
    <div className="profile-country">
      <span>Country or region</span>
      <OptionPicker className="country-picker" label={`Country or region, ${country}`} listLabel="Country or region"
        options={countries} value={country} onChange={value => { setCountry(value); setSaved(false); }}
        renderOption={item => <><span aria-hidden="true">{item.flag}</span>{item.label}</>}/>
    </div>
    <label>{emailLogin ? "Sign-in email" : "Sign-in number"}<input value={account.value} readOnly/></label>
    <label>{emailLogin ? "Phone number" : "Email address"} (optional)
      <input type={emailLogin ? "tel" : "email"} autoComplete={emailLogin ? "tel" : "email"} name="contact" defaultValue={account.contact}/>
    </label>
    <small className="profile-wide">Preview only. Changes stay in this browser until you sign out.</small>
    <div className="profile-actions profile-wide"><button className="block-button">Save changes</button>{saved && <span role="status">Changes saved</span>}</div>
  </form>;
}

function Preferences({ account, update, openRegion }) {
  const market = useContext(MarketContext);
  return <section className="profile-stack profile-settings">
    <h2>Settings</h2>
    <button className="profile-shortcut" onClick={openRegion}><span>Country and currency<small>{market.label}</small></span><ChevronRight size={18}/></button>
    <label className="profile-shortcut">New collection notifications<input type="checkbox" checked={!!account.notify} onChange={event => update({ notify: event.target.checked })}/></label>
    <small>Notification preferences are saved for this preview only. No messages will be sent.</small>
  </section>;
}

export function AccountPage({ account, setAccount, onSignOut, onOpenLogin, openRegion, savedItems, cartCount, onOpenCart, ...actions }) {
  const [tab, setTab] = useState("Overview");
  const greeting = useRef(null);
  if (!account) return <main className="account-page">
    <div className="breadcrumbs"><span>The Sacred</span><span>·</span><span>Account</span></div>
    <section className="account-signed-out">
      <p>Your Sacred account</p>
      <h1>Stories, orders and support in one place.</h1>
      <span>Sign in securely with a one-time code sent to your email or WhatsApp number.</span>
      <button className="block-button" onClick={onOpenLogin}>Sign in or register <ArrowRight size={16}/></button>
    </section>
  </main>;

  const update = changes => setAccount({ ...account, ...changes });
  const addresses = account.addresses ?? sampleAddresses;

  function select(label) {
    setTab(label);
    greeting.current.focus({ preventScroll: true });
    greeting.current.scrollIntoView({ block: "nearest" });
  }

  return <main className="account-page profile">
    <div className="profile-line">
      <div className="profile-title">
        <ProfilePicture picture={account.picture}/>
        <h1 tabIndex={-1} ref={greeting}>{account.name?.trim() ? <><span>Hello,</span> {account.name.trim()}</> : "Welcome back"}</h1>
      </div>
      <button className="profile-link signout" onClick={() => { setTab("Overview"); onSignOut(); }}>Sign out</button>
    </div>
    {tab !== "Overview" && <AccountBreadcrumbs section={tab} onBack={() => select("Overview")}/>}
    {tab === "Overview" && <AccountOverview cartCount={cartCount} savedCount={savedItems.length}
      addressCount={addresses.length} onSelect={select} onOpenCart={onOpenCart}/>}
    {tab === "Orders" && <Orders/>}
    {tab === "Wishlist" && <SavedItems items={savedItems} {...actions}/>}
    {tab === "Account details" && <AccountDetails account={account} update={update}/>}
    {tab === "Delivery addresses" && <Addresses addresses={addresses} update={update}/>}
    {tab === "Settings" && <Preferences account={account} update={update} openRegion={openRegion}/>}
  </main>;
}
