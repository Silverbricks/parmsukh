"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  changePassword, confirmEmailChange, confirmEmailVerification, loginPatient, registerPatient, requestEmailChange,
  requestPasswordReset, resendVerification, resetPassword, type AuthState,
} from "@/app/actions/account";
import { FormMessage, Submit } from "./submit";
import { Field } from "./ui";
import { CONSENT_TYPES } from "@/lib/constants";
import { Rich, useT } from "@/i18n/client";
import { AddressFields, PhoneField, type RegionsByCountry } from "./address-fields";
import { GENDERS, REG_CONCERNS, TITLES } from "@/lib/registry-rules";

type AddressCountry = { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean };

// Terms + Privacy Policy are one required box (see RegisterForm); these are optional and can be changed later.
const OPTIONAL_CONSENTS = ["HEALTH_DATA", "TELECONSULTATION", "MARKETING"] as const;

/** Development only: the code is shown on screen (never in production, never logged). */
export function DevCode({ state }: { state: AuthState }) {
  const t = useT();
  if (!state?.devCode) return null;
  return <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800" data-testid="dev-code">{t("auth.form.devCode")} <b>{state.devCode}</b></p>;
}

/** The 6-digit code box: numeric keyboard on phones, and the phone may offer the code from the email or SMS. */
export function CodeField({ label }: { label?: string }) {
  const t = useT();
  return <Field label={label ?? t("auth.code.label")} name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} hint={t("auth.code.hint")} />;
}

function PasswordFields({ isNew = false }: { isNew?: boolean }) {
  const t = useT();
  return (
    <>
      <Field label={t(isNew ? "auth.form.newPassword" : "auth.form.password")} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" hint={t("auth.form.pwHint")} />
      <Field label={t(isNew ? "auth.form.confirmNewPassword" : "auth.form.confirmPassword")} name="confirmPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
    </>
  );
}

