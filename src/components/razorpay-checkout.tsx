"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void };
  }
}

function loadScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function RazorpayCheckout(props: {
  keyId: string;
  orderId: string;
  amountPaise: number;
  label: string;
  description: string;
  kind: "booking" | "premium";
  code?: string;
  prefill: { name: string; email: string };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function pay() {
    setError(undefined);
    setBusy(true);
    if (!(await loadScript()) || !window.Razorpay) {
      setBusy(false);
      return setError("Could not load the payment window. Check your connection and try again.");
    }
    const rzp = new window.Razorpay({
      key: props.keyId,
      order_id: props.orderId,
      amount: props.amountPaise,
      currency: "INR",
      name: "SpaceShare",
      description: props.description,
      prefill: props.prefill,
      theme: { color: "#0a7e7a" },
      modal: { ondismiss: () => setBusy(false) },
      handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const res = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: props.kind, code: props.code, ...r }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) router.push(data.redirect);
        else {
          setBusy(false);
          setError(data.error ?? "We could not confirm your payment. If money was debited it will be refunded automatically.");
        }
      },
    });
    rzp.on("payment.failed", (r) => { setBusy(false); setError(r.error?.description ?? "Payment failed. Please try again."); });
    rzp.open();
  }

  return (
    <div>
      <button className="btn-primary w-full" onClick={pay} disabled={busy}>{busy ? "Processing…" : props.label}</button>
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck size={14} />Pay with UPI, cards, net banking or wallets — secured by Razorpay</p>
    </div>
  );
}
