import { useState } from "react";
import { Circle, LayoutGrid, PackageCheck, Package, Rows2, Truck } from "lucide-react";
import { formatPrice } from "../../data/catalog";
import { demoOrders } from "../../data/accountPreview";
import { OrderDialog, HelpLink } from "./OrderDialog";

const statuses = [
  ["All orders", Package],
  ["In transit", Truck],
  ["Delivered", PackageCheck],
];
const views = [["Cards", Rows2], ["Tiles", LayoutGrid]];

function Status({ order }) {
  return <span className="profile-status">
    <Circle size={10} stroke="none" fill={order.status === "Delivered" ? "var(--success)" : "var(--action)"} aria-hidden/>
    {order.status}
  </span>;
}

export function Orders() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All orders");
  const [view, setView] = useState("Cards");
  const ordersFor = status => status === "All orders" ? demoOrders : demoOrders.filter(order => order.status === status);
  const orders = ordersFor(filter);
  const selectedOrder = demoOrders.find(order => order.number === selected?.number);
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
      {orders.map(order => {
        const transit = order.status === "In transit";
        return <article className="profile-order" key={order.number}>
          <img src={order.image} alt=""/>
          <div className="profile-order-copy">
            <h3>{order.name}</h3>
            <p>{order.variant} · Qty 1</p>
            <p>{order.number} · {order.date}</p>
          </div>
          <div className="profile-shipping"><Status order={order}/><p>{transit ? "Arrives " + order.delivery.slice(0, 6) : order.delivery}</p></div>
          <div className="order-total"><small>Order total</small>{formatPrice(order.total, "USD")}</div>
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
