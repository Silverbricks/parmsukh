"use client";
import Link from "next/link";
import { useActionState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { Submit } from "@/components/submit";
import { useKeepingSubmit } from "@/components/action-form";
import { ENQUIRY_MAX_LENGTH, ENQUIRY_TOPICS } from "@/lib/enquiries";
import { Rich, useT } from "@/i18n/client";

export function AskForm({ name, email, topic }: { name?: string; email?: string; topic?: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, null);
  const onSubmit = useKeepingSubmit(action, pending);
  if (state && "ok" in state) {
    return (
      <div className="space-y-3 rounded-lg bg-forest-50 p-4 text-sm text-forest-900" role="status" data-testid="enquiry-done">
        <p><Rich text={t("ask.done", { ref: state.ref })} tags={{ b: (c) => <b>{c}</b>, ref: (c) => <b data-testid="enquiry-ref">{c}</b> }} /></p>
        {state.emergency && <p className="font-semibold text-red-800">{t("ask.danger")}</p>}
        <div className="flex flex-wrap gap-2"><Link href="/appointments/book" className="btn-primary">{t("ask.book")}</Link><Link href="/health-library" className="btn-outline">{t("ask.healthInfo")}</Link></div>
      </div>
    );
  }
  const err = state && "error" in state ? state : null;
  return (
    <form onSubmit={onSubmit} aria-busy={pending} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">{t("ask.name")} *</span><input className="input" name="name" required maxLength={120} defaultValue={name} autoComplete="name" /></label>
        <label className="block"><span className="label">{t("ask.email")} *</span><input className="input" type="email" name="email" required defaultValue={email} autoComplete="email" /></label>
        <label className="block"><span className="label">{t("ask.mobile")}</span><input className="input" name="mobile" inputMode="numeric" maxLength={10} autoComplete="tel-national" /></label>
        <label className="block"><span className="label">{t("ask.topic")} *</span>
          <select className="input" name="topic" required defaultValue={topic && topic in ENQUIRY_TOPICS ? topic : ""}>
            <option value="" disabled>{t("ask.choose")}</option>
            {Object.entries(ENQUIRY_TOPICS).map(([k, v]) => <option key={k} value={k}>{t.label("labels.enquiryTopic", k, v)}</option>)}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="label">{t("ask.message")} *</span>
        <textarea className="textarea" name="message" rows={5} required minLength={10} maxLength={ENQUIRY_MAX_LENGTH} placeholder={t("ask.messagePlaceholder")} />
        <span className="mt-1 block text-xs text-charcoal-500">{t("ask.noMedical")}</span>
      </label>
      {/* Hidden from people; bots that fill every field are ignored. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {err?.emergency && (
        <label className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900" data-testid="emergency-check">
          <input type="checkbox" name="confirmNotEmergency" className="mt-1" /> {t("ask.notEmergencyCheck")}
        </label>
      )}
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /> <Rich text={t("ask.consent")} tags={{ link: (c) => <Link href="/privacy/policy" className="underline">{c}</Link> }} /></label>
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{err.error}</p>}
      <Submit pending={pending} className="btn-primary w-full" pendingText={t("ask.sending")}>{t("ask.send")}</Submit>
    </form>
  );
}
