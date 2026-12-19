import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, Notice, PageHeader } from "@/components/ui";
import { reconcileAllAction, saveManualSettingsAction } from "@/app/actions/payments";
import { configured, modeOf, paymentConfigProblems, usable, type ProviderName } from "@/lib/payments/providers";
import { BANK_FIELDS, bankDetails, bankReady, manualHoldDays, NON_COD_METHODS, parseMethods, PAYID_FIELDS, payIdDetails, payIdReady, STORE_CURRENCY } from "@/lib/payments/methods";
import { orderAlertEmail } from "@/lib/staff-alerts";
import { siteUrl } from "@/lib/site";
import { fmtDateTime, inr } from "@/lib/format";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

const PROVIDER_NAMES: Record<ProviderName, string> = { RAZORPAY: "Razorpay", STRIPE: "Stripe", PAYPAL: "PayPal" };

/**
 * Admin › Online payments: gateway set-up (names only, never values), webhook addresses, bank transfer and PayID details,
 * transfers waiting for a bank-statement check, every payment, reconciliation.
 */
export default async function Payments({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const session = await requirePermission("orders:manage");
  const t = await getT();
  const { status } = await searchParams;
  const providers: ProviderName[] = ["RAZORPAY", "STRIPE", "PAYPAL"];
  const [payments, countries, pendingRefunds, bank, payId, holdDays, alertTo, waiting] = await Promise.all([
    db.payment.findMany({ where: { kind: "ORDER", method: { in: [...NON_COD_METHODS] }, ...(status ? { status } : {}) }, orderBy: { createdAt: "desc" }, take: 100, include: { refunds: true } }),
    db.country.findMany({ select: { code: true, name: true, paymentProvider: true, paymentMethods: true } }),
    db.refund.count({ where: { status: "PENDING" } }),
    bankDetails(), payIdDetails(), manualHoldDays(), orderAlertEmail(),
    db.payment.findMany({ where: { kind: "ORDER", method: { in: ["BANK_TRANSFER", "PAYID"] }, status: { in: ["CREATED", "EXPIRED"] } }, orderBy: [{ proofAt: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }], take: 50 }),
  ]);
  const orders = new Map((await db.order.findMany({ where: { id: { in: [...payments, ...waiting].map((p) => p.refId) } }, select: { id: true, number: true, status: true } })).map((o) => [o.id, o]));
  const usedBy = (m: string) => countries.filter((c) => (parseMethods(c) as string[]).includes(m)).map((c) => c.name).join(", ") || "—";
  const problems = paymentConfigProblems();
  const base = siteUrl();
  const superAdmin = session.role === "SUPER_ADMIN";
  return (
    <div className="space-y-6">
      <PageHeader title={t("payments.admin.title")} sub={t("payments.admin.sub")} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((p) => {
          const u = usable(p), m = modeOf(p);
          return (
            <div key={p} className="card space-y-2 text-sm" data-testid={`provider-${p}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl font-semibold">{PROVIDER_NAMES[p]}</h2>
                <span className={`badge ${u.ok ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`} data-testid={`provider-state-${p}`}>
                  {u.ok ? t(`payments.admin.state.on${u.mode}`) : t(`payments.admin.state.${u.reason}`)}</span></div>
              <p>{t("payments.admin.keys")}: <b>{configured(p) ? (m ?? "?") : t("payments.admin.notSet")}</b></p>
              <p>{t("payments.admin.countries")}: {usedBy(p)}</p>
              <p className="text-xs text-charcoal-600">{t("payments.admin.webhook")}: <code className="break-all">{base}/api/payments/webhook/{p.toLowerCase()}</code></p>
              <p className="text-xs text-charcoal-500 [overflow-wrap:anywhere]">{t(`payments.admin.events${p}`)}</p>
            </div>
          );
        })}
      </div>
      {problems.length > 0 && <Notice tone="error"><ul className="list-disc pl-5">{problems.map((x) => <li key={x}>{x}</li>)}</ul></Notice>}
      <Notice tone="warn">{t("payments.admin.liveRule")}</Notice>

      <div className="card space-y-3" data-testid="manual-methods">
        <h2 className="section-title">{t("payments.admin.manualTitle")}</h2>
        <p className="text-sm text-charcoal-600">{t("payments.admin.manualIntro")}</p>
        <div className="flex flex-wrap gap-3 text-sm">
          <span data-testid="manual-state-BANK_TRANSFER">{t("payments.method.BANK_TRANSFER")}: <b>{bankReady(bank) ? t("payments.admin.ready") : t("payments.admin.detailsMissing")}</b> · {t("payments.admin.countries")}: {usedBy("BANK_TRANSFER")}</span>
          <span data-testid="manual-state-PAYID">{t("payments.method.PAYID")}: <b>{STORE_CURRENCY !== "AUD" ? t("payments.admin.payIdCurrency", { currency: STORE_CURRENCY }) : payIdReady(payId) ? t("payments.admin.ready") : t("payments.admin.detailsMissing")}</b> · {t("payments.admin.countries")}: {usedBy("PAYID")}</span>
        </div>
        {superAdmin ? (
          <ActionForm action={saveManualSettingsAction} submit={t("payments.admin.manualSave")} className="space-y-3">
            <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="label">{t("payments.method.BANK_TRANSFER")}</legend>
              {BANK_FIELDS.map((f) => <Field key={f} label={t(`cart.manual.field.${f}`)} name={`bank_${f}`} defaultValue={bank[f]} maxLength={f === "note" ? 300 : 80} className={f === "note" ? "sm:col-span-2" : ""} />)}
            </fieldset>
            <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="label">{t("payments.method.PAYID")}</legend>
              {PAYID_FIELDS.map((f) => <Field key={f} label={t(`cart.manual.field.${f}`)} name={`payid_${f}`} defaultValue={payId[f]} maxLength={f === "note" ? 300 : 80} className={f === "note" ? "sm:col-span-2" : ""} />)}
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("payments.admin.holdDays")} name="holdDays" type="number" min={1} max={14} defaultValue={String(holdDays)} hint={t("payments.admin.holdDaysHint")} />
              <Field label={t("payments.admin.alertEmail")} name="alertEmail" type="email" defaultValue={alertTo} hint={t("payments.admin.alertEmailHint")} />
            </div>
          </ActionForm>
        ) : <p className="text-xs text-charcoal-500">{t("payments.admin.superOnlyNote")}</p>}
      </div>

      <div className="card space-y-3" data-testid="awaiting-transfers">
        <h2 className="section-title">{t("payments.admin.awaitingTitle")}</h2>
        {!waiting.length ? <p className="text-sm text-charcoal-500">{t("payments.admin.awaitingNone")}</p> : (
          <div className="overflow-x-auto"><table className="table text-sm">
            <thead><tr><th>{t("payments.admin.order")}</th><th>{t("payments.admin.provider")}</th><th>{t("payments.admin.amount")}</th><th>{t("payments.admin.reference")}</th><th>{t("payments.admin.proof")}</th></tr></thead>
            <tbody>{waiting.map((p) => (
              <tr key={p.id}>
                <td><Link className="underline" href={`/admin/orders/${p.refId}`}>{orders.get(p.refId)?.number ?? p.refId}</Link>{orders.get(p.refId)?.status === "CANCELLED" && <span className="ml-1 text-xs text-red-700">({t.label("admin.status", "CANCELLED", "Cancelled")})</span>}</td>
                <td>{t(`payments.method.${p.method}`)}</td><td>{inr(p.amount)}</td><td className="font-mono">{p.reference}</td>
                <td>{p.proofAt ? fmtDateTime(p.proofAt) : "—"}</td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">{t("payments.admin.list")}</h2>
          <div className="flex gap-2 text-sm">{["", "CREATED", "PAID", "FAILED", "EXPIRED"].map((s) => <Link key={s} href={s ? `/admin/payments?status=${s}` : "/admin/payments"} className={(status ?? "") === s ? "font-semibold underline" : "underline"}>{s ? t.label("admin.status", s, s) : t("payments.admin.all")}</Link>)}</div>
        </div>
        <p className="text-sm text-charcoal-600">{t("payments.admin.pendingRefunds", { count: pendingRefunds })}</p>
        <ActionForm action={reconcileAllAction} submit={t("payments.admin.reconcileAll")} submitClass="btn-outline"><span /></ActionForm>
        <div className="overflow-x-auto"><table className="table text-sm" data-testid="payments-table">
          <thead><tr><th>{t("payments.admin.when")}</th><th>{t("payments.admin.order")}</th><th>{t("payments.admin.provider")}</th><th>{t("payments.admin.amount")}</th><th>{t("payments.admin.status")}</th><th>{t("payments.admin.refunded")}</th></tr></thead>
          <tbody>{payments.map((p) => (
            <tr key={p.id}>
              <td>{fmtDateTime(p.createdAt)}</td>
              <td><Link className="underline" href={`/admin/orders/${p.refId}`}>{orders.get(p.refId)?.number ?? p.refId}</Link></td>
              <td>{t(`payments.method.${p.method}`)}{p.mode === "TEST" && <span className="ml-1 rounded bg-amber-100 px-1 text-xs font-semibold text-amber-900">TEST</span>}</td>
              <td>{inr(p.amount)}</td>
              <td><Badge s={p.status} text={t.label("admin.status", p.status, p.status)} />{p.error && <div className="text-xs text-red-700">{p.error}</div>}</td>
              <td>{p.refunds.filter((r) => r.status === "PROCESSED").reduce((n, r) => n + r.amount, 0) ? inr(p.refunds.filter((r) => r.status === "PROCESSED").reduce((n, r) => n + r.amount, 0)) : "—"}{p.refunds.some((r) => r.status === "PENDING") ? ` (${t("payments.admin.pending")})` : ""}</td>
            </tr>))}
          </tbody>
        </table></div>
        {!payments.length && <p className="text-sm text-charcoal-500">{t("payments.admin.none")}</p>}
      </div>
    </div>
  );
}
