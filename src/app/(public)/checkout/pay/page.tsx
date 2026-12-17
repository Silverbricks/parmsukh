import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { manualPayFor, proofTokenOk } from "@/lib/payments/service";
import { getT } from "@/i18n/server";
import { ManualPay } from "../form";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/**
 * Bank transfer / PayID payment details for an order, opened from the instructions email or the account's orders page.
 * Open to the customer who placed the order (signed in) or anyone with the order's signed link; it shows no address or
 * items, only what to pay, where and with which reference. Uploading a receipt here never marks the order paid.
 */
export default async function ManualPayPage({ searchParams }: { searchParams: Promise<{ order?: string; t?: string }> }) {
  const { order: raw = "", t: token = "" } = await searchParams;
  const orderId = raw.slice(0, 40);
  const o = await db.order.findUnique({ where: { id: orderId }, select: { id: true, number: true, userId: true } });
  const s = await getSession();
  const owner = !!o && s?.role === "PATIENT" && s.uid === o.userId;
  if (!o || !(owner || proofTokenOk(o.id, token.slice(0, 64)))) notFound();
  const pay = await manualPayFor(o.id);
  const t = await getT();
  return (
    <div className="container-p max-w-xl py-12">
      {pay ? <ManualPay pay={pay} number={o.number} guest={!owner} revisit /> : (
        <div className="card space-y-3 text-center" data-testid="manual-pay-closed">
          <div className="font-serif text-3xl font-semibold text-forest-800">{o.number}</div>
          <p className="text-sm">{t("cart.manual.gone")}</p>
          <p className="text-xs text-charcoal-600">{t("cart.manual.goneHint")}</p>
          {owner ? <Link href="/account/orders" className="btn-primary">{t("cart.viewOrders")}</Link> : <Link href="/orders/track" className="btn-outline">{t("cart.trackOrder")}</Link>}
        </div>
      )}
    </div>
  );
}
