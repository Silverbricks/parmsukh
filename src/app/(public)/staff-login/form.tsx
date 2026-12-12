"use client";
import { useActionState } from "react";
import { staffSignIn } from "@/app/actions/auth";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { useT } from "@/i18n/client";

/** Step 1: email and password. Step 2 (when two-step sign-in is on): the 6-digit code emailed to the staff member. */
export function StaffLoginForm({ next }: { next: string }) {
  const t = useT();
  const [state, action] = useActionState(staffSignIn, null);
  if (state?.mfa) {
    return (
      <form action={action} className="space-y-4" data-testid="staff-code-step">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="step" value="code" />
        <p className="text-sm text-charcoal-700" role="status">{t("auth.staff.codeSent")}</p>
        {state.devOtp && <p className="text-xs text-charcoal-500">Dev code: {state.devOtp}</p>}
        <Field label={t("auth.staff.code")} name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus />
        {state.error && <FormMessage state={{ error: state.error }} />}
        <Submit pendingText={t("auth.staff.signingIn")} className="btn-primary w-full">{t("auth.staff.verify")}</Submit>
        <p className="text-xs text-charcoal-600">{t("auth.staff.codeHelp")}</p>
      </form>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label={t("practMgmt.loginField")} name="email" type="text" required autoComplete="username" autoCapitalize="none" spellCheck={false} />
      <Field label={t("auth.form.password")} name="password" type="password" required autoComplete="current-password" />
      <FormMessage state={state} />
      <Submit pendingText={t("auth.staff.signingIn")} className="btn-primary w-full">{t("auth.staff.signIn")}</Submit>
    </form>
  );
}
