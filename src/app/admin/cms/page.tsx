import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader, Stat } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { featureStates } from "@/lib/features";
import { defaultState, MODULES, effectiveStatus, switchable, type ModuleDef } from "@/lib/modules";
import { statusText } from "@/components/cms/status-text";

const REVIEW = ["IN_REVIEW", "CLINICAL_REVIEW", "APPROVED", "CHANGES_REQUESTED"];

/**
 * CMS control centre (Master CMS V2 phase 2): the whole website in one place, from the module registry (lib/modules.ts):
 * every module with its status and content, what waits for approval, users and recent admin activity. Super Admin only.
 */
export default async function CmsDashboard() {
  await requirePermission("features:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const now = new Date();
  const [states, bySystem, faqs, scheduled, users, activity] = await Promise.all([
    featureStates(),
    db.knowledgeArticle.groupBy({ by: ["system", "status"], _count: { _all: true } }),
    db.knowledgeFaq.groupBy({ by: ["system", "status"], _count: { _all: true } }),
    db.knowledgeArticle.count({ where: { publishAt: { gt: now }, status: { not: "PUBLISHED" } } }),
    db.user.groupBy({ by: ["active"], _count: { _all: true } }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, select: { id: true, action: true, entity: true, entityId: true, createdAt: true, user: { select: { name: true } } } }),
  ]);
  const count = (pred: (r: { system: string; status: string }) => boolean) => bySystem.filter(pred).reduce((n, r) => n + r._count._all, 0);
  const published = count((r) => r.status === "PUBLISHED"), drafts = count((r) => r.status === "DRAFT"), review = count((r) => REVIEW.includes(r.status));
  const archived = count((r) => r.status === "ARCHIVED");
  const usersOn = users.find((u) => u.active)?._count._all ?? 0, usersOff = users.find((u) => !u.active)?._count._all ?? 0;
  const stateOf = (m: ModuleDef) => states.get(m.key) ?? defaultState(m);
  const notLive = MODULES.filter((m) => switchable(m) && effectiveStatus(m, stateOf(m)) !== "ACTIVE");
  const content = (m: ModuleDef) => {
    if (!m.systems) return "";
    const rows = bySystem.filter((r) => m.systems!.includes(r.system));
    const pub = rows.filter((r) => r.status === "PUBLISHED").reduce((n, r) => n + r._count._all, 0);
    const rev = rows.filter((r) => REVIEW.includes(r.status)).reduce((n, r) => n + r._count._all, 0);
    const fq = faqs.filter((r) => m.systems!.includes(r.system) && r.status === "PUBLISHED").reduce((n, r) => n + r._count._all, 0);
    return [pub && `${pub} ${t("adminCms.cc.published")}`, rev && `${rev} ${t("adminCms.cc.inReview")}`, fq && `${fq} FAQ`].filter(Boolean).join(" · ");
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("adminCms.cc.title")} sub={t("adminCms.cc.intro")} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="cms-stats">
        <Stat label={t("adminCms.cc.published")} value={published} />
        <Stat label={t("adminCms.cc.approvals")} value={review} tone="gold" href="/admin/knowledge?status=IN_REVIEW" />
        <Stat label={t("adminCms.cc.drafts")} value={drafts} />
        <Stat label={t("adminCms.cc.scheduled")} value={scheduled} />
        <Stat label={t("adminCms.cc.archived")} value={archived} />
        <Stat label={`${t("adminCms.cc.modules")}: ${t("adminCms.cc.notLive")}`} value={notLive.length} tone={notLive.length ? "red" : "forest"} />
        <Stat label={`${t("adminCms.cc.users")}: ${t("adminCms.cc.usersActive")}`} value={usersOn} href="/admin/patients" />
        <Stat label={`${t("adminCms.cc.users")}: ${t("adminCms.cc.usersOff")}`} value={usersOff} />
      </div>

      <section className="card" data-testid="cms-alerts">
        <h2 className="section-title">{t("adminCms.cc.alerts")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {notLive.length > 0 && <li>{t("adminCms.cc.alertNotLive", { n: notLive.length })}</li>}
          {review > 0 && <li>{t("adminCms.cc.alertReview", { n: review })}</li>}
          {!notLive.length && !review && <li>{t("adminCms.cc.noAlerts")}</li>}
        </ul>
      </section>

      <section className="card overflow-x-auto" data-testid="cms-inventory">
        <h2 className="section-title">{t("adminCms.cc.inventory")} · {t("adminCms.features.title")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("adminCms.features.intro")}</p>
        <table className="table mt-3">
          <thead><tr><th>{t("adminCms.features.module")}</th><th>{t("adminCms.features.status")}</th><th>{t("adminCms.features.audience")}</th><th>{t("adminCms.features.content")}</th><th>{t("adminCms.features.lastChange")}</th><th /></tr></thead>
          <tbody>{MODULES.map((m) => {
            const s = stateOf(m);
            return (
              <tr key={m.key} data-testid={`module-${m.key}`}>
                <td>
                  <div className="font-medium">{t(`home.modules.${m.key}`)}</div>
                  {m.paths.length > 0 && <div className="text-xs text-charcoal-500">{m.paths.slice(0, 3).join(", ")}{m.paths.length > 3 ? " …" : ""}</div>}
                </td>
                <td data-testid={`module-status-${m.key}`}>{statusText(t, m, s)}</td>
                <td>{switchable(m) ? t(`adminCms.features.audience_.${s.audience}`) : ""}</td>
                <td className="text-sm">{content(m)}{m.admin && <> {content(m) && "· "}<Link className="text-forest-700 hover:underline" href={m.admin}>{t("adminCms.features.manage")}</Link></>}</td>
                <td className="whitespace-nowrap text-xs">{s.updatedAt ? t("adminCms.features.by", { name: s.updatedBy ?? "", when: fmtDateTime(new Date(s.updatedAt), intl) }) : switchable(m) ? t("adminCms.features.never") : ""}</td>
                <td>{switchable(m) && <Link className="btn-outline btn-sm" href={`/admin/cms/features/${m.key}`} data-testid={`module-edit-${m.key}`}>{t("adminCms.features.edit")}</Link>}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </section>

      <section className="card" data-testid="cms-activity">
        <h2 className="section-title">{t("adminCms.cc.activity")}</h2>
        {activity.length === 0 ? <p className="mt-2 text-sm italic">{t("adminCms.cc.noActivity")}</p> : (
          <ul className="mt-2 space-y-1 text-sm">{activity.map((a) => (
            <li key={a.id}><span className="text-charcoal-500">{fmtDateTime(a.createdAt, intl)}</span> · {a.user?.name ?? "–"} · {label(a.action)}{a.entity ? ` · ${a.entity}` : ""}</li>
          ))}</ul>
        )}
        <Link href="/admin/audit" className="mt-2 inline-block text-sm text-forest-700 hover:underline">{t("admin.nav.audit")}</Link>
      </section>
    </div>
  );
}
