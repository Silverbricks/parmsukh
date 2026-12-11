"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registerPractitioner, type AuthState } from "@/app/actions/account";
import { Submit } from "@/components/submit";
import { PRACTICE_TYPES } from "@/lib/practitioners";
import { Rich, useT } from "@/i18n/client";

export function PractitionerSignupForm({ type }: { type: string }) {
  const t = useT();
  const [state, action] = useActionState<AuthState, FormData>(registerPractitioner, null);
  const f = state?.fields ?? {};
  if (state?.message) {
    return (
      <div className="space-y-3" role="status" data-testid="signup-done">
        <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{state.message}</p>
        {state.devLink && <p className="text-xs">{t("signup.devLink")} <a className="underline" href={state.devLink}>{state.devLink}</a></p>}
        <Link href="/staff-login" className="btn-outline">{t("signup.goSignIn")}</Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="label">{t("signup.iAm")} <span className="text-red-600">*</span></legend>
        <div className="flex flex-wrap gap-3">
          {Object.entries(PRACTICE_TYPES).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 rounded-lg border border-ivory-200 px-3 py-2 text-sm has-[:checked]:border-forest-600 has-[:checked]:bg-forest-50">
              <input type="radio" name="practiceType" value={k} required defaultChecked={(f.practiceType || type) === k} /> {t.label("labels.practiceType", k, v)}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="label">{t("signup.name")} *</span><input className="input" name="name" required defaultValue={f.name} autoComplete="name" /></label>
        <label className="block"><span className="label">{t("signup.email")} *</span><input className="input" type="email" name="email" required defaultValue={f.email} autoComplete="email" /></label>
        <label className="block"><span className="label">{t("signup.mobile")} *</span><input className="input" name="mobile" required inputMode="numeric" maxLength={10} defaultValue={f.mobile} autoComplete="tel-national" /></label>
        <label className="block"><span className="label">{t("signup.password")} *</span><input className="input" type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
        <label className="block"><span className="label">{t("signup.confirmPassword")} *</span><input className="input" type="password" name="confirmPassword" required minLength={8} autoComplete="new-password" /></label>
      </div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="declaration" required className="mt-1" /> {t("signup.declaration")}</label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent_PRIVACY_POLICY" required className="mt-1" /> <Rich text={t("signup.privacy")} tags={{ link: (c) => <Link href="/privacy/policy" className="underline">{c}</Link> }} /></label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>}
      <Submit className="btn-primary w-full" pendingText={t("signup.registering")}>{t("signup.register")}</Submit>
    </form>
  );
}
