import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Badge, Field, PageHeader, Select } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { markRefunded, updateOrder } from "@/app/actions/admin";
import { reconcileAction, refundOrderAction, verifyManualPaymentAction } from "@/app/actions/payments";
import { isManual, NON_COD_METHODS } from "@/lib/payments/methods";
import { istNow } from "@/lib/format";
import { allowedNextStatuses } from "@/lib/order-flow";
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
  const payments = await db.payment.findMany({ where: { kind: "ORDER", refId: o.id, method: { in: [...NON_COD_METHODS] } }, include: { refunds: { orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "asc" } });
  const paid = payments.find((p) => p.status === "PAID");
  const refundedOrPending = paid ? paid.refunds.filter((r) => r.status !== "FAILED").reduce((n, r) => n + r.amount, 0) : 0;
  const refundable = paid ? paid.amount - refundedOrPending : 0;
  const nextStatuses = allowedNextStatuses(o);
  const manualOpen = payments.find((p) => isManual(p.method) && p.status !== "PAID");
  const paidManual = !!paid && isManual(paid.method);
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
          <div className="text-sm [overflow-wrap:anywhere]"><b>{o.name}</b> · {o.mobile}{o.email ? ` · ${o.email}` : ""}<br />{o.line1}{o.line2 ? `, ${o.line2}` : ""}, {o.city}, {o.state} {o.pinCode}</div>
          <div className="mt-4 overflow-x-auto"><table className="table">
            <thead><tr><th>{t("admin.order.item")}</th><th>{t("admin.order.batch")}</th><th>{t("admin.order.qty")}</th><th>{t("admin.order.mrp")}</th><th>{t("admin.order.price")}</th><th className="text-right">{t("admin.order.amount")}</th></tr></thead>
            <tbody>
              {o.items.map((i) => <tr key={i.id}><td>{i.name}</td><td className="font-mono text-xs">{i.batchNo}</td><td>{i.quantity}</td><td>{inr(i.mrp)}</td><td>{inr(i.price)}</td><td className="text-right">{inr(i.price * i.quantity)}</td></tr>)}
              <tr><td colSpan={5} className="text-right">{t("admin.order.subtotal")}</td><td className="text-right">{inr(o.subtotal)}</td></tr>
              {o.discount > 0 && <tr><td colSpan={5} className="text-right">{t("admin.order.discount", { code: o.couponCode ?? "" })}</td><td className="text-right">−{inr(o.discount)}</td></tr>}
              <tr><td colSpan={5} className="text-right">{t("admin.order.shipping")}</td><td className="text-right">{inr(o.shipping)}</td></tr>
              <tr><td colSpan={5} className="text-right text-xs text-charcoal-500">{t("admin.order.gst")}</td><td className="text-right text-xs">{inr(o.tax)}</td></tr>
              <tr><td colSpan={5} className="text-right font-semibold">{t("admin.order.total")}</td><td className="text-right font-semibold">{inr(o.total)}</td></tr>
            </tbody>
          </table></div>
          <h3 className="mt-6 font-semibold">{t("admin.order.history")}</h3>
          <ol className="mt-2 space-y-1 border-l-2 border-forest-200 pl-4 text-sm">
            {o.events.map((e) => <li key={e.id}><b>{t.label("admin.status", e.status, label(e.status))}</b> · {fmtDateTime(e.createdAt, intl)}{e.note ? ` – ${e.note}` : ""}</li>)}
          </ol>
        </div>
        <div className="no-print space-y-4">
          <div className="card text-sm">
            <div className="flex justify-between"><span>{t("admin.order.status")}</span><Badge s={o.status} text={t.label("admin.status", o.status, label(o.status))} /></div>
            <div className="mt-2 flex justify-between"><span>{t("admin.order.payment")}</span><span>{t.label("admin.payMethod", o.paymentMethod, label(o.paymentMethod))} <Badge s={o.paymentStatus} text={t.label("admin.status", o.paymentStatus, label(o.paymentStatus))} /></span></div>
            {payments.length > 0 && (
              <div className="mt-3 space-y-2 border-t border-ivory-200 pt-3" data-testid="order-payments">
                {payments.map((p) => (
                  <div key={p.id} className="text-xs">
                    <div className="flex flex-wrap items-center gap-1"><b>{t(`payments.method.${p.method}`)}</b>{p.mode === "TEST" && <span className="rounded bg-amber-100 px-1 font-semibold text-amber-900" data-testid="payment-test">TEST</span>}
                      <Badge s={p.status} text={t.label("admin.status", p.status, p.status)} /> {inr(p.amount)}</div>
                    {p.providerPaymentId && <div className="break-all text-charcoal-500">{p.providerPaymentId}</div>}
                    {isManual(p.method) && <div className="text-charcoal-600">{t("payments.admin.reference")}: <b className="font-mono">{p.reference}</b></div>}
                    {p.proofAt && <div data-testid="proof-link"><a className="underline" href={`/api/admin/payment-proof/${p.id}`} target="_blank" rel="noopener">{t("payments.admin.viewProof")}</a> · {fmtDateTime(p.proofAt, intl)}</div>}
                    {p.verifiedAt && <div className="text-forest-700" data-testid="verified-note">{t("payments.admin.verifiedOn", { when: fmtDateTime(p.verifiedAt, intl) })} {p.verifyNote}</div>}
                    {p.error && <div className="text-red-700">{p.error}</div>}
                    {p.refunds.map((rf) => <div key={rf.id} data-testid="refund-row">{t("payments.admin.refundRow", { amount: inr(rf.amount), status: t.label("admin.status", rf.status, rf.status), when: fmtDateTime(rf.createdAt, intl) })}{rf.error ? ` – ${rf.error}` : ""}</div>)}
                    {!isManual(p.method) && <ActionForm action={reconcileAction} submit={t("payments.admin.check")} submitClass="btn-ghost btn-sm" className="mt-1"><input type="hidden" name="paymentId" value={p.id} /></ActionForm>}
                  </div>
                ))}
                {manualOpen && (<div data-testid="verify-form">
                  <ActionForm action={verifyManualPaymentAction} submit={t("payments.admin.verifyBtn")} submitClass="btn-primary w-full" className="space-y-2 border-t border-ivory-200 pt-2">
                    <input type="hidden" name="orderId" value={o.id} />
                    <p className="text-xs text-charcoal-600">{t("payments.admin.verifyHelp", { reference: manualOpen.reference, amount: inr(manualOpen.amount) })}</p>
                    <Field label={t("payments.admin.verifyAmount")} name="amount" type="number" required />
                    <Field label={t("payments.admin.bankReference")} name="bankReference" required maxLength={80} />
                    <Field label={t("payments.admin.receivedOn")} name="receivedOn" type="date" required max={istNow().date} />
                    <Field label={t("payments.admin.verifyNote")} name="note" maxLength={200} />
                  </ActionForm>
                </div>)}
                {paid && refundable > 0 && (
                  <ActionForm action={refundOrderAction} submit={paidManual ? t("payments.admin.refundRecordBtn") : t("payments.admin.refundBtn")} submitClass="btn-outline w-full" className="space-y-2 border-t border-ivory-200 pt-2">
                    <input type="hidden" name="orderId" value={o.id} />
                    <Field label={t("payments.admin.refundAmount", { max: inr(refundable) })} name="amount" type="number" min={1} max={refundable} required defaultValue={String(refundable)} />
                    <Field label={t("payments.admin.refundReason")} name="reason" required maxLength={300} />
                    {paidManual && <Field label={t("payments.admin.refundReference")} name="reference" required maxLength={80} />}
                    <p className="text-xs text-charcoal-500">{paidManual ? t("payments.admin.refundHelpManual") : t("payments.admin.refundHelp")}</p>
                  </ActionForm>
                )}
              </div>
            )}
            {o.paymentStatus === "REFUND_REQUESTED" && !paid && <form action={markRefunded} className="mt-3"><input type="hidden" name="id" value={o.id} /><button className="btn-outline w-full">{t("admin.order.markRefund")}</button></form>}
          </div>
          <div className="card">
            <h2 className="section-title">{t("admin.order.update")}</h2>
            <ActionForm action={updateOrder} submit={t("admin.order.updateBtn")} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={o.id} />
              <Select label={t("admin.order.status")} name="status" required options={ORDER_STATUSES.filter((s) => s === o.status || nextStatuses.includes(s)).map((s) => [s, t.label("admin.status", s, label(s))] as [string, string])} defaultValue={o.status} />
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
