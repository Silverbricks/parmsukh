"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { getSlots, rescheduleMyAppointment } from "@/app/actions/booking";
import { FormMessage, Submit } from "@/components/submit";
import { useT } from "@/i18n/client";

export function Reschedule({ id, doctorId }: { id: string; doctorId: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [loading, start] = useTransition();
  const [state, action] = useActionState(rescheduleMyAppointment, null);
  useEffect(() => { setSlots(null); if (date) start(async () => setSlots(await getSlots(doctorId, date))); }, [date, doctorId]);
  if (!open) return <button type="button" className="btn-outline btn-sm" onClick={() => setOpen(true)}>{t("dashboard.appointments.reschedule")}</button>;
  return (
    <form action={action} className="space-y-2 rounded-lg border border-ivory-200 p-3 text-sm">
      <input type="hidden" name="id" value={id} />
      <label className="block"><span className="label">{t("dashboard.appointments.newDate")}</span><input className="input" type="date" name="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
      {date && (loading || slots === null ? <p className="text-xs text-charcoal-500">{t("dashboard.appointments.checking")}</p>
        : slots.length ? <label className="block"><span className="label">{t("dashboard.appointments.newTime")}</span><select className="input" name="time" required>{slots.map((s) => <option key={s}>{s}</option>)}</select></label>
        : <p className="text-xs text-charcoal-500">{t("dashboard.appointments.noTimes")}</p>)}
      <FormMessage state={state} />
      <div className="flex gap-2"><Submit className="btn-primary btn-sm" pendingText={t("dashboard.appointments.moving")}>{t("dashboard.appointments.move")}</Submit><button type="button" className="btn-ghost btn-sm" onClick={() => setOpen(false)}>{t("common.close")}</button></div>
    </form>
  );
}
