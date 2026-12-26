import { useEffect, useRef, useState } from "react";
import { selectedId, storeClient, toLines } from "../../data/medusa";

const key = import.meta.env.VITE_MEDUSA_KEY;
// Local Medusa supplies its own key. The live Store API proxy sets the channel.
const base = import.meta.env.VITE_MEDUSA_URL ??
  (import.meta.env.PROD ? "https://admin.thesacred.store" : key ? undefined : "");
export const store = storeClient(key, base);
const empty = { products: [], collections: [], lines: [], loading: true };

export function useMedusa(market) {
  const [state, setState] = useState(empty);
  const [attempt, setAttempt] = useState(0);
  const [home, setHome] = useState(null);
  useEffect(() => {
    let active = true;
    store.request("sacred").then(data => { if (active) setHome(data.home); })
      .catch(() => { /* Keep the original homepage copy while offline. */ });
    return () => { active = false; };
  }, []);
  const locked = useRef(false);
  const storageKey = "the-sacred-medusa-" + market.code;

  useEffect(() => {
    let active = true;
    async function load() {
      setState(empty);
      const { products, collections, region } = await store.catalog(market);
      let cart;
      const id = localStorage.getItem(storageKey);
      if (id && /^cart_[a-z0-9]+$/i.test(id)) {
        try {
          const result = await store.request("carts/" + id);
          if (!result.cart.completed_at && result.cart.region_id === region.id) cart = result.cart;
        } catch (error) {
          if (error.status !== 404) throw error;
        }
      }
      const lines = cart ? toLines(cart, products, market) : [];
      if (active) setState({ market, products, collections, region, lines, cart });
    }
    load().catch(() => {
      if (active) setState({ market, products: [], collections: [], lines: [], error: "We couldn’t load this region. Please try again." });
    });
    return () => { active = false; };
  }, [market, attempt, storageKey]);

  const current = market === state.market ? state : empty;
  async function update(action) {
    if (locked.current || !current.region) return false;
    locked.current = true;
    setState({ ...current, busy: true, error: "" });
    try {
      const result = await action(current.cart);
      const cart = result.cart || result.parent;
      const lines = toLines(cart, current.products, market);
      localStorage.setItem(storageKey, cart.id);
      setState(prev => prev.market === market ? { ...prev, cart, lines, busy: false } : prev);
      return true;
    } catch {
      setState(prev => prev.market === market ? { ...prev, busy: false,
        error: "We couldn’t update your bag. Check availability and try again." } : prev);
      return false;
    } finally {
      locked.current = false;
    }
  }
  return {
    ...current, home,
    retry: () => setAttempt(value => value + 1),
    add: product => update(cart => {
      const variant_id = selectedId(product);
      if (!variant_id) throw new Error("Unavailable variant");
      const item = { variant_id, quantity: 1 };
      return cart ? store.request("carts/" + cart.id + "/line-items", item)
        : store.request("carts", { region_id: current.region.id, items: [item] });
    }),
    change: (id, delta) => update(cart => {
      const path = "carts/" + cart.id + "/line-items/" + id;
      const quantity = cart.items.find(item => item.id === id).quantity + delta;
      return quantity > 0 ? store.request(path, { quantity }) : store.request(path, null, "DELETE");
    }),
    saveDelivery: address => update(cart => {
      const [first_name, ...rest] = address.name.trim().split(/\s+/);
      return store.request("carts/" + cart.id, { shipping_address: {
        first_name, last_name: rest.join(" "), phone: address.phone,
        address_1: [address.building, address.street].filter(Boolean).join(", "),
        address_2: address.landmark, city: address.city, province: address.state,
        postal_code: address.postal, country_code: market.code.toLowerCase(),
      } });
    }),
  };
}
