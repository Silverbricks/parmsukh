import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Badge, Field, PageHeader, Select } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { markRefunded, updateOrder } from "@/app/actions/admin";
import { CLINIC, ORDER_STATUSES } from "@/lib/constants";
import { fmtDateTime, inr, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePermission("orders:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o) notFound();
  const gstin = (await db.clinicSetting.findUnique({ where: { key: "gstin" } }))?.value;
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.order.title", { number: o.number })} sub={`${fmtDateTime(o.createdAt, intl)} · ${o.isGuest ? t("admin.order.guestCheckout") : t("admin.order.registered")}`} actions={<PrintButton label={t("admin.order.print")} />} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card">
          <div className="mb-4 hidden print:block">
            <div className="font-serif text-2xl font-bold text-forest-800">{CLINIC.brand}</div>
            <div className="text-xs">{CLINIC.name} · {CLINIC.address}{gstin ? ` · GSTIN ${gstin}` : ""}</div>
            <div className="mt-2 text-sm font-semibold">{t("admin.order.taxInvoice", { number: o.number })}</div>
          </div>
          <div className="text-sm"><b>{o.name}</b> · {o.mobile}{o.email ? ` · ${o.email}` : ""}<br />{o.line1}{o.line2 ? `, ${o.line2}` : ""}, {o.city}, {o.state} {o.pinCode}</div>
          <table className="table mt-4">
            <thead><tr><th>{t("admin.order.item")}</th><th>{t("admin.order.batch")}</th><th>{t("admin.order.qty")}</th><th>{t("admin.order.mrp")}</th><th>{t("admin.order.price")}</th><th className="text-right">{t("admin.order.amount")}</th></tr></thead>
            <tbody>
              {o.items.map((i) => <tr key={i.id}><td>{i.name}</td><td className="font-mono text-xs">{i.batchNo}</td><td>{i.quantity}</td><td>{inr(i.mrp)}</td><td>{inr(i.price)}</td><td className="text-right">{inr(i.price * i.quantity)}</td></tr>)}
              <tr><td colSpan={5} className="text-right">{t("admin.order.subtotal")}</td><td className="text-right">{inr(o.subtotal)}</td></tr>
              {o.discount > 0 && <tr><td colSpan={5} className="text-right">{t("admin.order.discount", { code: o.couponCode ?? "" })}</td><td className="text-right">−{inr(o.discount)}</td></tr>}
              <tr><td colSpan={5} className="text-right">{t("admin.order.shipping")}</td><td className="text-right">{inr(o.shipping)}</td></tr>
              <tr><td colSpan={5} className="text-right text-xs text-charcoal-500">{t("admin.order.gst")}</td><td className="text-right text-xs">{inr(o.tax)}</td></tr>
              <tr><td colSpan={5} className="text-right font-semibold">{t("admin.order.total")}</td><td className="text-right font-semibold">{inr(o.total)}</td></tr>
            </tbody>
          </table>
          <h3 className="mt-6 font-semibold">{t("admin.order.history")}</h3>
          <ol className="mt-2 space-y-1 border-l-2 border-forest-200 pl-4 text-sm">
            {o.events.map((e) => <li key={e.id}><b>{t.label("admin.status", e.status, label(e.status))}</b> · {fmtDateTime(e.createdAt, intl)}{e.note ? ` – ${e.note}` : ""}</li>)}
          </ol>
        </div>
        <div className="no-print space-y-4">
          <div className="card text-sm">
            <div className="flex justify-between"><span>{t("admin.order.status")}</span><Badge s={o.status} text={t.label("admin.status", o.status, label(o.status))} /></div>
            <div className="mt-2 flex justify-between"><span>{t("admin.order.payment")}</span><span>{t.label("admin.payMethod", o.paymentMethod, label(o.paymentMethod))} <Badge s={o.paymentStatus} text={t.label("admin.status", o.paymentStatus, label(o.paymentStatus))} /></span></div>
            {o.paymentStatus === "REFUND_REQUESTED" && <form action={markRefunded} className="mt-3"><input type="hidden" name="id" value={o.id} /><button className="btn-outline w-full">{t("admin.order.markRefund")}</button></form>}
          </div>
          <div className="card">
            <h2 className="section-title">{t("admin.order.update")}</h2>
            <ActionForm action={updateOrder} submit={t("admin.order.updateBtn")} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={o.id} />
              <Select label={t("admin.order.status")} name="status" required options={ORDER_STATUSES.map((s) => [s, t.label("admin.status", s, label(s))] as [string, string])} defaultValue={o.status} />
              <Field label={t("admin.order.courier")} name="courier" defaultValue={o.courier} />
              <Field label={t("admin.order.tracking")} name="trackingNo" defaultValue={o.trackingNo} />
              <Area label={t("admin.order.note")} name="note" rows={2} />
              <p className="text-xs text-charcoal-500">{t("admin.order.cancelNote")}</p>
            </ActionForm>
          </div>
        </div>
      </div>
    </div>
  );
}
