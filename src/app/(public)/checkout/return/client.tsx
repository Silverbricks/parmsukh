"use client";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart";
import { resumeStripePayment } from "@/app/actions/store";

/** Empties the cart once the server has confirmed the payment. */
export function ClearCart() {
  const cart = useCart();
  useEffect(() => { cart.clear(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Back to Stripe's page for the same order while its stock is still held. */
export function ResumeStripe({ orderId, label }: { orderId: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <button type="button" className="btn-primary" disabled={busy} onClick={async () => {
      setBusy(true);
      const r = await resumeStripePayment(orderId);
      if (r.url) window.location.assign(r.url); else { setGone(true); setBusy(false); }
    }}>{label}</button>
  );
}
