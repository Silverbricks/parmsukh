import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { activeGrant, BREAK_GLASS_MINUTES } from "@/lib/clinical-access";
import { clinicalStatus, consentsFor } from "@/lib/clinical-record";
import { assignCare, breakGlass } from "@/app/actions/clinical";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, Field, Notice, PageHeader, Select, Stat } from "@/components/ui";
import { bookableWhere } from "@/lib/practitioners";
import { openText } from "@/lib/secure-data";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { displayName } from "@/lib/registry-rules";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { RegistryNav } from "../../patients/[id]/registry-nav";

export const dynamic = "force-dynamic";

/**
 * Manage Patients: clinical STATUS only (counts and dates), consent state, care assignment and transfer, the
 * clinical access log, and the Super Admin break-glass form. No clinical content is loaded on this page.
 */
export default async function ManagePatient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("patients:read");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const p = await db.patient.findUnique({ where: { id }, select: { id: true, patientCode: true, title: true, firstName: true, middleName: true, lastName: true } });
  if (!p) notFound();
  const manage = can(s.role, "patients:manage");
  const [status, consents, assignments, doctors, grant, log] = await Promise.all([
    clinicalStatus(id),
    consentsFor(id),
    db.patientCareAssignment.findMany({ where: { patientId: id }, orderBy: { createdAt: "desc" } }),
    db.doctor.findMany({ where: bookableWhere(), select: { id: true, code: true, user: { select: { name: true } } }, orderBy: { user: { name: "asc" } } }),
    s.role === "SUPER_ADMIN" ? activeGrant(s.uid, id) : null,
    manage ? db.auditLog.findMany({ where: { entity: "Patient", entityId: id, action: { startsWith: "CLINICAL_" } }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 }) : [],
  ]);
  const names = new Map((await db.doctor.findMany({ where: { id: { in: assignments.map((a) => a.doctorId) } }, select: { id: true, user: { select: { name: true } } } })).map((d) => [d.id, d.user.name]));
  const current = assignments.find((a) => a.active);
  await audit(s, "PATIENT_MANAGE_VIEW", "Patient", id);
  const consentText = (c: { granted: boolean; current: boolean; version: string | null; at: Date | null }) =>
    c.current ? t("clinical.consent.granted", { date: fmtDate(c.at!, intl), version: c.version ?? "" }) : c.at && !c.granted ? t("clinical.consent.withdrawn", { date: fmtDate(c.at, intl) }) : c.granted ? t("clinical.consent.renew") : t("clinical.consent.none");
  const yesNo = (b: boolean) => (b ? t("clinical.admin.status.yes") : t("clinical.admin.status.no"));
  return (
    <div className="space-y-6">
      <RegistryNav id={id} active="manage" t={t} canEdit={can(s.role, "patients:create")} />
      <PageHeader title={`${t("clinical.admin.title")}: ${displayName(p, (c) => t(`registry.title.${c}`))}`} sub={t("clinical.admin.sub")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="clinical-status">
        <Stat label={t("clinical.admin.status.consultations")} value={status.consultations} />
        <Stat label={t("clinical.admin.status.lastConsultation")} value={status.lastConsultation ? fmtDate(status.lastConsultation, intl) : "—"} />
        <Stat label={t("clinical.admin.status.openFollowUps")} value={status.openFollowUps} />
        <Stat label={t("clinical.admin.status.nextFollowUp")} value={status.nextFollowUp ? fmtDate(status.nextFollowUp, intl) : "—"} />
        <Stat label={t("clinical.admin.status.activePlan")} value={yesNo(status.activePlan)} />
        <Stat label={t("clinical.admin.status.issued")} value={status.issuedRecommendations} />
      </div>
      <div className="card" data-testid="consent-status">
        <h2 className="section-title">{t("clinical.consent.title")}</h2>
        <table className="table mt-2"><tbody>
          <tr><th className="w-1/2 text-left font-medium">{t("clinical.consent.TREATMENT.title")}</th><td>{consentText(consents.treatment)}</td></tr>
          <tr><th className="text-left font-medium">{t("clinical.consent.RECORD_SHARING.title")}</th><td>{consentText(consents.sharing)}</td></tr>
        </tbody></table>
      </div>
      <div className="card space-y-4" data-testid="care-assignment">
        <h2 className="section-title">{t("clinical.admin.care.title")}</h2>
        <p className="text-sm">{t("clinical.admin.care.current")}: <b>{current ? names.get(current.doctorId) ?? "—" : t("clinical.admin.care.none")}</b></p>
        {manage && (
          <ActionForm action={assignCare} submit={current ? t("clinical.admin.care.transfer") : t("clinical.admin.care.assign")} className="grid gap-3 md:grid-cols-3 md:items-end">
            <input type="hidden" name="patientId" value={id} />
            <Select label={t("clinical.admin.care.to")} name="doctorId" required options={doctors.filter((d) => d.id !== current?.doctorId).map((d) => [d.id, `${d.user.name} (${d.code})`] as [string, string])} />
            <Field label={t("clinical.admin.care.reason")} name="reason" required minLength={5} className="md:col-span-2" />
          </ActionForm>
        )}
        {assignments.length > 0 && (
          <div className="overflow-x-auto">
            <h3 className="label">{t("clinical.admin.care.history")}</h3>
            <table className="table" data-testid="assignment-history"><tbody>{assignments.map((a) => (
              <tr key={a.id}>
                <td>{names.get(a.doctorId) ?? "—"}</td>
                <td>{a.active ? <Badge s="ACTIVE" text={t("clinical.admin.care.active", { date: fmtDate(a.createdAt, intl) })} /> : t("clinical.admin.care.ended", { date: a.endedAt ? fmtDate(a.endedAt, intl) : "—" })}</td>
                {manage && <td className="text-xs text-charcoal-600">{a.reasonEnc ? openText(a.reasonEnc) : ""}{a.endReasonEnc ? ` → ${openText(a.endReasonEnc)}` : ""}</td>}
              </tr>
            ))}</tbody></table>
          </div>
        )}
      </div>
      <div className="card space-y-3" data-testid="break-glass">
        <h2 className="section-title">{t("clinical.admin.bg.title")}</h2>
        {s.role !== "SUPER_ADMIN" ? <p className="text-sm text-charcoal-600">{t("clinical.admin.bg.onlySuper")}</p>
          : grant ? (
            <Notice tone="warn">{t("clinical.admin.bg.active", { time: fmtDateTime(grant.expiresAt, intl) })} <Link className="font-medium underline" href={`/admin/manage-patients/${id}/record`}>{t("clinical.admin.bg.view")}</Link></Notice>
          ) : (
            <>
              <p className="text-sm text-charcoal-700">{t("clinical.admin.bg.text", { minutes: String(BREAK_GLASS_MINUTES) })}</p>
              <ActionForm action={breakGlass} submit={t("clinical.admin.bg.open")} submitClass="btn-outline">
                <input type="hidden" name="patientId" value={id} />
                <Field label={t("clinical.admin.bg.reason")} name="reason" required minLength={15} />
                <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required className="mt-1" /> {t("clinical.admin.bg.confirm")}</label>
              </ActionForm>
            </>
          )}
      </div>
      {manage && (
        <div className="card overflow-x-auto">
          <h2 className="section-title">{t("clinical.admin.log.title")}</h2>
          {log.length ? (
            <table className="table mt-2" data-testid="clinical-log">
              <thead><tr><th>{t("clinical.admin.log.when")}</th><th>{t("clinical.admin.log.who")}</th><th>{t("clinical.admin.log.action")}</th></tr></thead>
              <tbody>{log.map((l) => <tr key={l.id}><td>{fmtDateTime(l.createdAt, intl)}</td><td>{l.user?.name ?? "—"}</td><td>{t.label("registry.auditAction", l.action, l.action)}</td></tr>)}</tbody>
            </table>
          ) : <Empty>{t("clinical.admin.log.none")}</Empty>}
        </div>
      )}
    </div>
  );
}
