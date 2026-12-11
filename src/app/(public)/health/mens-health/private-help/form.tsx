"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { submitPrivateEnquiry, type PrivateSubmitState } from "@/app/actions/private-enquiry";
import { Submit } from "@/components/submit";
import { DETAILS_MAX, NICKNAME_MAX, RED_FLAGS } from "@/lib/private-enquiries";
import { LOCALES } from "@/i18n/config";
import { Rich, useLocale, useT } from "@/i18n/client";

type Country = { code: string; name: string; emergency: string };
type Choice = { slug: string; title: string; group: string };

/**
 * Men's Health private enquiry (SRS §5). Members choose what staff see; guests give a nickname and an email and read
 * replies after creating an account with that email. Emergencies are answered on screen and never stored.
 */
export function PrivateHelpForm({ member, choices, concern, countries }: { member: boolean; choices: Choice[]; concern?: string; countries: Country[] }) {
  const t = useT();
  const locale = useLocale();
  const [state, action] = useActionState<PrivateSubmitState, FormData>(submitPrivateEnquiry, null);
  const [country, setCountry] = useState("IN");
  const [pref, setPref] = useState(member ? "ACCOUNT" : "EMAIL");
  const emergency = countries.find((c) => c.code === country)?.emergency || t("emergency.localNumber"); // only verified numbers

  if (state && "ok" in state) {
    return (
      <div className="space-y-3 rounded-lg bg-forest-50 p-4 text-forest-900" role="status" data-testid="private-done">
        <p className="font-semibold">{t("mens.form.done")}</p>
        <p className="text-sm"><Rich text={t("mens.form.ref", { ref: state.ref })} tags={{ ref: (c) => <b data-testid="private-ref">{c}</b> }} /></p>
        {state.priority === "PROMPT" && <p className="font-semibold text-amber-900" data-testid="private-prompt">{t("mens.form.prompt")}</p>}
        <p className="text-sm">{state.guest ? t("mens.form.doneGuest") : t("mens.form.doneMember")}</p>
        <div className="flex flex-wrap gap-3">
          {state.guest ? <Link href="/register" className="btn-primary">{t("mens.form.createAccount")}</Link>
            : <Link href="/account/private-enquiries" className="btn-primary">{t("mens.form.myEnquiries")}</Link>}
          <Link href="/health/mens-health" className="btn-outline">{t("mens.backToHub")}</Link>
        </div>
      </div>
    );
  }
  if (state && "emergency" in state) {
    return (
      <div className="space-y-3 rounded-lg border-2 border-red-700 bg-red-50 p-4 text-red-900" role="alert" data-testid="private-emergency">
        <p className="text-lg font-semibold">{t("mens.form.emergencyTitle", { number: emergency })}</p>
        <ul className="list-disc space-y-1 pl-5 text-sm">{state.rules.map((r) => <li key={r.id}>{t.label("mens.redFlag", r.id, r.title)}</li>)}</ul>
        <p className="text-sm">{t("mens.form.emergencyText")}</p>
        <p className="text-sm font-medium">{t("mens.form.notStored")}</p>
        <Link href="/health/mens-health" className="btn-outline">{t("mens.backToHub")}</Link>
      </div>
    );
  }
  const err = state && "error" in state ? state.error : null;
  const groups = [...new Set(choices.map((c) => c.group))];
  return (
    <form action={action} className="space-y-5" data-testid="private-form">
      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">{t("mens.form.concernTitle")}</legend>
        <label className="block"><span className="label">{t("mens.form.concern")} *</span>
          <select className="input" name="concern" required defaultValue={concern ?? ""}>
            <option value="" disabled>{t("mens.form.choose")}</option>
            {groups.map((g) => <optgroup key={g} label={g}>{choices.filter((c) => c.group === g).map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}</optgroup>)}
            <option value="other">{t("mens.form.other")}</option>
          </select></label>
        <div role="group" aria-labelledby="rf-title" className="rounded-lg border border-red-200 bg-red-50/50 p-3">
          <p id="rf-title" className="text-sm font-semibold text-red-900">{t("mens.form.redFlags")}</p>
          <div className="mt-2 grid gap-1 sm:grid-cols-2">
            {RED_FLAGS.map((f) => <label key={f} className="flex items-start gap-2 text-sm"><input type="checkbox" name="redFlag" value={f} className="mt-1" /> {t(`mens.redFlag.${f}`)}</label>)}
          </div>
        </div>
        <label className="block"><span className="label">{t("mens.form.details")} *</span>
          <textarea className="textarea" name="details" rows={6} required minLength={10} maxLength={DETAILS_MAX} />
          <span className="mt-1 block text-xs text-charcoal-500">{t("mens.form.detailsHint", { max: DETAILS_MAX })}</span></label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">{t("mens.form.privacyTitle")}</legend>
        <p className="rounded-lg bg-sand-50 p-3 text-sm text-charcoal-800" data-testid="private-identity-note">{member ? t("mens.form.identityMember") : t("mens.form.identityGuest")}</p>
        {member ? (
          <>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="hideName" defaultChecked className="mt-1" /> {t("mens.form.hideName")}</label>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="hideMemberId" defaultChecked className="mt-1" /> {t("mens.form.hideMemberId")}</label>
            <label className="block"><span className="label">{t("mens.form.nickname")}</span><input className="input" name="nickname" maxLength={NICKNAME_MAX} /></label>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="label">{t("mens.form.nickname")}</span><input className="input" name="nickname" maxLength={NICKNAME_MAX} /></label>
            <label className="block"><span className="label">{t("mens.form.email")} *</span><input className="input" type="email" name="email" required autoComplete="email" />
              <span className="mt-1 block text-xs text-charcoal-500">{t("mens.form.emailHint")}</span></label>
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">{t("mens.form.contactTitle")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">{t("mens.form.contactPref")} *</span>
            <select className="input" name="contactPref" value={pref} onChange={(e) => setPref(e.target.value)}>
              {member && <option value="ACCOUNT">{t("mens.contact.ACCOUNT")}</option>}
              <option value="EMAIL">{t("mens.contact.EMAIL")}</option>
              <option value="PHONE">{t("mens.contact.PHONE")}</option>
            </select></label>
          {pref === "PHONE" && <label className="block"><span className="label">{t("mens.form.phone")} *</span><input className="input" name="phone" type="tel" required maxLength={20} autoComplete="tel" /></label>}
          <label className="block"><span className="label">{t("ask.k.country")}</span>
            <select className="input" name="country" value={country} onChange={(e) => setCountry(e.target.value)}>
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select></label>
          <label className="block"><span className="label">{t("ask.k.language")}</span>
            <select className="input" name="language" defaultValue={locale}>
              {(["en", "hi", "pa"] as const).map((l) => <option key={l} value={l}>{LOCALES[l].native}</option>)}
            </select></label>
        </div>
        <p className="text-xs text-charcoal-600">{t("mens.form.emailNote")}</p>
      </fieldset>

      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="shareConsent" defaultChecked className="mt-1" /> {t("mens.form.shareConsent")}</label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /> <Rich text={t("mens.form.consent")} tags={{ link: (c) => <Link href="/privacy/policy" className="underline">{c}</Link> }} /></label>
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert" data-testid="private-error">{err}</p>}
      <Submit className="btn-primary w-full" pendingText={t("mens.form.sending")}>{t("mens.form.send")}</Submit>
    </form>
  );
}
