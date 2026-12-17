"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useCart } from "@/components/cart";
import { placeOrder, quoteCart } from "@/app/actions/store";
import { OtpField } from "@/components/otp-field";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { Rich, useT } from "@/i18n/client";

type Profile = { name: string; mobile: string; email: string; line1: string; line2: string; city: string; state: string; pinCode: string } | null;
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function CheckoutForm({ profile, coupon, cod, policies }: { profile: Profile; coupon: string; cod: { enabled: boolean; maxOrder: number }; policies: string[] }) {
  const t = useT();
  const cart = useCart();
  const [q, setQ] = useState<Awaited<ReturnType<typeof quoteCart>> | null>(null);
  const [state, action] = useActionState(placeOrder, null);

  useEffect(() => { quoteCart(cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })), coupon).then(setQ); }, [cart.items, coupon]);
  useEffect(() => { if (state && "ok" in state) cart.clear(); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state && "ok" in state) {
    return (
      <div className="card text-center">
        <div className="text-sm uppercase tracking-wide text-gold-700">{t("cart.confirmed")}</div>
        <div className="mt-2 font-serif text-4xl font-semibold text-forest-800">{state.number}</div>
        <p className="mt-2 text-sm">{t("cart.confirmedText", { total: inr(state.total) })}</p>
        <div className="mt-6 flex justify-center gap-2">
          {state.guest ? <><Link href="/orders/track" className="btn-outline">{t("cart.trackOrder")}</Link><Link href="/register" className="btn-primary">{t("cart.createAccount")}</Link></>
            : <Link href="/account/orders" className="btn-primary">{t("cart.viewOrders")}</Link>}
        </div>
      </div>
    );
  }
  if (!cart.items.length) return <p className="text-sm">{t("cart.empty")}. <Link href="/shop" className="underline">{t("cart.browse")}</Link></p>;

  const blocked = !!q && !q.loggedIn && q.hasRestricted;
  // Cash on delivery is the only payment method until online payments are switched on (Admin › Countries).
  const codBlock = !cod.enabled ? t("cart.err.codOff") : q && cod.maxOrder > 0 && q.total > cod.maxOrder ? t("cart.err.codLimit", { limit: inr(cod.maxOrder) }) : null;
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
          {cod.enabled
            ? <label className="flex items-center gap-2"><input type="radio" name="paymentMethod" value="COD" defaultChecked /> {t("cart.cod")}</label>
            : <p className="rounded bg-amber-50 px-3 py-2 text-amber-900" data-testid="cod-unavailable">{t("cart.err.codOff")}</p>}
          <p className="text-xs text-charcoal-500">{t("cart.noOnline")}</p>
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
        {!codBlock && <Submit className="btn-primary w-full" pendingText={t("cart.placing")}>{t("cart.place")}</Submit>}
      </aside>
    </form>
  );
}
