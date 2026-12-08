"use client";
import { useActionState, useState, useTransition } from "react";
import { adminSlots, receptionBook, rescheduleAppointment } from "@/app/actions/admin";
import { FormMessage, Submit } from "@/components/submit";
import { MODES, SERVICES, SYSTEMS } from "@/lib/constants";
import { useT } from "@/i18n/client";

function SlotPicker({ doctorId }: { doctorId: string }) {
  const t = useT();
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <label className="block"><span className="label">{t("admin.appts.date")}</span>
        <input className="input" type="date" name="date" required value={date} onChange={(e) => { setDate(e.target.value); setSlots(null); if (doctorId && e.target.value) start(async () => setSlots(await adminSlots(doctorId, e.target.value))); }} />
      </label>
      <label className="block"><span className="label">{t("admin.appts.time")}</span>
        <select className="input" name="time" required disabled={!slots?.length}>
          <option value="">{pending ? t("common.loading") : slots ? (slots.length ? t("admin.appts.select") : t("admin.appts.noSlots")) : t("admin.appts.pickDate")}</option>
          {slots?.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
    </>
  );
}

export function ReceptionBooking({ doctors }: { doctors: { id: string; name: string }[] }) {
  const t = useT();
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [state, action] = useActionState(receptionBook, null);
  return (
    <details className="card">
      <summary className="cursor-pointer font-serif text-lg font-semibold text-forest-800">{t("admin.appts.newBooking")}</summary>
      <form action={action} className="mt-4 grid gap-3 md:grid-cols-4">
        <label className="block"><span className="label">{t("admin.appts.firstName")}</span><input className="input" name="firstName" required /></label>
        <label className="block"><span className="label">{t("admin.appts.lastName")}</span><input className="input" name="lastName" /></label>
        <label className="block"><span className="label">{t("admin.appts.mobile")}</span><input className="input" name="mobile" required maxLength={10} /></label>
        <label className="block"><span className="label">{t("admin.appts.practitioner")}</span>
          <select className="input" name="doctorId" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>{doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        </label>
        <label className="block"><span className="label">{t("admin.appts.service")}</span><select className="input" name="system">{Object.entries(SYSTEMS).map(([k, v]) => <option key={k} value={k}>{t.label("labels.system", k, v)}</option>)}</select></label>
        <label className="block"><span className="label">{t("admin.appts.appointment")}</span><select className="input" name="service">{Object.entries(SERVICES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.service", k, v)}</option>)}</select></label>
        <label className="block"><span className="label">{t("admin.appts.mode")}</span><select className="input" name="mode">{Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.mode", k, v)}</option>)}</select></label>
        <div />
        <SlotPicker key={doctorId} doctorId={doctorId} />
        <label className="block md:col-span-2"><span className="label">{t("admin.appts.note")}</span><input className="input" name="concern" /></label>
        <div className="md:col-span-4 space-y-2"><FormMessage state={state} /><Submit pendingText={t("admin.appts.booking")}>{t("admin.appts.book")}</Submit></div>
      </form>
    </details>
  );
}

export function Reschedule({ id, doctorId }: { id: string; doctorId: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(rescheduleAppointment, null);
  if (!open) return <button className="btn-ghost btn-sm mt-1" onClick={() => setOpen(true)}>{t("admin.appts.reschedule")}</button>;
  return (
    <form action={action} className="mt-2 grid w-64 gap-2">
      <input type="hidden" name="id" value={id} />
      <SlotPicker doctorId={doctorId} />
      <FormMessage state={state} />
      <Submit className="btn-outline btn-sm">{t("admin.appts.move")}</Submit>
    </form>
  );
}
