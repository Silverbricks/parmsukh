import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { cancelMyAppointment } from "@/app/actions/booking";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { MODES, SERVICE_LABELS, SYSTEM_LABELS } from "@/lib/constants";
import { fmtDate, inr, istNow } from "@/lib/format";
import { patientChangeProblem } from "@/lib/practitioners";
import { Reschedule } from "./reschedule";

export default async function MyAppointments() {
  const { patient } = await requirePatient();
  const now = istNow();
  const appts = await db.appointment.findMany({
    where: { patientId: patient.id }, include: { doctor: { include: { user: true } }, location: true, familyMember: true }, orderBy: [{ date: "desc" }, { time: "desc" }], take: 100,
  });
  const upcoming = appts.filter((a) => ["REQUESTED", "CONFIRMED"].includes(a.status) && a.date >= now.date).reverse();
  const past = appts.filter((a) => !upcoming.includes(a));
  return (
    <div className="space-y-6">
      <PageHeader title="Appointments" actions={<Link href="/book" className="btn-primary">Book an appointment</Link>} />
      <section className="space-y-3">
        <h2 className="section-title">Upcoming</h2>
        {!upcoming.length && <Empty>No upcoming appointments.</Empty>}
        {upcoming.map((a) => {
          const canChange = !patientChangeProblem(a, now, "CANCEL");
          const canMove = !patientChangeProblem(a, now, "RESCHEDULE");
          return (
            <div key={a.id} className="card" data-testid={`appointment-${a.ref}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-serif text-2xl text-forest-800">{fmtDate(a.date)} · {a.time}</div>
                  <div className="text-sm">{SYSTEM_LABELS[a.system] ?? a.system} · {SERVICE_LABELS[a.service] ?? a.service} with <b>{a.doctor.user.name}</b>{a.familyMember ? <> · for {a.familyMember.firstName}</> : null}</div>
                  <div className="text-sm text-charcoal-600">{a.location ? `${a.location.name}, ${a.location.address}, ${a.location.city}` : MODES[a.mode as keyof typeof MODES]}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-charcoal-500">Ref {a.ref} · {inr(a.fee - a.discount)} at the clinic <Badge s={a.status} /></div>
                  {a.status === "REQUESTED" && <p className="mt-1 text-xs text-charcoal-600">Waiting for the practitioner to accept.</p>}
                  {a.mode === "ONLINE" && a.videoLink && <a className="mt-1 inline-block text-xs underline" href={a.videoLink} target="_blank" rel="noreferrer">Join video appointment</a>}
                </div>
                <div className="space-y-2">
                  {canMove && <Reschedule id={a.id} doctorId={a.doctorId} />}
                  {canChange ? (
                    <ActionForm action={cancelMyAppointment} submit="Cancel booking" submitClass="btn-ghost btn-sm text-red-700" pendingText="Cancelling…" className="flex items-center gap-2">
                      <input type="hidden" name="id" value={a.id} />
                    </ActionForm>
                  ) : <p className="max-w-xs text-xs text-charcoal-500">This booking can no longer be changed online. Please contact the practitioner.</p>}
                </div>
              </div>
            </div>
          );
        })}
      </section>
      <section className="card overflow-x-auto">
        <h2 className="section-title">History</h2>
        {past.length ? (
          <table className="table mt-3">
            <thead><tr><th>Date</th><th>Ref</th><th>Practitioner</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>{past.map((a) => (
              <tr key={a.id}><td>{fmtDate(a.date)} {a.time}</td><td className="font-mono text-xs">{a.ref}</td><td>{a.doctor.user.name}</td>
                <td className="text-xs">{SYSTEM_LABELS[a.system] ?? a.system}{a.familyMember ? ` · ${a.familyMember.firstName}` : ""}</td>
                <td><Badge s={a.status} />{a.declineReason && <div className="text-xs text-charcoal-500">{a.declineReason}</div>}</td></tr>
            ))}</tbody>
          </table>
        ) : <div className="mt-3"><Empty>No past appointments.</Empty></div>}
      </section>
    </div>
  );
}
