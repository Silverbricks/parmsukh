import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { can, ROLE_LABELS, roleName, roleState } from "@/lib/rbac";
import type { Role } from "@/lib/session";
import { auditFilters, auditQuery, auditWhere } from "@/lib/audit-query";

const PAGE = 300;

/**
 * Audit log (read-only: nobody can edit or delete entries from the app). Search by action, staff member, role, date
 * range, record id or text. Super Admins can export the filtered rows as CSV; each export is itself audited.
 */
export default async function Audit({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const s = await requirePermission("audit:view");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const f = auditFilters((k) => sp[k]);
  const where = auditWhere(f);
  const [logs, total, actions] = await Promise.all([
    db.auditLog.findMany({ where, include: { user: true }, orderBy: { createdAt: "desc" }, take: PAGE }),
    db.auditLog.count({ where }),
    db.auditLog.groupBy({ by: ["action"], _count: true, orderBy: { action: "asc" } }),
  ]);
  const roles = [...Object.keys(ROLE_LABELS), ...roleState().custom];
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.audit")} sub={t("admin.audit.sub")} />
      <form className="card grid gap-2 sm:grid-cols-2 lg:grid-cols-4" data-testid="audit-filters">
        <select className="input" name="action" defaultValue={f.action ?? ""} aria-label={t("admin.audit.action")}><option value="">{t("admin.audit.allActions")}</option>{actions.map((a) => <option key={a.action} value={a.action}>{label(a.action)} ({a._count})</option>)}</select>
        <input className="input" name="user" defaultValue={f.user} placeholder={t("admin.audit.userSearch")} aria-label={t("admin.audit.userSearch")} />
        <select className="input" name="role" defaultValue={f.role ?? ""} aria-label={t("admin.audit.role")}><option value="">{t("admin.audit.allRoles")}</option>{roles.map((r) => <option key={r} value={r}>{roleName(t, r)}</option>)}</select>
        <input className="input" name="q" defaultValue={f.q} placeholder={t("admin.audit.textSearch")} aria-label={t("admin.audit.textSearch")} />
        <label className="text-xs text-charcoal-600">{t("admin.audit.from")}<input className="input" type="date" name="from" defaultValue={f.from} /></label>
        <label className="text-xs text-charcoal-600">{t("admin.audit.to")}<input className="input" type="date" name="to" defaultValue={f.to} /></label>
        <input className="input" name="entityId" defaultValue={f.entityId} placeholder={t("admin.audit.recordId")} aria-label={t("admin.audit.recordId")} />
        <div className="flex flex-wrap items-end gap-2">
          <button className="btn-primary">{t("admin.audit.filter")}</button>
          {can(s.role, "audit:export") && <a className="btn-outline" href={`/api/admin/audit/export?${auditQuery(f)}`} data-testid="audit-export">{t("admin.audit.export")}</a>}
        </div>
      </form>
      <p className="text-sm text-charcoal-600" data-testid="audit-count">{t("admin.audit.showing", { shown: String(logs.length), total: String(total) })}</p>
      <div className="card overflow-x-auto">
        <table className="table text-xs">
          <thead><tr><th>{t("admin.audit.when")}</th><th>{t("admin.audit.user")}</th><th>{t("admin.audit.role")}</th><th>{t("admin.audit.action")}</th><th>{t("admin.audit.record")}</th><th>{t("admin.audit.details")}</th></tr></thead>
          <tbody>{logs.map((l) => (
            <tr key={l.id}><td className="whitespace-nowrap">{fmtDateTime(l.createdAt, intl)}</td><td>{l.user?.name ?? t("admin.appts.guest")}</td><td>{l.role ? t.label("admin.role", l.role, label(l.role)) : label(l.role)}</td>
              <td className={l.action.includes("CLINICAL") || l.action.includes("DENIED") || l.action.includes("FAILED") ? "font-semibold text-gold-700" : ""}>{label(l.action)}</td>
              <td className="font-mono">{l.entity}{l.entityId ? `:${l.entityId.slice(-8)}` : ""}</td><td className="max-w-xs truncate" title={l.meta ?? ""}>{l.meta}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
