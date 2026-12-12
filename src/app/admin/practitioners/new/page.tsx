import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ProfileForm, type Profile } from "@/components/practitioner-forms";
import { Field, Notice, PageHeader, Select } from "@/components/ui";
import { createPractitioner } from "@/app/actions/admin-practitioners";
import { INVITE_EXPIRY_DAYS } from "@/lib/practitioner-rules";
import { getT } from "@/i18n/server";

const BLANK: Profile = {
  practiceType: "NATURAL", qualifications: "", registrationNo: null, registrationBody: null, specialisations: "", systems: "",
  experienceYears: 0, languages: "", fee: 0, followUpFee: 0, slotMinutes: 30, bio: "",
  onlineAvailable: false, inPersonAvailable: true, phoneAvailable: false, bookingMode: "INSTANT",
  title: "DR", firstName: "", middleName: "", lastName: "", displayName: "", gender: null, dob: null,
  category: "", categoryOther: "", professionalStatus: "", specialtyCodes: "", specialtyCustom: "", experienceMonths: 0,
  registrationExpiry: null, previousWorkplace: "", onlineFee: 0, officialEmail: null, alternateMobile: null, whatsapp: null,
};

/**
 * Add / Invite Practitioner (Manage Practitioners SRS §1–2). No password is set here: the practitioner receives a
 * single-use, time-limited activation link. Creating the account grants no clinical access.
 */
export default async function NewPractitioner({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  await requirePermission("doctors:manage");
  const t = await getT();
  const invite = (await searchParams).invite === "1";
  const account = (
    <fieldset className="grid gap-4 rounded-lg border border-ivory-200 p-4 md:grid-cols-3" data-testid="new-account">
      <legend className="px-1 font-semibold">{t("practMgmt.admin.accountInvite")}</legend>
      <Field label={t("practMgmt.form.loginEmail")} name="email" type="email" required maxLength={160} />
      <Field label={t("practMgmt.form.mobile")} name="mobile" maxLength={20} hint={t("practMgmt.form.mobileHint")} />
      <Select label={t("practMgmt.account.expiry")} name="inviteDays" defaultValue="7" options={INVITE_EXPIRY_DAYS.map((n) => [String(n), n === 1 ? t("practMgmt.validHours", { hours: 24 }) : t("practMgmt.validDays", { days: n })] as [string, string])} />
      <label className="flex items-start gap-2 text-sm md:col-span-3"><input type="checkbox" name="sendInvite" defaultChecked={invite} className="mt-1" /> {t("practMgmt.admin.sendInviteNow")}</label>
      <p className="text-xs text-charcoal-500 md:col-span-3">{t("practMgmt.admin.noPassword")}</p>
    </fieldset>
  );
  return (
    <div className="max-w-5xl space-y-4">
      <Link href="/admin/practitioners" className="btn-ghost">← {t("admin.nav.practitioners")}</Link>
      <PageHeader title={invite ? t("practMgmt.admin.invite") : t("practMgmt.admin.add")} sub={t("practMgmt.admin.addSub")} />
      <Notice tone="info">{t("practMgmt.admin.approvalRule")}</Notice>
      <div className="card">
        <ProfileForm d={BLANK} name="" action={createPractitioner} account={account} submit={invite ? t("practMgmt.admin.createAndInvite") : t("practMgmt.admin.create")} />
      </div>
    </div>
  );
}
