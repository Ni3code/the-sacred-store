import { useState } from "react";
import { Circle, LayoutGrid, PackageCheck, Package, Rows2, Truck } from "lucide-react";
import { formatPrice } from "../../data/catalog";
import { OrderDialog, HelpLink } from "./OrderDialog";

const statuses = [
  ["All orders", Package],
  ["Awaiting dispatch", PackageCheck],
  ["Tracking available", Truck],
];
const views = [["Cards", Rows2], ["Tiles", LayoutGrid]];

function Status({ order }) {
  return <span className="profile-status">
    <Circle size={10} stroke="none" fill={order.status === "Delivered" ? "var(--success)" : "var(--action)"} aria-hidden/>
    {order.status}
  </span>;
}

export function Orders({ history, navigate }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All orders");
  const [view, setView] = useState("Cards");
  if (history.error) return <section className="profile-stack"><h2>Orders</h2>
    <p role="alert">Order history is unavailable. You can still use your order confirmation link.</p>
    <button className="secondary-button" onClick={history.retry}>Try again</button>
  </section>;
  if (!history.orders) return <p role="status">Loading orders…</p>;
  if (!history.orders.length) return <section className="profile-stack"><h2>Orders</h2>
    <Package size={28} aria-hidden="true"/>
    <p>No orders yet. Purchases made in this browser will appear here after payment.</p>
    <button className="secondary-button" onClick={() => navigate("/collections/all")}>Explore the collection</button>
  </section>;
  const ordersFor = status => status === "All orders" ? history.orders : history.orders.filter(order => order.status === status);
  const orders = ordersFor(filter);
  const selectedOrder = history.orders.find(order => order.number === selected?.number);
  return <section className="profile-history">
    <div className="order-toolbar">
      <h2>Orders</h2>
      <div className="order-filters" role="group" aria-label="Filter by order status">
        {statuses.map(([status, Icon]) => <button key={status} type="button"
          aria-pressed={filter === status} onClick={() => setFilter(status)}>
          <Icon size={16} strokeWidth={1.5} aria-hidden="true"/>{status}
          <span className="order-count">{ordersFor(status).length}</span>
        </button>)}
      </div>
      <div className="order-views" role="group" aria-label="Order layout">
        {views.map(([layout, Icon]) => <button key={layout} type="button" aria-label={layout} title={layout}
          aria-pressed={view === layout} onClick={() => setView(layout)}>
          <Icon size={18} strokeWidth={1.5} aria-hidden="true"/>
        </button>)}
      </div>
    </div>
    <div className={"profile-order-list " + (view === "Tiles" ? "order-tiles" : "order-cards")}>
      {!orders.length && <p>No orders with this status.</p>}
      {orders.map(order => {
        const transit = Boolean(order.shipment);
        return <article className="profile-order" key={order.number}>
          {order.image ? <img src={order.image} alt=""/> : <Package aria-hidden="true"/>}
          <div className="profile-order-copy">
            <h3>{order.name}</h3>
            <p>{order.variant} · Qty {order.qty}</p>
            <p>{order.number} · {order.date}</p>
          </div>
          <div className="profile-shipping"><Status order={order}/>{transit && <p>{order.shipment.courier}</p>}</div>
          <div className="order-total"><small>Order total</small>{formatPrice(order.total, order.currency)}</div>
          <div className="profile-actions">
            <button className={transit ? "block-button" : "secondary-button"}
              onClick={() => setSelected({ number: order.number, tracking: transit })}>
              {transit ? "Track order" : "View details"}
            </button>
            {transit ? <button className="profile-link" onClick={() => setSelected({ number: order.number, tracking: false })}>View details</button> : <HelpLink order={order}/>}
          </div>
        </article>;
      })}
    </div>
    {selectedOrder && <OrderDialog order={selectedOrder} tracking={selected.tracking} close={() => setSelected(null)}/>}
  </section>;
}
