"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart";
import { confirmOnlinePayment, placeOrder, quoteCart } from "@/app/actions/store";
import type { PayStart } from "@/lib/payments/service";
import { OtpField } from "@/components/otp-field";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { Rich, useT } from "@/i18n/client";

type Profile = { name: string; mobile: string; email: string; line1: string; line2: string; city: string; state: string; pinCode: string } | null;
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/** The order confirmation shown after a cash-on-delivery order, or after the server confirmed an online payment. */
export function OrderDone({ number, total, guest }: { number: string; total: number; guest: boolean }) {
  const t = useT();
  return (
    <div className="card text-center" data-testid="order-done">
      <div className="text-sm uppercase tracking-wide text-gold-700">{t("cart.confirmed")}</div>
      <div className="mt-2 font-serif text-4xl font-semibold text-forest-800">{number}</div>
      <p className="mt-2 text-sm">{t("cart.confirmedText", { total: inr(total) })}</p>
      <div className="mt-6 flex justify-center gap-2">
        {guest ? <><Link href="/orders/track" className="btn-outline">{t("cart.trackOrder")}</Link><Link href="/register" className="btn-primary">{t("cart.createAccount")}</Link></>
          : <Link href="/account/orders" className="btn-primary">{t("cart.viewOrders")}</Link>}
      </div>
    </div>
  );
}

type RzpReply = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpInstance = { open: () => void; on: (ev: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => RzpInstance } }

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const el = document.createElement("script");
    el.src = src; el.async = true; el.onload = () => resolve(); el.onerror = () => reject(new Error("script"));
    document.head.appendChild(el);
  });
}

/**
 * Online payment after the order was created (stock held for 30 minutes). Razorpay opens its checkout window here;
 * Stripe is a redirect to its hosted page. Either way the server confirms the payment with the provider before the
 * order counts as paid – this page only shows the result.
 */
function OnlinePay({ start, onDone }: { start: { pay: PayStart; orderId: string; number: string; total: number; guest: boolean }; onDone: () => void }) {
  const t = useT();
  const [phase, setPhase] = useState<"opening" | "open" | "confirming" | "done" | "unconfirmed" | "late" | "dismissed" | "failed" | "loadError">("opening");
  const opened = useRef(false);
  const pay = start.pay;

  const open = async () => {
    if (pay.kind === "redirect") { window.location.assign(pay.url); return; }
    try { await loadScript(pay.checkoutJs); } catch { setPhase("loadError"); return; }
    const rzp = new window.Razorpay!({
      key: pay.keyId, order_id: pay.providerOrderId, amount: pay.amount, currency: pay.currency, name: "PARMSUKH",
      description: `Order ${pay.orderNumber}`, prefill: pay.prefill, theme: { color: "#2f5d3a" },
      handler: async (reply: RzpReply) => {
        setPhase("confirming");
        const r = await confirmOnlinePayment(start.orderId, reply);
        if (r.ok) { setPhase("done"); onDone(); } else setPhase(r.late ? "late" : "unconfirmed");
      },
      modal: { ondismiss: () => setPhase((p) => (p === "open" ? "dismissed" : p)) },
    });
    rzp.on("payment.failed", () => setPhase("failed"));
    setPhase("open");
    rzp.open();
  };
  useEffect(() => { if (!opened.current) { opened.current = true; void open(); } }); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === "done") return <OrderDone number={start.number} total={start.total} guest={start.guest} />;
  const msg: Record<string, string> = {
    opening: t("cart.pay.opening"), open: t("cart.pay.open"), confirming: t("cart.pay.confirming"),
    unconfirmed: t("cart.pay.unconfirmed", { number: start.number }), late: t("cart.pay.late", { number: start.number }), dismissed: t("cart.pay.dismissed"),
    failed: t("cart.pay.failed"), loadError: t("cart.pay.loadError"),
  };
  return (
    <div className="card space-y-3 text-center" data-testid="online-pay" data-phase={phase}>
      {pay.test && <p className="rounded bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900" data-testid="test-payment">{t("cart.pay.testMode")}</p>}
      <div className="font-serif text-2xl font-semibold text-forest-800">{start.number}</div>
      <p className="text-sm">{msg[phase]}</p>
      {["dismissed", "failed", "loadError"].includes(phase) && <button type="button" className="btn-primary" onClick={() => void open()}>{t("cart.pay.retry", { total: inr(start.total) })}</button>}
    </div>
  );
}

