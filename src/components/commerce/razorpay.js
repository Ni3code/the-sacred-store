let loading;

export function loadCheckout() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      const timeout = setTimeout(failed, 15000);
      function failed() {
        clearTimeout(timeout);
        script.remove();
        loading = undefined;
        reject(new Error("Checkout unavailable"));
      }
      script.onerror = failed;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.Razorpay) resolve(window.Razorpay);
        else failed();
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

export function openCheckout(Razorpay, order, delivery, contact) {
  return new Promise((resolve, reject) => {
    const { order_id, amount, currency } = order;
    const key = order.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!key || !order_id || !Number.isSafeInteger(amount) || amount < 100) {
      return reject(new Error("Invalid checkout"));
    }
    const checkout = new Razorpay({
      key, order_id, amount, currency, name:"The Sacred",
      prefill:{
        name:delivery.name,
        contact:delivery.phone.replace(/\s/g, ""),
        ...(contact.channel === "email" ? {email:contact.value} : {}),
      },
      retry:{ enabled:false },
      modal:{ ondismiss:() => resolve({cancelled:true}) },
      handler:({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
        resolve({ payment:{ razorpay_order_id, razorpay_payment_id, razorpay_signature } });
      },
    });
    checkout.on("payment.failed", () => resolve({failed:true}));
    checkout.open();
  });
}

export async function verifyPayment(order, payment) {
  if (payment.razorpay_order_id !== order.order_id) throw new Error("Order mismatch");
  const response = await fetch("/api/verify-payment", {
    method:"POST", headers:{ "Content-Type":"application/json" },
    body:JSON.stringify(payment), signal:AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Verification unavailable");
  const data = await response.json();
  if (data.id !== order.id || (data.success !== true && data.pending !== true)) {
    throw new Error("Unconfirmed payment");
  }
  // The status page rechecks capture, including for a pending authorization.
  window.location.assign("/payment/" + encodeURIComponent(order.id));
}
