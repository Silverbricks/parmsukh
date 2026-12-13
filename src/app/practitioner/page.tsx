import Link from "next/link";
import { db } from "@/lib/db";
import { requireDoctor } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { isBookable } from "@/lib/practitioners";
import { StatusPanel } from "@/components/practitioner-forms";
import { Badge, Empty, Notice, PageHeader, Stat } from "@/components/ui";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";
import { addDays, fmtDate, istNow } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { treatingPatientIds } from "@/lib/clinical-access";
import { CLINICAL_FUNCTIONS, EXPIRY_ALERT_DAYS, PRACTITIONER_PERMISSIONS, daysToExpiry, effectivePermissions } from "@/lib/practitioner-rules";
import { fmtDateTime, label } from "@/lib/format";

export default async function PractitionerHome() {
  const { doctor } = await requireDoctor();
  const today = istNow().date;
  const v = await verificationState(doctor.id);
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const [requests, upcoming, week] = await Promise.all([
    db.appointment.count({ where: { doctorId: doctor.id, status: "REQUESTED" } }),
    db.appointment.findMany({ where: { doctorId: doctor.id, status: { in: ["REQUESTED", "CONFIRMED"] }, date: { gte: today } }, include: { location: true }, orderBy: [{ date: "asc" }, { time: "asc" }], take: 8 }),
    db.appointment.count({ where: { doctorId: doctor.id, status: "CONFIRMED", date: { gte: today, lte: addDays(today, 6) } } }),
  ]);
  const perms = effectivePermissions(doctor, today);
  const clinical = perms.includes("VIEW_PATIENTS");
  const [patients, overdue, drafts, openConsults, activity] = await Promise.all([
    clinical ? treatingPatientIds(doctor.id).then((x) => x.length) : 0,
    clinical ? db.careFollowUp.count({ where: { doctorId: doctor.id, status: { in: ["DUE", "BOOKED"] }, dueDate: { lt: today } } }) : 0,
    clinical ? db.carePrescription.count({ where: { doctorId: doctor.id, status: "DRAFT" } }) : 0,
    clinical ? db.careConsultation.count({ where: { doctorId: doctor.id, status: { in: ["SCHEDULED", "IN_PROGRESS"] } } }) : 0,
    db.auditLog.findMany({ where: { userId: v.d.userId }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, action: true, createdAt: true } }),
  ]);
  const days = daysToExpiry(doctor.registrationExpiry, today);
  return (
    <div className="space-y-6">
      <PageHeader title={t("practitionerPortal.home.welcome", { name: v.d.user.name })} sub={t.label("labels.practiceType", v.d.practiceType, v.typeLabel)} />
      {!isBookable(doctor) && <Notice tone="warn">{t("practitionerPortal.home.notBookable")} {v.status === "SUSPENDED" ? t("practitionerPortal.home.suspended") : t("practitionerPortal.home.completeProfile")} <Link href="/practitioner/profile" className="underline">{t("practitionerPortal.home.profileLink")}</Link></Notice>}
      {days !== null && days < 0 && <Notice tone="error"><span data-testid="registration-expired">{t("practitionerPortal.home.expired", { date: fmtDate(doctor.registrationExpiry!, intl) })}</span> <Link href="/practitioner/profile" className="underline">{t("practitionerPortal.home.profileLink")}</Link></Notice>}
      {days !== null && days >= 0 && days <= EXPIRY_ALERT_DAYS && <Notice tone="warn"><span data-testid="registration-expiring">{t("practitionerPortal.home.expiresSoon", { date: fmtDate(doctor.registrationExpiry!, intl), days: String(days) })}</span> <Link href="/practitioner/profile" className="underline">{t("practitionerPortal.home.profileLink")}</Link></Notice>}
      <div className="card"><StatusPanel status={v.status} note={v.d.statusNote} submittedAt={v.d.submittedAt} reviewedAt={v.d.reviewedAt} problems={v.status === "APPROVED" ? [] : v.problems} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={t("practitionerPortal.home.requests")} value={requests} href="/practitioner/appointments?status=REQUESTED" tone={requests ? "gold" : "forest"} />
        <Stat label={t("practitionerPortal.home.confirmedWeek")} value={week} href="/practitioner/appointments" />
        <Stat label={t("practitionerPortal.home.locations")} value={v.d.locations.filter((l) => l.active).length} href="/practitioner/locations" />
      </div>
      {clinical && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="clinical-workload">
          <Stat label={t("practitionerPortal.home.myPatients")} value={patients} href="/practitioner/patients" />
          <Stat label={t("practitionerPortal.home.openConsultations")} value={openConsults} href="/practitioner/patients" />
          <Stat label={t("practitionerPortal.home.overdueFollowUps")} value={overdue} href="/practitioner/patients" tone={overdue ? "red" : "forest"} />
          <Stat label={t("practitionerPortal.home.draftRecommendations")} value={drafts} href="/practitioner/patients" tone={drafts ? "gold" : "forest"} />
        </div>
      )}
      <div className="card">
        <h2 className="section-title">{t("practitionerPortal.home.nextAppointments")}</h2>
        {upcoming.length ? (
          <ul className="mt-3 divide-y divide-ivory-200 text-sm">
            {upcoming.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span><b>{fmtDate(a.date, intl)} {a.time}</b> · {t.label("labels.system", a.system, SYSTEM_LABELS[a.system] ?? a.system)} · {a.location ? a.location.name : t.label("labels.mode", a.mode, MODES[a.mode as keyof typeof MODES])}</span>
                <Badge s={a.status} />
              </li>
            ))}
          </ul>
        ) : <div className="mt-3"><Empty>{t("practitionerPortal.home.noUpcoming")}</Empty></div>}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card" data-testid="my-permissions">
          <h2 className="section-title">{t("practitionerPortal.home.permissions")}</h2>
          <p className="mt-1 text-xs text-charcoal-500">{t("practitionerPortal.home.permissionsNote")}</p>
          {perms.some((p) => (CLINICAL_FUNCTIONS as readonly string[]).includes(p) || p === "VIEW_PATIENTS") ? (
            <ul className="mt-2 flex flex-wrap gap-2">{PRACTITIONER_PERMISSIONS.filter((p) => perms.includes(p)).map((p) => <li key={p}><Badge s="ACTIVE" text={t.label("practMgmt.perm", p, label(p))} /></li>)}</ul>
          ) : <p className="mt-2 text-sm text-charcoal-600">{t("practitionerPortal.home.noPermissions")}</p>}
        </div>
        <div className="card" data-testid="my-activity">
          <h2 className="section-title">{t("practitionerPortal.home.activity")}</h2>
          {activity.length ? <ul className="mt-2 space-y-1 text-sm">{activity.map((a) => <li key={a.id}><span className="text-xs text-charcoal-500">{fmtDateTime(a.createdAt, intl)}</span> · {t.label("registry.auditAction", a.action, t.label("practMgmt.auditAction", a.action, label(a.action)))}</li>)}</ul>
            : <p className="mt-2 text-sm text-charcoal-500">{t("practitionerPortal.home.noActivity")}</p>}
        </div>
      </div>
    </div>
  );
}
