"use client";
import Link from "next/link";
import { useActionState } from "react";
import {
  changePassword, confirmEmailChange, confirmEmailVerification, loginPatient, registerPatient, requestEmailChange,
  requestPasswordReset, resendExpiredVerification, resendVerification, resetPassword, type AuthState,
} from "@/app/actions/account";
import { FormMessage, Submit } from "./submit";
import { Field } from "./ui";
import { CONSENT_TYPES } from "@/lib/constants";
import { Rich, useT } from "@/i18n/client";
import { AddressFields, type RegionsByCountry } from "./emergency/client";

type AddressCountry = { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean };

const REQUIRED_CONSENTS = ["PRIVACY_POLICY", "HEALTH_DATA"];

function DevLink({ state }: { state: AuthState }) {
  const t = useT();
  if (!state?.devLink) return null;
  return (
    <p className="break-all rounded bg-amber-50 px-2 py-1 text-xs text-amber-800">
      {t("auth.form.devLink")} <a href={state.devLink} className="underline">{state.devLink}</a>
    </p>
  );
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

export function ResendVerificationForm({ email = "" }: { email?: string }) {
  const t = useT();
  const [state, action] = useActionState(resendVerification, null);
  return (
    <form action={action} className="space-y-3">
      <Field label={t("auth.form.emailAddress")} name="email" type="email" required defaultValue={email} autoComplete="email" />
      <FormMessage state={state} />
      <DevLink state={state} />
      <Submit className="btn-outline" pendingText={t("auth.form.sending")}>{t("auth.form.resendConfirmation")}</Submit>
    </form>
  );
}

export function ExpiredVerificationForm({ token }: { token: string }) {
  const t = useT();
  const [state, action] = useActionState(resendExpiredVerification, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <DevLink state={state} />
      {!state?.message && <Submit className="btn-primary w-full" pendingText={t("auth.form.sending")}>{t("auth.form.emailNewLink")}</Submit>}
    </form>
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
        <div className="rounded-lg border border-ivory-200 bg-ivory-50 p-4"><ResendVerificationForm email={state.unverifiedEmail} /></div>
      )}
    </div>
  );
}

export function RegisterForm({ countries, regions }: { countries: AddressCountry[]; regions: RegionsByCountry }) {
  const t = useT();
  const [state, action] = useActionState(registerPatient, null);
  const f = state?.fields;
  if (state?.message) {
    return (
      <div className="space-y-4">
        <FormMessage state={state} />
        <DevLink state={state} />
        <p className="text-sm text-charcoal-700">{t("auth.form.didntGet")}</p>
        <ResendVerificationForm email={state.unverifiedEmail} />
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("auth.form.firstName")} name="firstName" required autoComplete="given-name" maxLength={80} defaultValue={f?.firstName} />
        <Field label={t("auth.form.lastName")} name="lastName" autoComplete="family-name" maxLength={80} defaultValue={f?.lastName} />
        <Field label={t("auth.form.dob")} name="dob" type="date" required defaultValue={f?.dob} />
        <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" className="sm:col-span-2" hint={t("auth.form.emailHint")} defaultValue={f?.email} />
        <PasswordFields />
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">{t("emergency.reg.legend")}</legend>
        <p className="text-xs text-charcoal-600">{t("emergency.reg.why")}</p>
        <AddressFields countries={countries} regions={regions} withPhone phoneLabel={t("auth.form.mobile")}
          values={{ country: f?.country, region: f?.region, city: f?.city, street: f?.street, postcode: f?.postcode, mobile: f?.mobile, dialCode: f?.dialCode }} />
      </fieldset>
      <fieldset className="space-y-2 rounded-lg border border-ivory-200 bg-ivory-50 p-4">
        <legend className="px-1 text-sm font-medium">{t("auth.form.consent")}</legend>
        {Object.entries(CONSENT_TYPES).map(([k, label]) => (
          <label key={k} className="flex items-start gap-2 text-sm">
            <input type="checkbox" name={`consent_${k}`} className="mt-1" required={REQUIRED_CONSENTS.includes(k)} defaultChecked={f?.[`consent_${k}`] === "on"} />
            <span>{k === "PRIVACY_POLICY" ? <Rich text={t("auth.form.consentPrivacy")} tags={{ link: (s) => <Link href="/privacy/policy" target="_blank" className="underline">{s}</Link> }} /> : t.label("labels.consent", k, label)}{REQUIRED_CONSENTS.includes(k) && <span className="text-red-600"> *</span>}</span>
          </label>
        ))}
        <p className="text-xs text-charcoal-500">{t("auth.form.consentChange")}</p>
      </fieldset>
      <FormMessage state={state} />
      {state?.unverifiedEmail && <ResendVerificationForm email={state.unverifiedEmail} />}
      <Submit pendingText={t("auth.form.creatingAccount")} className="btn-primary w-full">{t("auth.form.createAccount")}</Submit>
    </form>
  );
}

/** Confirm button for single-use links (a page visit alone never uses the link – email scanners open links too). */
export function ConfirmLinkForm({ token, kind }: { token: string; kind: "verify" | "email-change" }) {
  const t = useT();
  const [state, action] = useActionState(kind === "verify" ? confirmEmailVerification : confirmEmailChange, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <Submit pendingText={t("auth.form.confirming")} className="btn-primary w-full">{t(kind === "verify" ? "auth.form.confirmMyEmail" : "auth.form.confirmNewEmail")}</Submit>
    </form>
  );
}

export function ForgotPasswordForm() {
  const t = useT();
  const [state, action] = useActionState(requestPasswordReset, null);
  return (
    <form action={action} className="space-y-4">
      <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" />
      <FormMessage state={state} />
      <DevLink state={state} />
      <Submit pendingText={t("auth.form.sending")} className="btn-primary w-full">{t("auth.form.emailResetLink")}</Submit>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useT();
  const [state, action] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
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

export function ChangeEmailForm() {
  const t = useT();
  const [state, action] = useActionState(requestEmailChange, null);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <Field label={t("auth.form.newEmail")} name="newEmail" type="email" required autoComplete="email" defaultValue={state?.fields?.newEmail} />
      <Field label={t("auth.form.currentPassword")} name="password" type="password" required autoComplete="current-password" />
      <div className="md:col-span-3 space-y-3"><FormMessage state={state} /><DevLink state={state} /><Submit pendingText={t("auth.form.sending")} className="btn-outline">{t("auth.form.sendConfirmation")}</Submit></div>
    </form>
  );
}