/** "Send a new code". With an email already known, it is a single button; otherwise it asks for the address. */
export function ResendVerificationForm({ email = "", practitioner = false }: { email?: string; practitioner?: boolean }) {
  const t = useT();
  const [state, action] = useActionState(resendVerification, null);
  return (
    <form action={action} className="space-y-3" data-testid="resend-code">
      {practitioner && <input type="hidden" name="practitioner" value="1" />}
      {email ? <input type="hidden" name="email" value={email} /> : <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" />}
      <FormMessage state={state} />
      <DevCode state={state} />
      <Submit className="btn-outline" pendingText={t("auth.form.sending")}>{t("auth.form.resendConfirmation")}</Submit>
    </form>
  );
}

/** Type in the code that confirms an account's email. Without a known email it asks for the address too. */
export function VerifyCodeForm({ email = "", practitioner = false }: { email?: string; practitioner?: boolean }) {
  const t = useT();
  const [state, action] = useActionState(confirmEmailVerification, null);
  const known = email || state?.unverifiedEmail || "";
  return (
    <form action={action} className="space-y-3" data-testid="verify-code">
      {practitioner && <input type="hidden" name="practitioner" value="1" />}
      {known ? <input type="hidden" name="email" value={known} /> : <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" />}
      <CodeField />
      <FormMessage state={state} />
      <Submit pendingText={t("auth.form.confirming")} className="btn-primary w-full">{t("auth.form.confirmMyEmail")}</Submit>
    </form>
  );
}

/** After an email was sent: the code box, then "didn't get it? send a new code". */
export function CodeStep({ state, practitioner = false }: { state: AuthState; practitioner?: boolean }) {
  const t = useT();
  return (
    <div className="space-y-4">
      <FormMessage state={state} />
      <DevCode state={state} />
      <VerifyCodeForm email={state?.unverifiedEmail} practitioner={practitioner || !!state?.practitioner} />
      <p className="text-sm text-charcoal-700">{t("auth.form.didntGet")}</p>
      <ResendVerificationForm email={state?.unverifiedEmail} practitioner={practitioner || !!state?.practitioner} />
    </div>
  );
}


export function LoginForm({ next }: { next: string }) {
  const t = useT();
  const [state, action] = useActionState(loginPatient, null);
  return (
    <div className="space-y-5">
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" defaultValue={state?.fields?.email} />
        <Field label={t("auth.form.password")} name="password" type="password" required autoComplete="current-password" />
        <FormMessage state={state} />
        <Submit pendingText={t("auth.form.loggingIn")} className="btn-primary w-full">{t("auth.logIn")}</Submit>
        <p className="text-right text-sm"><Link href="/forgot-password" className="text-forest-700 hover:underline">{t("auth.form.forgot")}</Link></p>
      </form>
      {state?.unverifiedEmail && (
        <div className="space-y-3 rounded-lg border border-ivory-200 bg-ivory-50 p-4">
          <p className="text-sm text-charcoal-700">{t("auth.code.loginIntro")}</p>
          <VerifyCodeForm email={state.unverifiedEmail} />
          <ResendVerificationForm email={state.unverifiedEmail} />
        </div>
      )}
    </div>
  );
}

export function RegisterForm({ countries, regions }: { countries: AddressCountry[]; regions: RegionsByCountry }) {
  const t = useT();
  const [state, action] = useActionState(registerPatient, null);
  const f = state?.fields;
  const [country, setCountry] = useState(f?.country ?? "");
  const [other, setOther] = useState(f?.otherConcern ? true : false);
  if (state?.step === "code") return <CodeStep state={state} />;
  const sel = (name: string, codes: readonly string[], prefix: string, placeholder: string) => (
    <label className="block">
      <span className="label">{t(`registry.form.${name}`)}<span className="text-red-600"> *</span></span>
      <select name={name} className="input" required defaultValue={f?.[name] ?? ""} data-testid={`reg-${name}`}>
        <option value="">{placeholder}</option>
        {codes.map((c) => <option key={c} value={c}>{t(`${prefix}.${c}`)}</option>)}
      </select>
    </label>
  );
  return (
    <form action={action} className="space-y-6" data-testid="register-form">
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">{t("registry.form.personal")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {sel("title", TITLES, "registry.title", t("registry.form.select"))}
          {sel("gender", GENDERS, "registry.gender", t("registry.form.selectGender"))}
          <Field label={t("auth.form.firstName")} name="firstName" required autoComplete="given-name" maxLength={80} defaultValue={f?.firstName} />
          <Field label={t("registry.form.middleName")} name="middleName" autoComplete="additional-name" maxLength={80} defaultValue={f?.middleName} />
          <Field label={t("registry.form.lastName")} name="lastName" required autoComplete="family-name" maxLength={80} defaultValue={f?.lastName} />
          <Field label={t("registry.form.dobOptional")} name="dob" type="date" defaultValue={f?.dob} />
        </div>
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">{t("registry.form.contact")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" className="sm:col-span-2" hint={t("auth.form.emailHint")} defaultValue={f?.email} />
          <div className="sm:col-span-2"><PhoneField dialCodes={countries} country={country} defaultValue={f?.mobile} defaultDial={f?.dialCode} label={`${t("auth.form.mobile")} *`} /></div>
          <PasswordFields />
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-lg font-semibold">{t("registry.form.addressOptional")}</legend>
        <p className="text-xs text-charcoal-600">{t("registry.form.addressWhy")}</p>
        <AddressFields optional countries={countries} regions={regions} onCountry={setCountry}
          values={{ country: f?.country, region: f?.region, city: f?.city, street: f?.street, postcode: f?.postcode }} />
      </fieldset>
      <fieldset className="space-y-3" data-testid="reg-concerns">
        <legend className="text-lg font-semibold">{t("registry.form.concerns")}</legend>
        <p className="text-xs text-charcoal-600">{t("registry.form.concernsHint")}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {REG_CONCERNS.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="concerns" value={c} onChange={c === "OTHER" ? (e) => setOther(e.target.checked) : undefined} defaultChecked={c === "OTHER" ? other : undefined} />
              {t(`registry.concern.${c}`)}
            </label>
          ))}
        </div>
        {other && <Field label={t("registry.form.otherConcern")} name="otherConcern" required maxLength={200} defaultValue={f?.otherConcern} />}
        <label className="block"><span className="label">{t("registry.form.comments")}</span>
          <textarea className="textarea" name="comments" rows={3} maxLength={1000} defaultValue={f?.comments ?? ""} /></label>
      </fieldset>
      <fieldset className="space-y-2 rounded-lg border border-ivory-200 bg-ivory-50 p-4">
        <legend className="px-1 text-sm font-medium">{t("registry.form.consentTitle")}</legend>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consent_TERMS_PRIVACY" className="mt-1" required defaultChecked={f?.consent_TERMS_PRIVACY === "on"} data-testid="reg-consent" />
          <span><Rich text={t("registry.form.consentMain")} tags={{
            terms: (x) => <Link href="/terms" target="_blank" className="underline">{x}</Link>,
            privacy: (x) => <Link href="/privacy/policy" target="_blank" className="underline">{x}</Link>,
          }} /><span className="text-red-600"> *</span></span>
        </label>
        {OPTIONAL_CONSENTS.map((k) => (
          <label key={k} className="flex items-start gap-2 text-sm">
            <input type="checkbox" name={`consent_${k}`} className="mt-1" defaultChecked={f?.[`consent_${k}`] === "on"} />
            <span>{t.label("labels.consent", k, CONSENT_TYPES[k])}</span>
          </label>
        ))}
        <p className="text-xs text-charcoal-500">{t("auth.form.consentChange")}</p>
        <p className="text-xs text-charcoal-600">{t("registry.form.notDiagnosis")}</p>
      </fieldset>
      <FormMessage state={state} />
      <Submit pendingText={t("auth.form.creatingAccount")} className="btn-primary w-full">{t("registry.form.registerNow")}</Submit>
    </form>
  );
}

