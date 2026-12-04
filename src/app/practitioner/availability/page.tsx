import { requireDoctor } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { addMyLeave, removeMyLeave, saveMyHours } from "@/app/actions/practitioner";
import { ActionForm } from "@/components/action-form";
import { HoursForm } from "@/components/practitioner-forms";
import { Field, PageHeader } from "@/components/ui";
import { fmtDate, istNow } from "@/lib/format";

export default async function PractitionerAvailability() {
  const { doctor } = await requireDoctor();
  const { d } = await verificationState(doctor.id);
  const today = istNow().date;
  return (
    <div className="space-y-6">
      <PageHeader title="Availability" sub={`Appointment length ${d.slotMinutes} minutes (change it in your profile). Times are India Standard Time.`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card"><h2 className="section-title mb-3">Weekly hours</h2><HoursForm availability={d.availability} action={saveMyHours} /></div>
        <div className="card space-y-3">
          <h2 className="section-title">Days off</h2>
          <ActionForm action={addMyLeave} submit="Add day off" resetOnSuccess className="flex flex-wrap items-end gap-2">
            <Field label="Date" name="date" type="date" required min={today} />
            <Field label="Reason (optional, not shown to patients)" name="reason" />
          </ActionForm>
          <ul className="space-y-1 text-sm">
            {d.leaves.filter((l) => l.date >= today).map((l) => (
              <li key={l.id} className="flex justify-between"><span>{fmtDate(l.date)} {l.reason && <span className="text-charcoal-500">– {l.reason}</span>}</span>
                <form action={removeMyLeave}><input type="hidden" name="id" value={l.id} /><button className="text-xs text-red-700">Remove</button></form></li>
            ))}
            {!d.leaves.some((l) => l.date >= today) && <li className="text-charcoal-500">No days off planned.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
