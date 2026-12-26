import { useEffect, useRef, useState } from "react";

const key = "the-sacred-wishlist-key";
function guestToken() {
  let token = localStorage.getItem(key);
  if (!token) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(key, token);
  }
  return token;
}

export function useWishlist(store, savedIds, setSavedIds) {
  const queue = useRef(Promise.resolve());
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const saved = useRef(savedIds);

  useEffect(() => {
    if (!store) return;
    let active = true;
    queue.current = queue.current.then(async () => {
      if (!active) return;
      const firstVisit = !localStorage.getItem(key);
      const token = guestToken();
      if (firstVisit) {
        for (const id of saved.current.filter(value => /^prod_[a-z0-9]+$/i.test(value))) {
          await store.request("sacred/wishlist", { token, product_id: id, saved: true });
        }
      }
      const { ids } = await store.request("sacred/wishlist", { token });
      if (active) {
        saved.current = ids;
        setSavedIds(ids);
        setError("");
      }
    }).catch(() => { if (active) setError("Couldn’t refresh your wishlist."); });
    return () => { active = false; };
  }, [store, setSavedIds, attempt]);

  function toggle(id) {
    if (!store) {
      setSavedIds(items => items.includes(id) ? items.filter(value => value !== id) : [...items, id]);
      return;
    }
    queue.current = queue.current.then(async () => {
      const { ids } = await store.request("sacred/wishlist", {
        token: guestToken(), product_id: id, saved: !saved.current.includes(id),
      });
      saved.current = ids;
      setSavedIds(ids);
      setError("");
    }).catch(() => setError("Couldn’t update your wishlist. Please try again."));
  }
  return { toggle, error, refresh: () => setAttempt(value => value + 1) };
}
