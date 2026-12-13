import Link from "next/link";
import { db } from "@/lib/db";
import { clinicalAudit, requireClinical } from "@/lib/clinical-access";
import { loadClinicalRecord } from "@/lib/clinical-record";
import { CLINICAL_TABS, ClinicalRecordView, type ClinicalTab } from "@/components/clinical-record-view";
import { effectivePermissions } from "@/lib/practitioner-rules";
import { istNow } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

/** A patient's clinical record for the treating practitioner. Opening it needs VIEW_PATIENTS; each part re-checks its own permission. */
export default async function PatientRecord({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const tab = (CLINICAL_TABS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as ClinicalTab) : "overview";
  const actor = await requireClinical(id, "VIEW_PATIENTS", "practitioner");
  const doctor = actor.doctor!;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const today = istNow().date;
  const [record, appointments] = await Promise.all([
    loadClinicalRecord(actor, id),
    db.appointment.findMany({ where: { doctorId: doctor.id, patientId: id, status: { not: "CANCELLED" } }, select: { id: true, date: true, time: true }, orderBy: { date: "desc" }, take: 20 }),
  ]);
  await clinicalAudit(actor, "VIEW", id, { tab });
  return (
    <div className="space-y-4">
      <Link href="/practitioner/patients" className="btn-ghost">← {t("clinical.record.back")}</Link>
      <ClinicalRecordView record={record} tab={tab} href={(k) => `/practitioner/patients/${id}?tab=${k}`} perms={effectivePermissions(doctor, today)} systems={doctor.systems.split(",")}
        writable={record.consents.treatment.current} appointments={appointments.filter((a) => !record.consultations.some((c) => c.appointmentId === a.id))} t={t} intl={LOCALES[locale].intl} today={today} />
    </div>
  );
}