export function ForgotPasswordForm() {
  const t = useT();
  const [state, action] = useActionState(requestPasswordReset, null);
  if (state?.step === "code") {
    return (
      <div className="space-y-4">
        <FormMessage state={state} />
        <DevCode state={state} />
        <ResetPasswordForm email={state.unverifiedEmail} />
        <p className="text-sm"><a href="/forgot-password" className="text-forest-700 hover:underline">{t("auth.reset.newCode")}</a></p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" />
      <FormMessage state={state} />
      <Submit pendingText={t("auth.form.sending")} className="btn-primary w-full">{t("auth.form.emailResetLink")}</Submit>
    </form>
  );
}

/** The emailed code plus the new password. Without a known email (opened from the email's button) it asks for it. */
export function ResetPasswordForm({ email = "" }: { email?: string }) {
  const t = useT();
  const [state, action] = useActionState(resetPassword, null);
  const known = email || state?.unverifiedEmail || "";
  return (
    <form action={action} className="space-y-4" data-testid="reset-code">
      {known ? <input type="hidden" name="email" value={known} /> : <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" />}
      <CodeField />
      <PasswordFields isNew />
      <FormMessage state={state} />
      <Submit pendingText={t("common.saving")} className="btn-primary w-full">{t("auth.form.setNewPassword")}</Submit>
    </form>
  );
}

export function ChangePasswordForm() {
  const t = useT();
  const [state, action] = useActionState(changePassword, null);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <Field label={t("auth.form.currentPassword")} name="currentPassword" type="password" required autoComplete="current-password" />
      <PasswordFields isNew />
      <div className="md:col-span-3 space-y-3"><FormMessage state={state} /><Submit pendingText={t("common.saving")} className="btn-outline">{t("auth.form.changePassword")}</Submit></div>
    </form>
  );
}

/** Signed in: the code sent to the new address. */
export function ConfirmEmailChangeForm({ email }: { email?: string }) {
  const t = useT();
  const [state, action] = useActionState(confirmEmailChange, null);
  return (
    <form action={action} className="space-y-3" data-testid="email-change-code">
      {email && <p className="text-sm text-charcoal-700">{t("auth.code.changeIntro", { email })}</p>}
      <CodeField />
      <FormMessage state={state} />
      <Submit pendingText={t("auth.form.confirming")} className="btn-primary">{t("auth.form.confirmNewEmail")}</Submit>
    </form>
  );
}

export function ChangeEmailForm({ pendingEmail }: { pendingEmail?: string }) {
  const t = useT();
  const [state, action] = useActionState(requestEmailChange, null);
  if (state?.step === "code") {
    return (
      <div className="space-y-3">
        <FormMessage state={state} />
        <DevCode state={state} />
        <ConfirmEmailChangeForm email={state.unverifiedEmail} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
    {/* A code sent earlier (e.g. the page was reloaded or opened from the email's button) can still be typed in. */}
    {pendingEmail && <div className="rounded-lg border border-ivory-200 bg-ivory-50 p-3"><ConfirmEmailChangeForm email={pendingEmail} /></div>}
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <Field label={t("auth.form.newEmail")} name="newEmail" type="email" required autoComplete="email" defaultValue={state?.fields?.newEmail} />
      <Field label={t("auth.form.currentPassword")} name="password" type="password" required autoComplete="current-password" />
      <div className="md:col-span-3 space-y-3"><FormMessage state={state} /><Submit pendingText={t("auth.form.sending")} className="btn-outline">{t("auth.form.sendConfirmation")}</Submit></div>
    </form>
    </div>
  );
}
