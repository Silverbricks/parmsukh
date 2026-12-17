import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { requestOrderAction } from "@/app/actions/patient";
import { fmtDate, fmtDateTime, inr, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { isManual } from "@/lib/payments/methods";
import { proofToken } from "@/lib/payments/service";

export default async function MyOrders() {
  const { session, patient } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [orders, payments] = await Promise.all([
    db.order.findMany({ where: { userId: session.uid }, include: { items: true, events: { orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "desc" } }),
    db.appointment.findMany({ where: { patientId: patient.id, status: { not: "CANCELLED" } }, orderBy: { date: "desc" }, take: 20 }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.orders.title")} actions={<Link href="/shop" className="btn-primary">{t("dashboard.orders.shop")}</Link>} />
      {!orders.length && <Empty>{t("dashboard.orders.none")}</Empty>}
      {orders.map((o) => (
        <div key={o.id} className="card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><div className="font-serif text-xl font-semibold">{o.number}</div><div className="text-xs text-charcoal-500">{fmtDateTime(o.createdAt, intl)} · {label(o.paymentMethod)} · <Badge s={o.paymentStatus} /></div></div>
            <div className="flex items-center gap-2">
              <Badge s={o.status} />
              {o.status === "PENDING" && isManual(o.paymentMethod) && o.paymentStatus === "PENDING" && <Link href={`/checkout/pay?order=${o.id}&t=${proofToken(o.id)}`} className="btn-primary btn-sm" data-testid="how-to-pay">{t("dashboard.orders.howToPay")}</Link>}
              {["PENDING", "CONFIRMED"].includes(o.status) && <form action={requestOrderAction}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="kind" value="cancel" /><button className="btn-ghost btn-sm text-red-700">{t("dashboard.orders.cancelOrder")}</button></form>}
              {o.status === "DELIVERED" && <form action={requestOrderAction}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="kind" value="return" /><button className="btn-ghost btn-sm">{t("dashboard.orders.requestReturn")}</button></form>}
            </div>
          </div>
          <div className="mt-3 overflow-x-auto"><table className="table"><tbody>
            {o.items.map((i) => <tr key={i.id}><td>{i.name}<div className="text-xs text-charcoal-500">{t("dashboard.orders.batch", { batch: i.batchNo ?? "" })}</div></td><td>× {i.quantity}</td><td className="text-right">{inr(i.price * i.quantity)}</td></tr>)}
            <tr><td colSpan={2} className="text-right text-charcoal-500">{t("dashboard.orders.delivery")}</td><td className="text-right">{o.shipping ? inr(o.shipping) : t("dashboard.orders.free")}</td></tr>
            {o.discount > 0 && <tr><td colSpan={2} className="text-right text-charcoal-500">{t("dashboard.orders.discount")}</td><td className="text-right">−{inr(o.discount)}</td></tr>}
            <tr><td colSpan={2} className="text-right font-semibold">{t("dashboard.orders.total", { tax: inr(o.tax) })}</td><td className="text-right font-semibold">{inr(o.total)}</td></tr>
          </tbody></table></div>
          {o.trackingNo && <p className="mt-2 text-sm">{t("dashboard.orders.courier", { courier: o.courier ?? "", tracking: o.trackingNo })}</p>}
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-charcoal-500">{o.events.map((e) => <span key={e.id}>{label(e.status)} {fmtDate(e.createdAt, intl)} ›</span>)}</div>
        </div>
      ))}
      <section className="card">
        <h2 className="section-title">{t("dashboard.orders.appointmentPayments")}</h2>
        {/* Five columns: on a phone the table scrolls inside its box, not the whole page. */}
        <div className="mt-3 overflow-x-auto"><table className="table">
          <thead><tr><th>{t("dashboard.orders.booking")}</th><th>{t("dashboard.orders.date")}</th><th>{t("dashboard.orders.amount")}</th><th>{t("dashboard.orders.method")}</th><th>{t("dashboard.orders.status")}</th></tr></thead>
          <tbody>{payments.map((a) => <tr key={a.id}><td>{a.ref}</td><td>{fmtDate(a.date, intl)}</td><td>{inr(a.fee - a.discount)}</td><td>{label(a.paymentMethod)}</td><td><Badge s={a.paymentStatus} /></td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
}
