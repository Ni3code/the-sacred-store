import { useEffect, useState } from "react";
import { Accordion } from "../../design-system/primitives";
import { store } from "./useMedusa";

export function Reviews({ productId }) {
  const [reviews, setReviews] = useState(null);
  const [state, setState] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    store.request("sacred/reviews?product_id=" + encodeURIComponent(productId))
      .then(data => { if (active) setReviews(data.reviews); })
      .catch(() => { if (active) setState("offline"); });
    return () => { active = false; };
  }, [productId, attempt]);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    try {
      await store.request("sacred/reviews", { ...values, rating: Number(values.rating), product_id: productId });
      setState("sent");
    } catch { setState("error"); }
  }

  return <Accordion title="Customer reviews">
    <div className="product-reviews">
      {state === "offline" ? <p role="alert">Reviews unavailable. <button className="profile-link" onClick={() => {
        setState(""); setAttempt(n => n + 1);
      }}>Try again</button></p> : !reviews ? <p role="status">Loading reviews…</p> : <>
        {!reviews.length && <p>No reviews yet.</p>}
        {reviews.map(r => <article key={r.id}>
          <strong>{r.author} · {r.rating}/5</strong>
          <p>{r.body}</p>
        </article>)}
        {state === "sent" ? <p role="status">Thank you. Your review is awaiting approval.</p> :
          <form className="profile-form" onSubmit={submit}>
            <label>Display name<input name="author" required maxLength={60} pattern=".*\S.*"/></label>
            <label>Rating<select required name="rating" defaultValue="">
              <option value="" disabled>Choose a rating</option>
              {[5,4,3,2,1].map(value => <option key={value} value={value}>{value} out of 5</option>)}
            </select></label>
            <label>Review<textarea name="body" required maxLength={1500} rows={4}/></label>
            <p>After approval, your display name and review will appear here.</p>
            {state === "error" && <p role="alert">Check your review and try again.</p>}
            <button className="block-button" disabled={state === "sending"}>{state === "sending" ? "Submitting…" : "Submit review"}</button>
          </form>}
      </>}
    </div>
  </Accordion>;
}
