import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { fmtDateTime } from "@/lib/format";
import { approvalProblem, effectiveStatus } from "@/lib/emergency-rules";
import { approveEmergencyRecord, archiveEmergencyRecord } from "@/app/actions/admin-emergency";
import { RecordForm } from "../record-form";

/** One emergency record: edit, approve (human Super Admin) or archive, with its audit history. */
export default async function EmergencyRecordPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("emergency:manage");
  const [{ id }, sp, t] = await Promise.all([params, searchParams, getT()]);
  const r = await db.emergencyRecord.findUnique({ where: { id } });
  if (!r) notFound();
  const [countries, regions, history] = await Promise.all([
    db.country.findMany({ orderBy: { name: "asc" }, select: { code: true, name: true } }),
    db.region.findMany({ where: { countryCode: r.countryCode }, orderBy: { code: "asc" }, select: { code: true, name: true, countryCode: true } }),
    db.auditLog.findMany({ where: { entity: "EmergencyRecord", entityId: id }, orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  const staff = await db.user.findMany({ where: { id: { in: history.map((h) => h.userId).filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const who = (uid: string | null) => staff.find((s) => s.id === uid)?.name ?? t("emergency.admin.system");
  const problem = approvalProblem(r);
  const status = effectiveStatus(r);
  return (
    <div className="space-y-6">
      <Link href="/admin/emergency-services" className="text-sm text-forest-800 underline">← {t("emergency.admin.back")}</Link>
      <PageHeader title={r.name} sub={`${r.countryCode}${r.regionCode ? ` · ${r.regionCode}` : ""} · ${t.label("emergency.admin.kind", r.kind, r.kind)} · ${t.label("emergency.admin.status", status, status)}`} />
      {sp.saved && <Notice tone="ok">{t("emergency.admin.saved")}</Notice>}
      {r.status === "VERIFIED" && <Notice tone="ok"><span data-testid="em-approved">{t("emergency.admin.approvedBy", { name: r.approvedBy, date: r.approvedAt ? fmtDateTime(r.approvedAt) : "" })}</span></Notice>}
      <div className="card"><RecordForm t={t} r={r} countries={countries} regions={regions} /></div>
      {r.status !== "VERIFIED" && r.status !== "ARCHIVED" && (
        <div className="card border-forest-300" data-testid="em-approve">
          <h2 className="section-title">{t("emergency.admin.approveTitle")}</h2>
          {problem ? <Notice tone="warn">{t(`emergency.admin.problem.${problem}`)}</Notice> : <p className="text-sm text-charcoal-700">{t("emergency.admin.approveText")}</p>}
          <ActionForm action={approveEmergencyRecord} submit={t("emergency.admin.approve")} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={r.id} />
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1" /> {t("emergency.admin.confirmCheck")}</label>
          </ActionForm>
        </div>
      )}
      {r.status !== "ARCHIVED" && (
        <div className="card">
          <ActionForm action={archiveEmergencyRecord} submit={t("emergency.admin.archive")} submitClass="btn-outline">
            <input type="hidden" name="id" value={r.id} />
            <p className="text-sm text-charcoal-600">{t("emergency.admin.archiveText")}</p>
          </ActionForm>
        </div>
      )}
      <div className="card">
        <h2 className="section-title">{t("emergency.admin.history")}</h2>
        <ul className="mt-2 space-y-1 text-sm" data-testid="em-history">
          {history.map((h) => <li key={h.id}>{fmtDateTime(h.createdAt)} · {h.action} · {who(h.userId)}</li>)}
        </ul>
      </div>
    </div>
  );
}
