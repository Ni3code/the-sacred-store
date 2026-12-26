import { useEffect, useState } from "react";

function displayOrder(order) {
  const item = order.items[0];
  const image = item.thumbnail || item.image;
  return {
    ...order, image, number:order.id,
    name:item.name + (order.items.length > 1 ? " and " + (order.items.length - 1) + " more" : ""),
    variant:order.items.length > 1 ? "Multiple items" : item.color + " · " + item.size,
    qty:order.items.reduce((count, line) => count + line.qty, 0),
    status:order.shipment ? "Tracking available" : "Awaiting dispatch",
    date:new Date(order.created).toLocaleDateString("en-GB", {dateStyle:"medium"}),
    total:order.amount / 100, shipping:order.shipping / 100,
  };
}

export function useOrderHistory() {
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/orders", { signal:controller.signal, cache:"no-store" })
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(({ orders }) => setResult({ orders:orders.map(displayOrder) }))
      .catch(() => { if (!controller.signal.aborted) setResult({ error:true }); });
    return () => controller.abort();
  }, [attempt]);
  return { ...result, retry() { setResult({}); setAttempt(value => value + 1); } };
}
