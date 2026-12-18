"use client";
import Link from "next/link";
import { useActionState } from "react";
import { acceptPatientInvite, acceptStaffInvite } from "@/app/actions/account";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { Rich, useT } from "@/i18n/client";

/** Invitation acceptance (patient activation or staff). The person sets their own password; nobody else ever sees it. */
export function AcceptInviteForm({ token, kind }: { token: string; kind: "PATIENT" | "STAFF" }) {
  const t = useT();
  const [state, action] = useActionState(kind === "PATIENT" ? acceptPatientInvite : acceptStaffInvite, null);
  const links = { terms: (x: React.ReactNode) => <Link href="/terms" target="_blank" className="underline">{x}</Link>, privacy: (x: React.ReactNode) => <Link href="/privacy/policy" target="_blank" className="underline">{x}</Link> };
  return (
    <form action={action} className="space-y-4" data-testid="accept-invite">
      <input type="hidden" name="token" value={token} />
      <Field label={t("auth.form.newPassword")} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" hint={t("auth.form.pwHint")} />
      <Field label={t("auth.form.confirmNewPassword")} name="confirmPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="acceptTerms" required className="mt-1" />
        <span><Rich text={t(kind === "PATIENT" ? "users.link.termsBox" : "users.link.staffTermsBox")} tags={links} /></span></label>
      {kind === "PATIENT" && (
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="marketing" className="mt-1" data-testid="marketing-optin" /> <span>{t("users.link.marketingBox")}</span></label>
      )}
      <FormMessage state={state} />
      <Submit className="btn-primary w-full" pendingText={t("common.saving")}>{t(kind === "PATIENT" ? "users.link.activateButton" : "users.link.staffButton")}</Submit>
    </form>
  );
}
