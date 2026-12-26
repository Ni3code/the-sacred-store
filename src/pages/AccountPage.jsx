import { useContext, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { MarketContext } from "../components/commerce/MarketPrice";
import { markets } from "../data/markets";
import { OptionPicker } from "../design-system/OptionPicker";
import { Orders } from "../components/account/Orders";
import { Addresses } from "../components/account/Addresses";
import { SavedItems } from "../components/account/SavedItems";
import { PicturePicker, ProfilePicture } from "../components/account/ProfilePicture";
import { AccountBreadcrumbs, AccountOverview } from "../components/account/AccountOverview";
import { useOrderHistory } from "../components/account/useOrderHistory";

const countries = markets.map(({ country, flag }) => ({ value: country, label: country, flag }));

function AccountDetails({ account, update }) {
  const [saved, setSaved] = useState(false);
  const market = useContext(MarketContext);
  const [country, setCountry] = useState(account.country ?? market.country);
  const emailLogin = account.method === "email";
  return <form className="profile-form" onChange={() => setSaved(false)} onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get("email").trim();
    const phone = data.get("phone").trim();
    update({ name: data.get("name").trim(), country, method: email ? "email" : "whatsapp",
      value: email || phone, contact: email ? phone : "" });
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
    <label>Email address (optional)
      <input type="email" autoComplete="email" name="email" defaultValue={emailLogin ? account.value : account.contact}/>
    </label>
    <label>Phone number with country code (optional)
      <input type="tel" autoComplete="tel" name="phone" pattern="[+][1-9][0-9]{6,14}" defaultValue={emailLogin ? account.contact : account.value?.replace(/\s/g, "")}/>
    </label>
    <small className="profile-wide">Your profile is saved in this browser only.</small>
    <div className="profile-actions profile-wide"><button className="block-button">Save changes</button>{saved && <span role="status">Changes saved</span>}</div>
  </form>;
}

function Preferences({ openRegion }) {
  const market = useContext(MarketContext);
  return <section className="profile-stack profile-settings">
    <h2>Settings</h2>
    <button className="profile-shortcut" onClick={openRegion}><span>Country and currency<small>{market.label}</small></span><ChevronRight size={18}/></button>
  </section>;
}

export function AccountPage({ account, setAccount, onClearProfile, openRegion, savedItems, cartCount, onOpenCart, ...actions }) {
  const [tab, setTab] = useState("Overview");
  const greeting = useRef(null);
  const history = useOrderHistory();
  const update = changes => setAccount({ ...account, ...changes });
  const addresses = account.addresses ?? [];

  function select(label) {
    setTab(label);
    greeting.current.focus({ preventScroll: true });
    greeting.current.scrollIntoView({ block: "nearest" });
  }

  return <main className="account-page profile">
    <div className="profile-line">
      <div className="profile-title">
        <ProfilePicture picture={account.picture}/>
        <h1 tabIndex={-1} ref={greeting}>{account.name?.trim() ? <><span>Hello,</span> {account.name.trim()}</> : "My account"}</h1>
      </div>
      <button className="profile-link signout" onClick={async () => {
        if (!window.confirm("Clear this browser’s profile, addresses and access to previous orders?")) return;
        try {
          const response = await fetch("/api/orders", { method:"DELETE" });
          if (!response.ok) throw new Error();
        } catch {
          window.alert("Order access could not be cleared. Clear site data in your browser to remove it.");
        }
        onClearProfile();
      }}>Clear local profile</button>
    </div>
    {tab !== "Overview" && <AccountBreadcrumbs section={tab} onBack={() => select("Overview")}/>}
    {tab === "Overview" && <AccountOverview history={history} cartCount={cartCount} savedCount={savedItems.length}
      addressCount={addresses.length} onSelect={select} onOpenCart={onOpenCart}/>}
    {tab === "Orders" && <Orders history={history} navigate={actions.navigate}/>}
    {tab === "Wishlist" && <SavedItems items={savedItems} {...actions}/>}
    {tab === "Account details" && <AccountDetails account={account} update={update}/>}
    {tab === "Delivery addresses" && <Addresses addresses={addresses} update={update}/>}
    {tab === "Settings" && <Preferences openRegion={openRegion}/>}
  </main>;
}
