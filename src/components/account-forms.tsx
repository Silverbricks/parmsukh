"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  changePassword, confirmEmailChange, confirmEmailVerification, loginPatient, registerPatient, requestEmailChange,
  requestPasswordReset, requestSignInCode, resendVerification, resetPassword, signInWithCode, type AuthState,
} from "@/app/actions/account";
import { FormMessage, Submit } from "./submit";
import { Field } from "./ui";
import { CONSENT_TYPES, PATIENT_MIN_PASSWORD, RECOMMENDED_PASSWORD } from "@/lib/constants";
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

/**
 * A password box with a Show/Hide button. For a new password it also says, while typing, when the password is allowed
 * but shorter than the recommended 12 characters (patients need at least 6; owner decision 2026-12-20).
 */
export function PasswordInput({ label, name = "password", required = true, isNew = false, hint, autoComplete, testid }:
  { label: string; name?: string; required?: boolean; isNew?: boolean; hint?: string; autoComplete?: string; testid?: string }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const [len, setLen] = useState(0);
  return (
    <label className="block">
      <span className="label">{label}{required && <span className="text-red-600"> *</span>}</span>
      <span className="relative block">
        <input className="input pr-16" name={name} type={shown ? "text" : "password"} required={required} maxLength={128}
          minLength={isNew ? PATIENT_MIN_PASSWORD : undefined} autoComplete={autoComplete ?? (isNew ? "new-password" : "current-password")}
          autoCapitalize="none" spellCheck={false} data-testid={testid} onChange={isNew ? (e) => setLen(e.target.value.length) : undefined} />
        <button type="button" className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-forest-700 hover:underline"
          aria-label={t(shown ? "auth.form.hidePassword" : "auth.form.showPassword")} aria-pressed={shown} onClick={() => setShown((v) => !v)}>
          {t(shown ? "auth.form.hide" : "auth.form.show")}
        </button>
      </span>
      {hint && <span className="mt-1 block text-xs text-charcoal-500">{hint}</span>}
      {isNew && len >= PATIENT_MIN_PASSWORD && len < RECOMMENDED_PASSWORD && <span className="mt-1 block text-xs text-amber-800" data-testid="pw-stronger">{t("auth.form.pwStronger")}</span>}
    </label>
  );
}

