import { ActionForm } from "@/components/action-form";
import { Field, Select } from "@/components/ui";
import { saveMessage } from "@/app/actions/comms";
import { COMM_CATEGORIES } from "@/lib/comm-rules";
import type { T } from "@/i18n/format";

type Draft = { id: string; category: string; subject: string; body: string; audience: string } | null;
const STAFF_ROLES = ["ALL", "SUPER_ADMIN", "DOCTOR_ADMIN", "RECEPTIONIST", "STORE_MANAGER", "ORDER_MANAGER", "CONTENT_REVIEWER", "ENQUIRY_COORDINATOR", "PLATFORM_ADMIN", "VERIFICATION_TEAM", "CONTENT_WRITER", "CONTENT_ADMIN", "SEO_MANAGER", "PRIVACY_OFFICER", "CUSTOMER_SUPPORT", "MARKETING_MANAGER"];

/** Compose or edit a draft. Two buttons: save as draft, or send now (each recipient gets their own email). */
export function Compose({ t, draft, recipient, canPatients, canAllPatients, emailOn, whatsappOn }: { t: T; draft: Draft; recipient?: string; canPatients: boolean; canAllPatients: boolean; emailOn: boolean; whatsappOn: boolean }) {
  const a = draft ? (JSON.parse(draft.audience || "{}") as { type?: string; role?: string }) : {};
  const to = a.type === "STAFF" ? "STAFF" : a.type === "PATIENTS_WITH_ACCOUNT" ? "PATIENTS" : "ONE";
  return (
    <ActionForm action={saveMessage} submit={t("comms.compose.submit")} submitClass="btn-primary" className="space-y-4">
      {draft && <input type="hidden" name="id" value={draft.id} />}
      <div className="grid gap-3 md:grid-cols-2">
        <Select label={t("comms.f.channel")} name="channel" required options={[["EMAIL", t("comms.channel.EMAIL")]]} />
        <Select label={t("comms.f.category")} name="category" required defaultValue={draft?.category ?? "SUPPORT"} options={COMM_CATEGORIES.map((c) => [c, t(`comms.category.${c}`)] as [string, string])} />
      </div>
      <p className="text-xs text-charcoal-600" data-testid="channel-status">
        {emailOn ? t("comms.compose.emailOn") : t("comms.compose.emailOff")} {whatsappOn ? t("comms.compose.whatsappOn") : t("comms.compose.whatsappOff")} {t("comms.compose.smsNote")}
      </p>
      <fieldset className="space-y-2">
        <legend className="label">{t("comms.f.to")}</legend>
        <label className="flex items-center gap-2 text-sm"><input type="radio" name="to" value="ONE" defaultChecked={to === "ONE"} /> {t(canPatients ? "comms.to.one" : "comms.to.oneStaff")}</label>
        <div className="ml-6"><Field label={t(canPatients ? "comms.f.recipient" : "comms.f.recipientStaff")} name="recipient" maxLength={120} defaultValue={recipient} placeholder={canPatients ? "PAR-000123 / name@example.com" : "name@example.com"} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="radio" name="to" value="STAFF" defaultChecked={to === "STAFF"} /> {t("comms.to.staff")}</label>
        <div className="ml-6"><Select label={t("comms.f.staffRole")} name="staffRole" defaultValue={a.role ?? "ALL"} options={STAFF_ROLES.map((r) => [r, r === "ALL" ? t("comms.to.allStaff") : t.label("admin.role", r, r)] as [string, string])} /></div>
        {canAllPatients && <label className="flex items-center gap-2 text-sm"><input type="radio" name="to" value="PATIENTS" defaultChecked={to === "PATIENTS"} /> {t("comms.to.patients")}</label>}
      </fieldset>
      <Field label={t("comms.f.subject")} name="subject" required maxLength={150} defaultValue={draft?.subject} />
      <label className="block"><span className="label">{t("comms.f.body")} <span className="text-red-600">*</span></span>
        <textarea name="body" required maxLength={5000} rows={8} className="input" defaultValue={draft?.body} /></label>
      <p className="text-xs text-charcoal-600">{t("comms.compose.vars")}</p>
      <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950">{t("comms.compose.rule")}</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="op" value="send" data-testid="send-now" /> {t("comms.compose.sendNow")}</label>
    </ActionForm>
  );
}
