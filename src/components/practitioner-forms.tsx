import { ActionForm } from "./action-form";
import { Area, Badge, Field, Notice } from "./ui";
import { SYSTEMS } from "@/lib/constants";
import { DOCUMENT_KINDS, PRACTITIONER_STATUSES, systemsFor } from "@/lib/practitioners";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { translateMessage } from "@/lib/messages-i18n";

/** Forms shared by the practitioner portal and the admin practitioner pages. Actions are passed in. */

type State = { error?: string; message?: string; ok?: boolean } | null;
type Action = (s: State, fd: FormData) => Promise<State>;

type Profile = {
  practiceType: string; qualifications: string; registrationNo: string | null; registrationBody: string | null; specialisations: string; systems: string;
  experienceYears: number; languages: string; fee: number; followUpFee: number; slotMinutes: number; bio: string;
  onlineAvailable: boolean; inPersonAvailable: boolean; phoneAvailable: boolean; bookingMode: string;
};

export async function ProfileForm({ d, name, action, hidden }: { d: Profile; name: string; action: Action; hidden?: Record<string, string> }) {
  const t = await getT();
  const systems = d.systems.split(",");
  const physio = d.practiceType === "PHYSIOTHERAPY";
  return (
    <ActionForm action={action} submit={t("practitioners.form.saveProfile")}>
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("practitioners.form.name")} name="name" required defaultValue={name} />
        <Field label={t("practitioners.form.qualifications")} name="qualifications" required defaultValue={d.qualifications} placeholder={physio ? "BPT, MPT" : "BHMS, BAMS"} />
        <Field label={t("practitioners.form.interests")} name="specialisations" defaultValue={d.specialisations} hint={t("practitioners.form.interestsHint")} />
        <Field label={t("practitioners.form.registrationNo")} name="registrationNo" required defaultValue={d.registrationNo} />
        <Field label={t("practitioners.form.registrationBody")} name="registrationBody" required defaultValue={d.registrationBody} placeholder={physio ? t("practitioners.form.councilPhysio") : t("practitioners.form.councilNatural")} />
        <Field label={t("practitioners.form.experience")} name="experienceYears" type="number" min={0} max={70} defaultValue={d.experienceYears} />
        <Field label={t("practitioners.form.languages")} name="languages" defaultValue={d.languages} />
        <Field label={t("practitioners.form.fee")} name="fee" type="number" min={0} required defaultValue={d.fee} />
        <Field label={t("practitioners.form.followUpFee")} name="followUpFee" type="number" min={0} defaultValue={d.followUpFee} />
        <Field label={t("practitioners.form.slotMinutes")} name="slotMinutes" type="number" min={10} max={120} defaultValue={d.slotMinutes} />
      </div>
      <fieldset>
        <legend className="label">{physio ? t("practitioners.form.bookingCategory") : t("practitioners.form.approaches")}</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          {systemsFor(d.practiceType).map((k) => <label key={k} className="flex items-center gap-1"><input type="checkbox" name="systems" value={k} defaultChecked={systems.includes(k) || physio} /> {t.label("labels.system", k, SYSTEMS[k as keyof typeof SYSTEMS])}</label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">{t("practitioners.types")}</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-1"><input type="checkbox" name="inPersonAvailable" defaultChecked={d.inPersonAvailable} /> {t("practitioners.form.inPerson")}</label>
          <label className="flex items-center gap-1"><input type="checkbox" name="onlineAvailable" defaultChecked={d.onlineAvailable} /> {t("practitioners.form.video")}</label>
          <label className="flex items-center gap-1"><input type="checkbox" name="phoneAvailable" defaultChecked={d.phoneAvailable} /> {t("practitioners.form.phone")}</label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">{t("practitioners.form.howBookings")}</legend>
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-1"><input type="radio" name="bookingMode" value="INSTANT" defaultChecked={d.bookingMode !== "REQUEST"} /> {t("practitioners.form.instant")}</label>
          <label className="flex items-center gap-1"><input type="radio" name="bookingMode" value="REQUEST" defaultChecked={d.bookingMode === "REQUEST"} /> {t("practitioners.form.request")}</label>
        </div>
      </fieldset>
      <Area label={t("practitioners.form.bio")} name="bio" defaultValue={d.bio} rows={4} placeholder={t("practitioners.form.bioPlaceholder")} />
      <p className="text-xs text-charcoal-500">{t("practitioners.form.reverify")} {physio ? t("practitioners.form.physioOnly") : ""}</p>
    </ActionForm>
  );
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export async function HoursForm({ availability, action, hidden }: { availability: { weekday: number; startTime: string; endTime: string }[]; action: Action; hidden?: Record<string, string> }) {
  const t = await getT();
  return (
    <ActionForm action={action} submit={t("practitioners.form.saveHours")} className="space-y-2">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {DAYS.map((en, wd) => {
        const day = t.label("practitioners.dayShort", String(wd), en);
        const blocks = availability.filter((a) => a.weekday === wd).sort((a, b) => a.startTime.localeCompare(b.startTime));
        return (
          <div key={wd} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="w-10 font-medium">{day}</span>
            {[0, 1].map((b) => (
              <span key={b} className="flex items-center gap-1">
                <input className="input w-28 py-1" type="time" name={`s_${wd}_${b}`} aria-label={t("practitioners.form.blockStart", { day, n: b + 1 })} defaultValue={blocks[b]?.startTime} />–
                <input className="input w-28 py-1" type="time" name={`e_${wd}_${b}`} aria-label={t("practitioners.form.blockEnd", { day, n: b + 1 })} defaultValue={blocks[b]?.endTime} />
              </span>
            ))}
          </div>
        );
      })}
    </ActionForm>
  );
}

export async function LocationForm({ l, action, hidden }: { l?: { id: string; name: string; address: string; city: string; pinCode: string; active: boolean }; action: Action; hidden?: Record<string, string> }) {
  const t = await getT();
  return (
    <ActionForm action={action} submit={l ? t("practitioners.form.saveLocation") : t("practitioners.form.addLocation")} resetOnSuccess={!l} className="grid gap-3 md:grid-cols-5 md:items-end">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {l && <input type="hidden" name="id" value={l.id} />}
      <Field label={t("practitioners.form.clinicName")} name="name" required defaultValue={l?.name} />
      <Field label={t("practitioners.form.address")} name="address" required defaultValue={l?.address} className="md:col-span-2" />
      <Field label={t("practitioners.form.city")} name="city" required defaultValue={l?.city} />
      <Field label={t("practitioners.form.pin")} name="pinCode" defaultValue={l?.pinCode} />
      {l && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={l.active} /> {t("practitioners.form.takingBookings")}</label>}
    </ActionForm>
  );
}

export async function StatusPanel({ status, note, submittedAt, reviewedAt, problems }: { status: string; note: string; submittedAt: Date | null; reviewedAt: Date | null; problems: string[] }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const tone = status === "APPROVED" ? "CONFIRMED" : status === "REJECTED" || status === "SUSPENDED" ? "CANCELLED" : "PENDING";
  return (
    <div className="space-y-2" data-testid="verification-status" data-status={status}>
      <div className="flex flex-wrap items-center gap-3"><h2 className="section-title">{t("practitioners.form.verification")}</h2><Badge s={tone} text={t.label("labels.practitionerStatus", status, PRACTITIONER_STATUSES[status as keyof typeof PRACTITIONER_STATUSES] ?? status)} /></div>
      <div className="text-xs text-charcoal-500">
        {submittedAt && <div>{t("practitioners.form.submitted", { date: fmtDateTime(submittedAt, intl) })}</div>}
        {reviewedAt && <div>{t("practitioners.form.reviewed", { date: fmtDateTime(reviewedAt, intl) })}</div>}
      </div>
      {note && <p className="text-sm text-charcoal-700">{t("practitioners.form.note", { note })}</p>}
      {problems.length > 0 && <Notice tone="warn"><b>{t("practitioners.form.stillNeeded")}</b><ul className="mt-1 list-disc pl-5">{problems.map((p) => <li key={p}>{translateMessage(t, p)}</li>)}</ul></Notice>}
    </div>
  );
}

export async function DocumentList({ docs, removeAction }: { docs: { id: string; kind: string; title: string; fileName: string; createdAt: Date }[]; removeAction?: Action }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  if (!docs.length) return <p className="text-sm text-charcoal-500">{t("practitioners.form.noDocs")}</p>;
  return (
    <ul className="divide-y divide-ivory-200 text-sm">
      {docs.map((x) => (
        <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span><a className="text-forest-700 underline" href={`/api/practitioner-documents/${x.id}`} target="_blank" rel="noreferrer">{x.title}</a>
            <span className="text-xs text-charcoal-500"> · {t.label("labels.documentKind", x.kind, DOCUMENT_KINDS[x.kind as keyof typeof DOCUMENT_KINDS] ?? x.kind)} · {fmtDate(x.createdAt, LOCALES[locale].intl)}</span></span>
          {removeAction && <ActionForm action={removeAction} submit={t("cart.remove")} submitClass="btn-ghost btn-sm text-red-700" className="flex items-center gap-2"><input type="hidden" name="id" value={x.id} /></ActionForm>}
        </li>
      ))}
    </ul>
  );
}
