"use client";
import { useActionState } from "react";
import Link from "next/link";
import { staffSignIn } from "@/app/actions/auth";
import { FormMessage, Submit } from "@/components/submit";
import { Field } from "@/components/ui";
import { useT } from "@/i18n/client";

/**
 * Step 1: email and password. Then, depending on the account: the 6-digit code emailed to the staff member, setting
 * up an authenticator app (first sign-in), or the authenticator code. After set-up, the recovery codes are shown once.
 */
export function StaffLoginForm({ next }: { next: string }) {
  const t = useT();
  const [state, action] = useActionState(staffSignIn, null);
  if (state?.recovery) {
    return (
      <div className="space-y-4" data-testid="totp-recovery">
        <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800" role="status">{t(state.issued ? "auth.staff.recoveryIssued" : "auth.staff.totpDone")}</p>
        <p className="text-sm text-charcoal-700">{t("auth.staff.recoveryIntro")}</p>
        <ul className="grid grid-cols-2 gap-2 rounded-lg border border-stone-300 bg-stone-50 p-3 font-mono text-sm" data-testid="recovery-codes">
          {state.recovery.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <p className="text-xs text-charcoal-600">{t("auth.staff.recoveryHelp")}</p>
        <Link href={state.done ?? "/admin"} className="btn-primary block w-full text-center" data-testid="totp-continue">{t("auth.staff.recoveryContinue")}</Link>
      </div>
    );
  }
  if (state?.enrol) {
    return (
      <form action={action} className="space-y-4" data-testid="staff-totp-enrol">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="step" value="enrol" />
        <p className="text-sm text-charcoal-700" role="status">{t("auth.staff.enrolIntro")}</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-charcoal-700">
          <li>{t("auth.staff.enrolStep1")}</li>
          <li>{t("auth.staff.enrolStep2")}</li>
          <li>{t("auth.staff.enrolStep3")}</li>
        </ol>
        <div className="rounded-lg border border-stone-300 bg-stone-50 p-3 text-sm">
          <p className="text-xs text-charcoal-600">{t("auth.staff.enrolAccount")}: <b>{state.enrol.account}</b></p>
          <p className="mt-1 text-xs text-charcoal-600">{t("auth.staff.enrolKey")}</p>
          <p className="mt-1 break-all font-mono text-base tracking-wide" data-testid="totp-secret">{state.enrol.secret}</p>
          <a href={state.enrol.uri} className="mt-2 inline-block text-xs text-forest-700 underline">{t("auth.staff.enrolOpenApp")}</a>
        </div>
        <Field label={t("auth.staff.totpCode")} name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus />
        {state.error && <FormMessage state={{ error: state.error }} />}
        <Submit pendingText={t("auth.staff.signingIn")} className="btn-primary w-full">{t("auth.staff.enrolConfirm")}</Submit>
      </form>
    );
  }
  if (state?.totp) {
    return (
      <form action={action} className="space-y-4" data-testid="staff-totp-step">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="step" value="totp" />
        <p className="text-sm text-charcoal-700" role="status">{t("auth.staff.totpIntro")}</p>
        <Field label={t("auth.staff.totpCode")} name="code" required autoComplete="one-time-code" maxLength={12} autoFocus autoCapitalize="none" spellCheck={false} />
        {state.error && <FormMessage state={{ error: state.error }} />}
        <Submit pendingText={t("auth.staff.signingIn")} className="btn-primary w-full">{t("auth.staff.verify")}</Submit>
        <p className="text-xs text-charcoal-600">{t("auth.staff.totpHelp")}</p>
      </form>
    );
  }
  if (state?.mfa) {
    return (
      <form action={action} className="space-y-4" data-testid="staff-code-step">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="step" value="code" />
        <p className="text-sm text-charcoal-700" role="status">{t("auth.staff.codeSent")}</p>
        {state.devOtp && <p className="text-xs text-charcoal-500">Dev code: {state.devOtp}</p>}
        {/* In email mode a recovery code (letters) may be typed instead, so the box then takes text too. */}
        <Field label={t("auth.staff.code")} name="code" required inputMode={state.emailMode ? "text" : "numeric"} autoComplete="one-time-code" maxLength={state.emailMode ? 20 : 7} autoFocus autoCapitalize="none" spellCheck={false} />
        {state.error && <FormMessage state={{ error: state.error }} />}
        <Submit pendingText={t("auth.staff.signingIn")} className="btn-primary w-full">{t("auth.staff.verify")}</Submit>
        <p className="text-xs text-charcoal-600">{t("auth.staff.codeHelp")}</p>
        {state.emailMode && <p className="text-xs text-charcoal-600" data-testid="code-recovery-help">{t("auth.staff.codeRecoveryHelp")}</p>}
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
