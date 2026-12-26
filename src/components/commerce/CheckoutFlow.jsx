import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Plus, ReceiptText } from "lucide-react";
import { markets, subtotal } from "../../data/markets";
import { deliveryMarket, maskContact, receiptContact } from "../../data/checkout";
import { orderLines } from "../../data/orders";
import { AddressForm } from "../account/Addresses";
import { Delivery, BagItems, Progress, Totals } from "./CheckoutSteps";
import { loadCheckout, openCheckout, verifyPayment } from "./razorpay";
import "./checkout.css";

function useQuote(code) {
  const [quote, setQuote] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!code) return;
    const controller = new AbortController();
    fetch("/api/checkout?country=" + code, { signal:controller.signal, headers:{ Accept:"application/json" } })
      .then(response => response.ok ? response.json() : { offline:true })
      .catch(() => ({ offline:true }))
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

export function Checkout({ commerce, cart, market:shoppingMarket, account, saveAddresses, setRegion, goBack, open }) {
  const [market, setMarket] = useState(() => commerce ? shoppingMarket : deliveryMarket(account, shoppingMarket));
  useEffect(() => {
    if (open && shoppingMarket !== market) setRegion(market.label);
  }, [open, market, shoppingMarket, setRegion]);
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [temporary, setTemporary] = useState(() => {
    const saved = commerce?.cart?.shipping_address;
    if (!saved?.address_1) return [];
    return [{
      label: "Delivery", country: market.country, phone: saved.phone,
      name: [saved.first_name, saved.last_name].filter(Boolean).join(" "),
      building: saved.address_1, landmark: saved.address_2, city: saved.city,
      state: saved.province, postal: saved.postal_code,
    }];
  });
  const [savedAddress, setSavedAddress] = useState(temporary[0]);
  const [chosen, setChosen] = useState(null);
  const [verification, setVerification] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const body = useRef(null);
  const [options, retry] = useQuote(commerce ? null : market.code);
  const total = subtotal(cart, market);
  const shipping = !commerce && market.code === "IN" && total > 5000 ? 0 : options?.shipping;

  const ready = !commerce && Boolean(options?.provider && Number.isFinite(shipping));
  const book = account?.addresses ?? [];
  const addresses = [...temporary, ...book].filter(a => complete(a, market));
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
    if (remember && account) saveAddresses([...book, address]);
    else setTemporary([address, ...temporary]);
    setChosen(address);
    setMarket(markets.find(m => m.country === address.country));
    setAdding(false);
    setError("");
    setExpanded(false);
  }

  async function confirmPayment(attempt) {
    setVerification(attempt);
    setBusy(true);
    setError("");
    try {
      await verifyPayment(attempt.order, attempt.payment);
    } catch {
      setBusy(false);
      setError("We couldn’t confirm your payment. Check again before making another payment.");
    }
  }

  async function pay() {
    if (busy || !selected || adding || !ready || !cart.length) return;
    if (verification) return confirmPayment(verification);
    const { name, phone, city, state, postal } = selected;
    const delivery = { name, phone, street:streetLine(selected), city, state, postcode:postal };
    setExpanded(false);
    setBusy(true);
    setError("");
    try {
      const lines = orderLines(cart);
      const razorpay = options.provider === "razorpay";
      const Razorpay = razorpay && await loadCheckout();
      if (!body.current) return;
      const result = await fetch(razorpay ? "/api/create-order" : "/api/checkout", {
        signal:AbortSignal.timeout(20000),
        method:"POST", headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({ country:market.code, contact, lines, delivery, amount:(total + shipping)*100 }),
      });
      if (!result.ok) {
        setBusy(false);
        setError(result.status === 400 ? "Check your address and bag total, then try again." :
          "Payments are temporarily unavailable. Your bag is saved.");
        return;
      }
      const order = await result.json();
      if (!body.current) return;
      const { id, url } = order;
      const outcome = razorpay && await openCheckout(Razorpay, order, delivery, contact);
      if (outcome.cancelled || outcome.failed) {
        setBusy(false);
        setError(outcome.failed ? "Payment failed. Try another payment method." : "Payment cancelled. Your bag is saved.");
        return;
      }
      try { sessionStorage.setItem("payment-" + id, JSON.stringify(lines)); } catch { /* Preserve the cart. */ }
      if (razorpay) return confirmPayment({ order, payment:outcome.payment });
      if (!url) throw new Error("Missing payment URL");
      window.location.assign(url);
    } catch {
      setBusy(false);
      setError("We couldn’t open payment. Check your details and try again.");
    }
  }

  return <div className="checkout" data-adding={adding || undefined}>
    <Progress step={selected && !adding && !expanded ? 1 : 0}/>
    <div className="checkout-body" tabIndex={-1} ref={body} role="region" aria-label={adding ? "Add address" : "Delivery"}>
      {adding ? <AddressForm checkout fixedCountry={!!commerce} canSave={!!account} save={save}/> : <>
        <Delivery fixedCountry={!!commerce} market={market} setRegion={label => {
          setMarket(markets.find(m => m.label === label));
          setError("");
        }} addresses={addresses} selected={selected}
          select={address => { setChosen(address); setExpanded(false); setError(""); }}
          defaultAddress={book[0]} add={() => setAdding(true)} expanded={expanded} toggle={toggleAddresses} busy={busy || commerce?.busy || !!verification}/>
        <BagItems editCart={goBack} cart={cart} market={market} busy={busy || commerce?.busy || !!verification}/>
      </>}
    </div>
    <div className="checkout-footer">
      {!adding && <h3 className="checkout-summary-title">Order summary</h3>}
      {(error || commerce?.error) && <p role="alert">{error || commerce.error}</p>}
      {!adding && <Totals market={market} total={total} shipping={shipping}/>}
      {!adding && contact && ready && options?.live && <div className="checkout-receipt">
        <ReceiptText size={16}/><span>Receipt and invoice by {contact.channel === "email" ? "email" : "SMS"} to <bdi>{maskContact(contact)}</bdi></span>
      </div>}
      <div className="checkout-actions">
        {adding && <button className="checkout-link" onClick={() => { setAdding(false); setError(""); }}>
          <ArrowLeft size={16}/>Cancel
        </button>}
        {adding ? <button key="save" className="block-button" form="checkout-address">Use this address<ArrowRight size={16}/></button> :
          !selected ? <button key="add" className="block-button" onClick={() => setAdding(true)}><Plus size={17}/>Add address</button> :
          commerce && selected !== savedAddress ? <button className="block-button" disabled={commerce.busy}
            onClick={async () => { if (await commerce.saveDelivery(selected)) setSavedAddress(selected); }}>
            {commerce.busy ? "Saving…" : "Save delivery address"}
          </button> : <button key="pay" className="block-button" onClick={pay} disabled={busy || !ready}>
            <LockKeyhole size={16}/>{verification ? (busy ? "Checking payment…" : "Check payment again") :
              busy ? "Opening payment…" : "Make payment"}
          </button>}
      </div>
      {selected && !adding && (!options || !ready || !options.live) && <div className="checkout-payment-status" role="status">
        {commerce ? "Online checkout is not available yet." :
          !options ? "Checking payment availability…" :
          !ready ? <>{options.offline ? "We couldn’t reach checkout. Your bag is saved." :
            options.sandbox && market.code !== "IN" ? "Select India to test Razorpay." :
            options.sandbox ? "Razorpay test payments aren’t configured for this preview." :
            !Number.isFinite(shipping) ? "Shipping is unavailable for this country." :
            "Payments are temporarily unavailable."} <button className="checkout-link" onClick={retry}>Try again</button></> :
          "Test payment only. No charge will be made."}
      </div>}
    </div>
  </div>;
}
