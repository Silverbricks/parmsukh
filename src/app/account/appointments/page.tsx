import Link from "next/link";
import { db } from "@/lib/db";
import { addressVisible, fullPlace, publicPlace } from "@/lib/location-privacy";
import { recordLocationDisclosure } from "@/lib/appointments";
import { requirePatient } from "@/lib/auth";
import { cancelMyAppointment } from "@/app/actions/booking";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { MODES, SERVICE_LABELS, SYSTEM_LABELS } from "@/lib/constants";
import { fmtDate, inr, istNow } from "@/lib/format";
import { patientChangeProblem } from "@/lib/practitioners";
import { getLocale, getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { LOCALES } from "@/i18n/config";
import { Reschedule } from "./reschedule";

export default async function MyAppointments() {
  const { patient } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const sys = (c: string) => t.label("labels.system", c, SYSTEM_LABELS[c] ?? c);
  const now = istNow();
  const appts = await db.appointment.findMany({
    where: { patientId: patient.id }, include: { doctor: { include: { user: true } }, location: true, familyMember: true }, orderBy: [{ date: "desc" }, { time: "desc" }], take: 100,
  });
  const upcoming = appts.filter((a) => ["REQUESTED", "CONFIRMED"].includes(a.status) && a.date >= now.date).reverse();
  const past = appts.filter((a) => !upcoming.includes(a));
  // The first time an approved in-person appointment's address is shown to its patient, it is recorded (SRS-PAR-BOOK-001 §4).
  await Promise.all(upcoming.filter((a) => a.location && addressVisible(a)).map((a) => recordLocationDisclosure(a.id, "ACCOUNT")));
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.appointments.title")} actions={<Link href="/appointments/book" className="btn-primary">{t("dashboard.home.bookAppointment")}</Link>} />
      <section className="space-y-3">
        <h2 className="section-title">{t("dashboard.appointments.upcoming")}</h2>
        {!upcoming.length && <Empty>{t("dashboard.appointments.noUpcoming")}</Empty>}
        {upcoming.map((a) => {
          const canChange = !patientChangeProblem(a, now, "CANCEL");
          const canMove = !patientChangeProblem(a, now, "RESCHEDULE");
          return (
            <div key={a.id} className="card" data-testid={`appointment-${a.ref}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-serif text-2xl text-forest-800">{fmtDate(a.date, intl)} · {a.time}</div>
                  <div className="text-sm"><Rich text={t("dashboard.appointments.line", { system: sys(a.system), service: t.label("labels.service", a.service, SERVICE_LABELS[a.service] ?? a.service), name: a.doctor.user.name })} tags={{ b: (s) => <b>{s}</b> }} />{a.familyMember ? t("dashboard.appointments.forName", { name: a.familyMember.firstName }) : null}</div>
                  <div className="text-sm text-charcoal-600" data-testid="appointment-place">{a.location ? (addressVisible(a) ? fullPlace(a.location) : publicPlace(a.location)) : t.label("labels.mode", a.mode, MODES[a.mode as keyof typeof MODES])}</div>
                  {a.location && a.mode === "IN_PERSON" && !addressVisible(a) && <p className="text-xs text-charcoal-500" data-testid="address-after-approval">{t("dashboard.appointments.addressLater")}</p>}
                  <div className="mt-1 flex items-center gap-2 text-xs text-charcoal-500">{t("dashboard.appointments.refLine", { ref: a.ref, amount: inr(a.fee - a.discount) })} <Badge s={a.status} /></div>
                  {a.status === "REQUESTED" && <p className="mt-1 text-xs text-charcoal-600">{t("dashboard.appointments.waiting")}</p>}
                  {a.mode === "ONLINE" && a.videoLink && <a className="mt-1 inline-block text-xs underline" href={a.videoLink} target="_blank" rel="noreferrer">{t("dashboard.home.joinVideo")}</a>}
                </div>
                <div className="space-y-2">
                  {canMove && <Reschedule id={a.id} doctorId={a.doctorId} />}
                  {canChange ? (
                    <ActionForm action={cancelMyAppointment} submit={t("dashboard.appointments.cancel")} submitClass="btn-ghost btn-sm text-red-700" pendingText={t("dashboard.appointments.cancelling")} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={a.id} />
                    </ActionForm>
                  ) : <p className="max-w-xs text-xs text-charcoal-500">{t("dashboard.appointments.cannotChange")}</p>}
                </div>
              </div>
            </div>
          );
        })}
      </section>
      <section className="card overflow-x-auto">
        <h2 className="section-title">{t("dashboard.appointments.history")}</h2>
        {past.length ? (
          <table className="table mt-3">
            <thead><tr><th>{t("dashboard.appointments.date")}</th><th>{t("dashboard.appointments.ref")}</th><th>{t("dashboard.appointments.practitioner")}</th><th>{t("dashboard.appointments.type")}</th><th>{t("dashboard.appointments.status")}</th></tr></thead>
            <tbody>{past.map((a) => (
              <tr key={a.id}><td>{fmtDate(a.date, intl)} {a.time}</td><td className="font-mono text-xs">{a.ref}</td><td>{a.doctor.user.name}</td>
                <td className="text-xs">{sys(a.system)}{a.familyMember ? ` · ${a.familyMember.firstName}` : ""}</td>
                <td><Badge s={a.status} />{a.declineReason && <div className="text-xs text-charcoal-500">{a.declineReason}</div>}</td></tr>
            ))}</tbody>
          </table>
        ) : <div className="mt-3"><Empty>{t("dashboard.appointments.noPast")}</Empty></div>}
      </section>
    </div>
  );
}
