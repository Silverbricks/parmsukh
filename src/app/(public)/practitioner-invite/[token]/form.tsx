"use client";
import Link from "next/link";
import { useActionState } from "react";
import { acceptPractitionerLink } from "@/app/actions/account";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { Rich, useT } from "@/i18n/client";

export function InviteForm({ token, invite }: { token: string; invite: boolean }) {
  const t = useT();
  const [state, action] = useActionState(acceptPractitionerLink, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label={t("auth.form.newPassword")} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" hint={t("auth.form.pwHint")} />
      <Field label={t("auth.form.confirmNewPassword")} name="confirmPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
      {invite && (
        <>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="acceptTerms" required className="mt-1" />
            <span><Rich text={t("practMgmt.link.acceptTerms")} tags={{ terms: (x) => <Link href="/terms" target="_blank" className="underline">{x}</Link>, privacy: (x) => <Link href="/privacy/policy" target="_blank" className="underline">{x}</Link> }} /></span></label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="declaration" required className="mt-1" /> <span>{t("practMgmt.link.declaration")}</span></label>
        </>
      )}
      <FormMessage state={state} />
      <Submit className="btn-primary w-full" pendingText={t("common.saving")}>{t(invite ? "practMgmt.link.acceptButton" : "practMgmt.link.resetButton")}</Submit>
    </form>
  );
}
