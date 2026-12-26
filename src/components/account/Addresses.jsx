import { useContext, useId, useRef, useState } from "react";
import { Check, ChevronDown, CircleAlert, Plus } from "lucide-react";
import { addressErrors } from "../../data/addressValidation";
import { markets } from "../../data/markets";
import { MarketContext } from "../commerce/MarketPrice";

const types = ["Home", "Work", "Other"];

const indianRegions = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
  "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra",
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
];

function localNumber(value, dial) {
  const number = value.trimStart().replace(/^00(?=[1-9])/, "+");
  return number.startsWith(dial) ? number.slice(dial.length).trimStart() : number;
}

export function AddressForm({ address, isDefault, save, cancel, checkout = false, canSave = false, fixedCountry = false }) {
  const market = useContext(MarketContext);
  const phoneHint = useId();
  const [country, setCountry] = useState(address?.country ?? market.country);
  const dial = (markets.find(item => item.country === country) ?? market).dial;
  const [phone, setPhone] = useState(() => localNumber(address?.phone ?? "", dial));
  const [type, setType] = useState(!address ? "Home" : types.includes(address.label) ? address.label : "Other");
  const [customName, setCustomName] = useState(address && type === "Other" && address.label !== "Other" ? address.label : "");
  const [errors, setErrors] = useState({});
  function fieldProps(name) {
    const message = errors[name] ? phoneHint + "-" + name : undefined;
    return {
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": [message, name === "phone" && phoneHint].filter(Boolean).join(" ") || undefined,
    };
  }
  function issue(name) {
    return errors[name] && <small className="address-error" id={phoneHint + "-" + name} role="alert">
      <CircleAlert size={14} aria-hidden="true"/>{errors[name]}
    </small>;
  }
  function validate(event) {
    const { name } = event.target;
    if (!name) return;
    if (name === "country") {
      setErrors(previous => ({ name:previous.name, city:previous.city }));
      return;
    }
    if (event.type !== "blur" && !errors[name] && !errors.building) return;
    const next = addressErrors(Object.fromEntries(new FormData(event.currentTarget)));
    setErrors(previous => {
      const visible = Object.keys(previous).filter(key => previous[key]);
      if (event.type === "blur") visible.push(name);
      return Object.fromEntries(visible.map(field => [field, next[field]]));
    });
  }

  function submit(event) {
    event.preventDefault();
    const { makeDefault, remember, ...values } = Object.fromEntries(new FormData(event.currentTarget));
    const next = addressErrors(values);
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      const control = event.currentTarget.elements.namedItem(first);
      control.focus({preventScroll:true});
      control.scrollIntoView({block:"center", behavior:"instant"});
      return;
    }
    for (const field of Object.keys(values)) values[field] = values[field].trim();
    values.phone = `${dial} ${values.phone}`;
    if (type === "Other") values.label = customName.trim() || "Other";
    save(values, isDefault || !!makeDefault, !!remember);
  }
  const india = country === "India";
  const optionalRegion = ["United Kingdom", "Singapore"].includes(country);
  const optionalPostal = country === "United Arab Emirates";
  // Previously saved addresses stored the entire first line in street.
  const [firstLine, ...rest] = (address?.street || "").split(", ");
  const legacy = address && address.building === undefined;
  return <form className="profile-form address-form" id={checkout ? "checkout-address" : undefined}
    noValidate onBlur={validate} onChange={validate} onSubmit={submit}>
    <h2>{address ? "Edit delivery address" : "Add delivery address"}</h2>
    <label>Country or region
      <span className="profile-select">
        <select name="country" autoComplete="country-name" value={country} onChange={event => setCountry(event.target.value)}>
          {(fixedCountry ? [market] : markets).map(market => <option key={market.code} value={market.country}>{market.flag}  {market.country}</option>)}
        </select>
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true"/>
      </span>
    </label>
    <label>Full name (first and last name)
      <input {...fieldProps("name")} maxLength={180} required pattern=".*\S.*" autoComplete="name" defaultValue={address?.name}/>
      {issue("name")}
    </label>
    <label>Mobile number
      <span className="address-phone">
        <span aria-hidden="true">{dial}</span>
        <input {...fieldProps("phone")} type="tel" autoComplete="tel-national" required
          value={phone}
          onChange={event => setPhone(localNumber(event.target.value, dial))}
          pattern="(?=(?:\D*\d){7,15}\D*$)[0-9 .\(\)\-]+" title="Enter your mobile number without the country code"/>
      </span>
      {issue("phone")}
      <small id={phoneHint}><span className="sr-only">Country code {dial}. </span>The courier may call you about your delivery.</small>
    </label>
    <label>{india ? "PIN code" : "Postal code"}{optionalPostal && " (optional)"}
      <input {...fieldProps("postal")} maxLength={20} required={!optionalPostal} pattern={india ? "[1-9][0-9]{5}" : ".*\S.*"}
        inputMode={india ? "numeric" : "text"} placeholder={india ? "6-digit PIN code" : undefined}
        autoComplete="postal-code" defaultValue={address?.postal}/>
      {issue("postal")}
    </label>
    <label>{india ? "Flat, house number, building, company or apartment" : "Street address"}
      <input {...fieldProps("building")} required pattern=".*\S.*" autoComplete="address-line1" defaultValue={legacy ? firstLine : address?.building}/>
      {issue("building")}
    </label>
    <label>{india ? "Area, street, sector or village" : "Apartment, suite or unit (optional)"}
      <input {...fieldProps("street")} required={india} pattern=".*\S.*" autoComplete="address-line2" defaultValue={legacy ? rest.join(", ") : address?.street}/>
      {issue("street")}
    </label>
    <label>Landmark (optional)
      <input name="landmark" placeholder="e.g. Near Apollo Hospital" defaultValue={address?.landmark}/>
    </label>
    <div className="address-locality">
      <label>Town or city<input {...fieldProps("city")} maxLength={180} required pattern=".*\S.*" autoComplete="address-level2" defaultValue={address?.city}/>
      {issue("city")}</label>
      <label>{india ? "State" : "State or region"}{optionalRegion && " (optional)"}
        {india ? <span className="profile-select">
          <select {...fieldProps("state")} autoComplete="address-level1" required defaultValue={address?.country === country ? address.state : ""}>
            <option value="" disabled>Choose a state</option>
            {indianRegions.map(region => <option key={region}>{region}</option>)}
          </select>
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true"/>
        </span> : <input key={country} {...fieldProps("state")} maxLength={180} pattern=".*\S.*" required={!optionalRegion} autoComplete="address-level1"
          defaultValue={address?.country === country ? address.state : ""}/>}
        {issue("state")}
      </label>
    </div>
    <fieldset className="address-type">
      <legend>Address type</legend>
      {types.map(option => <label key={option}>
        <input type="radio" name="label" value={option} checked={type === option} onChange={() => setType(option)}/>
        {option}
      </label>)}
    </fieldset>
    {type === "Other" && <label>Address name (optional)
      <input placeholder="e.g. Studio" value={customName} maxLength={40} onChange={event => setCustomName(event.target.value)}/>
    </label>}
    {checkout && canSave && <label className="address-default">
      <input type="checkbox" name="remember"/>Save to my delivery addresses
    </label>}
    {!checkout && <><label className="address-default">
      <input type="checkbox" name="makeDefault" disabled={isDefault} defaultChecked={isDefault}/>
      Make this my default address
    </label>
    <small className="profile-wide">Your addresses are saved in this browser only.</small>
    <div className="profile-actions profile-wide">
      <button className="block-button">{address ? "Save changes" : "Add address"}</button>
      <button type="button" className="profile-link" onClick={cancel}>Cancel</button>
    </div></>}
  </form>;
}

