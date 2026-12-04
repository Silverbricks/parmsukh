"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { getSlots, rescheduleMyAppointment } from "@/app/actions/booking";
import { FormMessage, Submit } from "@/components/submit";

export function Reschedule({ id, doctorId }: { id: string; doctorId: string }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [loading, start] = useTransition();
  const [state, action] = useActionState(rescheduleMyAppointment, null);
  useEffect(() => { setSlots(null); if (date) start(async () => setSlots(await getSlots(doctorId, date))); }, [date, doctorId]);
  if (!open) return <button type="button" className="btn-outline btn-sm" onClick={() => setOpen(true)}>Reschedule</button>;
  return (
    <form action={action} className="space-y-2 rounded-lg border border-ivory-200 p-3 text-sm">
      <input type="hidden" name="id" value={id} />
      <label className="block"><span className="label">New date</span><input className="input" type="date" name="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
      {date && (loading || slots === null ? <p className="text-xs text-charcoal-500">Checking availability…</p>
        : slots.length ? <label className="block"><span className="label">New time</span><select className="input" name="time" required>{slots.map((t) => <option key={t}>{t}</option>)}</select></label>
        : <p className="text-xs text-charcoal-500">No times free on this day.</p>)}
      <FormMessage state={state} />
      <div className="flex gap-2"><Submit className="btn-primary btn-sm" pendingText="Moving…">Move booking</Submit><button type="button" className="btn-ghost btn-sm" onClick={() => setOpen(false)}>Close</button></div>
    </form>
  );
}