function PasswordFields({ isNew = false, optional = false }: { isNew?: boolean; optional?: boolean }) {
  const t = useT();
  return (
    <>
      <PasswordInput label={t(optional ? "auth.form.pwOptional" : isNew ? "auth.form.newPassword" : "auth.form.password")} isNew required={!optional}
        hint={t(optional ? "auth.form.pwOptionalHint" : "auth.form.pwHint")} />
      <PasswordInput label={t(optional ? "auth.form.confirmOptional" : isNew ? "auth.form.confirmNewPassword" : "auth.form.confirmPassword")} name="confirmPassword" required={!optional} autoComplete="new-password" />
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


const REMEMBER_KEY = "parmsukh.rememberEmail";
type Method = "password" | "code";

/**
 * Patient sign-in with two options on one page (owner "Easy Login" decision, 20 Dec 2026): email + password, or a
 * 6-digit code emailed to the patient (no password). The email address can be remembered on this device (never the
 * password); it is filled in after the page loads, so the server and the browser render the same page.
 */
export function LoginForm({ next, method: initial = "password" }: { next: string; method?: Method }) {
  const t = useT();
  const [method, setMethod] = useState<Method>(initial);
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) { setEmail(saved); setRemember(true); }
    } catch { /* storage unavailable: nothing remembered */ }
  }, []);
  const keepEmail = (value: string) => {
    try { if (remember && value) localStorage.setItem(REMEMBER_KEY, value); else localStorage.removeItem(REMEMBER_KEY); } catch { /* ignore */ }
  };
  const tab = (m: Method, label: string) => (
    <button type="button" role="tab" id={`login-tab-${m}`} aria-selected={method === m} aria-controls={`login-panel-${m}`} data-testid={`login-tab-${m}`}
      onClick={() => setMethod(m)}
      className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${method === m ? "bg-white text-forest-800 shadow-sm" : "text-charcoal-600 hover:text-forest-800"}`}>
      {label}
    </button>
  );
  const rememberBox = (
    <label className="flex items-center gap-2 text-sm text-charcoal-700">
      <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} data-testid="remember-email" />
      {t("auth.signin.remember")}
    </label>
  );
  return (
    <div className="space-y-5">
      <div role="tablist" aria-label={t("auth.login.heading")} className="flex gap-1 rounded-lg bg-ivory-100 p-1">
        {tab("password", t("auth.signin.tabPassword"))}
        {tab("code", t("auth.signin.tabCode"))}
      </div>
      {/* Only the chosen option is on the page (one email box at a time); the typed email carries over. */}
      <div role="tabpanel" id={`login-panel-${method}`} aria-labelledby={`login-tab-${method}`}>
        {method === "password"
          ? <PasswordSignIn next={next} email={email} setEmail={setEmail} remember={rememberBox} onSubmit={() => keepEmail(email)} />
          : <CodeSignIn next={next} email={email} setEmail={setEmail} remember={rememberBox} onSubmit={() => keepEmail(email)} />}
      </div>
    </div>
  );
}

type SignInProps = { next: string; email: string; setEmail: (v: string) => void; remember: React.ReactNode; onSubmit: () => void };

function PasswordSignIn({ next, email, setEmail, remember, onSubmit }: SignInProps) {
  const t = useT();
  const [state, action] = useActionState(loginPatient, null);
  return (
    <div className="space-y-5">
      <form action={action} className="space-y-4" onSubmit={onSubmit} data-testid="login-password-form">
        <input type="hidden" name="next" value={next} />
        <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput label={t("auth.form.password")} autoComplete="current-password" />
        {remember}
        <FormMessage state={state} />
        <Submit pendingText={t("auth.form.loggingIn")} className="btn-primary w-full">{t("auth.logIn")}</Submit>
        <p className="text-right text-sm"><Link href="/forgot-password" className="text-forest-700 hover:underline">{t("auth.form.forgot")}</Link></p>
        <p className="text-xs text-charcoal-600"><Rich text={t("auth.signin.noPassword")} tags={{ b: (s) => <b>{s}</b> }} /></p>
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

const RESEND_SECONDS = 60;

/** Email code sign-in: ask for a code, then type it in. "Send a new code" waits 60 seconds; "Use a different email" starts again. */
function CodeSignIn(props: SignInProps) {
  const [round, setRound] = useState(0);
  return <CodeSignInRound key={round} {...props} restart={() => setRound((n) => n + 1)} />;
}

function CodeSignInRound({ next, email, setEmail, remember, onSubmit, restart }: SignInProps & { restart: () => void }) {
  const t = useT();
  const [sent, send] = useActionState(requestSignInCode, null);
  const [checked, check] = useActionState(signInWithCode, null);
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (sent?.step !== "code") return;
    setWait(RESEND_SECONDS);
    const id = setInterval(() => setWait((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [sent]);
  if (sent?.step !== "code") {
    return (
      <form action={send} className="space-y-4" onSubmit={onSubmit} data-testid="login-code-request">
        <p className="text-sm text-charcoal-700">{t("auth.signin.codeIntro")}</p>
        <Field label={t("auth.form.emailAddress")} name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {remember}
        <FormMessage state={sent} />
        <Submit pendingText={t("auth.form.sending")} className="btn-primary w-full">{t("auth.signin.send")}</Submit>
      </form>
    );
  }
  const to = sent.unverifiedEmail ?? email;
  return (
    <div className="space-y-4" data-testid="login-code-step">
      <FormMessage state={checked?.error ? checked : sent} />
      <DevCode state={sent} />
      <form action={check} className="space-y-4" data-testid="login-code-form">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="email" value={to} />
        <CodeField />
        <Submit pendingText={t("auth.form.loggingIn")} className="btn-primary w-full">{t("auth.signin.signIn")}</Submit>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <form action={send}>
          <input type="hidden" name="email" value={to} />
          <button type="submit" className="text-forest-700 hover:underline disabled:cursor-not-allowed disabled:text-charcoal-400 disabled:no-underline" disabled={wait > 0} data-testid="login-code-resend">
            {t("auth.signin.resend")}
          </button>
        </form>
        <button type="button" className="text-forest-700 hover:underline" onClick={restart} data-testid="login-code-change">{t("auth.signin.changeEmail")}</button>
      </div>
      {wait > 0 && <p className="text-xs text-charcoal-500" aria-live="polite">{t("auth.signin.resendIn", { s: String(wait) })}</p>}
    </div>
  );
}

/**
 * The three registration steps as they really happen (authentication redesign, 24 Dec 2026): 1. your details (this
 * form), 2. verify the email with the 6-digit code, 3. registration completes when the code is confirmed (the
 * Patient ID is created then, on the server, exactly as before). Shown above the form and above the code step.
 */
export function RegisterSteps({ at }: { at: 1 | 2 | 3 }) {
  const t = useT();
  const steps = [t("auth.ui.reg.step1"), t("auth.ui.reg.step2"), t("auth.ui.reg.step3")];
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label={t("auth.ui.reg.stepsLabel")} data-testid="register-steps" data-step={at}>
      {steps.map((label, n) => (
        <li key={label} aria-current={n + 1 === at ? "step" : undefined} className="min-w-0">
          <span className={`block h-1.5 rounded-full ${n + 1 <= at ? "bg-forest-700" : "bg-ivory-200"}`} />
          <span className={`mt-2 block text-xs ${n + 1 === at ? "font-semibold text-forest-800" : "text-charcoal-600"}`}>
            <span className="sr-only">{t("auth.ui.reg.stepOf", { n: n + 1, total: 3 })}: </span>{n + 1}. {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function RegisterForm({ countries, regions }: { countries: AddressCountry[]; regions: RegionsByCountry }) {
  const t = useT();
  const [state, action] = useActionState(registerPatient, null);
  const f = state?.fields;
  const [country, setCountry] = useState(f?.country ?? "");
  const [other, setOther] = useState(f?.otherConcern ? true : false);
  if (state?.step === "code") return <div className="space-y-6"><RegisterSteps at={2} /><CodeStep state={state} /></div>;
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
      <RegisterSteps at={1} />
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
          <PasswordFields optional />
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

export function ChangePasswordForm({ hasPassword = true }: { hasPassword?: boolean }) {
  const t = useT();
  const [state, action] = useActionState(changePassword, null);
  // No password yet: it is created with a code sent to the account email (proof of the mailbox, not just the session).
  if (!hasPassword) {
    return (
      <div className="space-y-3" data-testid="create-password">
        <p className="text-sm text-charcoal-700">{t("auth.form.noPasswordYet")}</p>
        <Link href="/forgot-password" className="btn-outline">{t("auth.form.createPassword")}</Link>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-4 md:grid-cols-3">
      <PasswordInput label={t("auth.form.currentPassword")} name="currentPassword" autoComplete="current-password" />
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

export function ChangeEmailForm({ pendingEmail, hasPassword = true }: { pendingEmail?: string; hasPassword?: boolean }) {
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
    {!hasPassword ? <p className="text-sm text-charcoal-700" data-testid="email-needs-password">{t("auth.form.emailNeedsPassword")}</p> : <form action={action} className="grid gap-4 md:grid-cols-3">
      <Field label={t("auth.form.newEmail")} name="newEmail" type="email" required autoComplete="email" defaultValue={state?.fields?.newEmail} />
      <Field label={t("auth.form.currentPassword")} name="password" type="password" required autoComplete="current-password" />
      <div className="md:col-span-3 space-y-3"><FormMessage state={state} /><Submit pendingText={t("auth.form.sending")} className="btn-outline">{t("auth.form.sendConfirmation")}</Submit></div>
    </form>}
    </div>
  );
}