export function Addresses({ addresses, update }) {
  const [editing, setEditing] = useState(null);
  const start = useRef(null);
  function showEditor(index) {
    setEditing(index);
    if (start.current.getBoundingClientRect().top < 60) {
      start.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  const [removing, setRemoving] = useState(null);
  return <section ref={start} className="address-book">
    {editing !== null ? <AddressForm address={addresses[editing]} isDefault={editing === 0} cancel={() => showEditor(null)}
    save={(address, makeDefault) => {
      const next = [...addresses];
      next[editing] = address;
      if (makeDefault && editing > 0) {
        next.splice(editing, 1);
        next.unshift(address);
      }
      update({ addresses: next });
      showEditor(null);
    }}/> : <>
    <div className="profile-line">
      <h2>Delivery addresses</h2>
      <button className="block-button address-add" onClick={() => { setRemoving(null); showEditor(addresses.length); }}><Plus size={16} aria-hidden="true"/>Add address</button>
    </div>
    {!addresses.length && <p className="profile-stack">You haven’t added a delivery address yet.</p>}
    <div className="profile-addresses">
      {addresses.map((address, index) => <article className="profile-address" aria-labelledby={`address-${index}`} key={index}>
        <h3 id={`address-${index}`}>{address.label}{index === 0 && <small className="address-default-tag"><Check size={14} aria-hidden/>Default</small>}</h3>
        <p><strong>{address.name}</strong><br/>{[address.building, address.street].filter(Boolean).join(", ")}<br/>
          {address.landmark && <>{address.landmark}<br/></>}{[address.city, address.state].filter(Boolean).join(", ")} {address.postal}, {address.country}<br/>{address.phone}</p>
        {removing === index ? <div className="profile-actions">
          Remove this address?
          <button className="profile-link" onClick={() => { update({ addresses: addresses.filter(item => item !== address) }); setRemoving(null); }}>Yes, remove</button>
          <button className="profile-link" onClick={() => setRemoving(null)}>Cancel</button>
        </div> : <div className="profile-actions">
          <button className="profile-link primary-link" onClick={() => { setRemoving(null); showEditor(index); }}>Edit</button>
          <button className="profile-link" onClick={() => setRemoving(index)}>Remove</button>
          {index > 0 && <button className="profile-link primary-link address-set-default" onClick={() => {
            update({ addresses: [address, ...addresses.filter(item => item !== address)] });
            setRemoving(null);
          }}>Set as default</button>}
        </div>}
      </article>)}
    </div>
    </>}
  </section>;
}
