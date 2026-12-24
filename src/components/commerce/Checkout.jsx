import { useEffect, useState } from "react";
import { ArrowRight, Check, CircleCheck, Copy, Printer, Truck } from "lucide-react";
import { orderLines } from "../../data/orders";
import { DeliveryPartner, HelpLink } from "../account/OrderDialog";

export { Checkout } from "./CheckoutFlow";

function Tracking({ id, shipment, preview }) {
  const [feedback, setFeedback] = useState("");
  async function copyLink() {
    const link = preview ? window.location.href : new URL("/payment/" + id, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(link);
      setFeedback("Copied");
    } catch {
      setFeedback(link);
    }
  }
  return <section className="payment-tracking">
    <h2>Track your delivery</h2>
    {shipment ? <DeliveryPartner shipment={shipment}/> : <>
      <h3><Truck size={19}/>Awaiting dispatch</h3>
      <p>Save this page. Once your order ships, you’ll find the courier, tracking ID and tracking link here.</p>
    </>}
    <div className="profile-actions">
      <button className="profile-link" onClick={copyLink}>
        {feedback === "Copied" ? <Check size={16}/> : <Copy size={16}/>}
        {feedback === "Copied" ? "Link copied" : "Copy tracking link"}
      </button>
      <HelpLink order={{ number:id }}/>
    </div>
    {feedback.startsWith("http") && <small>{feedback}</small>}
  </section>;
}

function Confirmation({ id, result, preview = false }) {
  return <>
    <h1 className="payment-confirmed"><CircleCheck size={30}/>{result.live ? "Payment confirmed" : "Test payment confirmed"}</h1>
    <p>{result.live ? "Thank you for your order." : "No order will ship."}</p>
    <small>Order number {id}</small>
    <Tracking id={id} shipment={result.shipment} preview={preview}/>
  </>;
}

export function ConfirmationPreview() {
  const [shipped, setShipped] = useState(false);
  const shipment = shipped ? { courier:"Delhivery", provider:"Shiprocket", awb:"DEMO-0972", trackingUrl:"https://www.shiprocket.in/shipment-tracking/" } : null;
  return <main className="profile payment-result">
    <div className="profile-line">
      <small>Sample order preview</small>
      <button className="profile-link primary-link" onClick={() => setShipped(!shipped)}>{shipped ? "Show before dispatch" : "Show after dispatch"}</button>
    </div>
    <Confirmation id="TS-0972" result={{live:false,shipment}} preview/>
  </main>;
}

export function PaymentResult({ id, navigate, setCart }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (id === "cancel") return;
    const controller = new AbortController();
    fetch("/api/payment/" + encodeURIComponent(id), { signal:controller.signal })
      .then(response => response.ok ? response.json() : { paid:false })
      .then(data => {
        if (controller.signal.aborted) return;
        setResult(data);
        if (data.paid === true && data.live) {
          try {
            const snapshot = sessionStorage.getItem("payment-" + id);
            if (snapshot) setCart(cart => JSON.stringify(orderLines(cart)) === snapshot ? [] : cart);
            sessionStorage.removeItem("payment-" + id);
          } catch { /* Keep the bag if storage is unavailable. */ }
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({paid:false});
      });
    return () => controller.abort();
  }, [id, setCart, attempt]);

  return <main className="profile payment-result">
    {id === "cancel" ? <h1>Checkout cancelled. Your bag is saved.</h1> :
      !result ? <p role="status">Checking your payment…</p> :
      result.paid === true ? <Confirmation id={id} result={result}/> : <>
        <h1>Payment unconfirmed</h1>
        <p>Please check the payment status before paying again.</p>
        <div className="profile-actions">
          <button className="profile-link" onClick={() => { setResult(null); setAttempt(n => n + 1); }}>Check again</button>
          <HelpLink order={{number:id}}/>
        </div>
      </>}
    <button className="secondary-button" onClick={() => navigate("/collections/all")}>Explore the collection</button>
  </main>;
}

export function ReceiptPage({ token }) {
  const [receipt, setReceipt] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/receipt/" + encodeURIComponent(token), {signal:controller.signal})
      .then(response => response.ok ? response.json() : false)
      .then(data => { if (!controller.signal.aborted) setReceipt(data); })
      .catch(() => { if (!controller.signal.aborted) setReceipt(false); });
    return () => controller.abort();
  }, [token]);
  if (!receipt) return <main className="profile payment-result" role="status">
    {receipt === null ? "Loading receipt…" : "This receipt link is unavailable or has expired."}
  </main>;
  const {id, issued, currency, items, shipping, amount} = receipt;
  const formatter = new Intl.NumberFormat("en", {style:"currency", currency, currencyDisplay:"code"});
  const price = value => formatter.format(value/100);
  return <main className="profile payment-result">
    <h1>The Sacred</h1>
    <h2 className="payment-confirmed"><CircleCheck/>Payment receipt</h2>
    <p>Paid {price(amount)} on {new Date(issued).toLocaleDateString("en-GB", {dateStyle:"medium"})}</p>
    <h2>Invoice</h2>
    <small>Invoice and order number {id}</small>
    <dl className="invoice-items">
      {items.map((item,index) => <div key={index}>
        <dt>{item.name}<small>{item.color} · {item.size} · {item.qty} × {price(item.unit)}</small></dt>
        <dd>{price(item.qty * item.unit)}</dd>
      </div>)}
      <div><dt>Shipping</dt><dd>{price(shipping)}</dd></div>
      <div><dt>Total paid</dt><dd>{price(amount)}</dd></div>
    </dl>
    <div className="profile-actions">
      <a href={"/payment/" + id} className="block-button">Track your delivery<ArrowRight size={16}/></a>
      <button className="profile-link" onClick={() => window.print()}><Printer size={16}/>Print or save PDF</button>
    </div>
  </main>;
}