export function CheckoutForm({ profile, coupon, cod, policies, online }: { profile: Profile; coupon: string; cod: { enabled: boolean; maxOrder: number }; policies: string[]; online: { test: boolean } | null }) {
  const t = useT();
  const cart = useCart();
  const [q, setQ] = useState<Awaited<ReturnType<typeof quoteCart>> | null>(null);
  const [state, action] = useActionState(placeOrder, null);
  const [method, setMethod] = useState<"ONLINE" | "COD">(online ? "ONLINE" : "COD");

  useEffect(() => { quoteCart(cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })), coupon).then(setQ); }, [cart.items, coupon]);
  useEffect(() => { if (state && "ok" in state) cart.clear(); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state && "ok" in state) return <OrderDone number={state.number} total={state.total} guest={state.guest} />;
  if (state && "pay" in state) return <OnlinePay start={state} onDone={() => cart.clear()} />;
  if (!cart.items.length) return <p className="text-sm">{t("cart.empty")}. <Link href="/shop" className="underline">{t("cart.browse")}</Link></p>;

  const blocked = !!q && !q.loggedIn && q.hasRestricted;
  // Cash on delivery: per-country switch and limit (Admin › Countries). Online payment needs no such limit.
  const codBlock = method === "ONLINE" ? null : !cod.enabled ? t("cart.err.codOff") : q && cod.maxOrder > 0 && q.total > cod.maxOrder ? t("cart.err.codLimit", { limit: inr(cod.maxOrder) }) : null;
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <input type="hidden" name="lines" value={JSON.stringify(cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })))} />
      <input type="hidden" name="coupon" value={coupon} />
      <div className="space-y-6">
        <section className="card space-y-4">
          <h2 className="section-title">{t("cart.contact")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("cart.fullName")} name="name" required defaultValue={profile?.name} autoComplete="name" />
            <Field label={t("cart.mobile")} name="mobile" defaultValue={profile?.mobile} required inputMode="numeric" maxLength={10} autoComplete="tel-national" />
          </div>
          {profile ? <Field label={t("cart.emailOptional")} name="email" type="email" defaultValue={profile.email} autoComplete="email" /> : <OtpField purpose="GUEST_ORDER" />}
        </section>
        <section className="card space-y-4">
          <h2 className="section-title">{t("cart.address")}</h2>
          <Field label={t("cart.line1")} name="line1" required defaultValue={profile?.line1} autoComplete="address-line1" />
          <Field label={t("cart.line2")} name="line2" defaultValue={profile?.line2} autoComplete="address-line2" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t("cart.city")} name="city" required defaultValue={profile?.city} autoComplete="address-level2" />
            <Field label={t("cart.state")} name="state" required defaultValue={profile?.state || "Punjab"} autoComplete="address-level1" />
            <Field label={t("cart.pin")} name="pinCode" required defaultValue={profile?.pinCode} inputMode="numeric" maxLength={6} pattern="\d{6}" autoComplete="postal-code" />
          </div>
        </section>
        <section className="card space-y-2 text-sm">
          <h2 className="section-title">{t("cart.payment")}</h2>
          {online && (
            <label className="flex items-start gap-2"><input type="radio" name="paymentMethod" value="ONLINE" checked={method === "ONLINE"} onChange={() => setMethod("ONLINE")} />
              <span>{t("cart.payOnline")}{online.test && <span className="ml-2 rounded bg-amber-100 px-1.5 text-xs font-semibold text-amber-900" data-testid="test-mode-badge">{t("cart.pay.testBadge")}</span>}<span className="block text-xs text-charcoal-500">{t("cart.payOnlineHint")}</span></span></label>
          )}
          {cod.enabled
            ? <label className="flex items-center gap-2"><input type="radio" name="paymentMethod" value="COD" checked={method === "COD"} onChange={() => setMethod("COD")} /> {t("cart.cod")}</label>
            : <p className="rounded bg-amber-50 px-3 py-2 text-amber-900" data-testid="cod-unavailable">{online ? t("cart.codNotAvailable") : t("cart.err.codOff")}</p>}
          {!online && <p className="text-xs text-charcoal-500">{t("cart.noOnline")}</p>}
        </section>
      </div>
      <aside className="card h-fit space-y-2 text-sm">
        <h2 className="section-title">{t("cart.summary")}</h2>
        {q?.items.map((i) => <div key={i.productId} className="flex justify-between gap-2"><span>{i.name} × {i.quantity}</span><span>{inr(i.price * i.quantity)}</span></div>)}
        {q && (
          <>
            <div className="flex justify-between border-t border-ivory-200 pt-2"><span>{t("cart.subtotal")}</span><span>{inr(q.subtotal)}</span></div>
            {q.discount > 0 && <div className="flex justify-between text-forest-700"><span>{t("cart.couponApplied", { code: q.coupon ?? "" })}</span><span>−{inr(q.discount)}</span></div>}
            <div className="flex justify-between"><span>{t("cart.delivery")}</span><span>{q.shipping ? inr(q.shipping) : t("cart.free")}</span></div>
            <div className="flex justify-between text-xs text-charcoal-500"><span>{t("cart.includesGst")}</span><span>{inr(q.tax)}</span></div>
            <div className="flex justify-between border-t border-ivory-200 pt-2 text-base font-semibold"><span>{t("cart.total")}</span><span>{inr(q.total)}</span></div>
          </>
        )}
        {blocked && <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-800"><Rich text={t("cart.blocked")} tags={{ login: (c) => <Link href="/login?next=/checkout" className="underline">{c}</Link> }} /></p>}
        {codBlock && <p className="rounded bg-amber-50 px-3 py-2 text-xs text-amber-900" data-testid="cod-block">{codBlock}</p>}
        {policies.length > 0 && (
          <p className="text-xs text-charcoal-600" data-testid="checkout-policies">{t("cart.policiesAgree")}{" "}
            {policies.map((p, i) => <span key={p}>{i > 0 && " · "}<Link href={`/policies/${p}`} target="_blank" className="underline">{t(`policies.title.${p}`)}</Link></span>)}
          </p>
        )}
        <FormMessage state={state && "error" in state ? state : null} />
        {!codBlock && <Submit className="btn-primary w-full" pendingText={t("cart.placing")}>{method === "ONLINE" ? t("cart.placePay") : t("cart.place")}</Submit>}
      </aside>
    </form>
  );
}
