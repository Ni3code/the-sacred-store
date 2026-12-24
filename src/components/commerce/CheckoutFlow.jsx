import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Plus, ReceiptText } from "lucide-react";
import { markets, subtotal } from "../../data/markets";
import { deliveryMarket, maskContact, receiptContact } from "../../data/checkout";
import { orderLines } from "../../data/orders";
import { sampleAddresses } from "../../data/accountPreview";
import { AddressForm } from "../account/Addresses";
import { Delivery, BagItems, Progress, Totals } from "./CheckoutSteps";
import "./checkout.css";

function useQuote(code) {
  const [quote, setQuote] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/checkout?country=" + code, { signal:controller.signal, headers:{ Accept:"application/json" } })
      .then(response => response.ok ? response.json() : {})
      .catch(() => ({}))
      .then(options => {
        if (!controller.signal.aborted) setQuote({ code, options });
      });
    return () => controller.abort();
  }, [code, attempt]);
  return [quote?.code === code ? quote.options : null, () => {
    setQuote(null);
    setAttempt(n => n + 1);
  }];
}

function streetLine(address) {
  return [address.building, address.street, address.landmark].filter(Boolean).join(", ");
}

function complete(a, market) {
  return a.country === market.country && a.name && a.city && a.phone &&
    (a.building || a.street) && streetLine(a).length <= 180 &&
    (a.state || ["GB", "SG"].includes(market.code)) && (a.postal || market.code === "AE");
}

export function Checkout({ cart, market:shoppingMarket, account, saveAddresses, setRegion, goBack, open }) {
  const [market, setMarket] = useState(() => deliveryMarket(account, shoppingMarket));
  useEffect(() => {
    if (open && shoppingMarket !== market) setRegion(market.label);
  }, [open, market, shoppingMarket, setRegion]);
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [temporary, setTemporary] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const body = useRef(null);
  const [options, retry] = useQuote(market.code);
  const total = subtotal(cart, market);
  const shipping = market.code === "IN" && total > 5000 ? 0 : options?.shipping;

  const ready = Boolean(options?.provider && Number.isFinite(shipping));
  const preview = import.meta.env.DEV && options && !options.live && !ready;
  const allowSamples = import.meta.env.DEV && !options?.live;
  const book = account ? account.addresses ?? (allowSamples ? sampleAddresses : []) : [];
  const addresses = [...temporary, ...book].filter(a => complete(a, market) &&
    (allowSamples || !sampleAddresses.some(sample => sample.phone === a.phone)));
  const selected = addresses.includes(chosen) ? chosen : addresses[0];

  const contact = selected && receiptContact(account, selected);

  useEffect(() => {
    if (!open) return;
    body.current.scrollTop = 0;
    body.current.focus({ preventScroll:true });
  }, [adding, expanded, open]);

  function toggleAddresses() {
    setExpanded(!expanded);
    setError("");
  }

  function save(address, _, remember) {
    if (!allowSamples && sampleAddresses.some(a => a.phone === address.phone)) {
      setError("Enter your delivery phone number.");
      return;
    }
    if (remember && account) saveAddresses([...book, address]);
    else setTemporary([address, ...temporary]);
    setChosen(address);
    setMarket(markets.find(m => m.country === address.country));
    setAdding(false);
    setError("");
    setExpanded(false);
  }

  async function pay() {
    if (busy || !selected || adding || !ready || !cart.length) return;
    const { name, phone, city, state, postal } = selected;
    const delivery = { name, phone, street:streetLine(selected), city, state, postcode:postal };
    setExpanded(false);
    setBusy(true);
    setError("");
    try {
      const lines = orderLines(cart);
      const result = await fetch("/api/checkout", {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({ country:market.code, contact, lines, delivery, amount:(total + shipping)*100 }),
      });
      if (!result.ok) throw new Error();
      const { id, url } = await result.json();
      try { sessionStorage.setItem("payment-" + id, JSON.stringify(lines)); } catch { /* Preserve the cart. */ }
      window.location.assign(url);
    } catch {
      setBusy(false);
      setError("We couldn’t open payment. Check your details and try again.");
    }
  }

  return <div className="checkout" data-adding={adding || undefined}>
    <Progress step={selected && !adding && !expanded ? 1 : 0}/>
    <div className="checkout-body" tabIndex={-1} ref={body} role="region" aria-label={adding ? "Add address" : "Delivery"}>
      {adding ? <AddressForm checkout canSave={!!account} save={save}/> : <>
        <Delivery market={market} setRegion={label => {
          setMarket(markets.find(m => m.label === label));
          setError("");
        }} addresses={addresses} selected={selected}
          select={address => { setChosen(address); setExpanded(false); setError(""); }}
          defaultAddress={book[0]} add={() => setAdding(true)} expanded={expanded} toggle={toggleAddresses} busy={busy}/>
        <BagItems editCart={goBack} cart={cart} market={market} busy={busy}/>
      </>}
    </div>
    <div className="checkout-footer">
      {!adding && <h3 className="checkout-summary-title">Order summary</h3>}
      {error && <p role="alert">{error}</p>}
      {!adding && <Totals market={market} total={total} shipping={shipping}/>}
      {!adding && contact && <div className="checkout-receipt">
        <ReceiptText size={16}/><span>Receipt and invoice by {contact.channel === "email" ? "email" : "SMS"} to <bdi>{maskContact(contact)}</bdi></span>
      </div>}
      <div className="checkout-actions">
        {adding && <button className="checkout-link" onClick={() => { setAdding(false); setError(""); }}>
          <ArrowLeft size={16}/>Cancel
        </button>}
        {adding ? <button key="save" className="block-button" form="checkout-address">Use this address<ArrowRight size={16}/></button> :
          !selected ? <button key="add" className="block-button" onClick={() => setAdding(true)}><Plus size={17}/>Add address</button> :
          <button key="pay" className="block-button" onClick={pay} disabled={busy || !ready}>
            <LockKeyhole size={16}/>{busy ? "Opening payment…" : "Make payment"}
          </button>}
      </div>
      {selected && !adding && (!options || !ready || !options.live) && <div className="checkout-payment-status" role="status">
        {!options ? "Checking payment availability…" : preview ? "Preview only. Payments aren’t connected." :
          !ready ? <>Payment unavailable.<button className="checkout-link" onClick={retry}>Try again</button></> :
          "Test payment only. No charge will be made."}
      </div>}
    </div>
  </div>;
}
