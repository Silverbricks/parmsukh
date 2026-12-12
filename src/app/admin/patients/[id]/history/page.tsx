import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { displayName } from "@/lib/registry-rules";
import { RegistryNav } from "../registry-nav";

// Administrative activity for one patient (registry views, edits, links, sign-ins). Clinical record access is listed in Manage.
export default async function PatientHistory({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("patients:read");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const p = await db.patient.findUnique({ where: { id }, select: { id: true, userId: true, title: true, firstName: true, middleName: true, lastName: true } });
  if (!p) notFound();
  const logs = await db.auditLog.findMany({
    where: { OR: [{ entity: "Patient", entityId: p.id }, ...(p.userId ? [{ entity: "User", entityId: p.userId }] : [])], NOT: { action: { startsWith: "CLINICAL_" } } },
    include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 200,
  });
  await audit(s, "PATIENT_HISTORY_VIEW", "Patient", id);
  return (
    <div className="space-y-6">
      <RegistryNav id={id} active="history" t={t} canEdit={can(s.role, "patients:create")} />
      <PageHeader title={`${t("registry.action.history")}: ${displayName(p, (c) => t(`registry.title.${c}`))}`} sub={t("registry.history.sub")} />
      <div className="card overflow-x-auto">
        {logs.length ? (
          <table className="table" data-testid="history-table">
            <thead><tr><th>{t("registry.preview.when")}</th><th>{t("registry.history.action")}</th><th>{t("registry.preview.by")}</th><th>{t("registry.history.role")}</th></tr></thead>
            <tbody>{logs.map((l) => (
              <tr key={l.id}><td>{fmtDateTime(l.createdAt, intl)}</td><td>{t.label("registry.auditAction", l.action, l.action)}</td><td>{l.user?.name ?? "—"}</td><td>{l.role ?? "—"}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty>{t("registry.history.none")}</Empty>}
      </div>
    </div>
  );
}
