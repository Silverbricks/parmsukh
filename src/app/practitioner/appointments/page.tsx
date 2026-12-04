import Link from "next/link";
import { db } from "@/lib/db";
import { requireDoctor } from "@/lib/auth";
import { appointmentDecision, saveVideoLink } from "@/app/actions/practitioner";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { APPOINTMENT_ACTIONS, checkAppointmentAction, type AppointmentAction } from "@/lib/practitioners";
import { MODES, SERVICE_LABELS, SYSTEM_LABELS } from "@/lib/constants";
import { addDays, fmtDate, inr, istNow } from "@/lib/format";

const STATUSES = ["REQUESTED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];

/** Bookings only: who, when, where and status. The practitioner sees no health records. */
export default async function PractitionerAppointments({ searchParams }: { searchParams: Promise<{ date?: string; status?: string }> }) {
  const sp = await searchParams;
  const { doctor } = await requireDoctor();
  const now = istNow();
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : now.date;
  const status = sp.status && STATUSES.includes(sp.status) ? sp.status : undefined;
  const appts = await db.appointment.findMany({
    where: { doctorId: doctor.id, ...(status ? { status } : { date: { gte: date, lte: addDays(date, 13) } }) },
    include: { patient: { select: { firstName: true, lastName: true, mobile: true } }, familyMember: { select: { firstName: true, lastName: true, dob: true } }, location: true },
    orderBy: [{ date: "asc" }, { time: "asc" }], take: 200,
  });
  return (
    <div className="space-y-6">
      <PageHeader title="Appointments" sub={status ? `Status: ${status.replace("_", " ").toLowerCase()}` : `${fmtDate(date)} – ${fmtDate(addDays(date, 13))}`}
        actions={<>
          <Link href={`/practitioner/appointments?date=${addDays(date, -14)}`} className="btn-ghost">← Earlier</Link>
          <Link href="/practitioner/appointments" className="btn-outline">From today</Link>
          <Link href={`/practitioner/appointments?date=${addDays(date, 14)}`} className="btn-ghost">Later →</Link>
          <Link href="/practitioner/appointments?status=REQUESTED" className={status === "REQUESTED" ? "btn-primary" : "btn-ghost"}>Requests</Link>
        </>} />
      <div className="card overflow-x-auto">
        {appts.length ? (
          <table className="table" data-testid="practitioner-appointments">
            <thead><tr><th>When</th><th>Who</th><th>Appointment</th><th>Where</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{appts.map((a) => {
              const who = a.patient ? `${a.patient.firstName} ${a.patient.lastName}`.trim() : `${a.guestName ?? "Guest"} (guest)`;
              const actions = (Object.keys(APPOINTMENT_ACTIONS) as AppointmentAction[]).filter((x) => checkAppointmentAction(x, a, now, "a reason") === null);
              return (
                <tr key={a.id} data-ref={a.ref}>
                  <td className="whitespace-nowrap">{fmtDate(a.date)}<br /><b>{a.time}</b><div className="text-xs text-charcoal-500">{a.ref}</div></td>
                  <td>{a.familyMember ? <>{a.familyMember.firstName} {a.familyMember.lastName}<div className="text-xs text-charcoal-500">booked by {who}</div></> : who}
                    <div className="text-xs text-charcoal-500">{a.patient?.mobile ?? a.guestMobile}</div></td>
                  <td>{SYSTEM_LABELS[a.system] ?? a.system}<div className="text-xs text-charcoal-500">{SERVICE_LABELS[a.service] ?? a.service} · {inr(a.fee - a.discount)}</div>
                    {a.concern && <div className="mt-1 max-w-xs text-xs text-charcoal-600">Note from patient: {a.concern}</div>}</td>
                  <td className="text-xs">{a.location ? <>{a.location.name}<br />{a.location.city}</> : MODES[a.mode as keyof typeof MODES]}</td>
                  <td><Badge s={a.status} />{a.declineReason && <div className="text-xs text-charcoal-500">{a.declineReason}</div>}</td>
                  <td className="space-y-2">
                    {actions.map((x) => (
                      <ActionForm key={x} action={appointmentDecision} submit={APPOINTMENT_ACTIONS[x].label} pendingText="…" className="flex flex-wrap items-center gap-1"
                        submitClass={x === "DECLINE" || x === "CANCEL" ? "btn-ghost btn-sm text-red-700" : x === "ACCEPT" ? "btn-primary btn-sm" : "btn-outline btn-sm"}>
                        <input type="hidden" name="id" value={a.id} /><input type="hidden" name="action" value={x} />
                        {APPOINTMENT_ACTIONS[x].needsNote && <input className="input py-1 text-xs" name="note" required minLength={5} placeholder="Reason for the patient" aria-label={`${APPOINTMENT_ACTIONS[x].label} reason`} />}
                      </ActionForm>
                    ))}
                    {a.mode === "ONLINE" && ["REQUESTED", "CONFIRMED"].includes(a.status) && (
                      <ActionForm action={saveVideoLink} submit="Save link" submitClass="btn-ghost btn-sm" className="flex gap-1">
                        <input type="hidden" name="id" value={a.id} />
                        <input className="input py-1 text-xs" name="videoLink" defaultValue={a.videoLink ?? ""} placeholder="https://meet…" aria-label="Video link" />
                      </ActionForm>
                    )}
                  </td>
                </tr>
              );
            })}</tbody>
          </table>
        ) : <Empty>No appointments in this period.</Empty>}
      </div>
    </div>
  );
}
