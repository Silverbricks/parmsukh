import type { ReactNode } from "react";
import { ActionForm } from "./action-form";
import { Area, Badge, Field, Notice, Select } from "./ui";
import { CategorySpecialties } from "./practitioner-category";
import {
  categoryOf, LANGUAGES, PRACTITIONER_CATEGORIES, PRACTITIONER_GENDERS, PRACTITIONER_TITLES, PROFESSIONAL_STATUSES, SPECIALTIES,
} from "@/lib/practitioner-rules";
import { SYSTEMS } from "@/lib/constants";
import { DOCUMENT_KINDS, PRACTITIONER_STATUSES, systemsFor } from "@/lib/practitioners";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { translateMessage } from "@/lib/messages-i18n";

/** Forms shared by the practitioner portal and the admin practitioner pages. Actions are passed in. */

type State = { error?: string; message?: string; ok?: boolean } | null;
type Action = (s: State, fd: FormData) => Promise<State>;

export type Profile = {
  practiceType: string; qualifications: string; registrationNo: string | null; registrationBody: string | null; specialisations: string; systems: string;
  experienceYears: number; languages: string; fee: number; followUpFee: number; slotMinutes: number; bio: string;
  onlineAvailable: boolean; inPersonAvailable: boolean; phoneAvailable: boolean; bookingMode: string;
  title: string; firstName: string; middleName: string; lastName: string; displayName: string; gender: string | null; dob: string | null;
  category: string; categoryOther: string; professionalStatus: string; specialtyCodes: string; specialtyCustom: string; experienceMonths: number;
  registrationExpiry: string | null; previousWorkplace: string; onlineFee: number; officialEmail: string | null; alternateMobile: string | null; whatsapp: string | null;
};
type Home = { street: string; city: string; state: string; country: string; postcode: string } | null;

/**
 * The practitioner profile (Manage Practitioners SRS §1): personal, professional, specialisation, consultation and contact
 * details. Used by the practitioner portal and the admin pages. Qualification and experience are separate fields.
 */
