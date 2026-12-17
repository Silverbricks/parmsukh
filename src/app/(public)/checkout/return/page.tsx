import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { confirmPaypal, confirmStripeSession } from "@/lib/payments/service";
import { getT } from "@/i18n/server";
import { inr } from "@/lib/format";
import { ClearCart, ResumeStripe } from "./client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/**
 * Stripe and PayPal send the customer back here. Arriving proves nothing: the Stripe session or PayPal order is fetched
 * from the provider on the server (and a PayPal order captured once approved), and the order is marked paid only if the
 * provider says it is paid for the right order and amount. The webhooks do the same independently.
 */
export default async function CheckoutReturn({ searchParams }: { searchParams: Promise<{ order?: string; session_id?: string; token?: string; cancelled?: string }> }) {
  const { order: orderId = "", session_id: sessionId = "", token = "", cancelled } = await searchParams;
  const t = await getT();
  const o = await db.order.findUnique({ where: { id: orderId.slice(0, 40) }, select: { id: true, number: true, total: true, userId: true, status: true, paymentStatus: true, paymentMethod: true } });
  if (!o || (o.paymentMethod !== "STRIPE" && o.paymentMethod !== "PAYPAL")) notFound();
  const s = await getSession();
  const guest = !(s?.role === "PATIENT" && s.uid === o.userId);
  let paid = o.paymentStatus === "PAID";
  const r = paid || cancelled ? null
    : o.paymentMethod === "STRIPE" && sessionId ? await confirmStripeSession(o.id, sessionId.slice(0, 200))
    : o.paymentMethod === "PAYPAL" && token ? await confirmPaypal(o.id, token.slice(0, 60))
    : null;
  if (r?.ok && !r.lateForCancelled) paid = true;
  // Paid after the order had been cancelled (hold ran out): recorded and flagged for a full refund.
  const late = (r?.ok && r.lateForCancelled) || (o.status === "CANCELLED" && o.paymentStatus === "REFUND_REQUESTED");
  return (
    <div className="container-p max-w-xl py-12">
      {paid ? (
        <div className="card text-center" data-testid="order-done">
          <ClearCart />
          <div className="text-sm uppercase tracking-wide text-gold-700">{t("cart.confirmed")}</div>
          <div className="mt-2 font-serif text-4xl font-semibold text-forest-800">{o.number}</div>
          <p className="mt-2 text-sm">{t("cart.confirmedText", { total: inr(o.total) })}</p>
          <div className="mt-6 flex justify-center gap-2">
            {guest ? <Link href="/orders/track" className="btn-outline">{t("cart.trackOrder")}</Link> : <Link href="/account/orders" className="btn-primary">{t("cart.viewOrders")}</Link>}
          </div>
        </div>
      ) : (
        <div className="card space-y-3 text-center" data-testid="online-pay" data-phase={late ? "late" : cancelled ? "dismissed" : "unconfirmed"}>
          <div className="font-serif text-2xl font-semibold text-forest-800">{o.number}</div>
          <p className="text-sm">{late ? t("cart.pay.late", { number: o.number }) : o.status === "CANCELLED" ? t("cart.pay.expired") : cancelled ? t("cart.pay.dismissed") : t("cart.pay.unconfirmed", { number: o.number })}</p>
          {o.status === "PENDING" && <ResumeStripe orderId={o.id} label={t("cart.pay.retry", { total: inr(o.total) })} />}
        </div>
      )}
    </div>
  );
}
