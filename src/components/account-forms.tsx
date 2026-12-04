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

const REQUIRED_CONSENTS = ["PRIVACY_POLICY", "HEALTH_DATA"];
const PW_HINT = "At least 10 characters. A short phrase of several words works well.";

function DevLink({ state }: { state: AuthState }) {
  if (!state?.devLink) return null;
  return (
    <p className="break-all rounded bg-amber-50 px-2 py-1 text-xs text-amber-800">
      Development mode – no email is needed: <a href={state.devLink} className="underline">{state.devLink}</a>
    </p>
  );
}

function PasswordFields({ label = "Password" }: { label?: string }) {
  return (
    <>
      <Field label={label} name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" hint={PW_HINT} />
      <Field label={`Confirm ${label.toLowerCase()}`} name="confirmPassword" type="password" required minLength={10} maxLength={128} autoComplete="new-password" />
    </>
  );
}

export function ResendVerificationForm({ email = "" }: { email?: string }) {
  const [state, action] = useActionState(resendVerification, null);
  return (
    <form action={action} className="space-y-3">
      <Field label="Email address" name="email" type="email" required defaultValue={email} autoComplete="email" />
      <FormMessage state={state} />
      <DevLink state={state} />
      <Submit className="btn-outline" pendingText="Sending…">Resend confirmation email</Submit>
    </form>
  );
}

export function ExpiredVerificationForm({ token }: { token: string }) {
  const [state, action] = useActionState(resendExpiredVerification, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <DevLink state={state} />
      {!state?.message && <Submit className="btn-primary w-full" pendingText="Sending…">Email me a new link</Submit>}
    </form>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(loginPatient, null);
  return (
    <div className="space-y-5">
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field label="Email address" name="email" type="email" required autoComplete="email" defaultValue={state?.fields?.email} />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        <FormMessage state={state} />
        <Submit pendingText="Logging in…" className="btn-primary w-full">Log in</Submit>
        <p className="text-right text-sm"><Link href="/forgot-password" className="text-forest-700 hover:underline">Forgot password?</Link></p>
      </form>
      {state?.unverifiedEmail && (
        <div className="rounded-lg border border-ivory-200 bg-ivory-50 p-4"><ResendVerificationForm email={state.unverifiedEmail} /></div>
      )}
    </div>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(registerPatient, null);
  const f = state?.fields;
  if (state?.message) {
    return (
      <div className="space-y-4">
        <FormMessage state={state} />
        <DevLink state={state} />
        <p className="text-sm text-charcoal-700">Didn&apos;t get it? Wait a minute, check your spam folder, then resend:</p>
        <ResendVerificationForm email={state.unverifiedEmail} />
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" name="firstName" required autoComplete="given-name" maxLength={80} defaultValue={f?.firstName} />
        <Field label="Last name" name="lastName" autoComplete="family-name" maxLength={80} defaultValue={f?.lastName} />
        <Field label="Date of birth" name="dob" type="date" required defaultValue={f?.dob} />
        <Field label="Mobile number" name="mobile" required inputMode="numeric" maxLength={10} autoComplete="tel-national" placeholder="10-digit mobile" hint="For appointment contact only." defaultValue={f?.mobile} />
        <Field label="Email address" name="email" type="email" required autoComplete="email" className="sm:col-span-2" hint="You'll confirm this address with a link before you can log in." defaultValue={f?.email} />
        <PasswordFields />
      </div>
      <fieldset className="space-y-2 rounded-lg border border-ivory-200 bg-ivory-50 p-4">
        <legend className="px-1 text-sm font-medium">Consent</legend>
        {Object.entries(CONSENT_TYPES).map(([k, t]) => (
          <label key={k} className="flex items-start gap-2 text-sm">
            <input type="checkbox" name={`consent_${k}`} className="mt-1" required={REQUIRED_CONSENTS.includes(k)} defaultChecked={f?.[`consent_${k}`] === "on"} />
            <span>{k === "PRIVACY_POLICY" ? <>I have read and accept the <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link></> : t}{REQUIRED_CONSENTS.includes(k) && <span className="text-red-600"> *</span>}</span>
          </label>
        ))}
        <p className="text-xs text-charcoal-500">You can change optional consents at any time from your dashboard.</p>
      </fieldset>
      <FormMessage state={state} />
      {state?.unverifiedEmail && <ResendVerificationForm email={state.unverifiedEmail} />}
      <Submit pendingText="Creating account…" className="btn-primary w-full">Create account</Submit>
    </form>
  );
}

/** Confirm button for single-use links (a page visit alone never uses the link – email scanners open links too). */
export function ConfirmLinkForm({ token, kind }: { token: string; kind: "verify" | "email-change" }) {
  const [state, action] = useActionState(kind === "verify" ? confirmEmailVerification : confirmEmailChange, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <Submit pendingText="Confirming…" className="btn-primary w-full">{kind === "verify" ? "Confirm my email address" : "Confirm new email address"}</Submit>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, null);
  return (
    <form action={action} className="space-y-4">
      <Field label="Email address" name="email" type="email" required autoComplete="email" />
      <FormMessage state={state} />
      <DevLink state={state} />
      <Submit pendingText="Sending…" className="btn-primary w-full">Email me a reset link</Submit>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <PasswordFields label="New password" />
      <FormMessage state={state} />
      <Submit pendingText="Saving…" className="btn-primary w-full">Set new password</Submit>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <Field label="Current password" name="currentPassword" type="password" required autoComplete="current-password" />
      <PasswordFields label="New password" />
      <div className="md:col-span-3 space-y-3"><FormMessage state={state} /><Submit pendingText="Saving…" className="btn-outline">Change password</Submit></div>
    </form>
  );
}

export function ChangeEmailForm() {
  const [state, action] = useActionState(requestEmailChange, null);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <Field label="New email address" name="newEmail" type="email" required autoComplete="email" defaultValue={state?.fields?.newEmail} />
      <Field label="Current password" name="password" type="password" required autoComplete="current-password" />
      <div className="md:col-span-3 space-y-3"><FormMessage state={state} /><DevLink state={state} /><Submit pendingText="Sending…" className="btn-outline">Send confirmation link</Submit></div>
    </form>
  );
}
