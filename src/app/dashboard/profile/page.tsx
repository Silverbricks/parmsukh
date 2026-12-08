import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader, Select } from "@/components/ui";
import { deleteAddress, saveAddress, updateProfile } from "@/app/actions/patient";
import { ChangeEmailForm, ChangePasswordForm } from "@/components/account-forms";
import { LanguageChoices } from "@/components/language-switcher";
import { getT } from "@/i18n/server";

// Stored values stay in English; only what is shown is translated.
const SEX = [["Male", "sexMale"], ["Female", "sexFemale"], ["Intersex", "sexIntersex"], ["Prefer not to say", "sexNotSay"]] as const;

export default async function Profile({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email: emailStatus } = await searchParams;
  const { session, patient: p } = await requirePatient();
  const t = await getT();
  const me = await db.user.findUniqueOrThrow({ where: { id: session.uid }, select: { email: true } });
  const addresses = await db.address.findMany({ where: { userId: session.uid }, orderBy: { isDefault: "desc" } });
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.profile.title")} sub={t("dashboard.profile.sub", { code: p.patientCode, mobile: p.mobile })} />
      <div className="card">
        <ActionForm action={updateProfile}>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label={t("auth.form.firstName")} name="firstName" defaultValue={p.firstName} required />
            <Field label={t("auth.form.lastName")} name="lastName" defaultValue={p.lastName} />
            <Field label={t("auth.form.dob")} name="dob" type="date" defaultValue={p.dob} />
            <Select label={t("dashboard.profile.sex")} name="sex" options={SEX.map(([v, k]) => [v, t(`dashboard.profile.${k}`)] as [string, string])} defaultValue={p.sex} />
            <Field label={t("dashboard.profile.genderIdentity")} name="genderIdentity" defaultValue={p.genderIdentity} />
            <Field label={t("dashboard.profile.whatsapp")} name="whatsapp" defaultValue={p.whatsapp} />
            <Field label={t("dashboard.profile.preferredLanguage")} name="language" defaultValue={p.language} placeholder={t("dashboard.profile.languagePlaceholder")} />
            <Field label={t("dashboard.profile.occupation")} name="occupation" defaultValue={p.occupation} />
            <Field label={t("dashboard.profile.address")} name="address" defaultValue={p.address} className="md:col-span-3" />
            <Field label={t("dashboard.profile.city")} name="city" defaultValue={p.city} />
            <Field label={t("dashboard.profile.state")} name="state" defaultValue={p.state} />
            <Field label={t("dashboard.profile.pin")} name="pinCode" defaultValue={p.pinCode} maxLength={6} />
            <Field label={t("dashboard.profile.emergencyContact")} name="emergencyContact" defaultValue={p.emergencyContact} className="md:col-span-2" />
            <Field label={t("dashboard.profile.gp")} name="gpDetails" defaultValue={p.gpDetails} />
          </div>
        </ActionForm>
      </div>

      <div className="card space-y-3" data-testid="profile-language">
        <h2 className="section-title">{t("dashboard.profile.languageTitle")}</h2>
        <p className="text-sm text-charcoal-700">{t("dashboard.profile.languageText")}</p>
        <LanguageChoices testid="profile-language-choices" />
      </div>

      <div className="card space-y-4">
        <h2 className="section-title">{t("dashboard.profile.security")}</h2>
        {emailStatus === "changed" && <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{t("dashboard.profile.emailChanged")}</p>}
        <p className="text-sm">{t("dashboard.profile.loginEmail")} <b>{me.email}</b> <span className="badge ml-1 bg-forest-100 text-forest-800">{t("dashboard.profile.verified")}</span></p>
        <div><h3 className="mb-2 text-sm font-medium">{t("dashboard.profile.changeEmail")}</h3><p className="mb-3 text-xs text-charcoal-500">{t("dashboard.profile.changeEmailNote")}</p><ChangeEmailForm /></div>
        <div><h3 className="mb-2 text-sm font-medium">{t("dashboard.profile.changePassword")}</h3><ChangePasswordForm /></div>
      </div>

      <div className="card">
        <h2 className="section-title">{t("dashboard.profile.addresses")}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {addresses.map((a) => (
            <li key={a.id} className="flex items-start justify-between rounded-lg border border-ivory-200 p-3">
              <div><b>{a.label}</b>{a.isDefault && <span className="badge ml-2 bg-forest-100 text-forest-800">{t("dashboard.profile.default")}</span>}<br />{a.name}, {a.mobile}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pinCode}</div>
              <form action={deleteAddress}><input type="hidden" name="id" value={a.id} /><button className="text-xs text-red-700 hover:underline">{t("dashboard.profile.remove")}</button></form>
            </li>
          ))}
        </ul>
        <form action={saveAddress} className="mt-4 grid gap-3 md:grid-cols-3">
          <Field label={t("dashboard.profile.label")} name="label" defaultValue={t("dashboard.profile.labelDefault")} />
          <Field label={t("dashboard.profile.recipient")} name="name" required defaultValue={`${p.firstName} ${p.lastName}`.trim()} />
          <Field label={t("dashboard.profile.mobile")} name="mobile" required defaultValue={p.mobile} />
          <Field label={t("dashboard.profile.line1")} name="line1" required className="md:col-span-2" />
          <Field label={t("dashboard.profile.line2")} name="line2" />
          <Field label={t("dashboard.profile.city")} name="city" required />
          <Field label={t("dashboard.profile.state")} name="state" required defaultValue="Punjab" />
          <Field label={t("dashboard.profile.pin")} name="pinCode" required maxLength={6} pattern="\d{6}" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isDefault" /> {t("dashboard.profile.setDefault")}</label>
          <div className="md:col-span-3"><button className="btn-outline">{t("dashboard.profile.addAddress")}</button></div>
        </form>
      </div>
    </div>
  );
}
