import { ActionForm } from "./action-form";
import { Area, Badge, Field, Notice } from "./ui";
import { SYSTEMS } from "@/lib/constants";
import { DOCUMENT_KINDS, PRACTITIONER_STATUSES, systemsFor } from "@/lib/practitioners";
import { fmtDate, fmtDateTime } from "@/lib/format";

/** Forms shared by the practitioner portal and the admin practitioner pages. Actions are passed in. */

type State = { error?: string; message?: string; ok?: boolean } | null;
type Action = (s: State, fd: FormData) => Promise<State>;

type Profile = {
  practiceType: string; qualifications: string; registrationNo: string | null; registrationBody: string | null; specialisations: string; systems: string;
  experienceYears: number; languages: string; fee: number; followUpFee: number; slotMinutes: number; bio: string;
  onlineAvailable: boolean; inPersonAvailable: boolean; phoneAvailable: boolean; bookingMode: string;
};

export function ProfileForm({ d, name, action, hidden }: { d: Profile; name: string; action: Action; hidden?: Record<string, string> }) {
  const systems = d.systems.split(",");
  const physio = d.practiceType === "PHYSIOTHERAPY";
  return (
    <ActionForm action={action} submit="Save profile">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Name shown to patients" name="name" required defaultValue={name} />
        <Field label="Qualifications" name="qualifications" required defaultValue={d.qualifications} placeholder={physio ? "BPT, MPT" : "BHMS, BAMS"} />
        <Field label="Areas of interest" name="specialisations" defaultValue={d.specialisations} hint="Comma separated, for example: back care, sports injuries" />
        <Field label="Professional registration no." name="registrationNo" required defaultValue={d.registrationNo} />
        <Field label="Registering council or board" name="registrationBody" required defaultValue={d.registrationBody} placeholder={physio ? "State physiotherapy council" : "Central / state board of Homoeopathy or Indian Medicine"} />
        <Field label="Experience (years)" name="experienceYears" type="number" min={0} max={70} defaultValue={d.experienceYears} />
        <Field label="Languages" name="languages" defaultValue={d.languages} />
        <Field label="Appointment fee (₹)" name="fee" type="number" min={0} required defaultValue={d.fee} />
        <Field label="Follow-up fee (₹)" name="followUpFee" type="number" min={0} defaultValue={d.followUpFee} />
        <Field label="Appointment length (minutes)" name="slotMinutes" type="number" min={10} max={120} defaultValue={d.slotMinutes} />
      </div>
      <fieldset>
        <legend className="label">{physio ? "Booking category" : "Approaches you practise"}</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          {systemsFor(d.practiceType).map((k) => <label key={k} className="flex items-center gap-1"><input type="checkbox" name="systems" value={k} defaultChecked={systems.includes(k) || physio} /> {SYSTEMS[k as keyof typeof SYSTEMS]}</label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Appointment types</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-1"><input type="checkbox" name="inPersonAvailable" defaultChecked={d.inPersonAvailable} /> In person</label>
          <label className="flex items-center gap-1"><input type="checkbox" name="onlineAvailable" defaultChecked={d.onlineAvailable} /> Video</label>
          <label className="flex items-center gap-1"><input type="checkbox" name="phoneAvailable" defaultChecked={d.phoneAvailable} /> Telephone</label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">How bookings arrive</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-1"><input type="radio" name="bookingMode" value="INSTANT" defaultChecked={d.bookingMode !== "REQUEST"} /> Confirmed straight away</label>
          <label className="flex items-center gap-1"><input type="radio" name="bookingMode" value="REQUEST" defaultChecked={d.bookingMode === "REQUEST"} /> I accept or decline each request</label>
        </div>
      </fieldset>
      <Area label="About you (shown on your public profile)" name="bio" defaultValue={d.bio} rows={4} placeholder="Your background and the kind of appointments you offer. No cure claims or treatment promises." />
      <p className="text-xs text-charcoal-500">Changing your qualifications, registration or categories after verification sends your profile back for verification. {physio ? "Physiotherapy on PARMSUKH is appointment booking only: do not offer diagnosis, treatment plans or medicine advice through the platform." : ""}</p>
    </ActionForm>
  );
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function HoursForm({ availability, action, hidden }: { availability: { weekday: number; startTime: string; endTime: string }[]; action: Action; hidden?: Record<string, string> }) {
  return (
    <ActionForm action={action} submit="Save weekly hours" className="space-y-2">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {DAYS.map((day, wd) => {
        const blocks = availability.filter((a) => a.weekday === wd).sort((a, b) => a.startTime.localeCompare(b.startTime));
        return (
          <div key={wd} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="w-10 font-medium">{day}</span>
            {[0, 1].map((b) => (
              <span key={b} className="flex items-center gap-1">
                <input className="input w-28 py-1" type="time" name={`s_${wd}_${b}`} aria-label={`${day} block ${b + 1} start`} defaultValue={blocks[b]?.startTime} />–
                <input className="input w-28 py-1" type="time" name={`e_${wd}_${b}`} aria-label={`${day} block ${b + 1} end`} defaultValue={blocks[b]?.endTime} />
              </span>
            ))}
          </div>
        );
      })}
    </ActionForm>
  );
}

export function LocationForm({ l, action, hidden }: { l?: { id: string; name: string; address: string; city: string; pinCode: string; active: boolean }; action: Action; hidden?: Record<string, string> }) {
  return (
    <ActionForm action={action} submit={l ? "Save location" : "Add location"} resetOnSuccess={!l} className="grid gap-3 md:grid-cols-5 md:items-end">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {l && <input type="hidden" name="id" value={l.id} />}
      <Field label="Clinic name" name="name" required defaultValue={l?.name} />
      <Field label="Address" name="address" required defaultValue={l?.address} className="md:col-span-2" />
      <Field label="City" name="city" required defaultValue={l?.city} />
      <Field label="PIN code" name="pinCode" defaultValue={l?.pinCode} />
      {l && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={l.active} /> Taking bookings here</label>}
    </ActionForm>
  );
}

export function StatusPanel({ status, note, submittedAt, reviewedAt, problems }: { status: string; note: string; submittedAt: Date | null; reviewedAt: Date | null; problems: string[] }) {
  const tone = status === "APPROVED" ? "CONFIRMED" : status === "REJECTED" || status === "SUSPENDED" ? "CANCELLED" : "PENDING";
  return (
    <div className="space-y-2" data-testid="verification-status" data-status={status}>
      <div className="flex flex-wrap items-center gap-3"><h2 className="section-title">Verification</h2><Badge s={tone} text={PRACTITIONER_STATUSES[status as keyof typeof PRACTITIONER_STATUSES] ?? status} /></div>
      <div className="text-xs text-charcoal-500">
        {submittedAt && <div>Submitted {fmtDateTime(submittedAt)}</div>}
        {reviewedAt && <div>Reviewed {fmtDateTime(reviewedAt)}</div>}
      </div>
      {note && <p className="text-sm text-charcoal-700">Note: {note}</p>}
      {problems.length > 0 && <Notice tone="warn"><b>Still needed:</b><ul className="mt-1 list-disc pl-5">{problems.map((p) => <li key={p}>{p}</li>)}</ul></Notice>}
    </div>
  );
}

export function DocumentList({ docs, removeAction }: { docs: { id: string; kind: string; title: string; fileName: string; createdAt: Date }[]; removeAction?: Action }) {
  if (!docs.length) return <p className="text-sm text-charcoal-500">No documents uploaded yet.</p>;
  return (
    <ul className="divide-y divide-ivory-200 text-sm">
      {docs.map((x) => (
        <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span><a className="text-forest-700 underline" href={`/api/practitioner-documents/${x.id}`} target="_blank" rel="noreferrer">{x.title}</a>
            <span className="text-xs text-charcoal-500"> · {DOCUMENT_KINDS[x.kind as keyof typeof DOCUMENT_KINDS] ?? x.kind} · {fmtDate(x.createdAt)}</span></span>
          {removeAction && <ActionForm action={removeAction} submit="Remove" submitClass="btn-ghost btn-sm text-red-700" className="flex items-center gap-2"><input type="hidden" name="id" value={x.id} /></ActionForm>}
        </li>
      ))}
    </ul>
  );
}
