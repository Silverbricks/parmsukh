import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Notice, PageHeader, Stat } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { checkEmailConfig, emailHash } from "@/lib/email";
import { sendTestEmail } from "@/app/actions/admin";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

/**
 * /admin/email (CMS Phase 0, 15 Dec 2026): is email set up, how many emails went out or failed this week, and the latest
 * attempts. Search by full address uses the keyed hash, so the log never holds the address itself.
 */
export default async function EmailDeliveryPage({ searchParams }: { searchParams: Promise<{ q?: string; failed?: string }> }) {
  const s = await requirePermission("notifications:manage");
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const intl = LOCALES[await getLocale()].intl;
  const q = (sp.q ?? "").trim().slice(0, 200);
  const failedOnly = sp.failed === "1";
  const since = new Date(Date.now() - 7 * 864e5);
  const where = { ...(q ? { toHash: emailHash(q) } : {}), ...(failedOnly ? { status: "FAILED" } : {}) };
  const [problems, sent, failed, rows] = await Promise.all([
    checkEmailConfig(),
    db.emailDelivery.count({ where: { status: "SENT", createdAt: { gte: since } } }),
    db.emailDelivery.count({ where: { status: "FAILED", createdAt: { gte: since } } }),
    db.emailDelivery.findMany({ where, orderBy: { createdAt: "desc" }, take: 100 }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminCms.email.title")} sub={t("adminCms.email.sub")} />
      <div className="card space-y-3" data-testid="email-config">
        <h2 className="section-title">{t("adminCms.email.setup")}</h2>
        {problems.length
          ? <ul className="list-disc rounded-lg bg-red-50 py-2 pl-8 pr-3 text-sm text-red-800">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
          : <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{t("adminCms.email.setupOk")}</p>}
        {can(s.role, "clinic:manage") && <ActionForm action={sendTestEmail} submit={t("admin.settings.test")} pendingText={t("admin.settings.checking")} submitClass="btn-outline"><span /></ActionForm>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label={t("adminCms.email.sentWeek")} value={sent} />
        <Stat label={t("adminCms.email.failedWeek")} value={failed} tone={failed ? "red" : "forest"} href="/admin/email?failed=1" />
      </div>
      <div className="card space-y-4">
        <form method="get" className="flex flex-wrap items-end gap-3" role="search">
          <label className="block min-w-64 flex-1"><span className="label">{t("adminCms.email.search")}</span>
            <input className="input" type="email" name="q" defaultValue={q} placeholder={t("adminCms.email.searchPlaceholder")} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="failed" value="1" defaultChecked={failedOnly} /> {t("adminCms.email.onlyFailed")}</label>
          <button className="btn-primary" type="submit">{t("adminCms.email.searchBtn")}</button>
          {(q || failedOnly) && <Link href="/admin/email" className="text-sm underline">{t("adminCms.email.clear")}</Link>}
        </form>
        <Notice tone="info">{t("adminCms.email.privacy")}</Notice>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="email-log">
            <thead><tr className="text-left text-charcoal-500"><th className="py-2 pr-3">{t("adminCms.email.when")}</th><th className="pr-3">{t("adminCms.email.type")}</th><th className="pr-3">{t("adminCms.email.to")}</th><th className="pr-3">{t("adminCms.email.status")}</th><th>{t("adminCms.email.detail")}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-ivory-200 align-top">
                  <td className="py-2 pr-3 whitespace-nowrap">{fmtDateTime(r.createdAt, intl)}</td>
                  <td className="pr-3">{t.label("adminCms.email.tag", r.tag, r.tag)}</td>
                  <td className="pr-3">{r.toMasked}</td>
                  <td className="pr-3"><Badge s={r.status === "SENT" ? "COMPLETED" : "CANCELLED"} text={t(`adminCms.email.${r.status === "SENT" ? "sent" : "failed"}`)} /></td>
                  <td className="break-words text-charcoal-700">{r.status === "SENT" ? r.providerMessageId : r.error}{r.attempts > 1 && <span className="text-charcoal-500"> · {t("adminCms.email.attempts", { n: r.attempts })}</span>}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={5} className="py-3 text-charcoal-500">{t("adminCms.email.none")}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
