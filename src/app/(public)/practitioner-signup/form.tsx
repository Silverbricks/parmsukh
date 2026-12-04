"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registerPractitioner, type AuthState } from "@/app/actions/account";
import { Submit } from "@/components/submit";
import { PRACTICE_TYPES } from "@/lib/practitioners";

export function PractitionerSignupForm({ type }: { type: string }) {
  const [state, action] = useActionState<AuthState, FormData>(registerPractitioner, null);
  const f = state?.fields ?? {};
  if (state?.message) {
    return (
      <div className="space-y-3" role="status" data-testid="signup-done">
        <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{state.message}</p>
        {state.devLink && <p className="text-xs">Development link: <a className="underline" href={state.devLink}>{state.devLink}</a></p>}
        <Link href="/staff-login" className="btn-outline">Go to sign in</Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="label">I am a <span className="text-red-600">*</span></legend>
        <div className="flex flex-wrap gap-3">
          {Object.entries(PRACTICE_TYPES).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 rounded-lg border border-ivory-200 px-3 py-2 text-sm has-[:checked]:border-forest-600 has-[:checked]:bg-forest-50">
              <input type="radio" name="practiceType" value={k} required defaultChecked={(f.practiceType || type) === k} /> {v}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="label">Name as patients will see it *</span><input className="input" name="name" required defaultValue={f.name} autoComplete="name" /></label>
        <label className="block"><span className="label">Email *</span><input className="input" type="email" name="email" required defaultValue={f.email} autoComplete="email" /></label>
        <label className="block"><span className="label">Mobile *</span><input className="input" name="mobile" required inputMode="numeric" maxLength={10} defaultValue={f.mobile} autoComplete="tel-national" /></label>
        <label className="block"><span className="label">Password (at least 10 characters) *</span><input className="input" type="password" name="password" required minLength={10} autoComplete="new-password" /></label>
        <label className="block"><span className="label">Confirm password *</span><input className="input" type="password" name="confirmPassword" required minLength={10} autoComplete="new-password" /></label>
      </div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="declaration" required className="mt-1" /> I hold the qualifications and professional registration I will upload. I will not use PARMSUKH to diagnose, prescribe, give medicine doses or make cure claims.</label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent_PRIVACY_POLICY" required className="mt-1" /> I have read and accept the <Link href="/privacy" className="underline">privacy policy</Link>.</label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>}
      <Submit className="btn-primary w-full" pendingText="Registering…">Register</Submit>
    </form>
  );
}
