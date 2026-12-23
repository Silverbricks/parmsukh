import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/ui";
import { StepUpNotice } from "@/components/step-up-notice";
import { setPremiumMode } from "@/app/actions/health-library";
import { CONDITION_CATEGORIES, LIBRARY_CATEGORIES, categoriesOf } from "@/lib/conditions";
import { PREMIUM_MODES, grantActive } from "@/lib/health-library";
import { premiumMode } from "@/lib/health-library-data";
import { conditionCategoryHref, LIBRARY_PATH } from "@/lib/url-map";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("healthLibrary.admin.title") };
}

/**
 * Natural Health & Treatment Library dashboard (owner request §6): progress per category, review queues, formulas,
 * premium access and the premium setting. Content itself is edited in the existing Health conditions editor.
 */
export default async function LibraryAdmin() {
  const s = await requireAnyPermission(["content:edit", "content:review", "formulas:approve", "library:premium"]);
  const t = await getT();
  const [conditions, formulas, grants, openRequests, mode] = await Promise.all([
    db.healthCondition.findMany({ select: { id: true, category: true, extraCategories: true, status: true, access: true, linkTo: true, featured: true } }),
    db.healthFormula.groupBy({ by: ["status"], _count: true }),
    db.libraryAccess.findMany({ select: { scope: true, conditionId: true, startsAt: true, expiresAt: true, revokedAt: true } }),
    db.libraryAccessRequest.count({ where: { status: "OPEN" } }),
    premiumMode(),
  ]);
  const status = (st: string) => conditions.filter((c) => c.status === st).length;
  const stat = (label: string, value: number | string, testid: string, href?: string) => (
    <div className="card" data-testid={testid}><div className="text-xs uppercase tracking-wide text-charcoal-500">{label}</div><div className="mt-1 text-2xl font-semibold">{href ? <Link className="underline" href={href}>{value}</Link> : value}</div></div>
  );
  const fcount = (st: string) => formulas.find((f) => f.status === st)?._count ?? 0;
  return (
    <div className="space-y-6">
      <PageHeader title={t("healthLibrary.admin.title")} sub={t("healthLibrary.admin.sub")}
        actions={<div className="flex flex-wrap gap-2">
          <Link href="/admin/conditions" className="btn-outline">{t("healthLibrary.admin.conditions")}</Link>
          <Link href="/admin/health-library/formulas" className="btn-outline">{t("healthLibrary.admin.formulas")}</Link>
          {can(s.role, "library:premium") && <Link href="/admin/health-library/access" className="btn-outline">{t("healthLibrary.admin.accessTitle")}</Link>}
          <Link href={LIBRARY_PATH} className="btn-outline" target="_blank">{t("healthLibrary.admin.viewPublic")}</Link>
        </div>} />
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6" data-testid="library-stats">
        {stat(t("healthLibrary.admin.entries"), conditions.length, "stat-entries", "/admin/conditions")}
        {stat(t("healthLibrary.admin.inReview"), status("IN_REVIEW"), "stat-review", "/admin/conditions?status=IN_REVIEW")}
        {stat(t("healthLibrary.admin.published"), status("PUBLISHED"), "stat-published", "/admin/conditions?status=PUBLISHED")}
        {stat(t("healthLibrary.admin.formulasInReview"), fcount("IN_REVIEW"), "stat-formulas-review", "/admin/health-library/formulas?status=IN_REVIEW")}
        {stat(t("healthLibrary.admin.formulasApproved"), fcount("APPROVED"), "stat-formulas-approved", "/admin/health-library/formulas?status=APPROVED")}
        {stat(t("healthLibrary.admin.activeAccess"), grants.filter((g) => grantActive(g)).length, "stat-access", can(s.role, "library:premium") ? "/admin/health-library/access" : undefined)}
      </div>
      <div className="card overflow-x-auto">
        <h2 className="section-title">{t("healthLibrary.admin.byCategory")}</h2>
        <table className="table mt-2" data-testid="library-categories-table">
          <thead><tr><th>{t("adminContent.conditions.colCategory")}</th><th>{t("healthLibrary.admin.entries")}</th><th>{t("healthLibrary.admin.linked")}</th><th>{t("healthLibrary.admin.inReview")}</th><th>{t("healthLibrary.admin.published")}</th><th>{t("healthLibrary.admin.premium")}</th></tr></thead>
          <tbody>{LIBRARY_CATEGORIES.map((k) => {
            const rows = conditions.filter((c) => categoriesOf(c).includes(k));
            return (
              <tr key={k}>
                <td><Link className="underline" href={`/admin/conditions?category=${k}`}>{t.label("labels.conditionCategory", k, CONDITION_CATEGORIES[k])}</Link> <Link className="text-xs text-charcoal-500 underline" href={conditionCategoryHref(k)} target="_blank">↗</Link></td>
                <td>{rows.length}</td><td>{rows.filter((c) => c.linkTo).length}</td><td>{rows.filter((c) => c.status === "IN_REVIEW").length}</td>
                <td>{rows.filter((c) => c.status === "PUBLISHED").length}</td><td>{rows.filter((c) => c.access === "PREMIUM").length}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      {can(s.role, "library:premium") && (
        <div className="card space-y-3" data-testid="premium-mode">
          <h2 className="section-title">{t("healthLibrary.admin.modeTitle")}</h2>
          <p className="text-sm text-charcoal-600">{t("healthLibrary.admin.modeHelp")}</p>
          <p className="text-sm">{t("healthLibrary.admin.modeNow")} <b data-testid="premium-mode-now">{t(`healthLibrary.mode.${mode}`)}</b>{openRequests > 0 && <> · <Link className="underline" href="/admin/health-library/access">{t("healthLibrary.admin.openRequests", { n: openRequests })}</Link></>}</p>
          <StepUpNotice t={t} s={s} next="/admin/health-library" />
          <ActionForm action={setPremiumMode} submit={t("healthLibrary.admin.saveMode")} className="flex flex-wrap items-end gap-3" id="premium-mode-form">
            <label className="text-sm">{t("healthLibrary.admin.mode")}
              <select name="mode" className="input mt-1 w-72" defaultValue={mode}>{PREMIUM_MODES.map((m) => <option key={m} value={m}>{t(`healthLibrary.mode.${m}`)}</option>)}</select>
            </label>
            <label className="flex-1 text-sm">{t("adminContent.common.reasonRequired")}<input name="reason" className="input mt-1" required minLength={3} maxLength={500} /></label>
          </ActionForm>
          <p className="text-xs text-charcoal-500">{t("healthLibrary.admin.paymentsOff")}</p>
        </div>
      )}
      <div className="card text-sm text-charcoal-700" data-testid="library-governance">
        <h2 className="section-title">{t("healthLibrary.admin.governanceTitle")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {["review", "formulas", "safetyFree", "withdraw", "translations", "australia"].map((k) => <li key={k}>{t(`healthLibrary.admin.governance.${k}`)}</li>)}
        </ul>
      </div>
    </div>
  );
}
