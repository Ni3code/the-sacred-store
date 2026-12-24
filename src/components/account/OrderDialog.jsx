import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, House, MapPin, MessageCircle, PackageCheck, ReceiptText, Route, Truck, X } from "lucide-react";
import { formatPrice } from "../../data/catalog";
import { whatsappLink } from "../../data/orders";
import { whatsappNumber } from "../../data/contact";
import { AccountTabs } from "./AccountTabs";

export function HelpLink({ order, expanded = false }) {
  return <a className="profile-link" href={whatsappLink(whatsappNumber, "Hi, I need help with order " + order.number)}
    target="_blank" rel="noreferrer" aria-label={"Get help on WhatsApp for " + order.number}>
    {expanded && <MessageCircle size={17} aria-hidden="true"/>}
    {expanded ? "Get help on WhatsApp" : "Get help"}
  </a>;
}

export function DeliveryPartner({ shipment }) {
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);
  const { courier, provider, awb, trackingUrl } = shipment;
  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(awb);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the number to copy it.");
    }
  }
  return <section className="order-partner" aria-label="Delivery partner">
    <h3><Truck size={18} aria-hidden="true"/><span>{courier}{provider && <small> via {provider}</small>}</span></h3>
    {trackingUrl && <a className="profile-link" href={trackingUrl} target="_blank" rel="noreferrer">
      {provider || courier} tracking <ArrowUpRight size={16} aria-hidden="true"/>
    </a>}
    {awb && <div className="order-awb">
      <span>Tracking ID <bdi>{awb}</bdi></span>
      <button className="profile-link" type="button" aria-label="Copy tracking ID" onClick={copyNumber}>
        {feedback === "Copied" ? <Check size={16} aria-hidden="true"/> : <Copy size={16} aria-hidden="true"/>}
        {feedback === "Copied" ? "Copied" : "Copy"}
      </button>
      <small role="status" className={feedback === "Copied" ? "sr-only" : undefined}>{feedback}</small>
    </div>}
  </section>;
}

function Timeline({ order }) {
  const delivered = order.status === "Delivered";
  const steps = [
    { label: "Order placed", date: order.date.slice(0, 6), done: true },
    { label: "Dispatched", date: order.dispatched, done: true },
    ...(!delivered ? [
      { label: "In transit", date: order.inTransit, current: true, icon: Truck, note: "Your parcel is on its way to " + order.address.city + "." },
      { label: "Out for delivery", icon: Route },
    ] : []),
    { label: delivered ? "Delivered" : "Expected delivery", date: order.delivery.slice(0, 6), done: delivered, current: delivered, icon: House },
  ];
  return <ol className="order-steps" aria-label="Delivery progress">
    {steps.map(step => {
      const Icon = step.done ? Check : step.icon;
      return <li key={step.label} data-state={step.done ? "complete" : step.current ? "current" : "upcoming"}
        aria-current={step.current ? "step" : undefined}>
        <span className="order-step-icon"><Icon size={16} strokeWidth={step.done ? 2.25 : 1.6} aria-hidden="true"/></span>
        <div>
          <span className="sr-only">{step.done ? "Completed. " : step.current ? "Current. " : "Upcoming. "}</span>
          {step.label}
          {step.note && <small>{step.note}</small>}
        </div>
        {step.date && <time>{step.date}</time>}
      </li>;
    })}
  </ol>;
}

function Receipt({ order }) {
  const { address, total, shipping } = order;
  return <div className="order-receipt">
    <section>
      <h3><MapPin size={18} aria-hidden="true"/>Delivery address</h3>
      <address>{address.name}<br/>{address.street}<br/>{address.city}, {address.state} {address.postal}, {address.country}</address>
    </section>
    <section>
      <h3><ReceiptText size={18} aria-hidden="true"/>Order summary</h3>
      <dl>
        <div><dt>Subtotal</dt><dd>{formatPrice(total - shipping, "USD")}</dd></div>
        <div><dt>Shipping</dt><dd>{shipping ? formatPrice(shipping, "USD") : "Free"}</dd></div>
        <div><dt>Order total (USD)</dt><dd>{formatPrice(total, "USD")}</dd></div>
      </dl>
    </section>
  </div>;
}

export function OrderDialog({ order, tracking, close }) {
  const ref = useRef(null);
  const [activeTab, setActiveTab] = useState(tracking ? "Tracking" : "Order details");
  const delivered = order.status === "Delivered";
  const StatusIcon = delivered ? PackageCheck : Truck;
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector("h2").focus();
    return () => dialog.close();
  }, []);

  return <dialog ref={ref} className="profile-dialog order-dialog" aria-labelledby="receipt-title" onCancel={close}>
    <header>
      <div>
        <h2 id="receipt-title" tabIndex={-1}>Order {order.number}</h2>
        <small>Placed {order.date} · Sample order</small>
      </div>
      <button type="button" className="profile-link" aria-label="Close order" onClick={close}><X size={20}/></button>
    </header>
    <div className="order-summary">
      <img src={order.image} alt=""/>
      <div>
        <h3 className={delivered ? "is-delivered" : ""}>
          <StatusIcon size={20} aria-hidden="true"/>
          {delivered ? "Delivered " : "Arrives "}{order.delivery}
        </h3>
        <p>{order.name}</p>
        <small>{order.variant} · Qty 1</small>
      </div>
    </div>
    <AccountTabs active={activeTab} onSelect={setActiveTab}/>
    <div className="order-panels">
      <div inert={activeTab !== "Tracking"}>
        {order.shipment && <DeliveryPartner shipment={order.shipment}/>}
        <Timeline order={order}/>
      </div>
      <div inert={activeTab !== "Order details"}>
        <Receipt order={order}/>
      </div>
    </div>
    <footer><HelpLink order={order} expanded/></footer>
  </dialog>;
}
