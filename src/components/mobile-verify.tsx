"use client";
import { useActionState } from "react";
import { confirmMobile, requestMobileCode, type MobileState } from "@/app/actions/mobile";
import { FormMessage, Submit } from "./submit";
import { CodeField } from "./account-forms";
import { useT } from "@/i18n/client";

/** Account profile: send an SMS code to the account's mobile, then type it in. */
export function MobileVerifyForm() {
  const t = useT();
  const [sent, send] = useActionState<MobileState, FormData>(requestMobileCode, null);
  const [checked, check] = useActionState<MobileState, FormData>(confirmMobile, null);
  if (checked?.message) return <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800" data-testid="mobile-verified">{checked.message}</p>;
  return (
    <div className="space-y-3" data-testid="mobile-verify">
      <form action={send} className="space-y-2">
        <FormMessage state={sent} />
        {sent?.devCode && <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800" data-testid="dev-code">{t("auth.form.devCode")} <b>{sent.devCode}</b></p>}
        <Submit className="btn-outline" pendingText={t("auth.form.sending")}>{t(sent?.sent ? "mobileVerify.resend" : "mobileVerify.send")}</Submit>
      </form>
      {(sent?.sent || checked?.sent) && (
        <form action={check} className="space-y-2">
          <CodeField label={t("mobileVerify.codeLabel")} />
          <FormMessage state={checked} />
          <Submit className="btn-primary" pendingText={t("auth.form.confirming")}>{t("mobileVerify.confirm")}</Submit>
        </form>
      )}
    </div>
  );
}
