import { Field, Select } from "@/components/ui";
import type { T } from "@/i18n/format";
import { GENDERS, REG_CONCERNS, TITLES } from "@/lib/registry-rules";

type Values = Partial<Record<"title" | "gender" | "firstName" | "middleName" | "lastName" | "dob" | "mobile" | "whatsapp" | "email" | "city" | "state" | "pinCode" | "country", string | null>>;

/** Registration details as staff enter them (Add patient, Edit). Never clinical fields. */
export function PatientFields({ t, v = {}, emailLocked = false }: { t: T; v?: Values; emailLocked?: boolean }) {
  return (
    <>
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-2 font-semibold">{t("registry.form.personal")}</legend>
        <Select label={t("registry.form.title")} name="title" required defaultValue={v.title} options={[["", t("registry.form.select")], ...TITLES.map((c) => [c, t(`registry.title.${c}`)] as [string, string])]} />
        <Select label={t("registry.form.gender")} name="gender" required defaultValue={v.gender} options={[["", t("registry.form.selectGender")], ...GENDERS.map((c) => [c, t(`registry.gender.${c}`)] as [string, string])]} />
        <Field label={t("registry.form.dobOptional")} name="dob" type="date" defaultValue={v.dob} />
        <Field label={t("auth.form.firstName")} name="firstName" required maxLength={80} defaultValue={v.firstName} />
        <Field label={t("registry.form.middleName")} name="middleName" maxLength={80} defaultValue={v.middleName} />
        <Field label={t("registry.form.lastName")} name="lastName" required maxLength={80} defaultValue={v.lastName} />
      </fieldset>
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="mb-2 font-semibold">{t("registry.form.contact")}</legend>
        <Field label={t("admin.patients.mobile")} name="mobile" required maxLength={20} defaultValue={v.mobile} hint={t("registry.admin.mobileHint")} />
        <Field label={t("registry.form.whatsapp")} name="whatsapp" maxLength={20} defaultValue={v.whatsapp} />
        <Field label={t("admin.patients.emailCol")} name="email" type="email" maxLength={200} defaultValue={v.email} readOnly={emailLocked} hint={emailLocked ? t("registry.admin.emailLocked") : undefined} />
        <Field label={t("address.reg.city")} name="city" maxLength={80} defaultValue={v.city} />
        <Field label={t("address.choose.region")} name="state" maxLength={80} defaultValue={v.state} />
        <Field label={t("address.reg.postcodeOptional")} name="pinCode" maxLength={12} defaultValue={v.pinCode} />
        <Field label={t("address.choose.country")} name="country" maxLength={60} defaultValue={v.country ?? "India"} />
      </fieldset>
    </>
  );
}

export function ConcernFields({ t }: { t: T }) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 font-semibold">{t("registry.form.concerns")}</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {REG_CONCERNS.map((c) => <label key={c} className="flex items-center gap-2 text-sm"><input type="checkbox" name="concerns" value={c} /> {t(`registry.concern.${c}`)}</label>)}
      </div>
      <Field label={t("registry.form.otherConcern")} name="otherConcern" maxLength={200} />
      <label className="block"><span className="label">{t("registry.form.comments")}</span><textarea className="textarea" name="comments" rows={2} maxLength={1000} /></label>
      <p className="text-xs text-charcoal-500">{t("registry.form.notDiagnosis")}</p>
    </fieldset>
  );
}
