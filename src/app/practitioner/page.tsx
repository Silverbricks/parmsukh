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
  return (
    <div className="space-y-6">
      <PageHeader title={t("practitionerPortal.home.welcome", { name: v.d.user.name })} sub={t.label("labels.practiceType", v.d.practiceType, v.typeLabel)} />
      {!isBookable(doctor) && <Notice tone="warn">{t("practitionerPortal.home.notBookable")} {v.status === "SUSPENDED" ? t("practitionerPortal.home.suspended") : t("practitionerPortal.home.completeProfile")} <Link href="/practitioner/profile" className="underline">{t("practitionerPortal.home.profileLink")}</Link></Notice>}
      <div className="card"><StatusPanel status={v.status} note={v.d.statusNote} submittedAt={v.d.submittedAt} reviewedAt={v.d.reviewedAt} problems={v.status === "APPROVED" ? [] : v.problems} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={t("practitionerPortal.home.requests")} value={requests} href="/practitioner/appointments?status=REQUESTED" tone={requests ? "gold" : "forest"} />
        <Stat label={t("practitionerPortal.home.confirmedWeek")} value={week} href="/practitioner/appointments" />
        <Stat label={t("practitionerPortal.home.locations")} value={v.d.locations.filter((l) => l.active).length} href="/practitioner/locations" />
      </div>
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
    </div>
  );
}
