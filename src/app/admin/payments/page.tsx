import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Notice, PageHeader } from "@/components/ui";
import { reconcileAllAction } from "@/app/actions/payments";
import { configured, modeOf, paymentConfigProblems, usable, type ProviderName } from "@/lib/payments/providers";
import { siteUrl } from "@/lib/site";
import { fmtDateTime, inr } from "@/lib/format";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** Admin › Payments: provider set-up (names only, never values), webhook addresses, all online payments, reconciliation. */
export default async function Payments({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePermission("orders:manage");
  const t = await getT();
  const { status } = await searchParams;
  const providers: ProviderName[] = ["RAZORPAY", "STRIPE"];
  const [payments, countries, pendingRefunds] = await Promise.all([
    db.payment.findMany({ where: { provider: { in: providers }, ...(status ? { status } : {}) }, orderBy: { createdAt: "desc" }, take: 100, include: { refunds: true } }),
    db.country.findMany({ where: { paymentProvider: { not: "" } }, select: { code: true, name: true, paymentProvider: true } }),
    db.refund.count({ where: { status: "PENDING" } }),
  ]);
  const orders = new Map((await db.order.findMany({ where: { id: { in: payments.map((p) => p.refId) } }, select: { id: true, number: true } })).map((o) => [o.id, o.number]));
  const problems = paymentConfigProblems();
  const base = siteUrl();
  return (
    <div className="space-y-6">
      <PageHeader title={t("payments.admin.title")} sub={t("payments.admin.sub")} />
      <div className="grid gap-4 md:grid-cols-2">
        {providers.map((p) => {
          const u = usable(p), m = modeOf(p);
          return (
            <div key={p} className="card space-y-2 text-sm" data-testid={`provider-${p}`}>
              <div className="flex items-baseline justify-between"><h2 className="text-xl font-semibold">{p === "RAZORPAY" ? "Razorpay" : "Stripe"}</h2>
                <span className={`badge ${u.ok ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`} data-testid={`provider-state-${p}`}>
                  {u.ok ? t(`payments.admin.state.on${u.mode}`) : t(`payments.admin.state.${u.reason}`)}</span></div>
              <p>{t("payments.admin.keys")}: <b>{configured(p) ? (m ?? "?") : t("payments.admin.notSet")}</b></p>
              <p>{t("payments.admin.countries")}: {countries.filter((c) => c.paymentProvider === p).map((c) => c.name).join(", ") || "—"}</p>
              <p className="text-xs text-charcoal-600">{t("payments.admin.webhook")}: <code className="break-all">{base}/api/payments/webhook/{p.toLowerCase()}</code></p>
              <p className="text-xs text-charcoal-500">{t(`payments.admin.events${p}`)}</p>
            </div>
          );
        })}
      </div>
      {problems.length > 0 && <Notice tone="error"><ul className="list-disc pl-5">{problems.map((x) => <li key={x}>{x}</li>)}</ul></Notice>}
      <Notice tone="warn">{t("payments.admin.liveRule")}</Notice>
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
              <td><Link className="underline" href={`/admin/orders/${p.refId}`}>{orders.get(p.refId) ?? p.refId}</Link></td>
              <td>{p.provider}{p.mode === "TEST" && <span className="ml-1 rounded bg-amber-100 px-1 text-xs font-semibold text-amber-900">TEST</span>}</td>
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
