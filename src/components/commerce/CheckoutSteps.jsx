import { Check, ChevronDown, MapPin, Plus, Truck } from "lucide-react";
import { markets, unitPrice } from "../../data/markets";
import { sampleAddresses } from "../../data/accountPreview";

const steps = ["Delivery", "Payment"];

export function Progress({ step }) {
  return <ol className="checkout-progress" aria-label="Checkout steps">
    {steps.map((name, index) => <li key={name} data-complete={index < step || undefined} aria-current={index === step ? "step" : undefined}>
      <div className="checkout-stage">
        <span>{index < step ? <><Check size={15}/><i className="sr-only">Completed</i></> : index + 1}</span>{name}
      </div>
    </li>)}
  </ol>;
}

function Address({ address, isDefault, flag }) {
  const sample = sampleAddresses.some(a => a.phone === address.phone);
  return <div className="checkout-address">
    <div>{address.name}
      {isDefault && <span className="address-default-tag"><Check size={13}/>Default</span>}
    </div>
    <p>{[address.building, address.street].filter(Boolean).join(", ")}<br/>
      {address.landmark && <>{address.landmark}<br/></>}
      {[address.city, address.state].filter(Boolean).join(", ")} {address.postal}<br/>
      {flag && <span aria-hidden>{flag}  </span>}{address.country} · {address.phone}
    </p>
    {sample && !flag && <small>Sample address</small>}
  </div>;
}

export function Delivery({ market, setRegion, addresses, selected, select, add, defaultAddress, expanded, toggle, busy }) {
  return <>
    <div className="checkout-row">
      <h2>Delivery address</h2>
      {selected && <button className="checkout-link" disabled={busy} aria-expanded={expanded}
        onClick={toggle}>{expanded ? "Done" : "Change"}</button>}
    </div>
    {selected && !expanded ? <div className="checkout-summary">
      <h3><MapPin size={17}/>{selected.label}
        {sampleAddresses.some(a => a.phone === selected.phone) && <small>Sample address</small>}
      </h3>
      <Address address={selected} isDefault={selected === defaultAddress} flag={market.flag}/>
    </div> : <>
    <div className="profile-form">
      <label>Country or region
        <span className="profile-select">
          <select disabled={busy} value={market.label} onChange={e => setRegion(e.target.value)}>
            {markets.map(m => <option key={m.code} value={m.label}>{m.flag}  {m.label}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden/>
        </span>
      </label>
    </div>
    {selected && <button className="checkout-link" disabled={busy} onClick={add}><Plus size={17}/>Add address</button>}
    {addresses.length ? <div className="checkout-options" role="radiogroup" aria-label="Delivery address">
      {addresses.map((a, i) => <label key={i} className="checkout-option">
        <input type="radio" disabled={busy} name="delivery" checked={selected === a} onChange={() => select(a)}/>
        <div><div className="checkout-label">{a.label}</div>
          <Address address={a} isDefault={a === defaultAddress}/>
        </div>
      </label>)}
    </div> : <div className="checkout-empty">
      <MapPin size={26} strokeWidth={1.5} aria-hidden/>
      <p>Add an address for delivery to {market.country}.</p>
    </div>}
    </>}
  </>;
}

export function BagItems({ editCart, cart, market, busy }) {
  return <section className="checkout-items" aria-label="Items in your bag">
      <div className="checkout-row">
        <h3>Items ({cart.reduce((sum,item) => sum + item.qty,0)})</h3>
        <button className="checkout-link" disabled={busy} onClick={editCart}>Edit bag</button>
      </div>
      {cart.map(item => <article className="checkout-item" key={item.cartKey}>
        <img src={item.image} alt=""/>
        <div>{item.name}<p>{item.color} · {item.size} · Qty {item.qty}</p></div>
        <span>{market.format(unitPrice(item, market) * item.qty)}</span>
      </article>)}
    </section>;
}

export function Totals({ market, total, shipping }) {
  const quoted = Number.isFinite(shipping);
  return <div className="checkout-totals">
    <div className="checkout-row"><span>Subtotal</span>{market.format(total)}</div>
    <div className="checkout-row"><span><Truck size={16}/>Shipping</span>{!quoted ? "Unavailable" : shipping ? market.format(shipping) : "Free"}</div>
    {quoted && <div className="checkout-row"><h3>Total <small>{market.currency}</small></h3>{market.format(total + shipping)}</div>}
  </div>;
}