export async function ProfileForm({ d, name, action, hidden, login, home, submit, account }: { d: Profile; name: string; action: Action; hidden?: Record<string, string>; login?: { email: string | null; mobile: string | null; username: string | null }; home?: Home; submit?: string; account?: ReactNode }) {
  const t = await getT();
  const cat = categoryOf(d);
  // Records from before 2026-12-12 have only a full name: offer it split into first and last name.
  const [f0, ...rest] = name.replace(/^(dr|prof)\.?\s+/i, "").split(" ");
  const first = d.firstName || (d.lastName ? "" : f0 ?? ""), last = d.lastName || (d.firstName ? "" : rest.join(" "));
  const langs = d.languages.split(",").map((x) => x.trim()).filter(Boolean);
  const otherLangs = langs.filter((l) => !(LANGUAGES as readonly string[]).includes(l)).join(", ");
  const opt = (list: readonly string[], prefix: string) => list.map((c) => [c, t(`${prefix}.${c}`)] as [string, string]);
  const systemsFor_ = Object.fromEntries(Object.keys(PRACTITIONER_CATEGORIES).map((k) => [k, systemsFor(PRACTITIONER_CATEGORIES[k as keyof typeof PRACTITIONER_CATEGORIES].practiceType)]));
  return (
    <ActionForm action={action} submit={submit ?? t("practitioners.form.saveProfile")} className="space-y-6">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {account}
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-2 font-semibold">{t("practMgmt.form.personal")}</legend>
        <Select label={t("practMgmt.form.title")} name="title" defaultValue={d.title} options={[["", t("registry.form.select")], ...opt(PRACTITIONER_TITLES, "practMgmt.title")]} />
        <Field label={t("auth.form.firstName")} name="firstName" required maxLength={80} defaultValue={first} />
        <Field label={t("registry.form.middleName")} name="middleName" maxLength={80} defaultValue={d.middleName} />
        <Field label={t("registry.form.lastName")} name="lastName" required maxLength={80} defaultValue={last} />
        <Field label={t("practMgmt.form.displayName")} name="displayName" maxLength={120} defaultValue={d.displayName} hint={t("practMgmt.form.displayNameHint")} />
        <Select label={t("practMgmt.form.genderOptional")} name="gender" defaultValue={d.gender} options={[["", t("registry.form.select")], ...opt(PRACTITIONER_GENDERS, "registry.gender")]} />
        <Field label={t("registry.form.dobOptional")} name="dob" type="date" defaultValue={d.dob} />
      </fieldset>
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-2 font-semibold">{t("practMgmt.form.professional")}</legend>
        <CategorySpecialties category={cat} categoryOther={d.categoryOther} chosen={d.specialtyCodes.split(",").filter(Boolean)} systemsChosen={d.systems.split(",")} specialties={SPECIALTIES}
          labels={{
            category: t("practMgmt.form.category"), select: t("registry.form.select"), other: t("practMgmt.form.categoryOther"), specialties: t("practMgmt.form.specialties"),
            approaches: t("practitioners.form.approaches"),
            categories: Object.fromEntries(Object.keys(PRACTITIONER_CATEGORIES).map((k) => [k, t(`practMgmt.category.${k}`)])),
            specialty: Object.fromEntries(Object.keys(SPECIALTIES).map((k) => [k, t(`practMgmt.specialty.${k}`)])),
            systems: Object.fromEntries(Object.keys(SYSTEMS).map((k) => [k, t.label("labels.system", k, SYSTEMS[k as keyof typeof SYSTEMS])])),
            systemsFor: systemsFor_,
          }} />
        <Field label={t("practMgmt.form.specialtyCustom")} name="specialtyCustom" maxLength={200} defaultValue={d.specialtyCustom} hint={t("practMgmt.form.specialtyCustomHint")} className="md:col-span-3" />
        <Field label={t("practMgmt.form.qualification")} name="qualifications" required defaultValue={d.qualifications} placeholder="BHMS, BAMS, BNYS, BPT" hint={t("practMgmt.form.qualificationHint")} />
        <Select label={t("practMgmt.form.professionalStatus")} name="professionalStatus" defaultValue={d.professionalStatus} options={[["", t("registry.form.select")], ...opt(PROFESSIONAL_STATUSES, "practMgmt.proStatus")]} />
        <div className="grid grid-cols-2 gap-2">
          <Field label={t("practMgmt.form.expYears")} name="experienceYears" type="number" min={0} max={70} defaultValue={d.experienceYears} />
          <Field label={t("practMgmt.form.expMonths")} name="experienceMonths" type="number" min={0} max={11} defaultValue={d.experienceMonths} />
        </div>
        <Field label={t("practitioners.form.registrationNo")} name="registrationNo" required defaultValue={d.registrationNo} />
        <Field label={t("practMgmt.form.registrationAuthority")} name="registrationBody" required defaultValue={d.registrationBody} placeholder={d.practiceType === "PHYSIOTHERAPY" ? t("practitioners.form.councilPhysio") : t("practitioners.form.councilNatural")} />
        <Field label={t("practMgmt.form.registrationExpiry")} name="registrationExpiry" type="date" defaultValue={d.registrationExpiry} />
        <Field label={t("practMgmt.form.previousWorkplace")} name="previousWorkplace" maxLength={200} defaultValue={d.previousWorkplace} />
        <p className="text-xs text-charcoal-500 md:col-span-3">{t("practMgmt.form.experienceNote")}</p>
      </fieldset>
      <fieldset>
        <legend className="label">{t("practMgmt.form.languages")}</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {LANGUAGES.map((l) => <label key={l} className="flex items-center gap-1"><input type="checkbox" name="lang" value={l} defaultChecked={langs.includes(l)} /> {l}</label>)}
        </div>
        <Field label={t("practMgmt.form.otherLanguages")} name="langOther" maxLength={80} defaultValue={otherLangs} className="mt-2 max-w-md" />
      </fieldset>
      <Area label={t("practitioners.form.bio")} name="bio" defaultValue={d.bio} rows={4} placeholder={t("practitioners.form.bioPlaceholder")} />
      <fieldset className="grid gap-4 md:grid-cols-4">
        <legend className="mb-2 font-semibold">{t("practMgmt.form.consultation")}</legend>
        <div className="flex flex-wrap gap-5 text-sm md:col-span-4">
          <label className="flex items-center gap-1"><input type="checkbox" name="inPersonAvailable" defaultChecked={d.inPersonAvailable} /> {t("practitioners.form.inPerson")}</label>
          <label className="flex items-center gap-1"><input type="checkbox" name="onlineAvailable" defaultChecked={d.onlineAvailable} /> {t("practitioners.form.video")}</label>
          <label className="flex items-center gap-1"><input type="checkbox" name="phoneAvailable" defaultChecked={d.phoneAvailable} /> {t("practitioners.form.phone")}</label>
        </div>
        <Field label={t("practMgmt.form.feeInPerson")} name="fee" type="number" min={0} required defaultValue={d.fee} />
        <Field label={t("practMgmt.form.feeOnline")} name="onlineFee" type="number" min={0} defaultValue={d.onlineFee || ""} hint={t("practMgmt.form.feeOnlineHint")} />
        <Field label={t("practitioners.form.followUpFee")} name="followUpFee" type="number" min={0} defaultValue={d.followUpFee} />
        <Field label={t("practitioners.form.slotMinutes")} name="slotMinutes" type="number" min={10} max={120} defaultValue={d.slotMinutes} />
        <fieldset className="md:col-span-4">
          <legend className="label">{t("practitioners.form.howBookings")}</legend>
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-1"><input type="radio" name="bookingMode" value="INSTANT" defaultChecked={d.bookingMode !== "REQUEST"} /> {t("practitioners.form.instant")}</label>
            <label className="flex items-center gap-1"><input type="radio" name="bookingMode" value="REQUEST" defaultChecked={d.bookingMode === "REQUEST"} /> {t("practitioners.form.request")}</label>
          </div>
        </fieldset>
      </fieldset>
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-2 font-semibold">{t("practMgmt.form.contact")}</legend>
        {login && <p className="text-sm md:col-span-3">{t("practMgmt.form.loginEmail")}: <b>{login.email ?? "—"}</b> · {t("practMgmt.form.mobile")}: <b>{login.mobile ?? "—"}</b>{login.username && <> · {t("practMgmt.form.username")}: <b className="font-mono">{login.username}</b></>}</p>}
        <Field label={t("practMgmt.form.officialEmail")} name="officialEmail" type="email" defaultValue={d.officialEmail} />
        <Field label={t("practMgmt.form.alternateMobile")} name="alternateMobile" maxLength={20} defaultValue={d.alternateMobile} />
        <Field label={t("registry.form.whatsapp")} name="whatsapp" maxLength={20} defaultValue={d.whatsapp} />
        <Field label={t("address.reg.street")} name="homeStreet" maxLength={160} defaultValue={home?.street} className="md:col-span-3" />
        <Field label={t("address.reg.city")} name="homeCity" maxLength={80} defaultValue={home?.city} />
        <Field label={t("address.choose.region")} name="homeState" maxLength={80} defaultValue={home?.state} />
        <Field label={t("address.reg.postcodeOptional")} name="homePostcode" maxLength={12} defaultValue={home?.postcode} />
        <Field label={t("address.choose.country")} name="homeCountry" maxLength={60} defaultValue={home?.country} />
        <p className="text-xs text-charcoal-500 md:col-span-3">{t("practMgmt.form.homePrivate")}</p>
      </fieldset>
      <p className="text-xs text-charcoal-500">{t("practitioners.form.reverify")}</p>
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
