"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { Submit } from "@/components/submit";
import { useKeepingSubmit } from "@/components/action-form";
import { ENQUIRY_MAX_LENGTH, topicLabelNs, topicsFor } from "@/lib/enquiries";
import { LOCALES } from "@/i18n/config";
import { Rich, useLocale, useT } from "@/i18n/client";

type Country = { code: string; name: string };

/**
 * Knowledge Centre "Ask PARMSUKH" form (SRS §11), also the Lifestyle Guidance "Need help?" form (source "lifestyle":
 * its own categories, a subject and an optional screenshot). General questions only; emergencies are answered on
 * screen at once.
 */
export function KnowledgeAskForm({ name, email, countries, topic, source = "knowledge", homeHref = "/knowledge/homoeopathy", homeLabel }: { name?: string; email?: string; countries: Country[]; topic?: string; source?: "knowledge" | "lifestyle"; homeHref?: string; homeLabel?: string }) {
  const lifestyle = source === "lifestyle";
  const t = useT();
  const locale = useLocale();
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, null);
  const onSubmit = useKeepingSubmit(action, pending);
  const [country, setCountry] = useState("IN");
  const emergency = t("common.localEmergencyNumber");
  if (state && "ok" in state) {
    return (
      <div className="space-y-3 rounded-lg bg-forest-50 p-4 text-forest-900" role="status" data-testid="enquiry-done">
        <p className="font-semibold">{t("ask.k.done")}</p>
        <p className="text-sm"><Rich text={t("ask.k.ref", { ref: state.ref })} tags={{ ref: (c) => <b data-testid="enquiry-ref">{c}</b> }} /></p>
        {state.emergency && <p className="font-semibold text-red-800">{t("knowledge.help.emergency", { number: emergency })}</p>}
        <Link href={homeHref} className="btn-outline">{homeLabel ?? t("knowledge.centre")}</Link>
      </div>
    );
  }
  const err = state && "error" in state ? state : null;
  return (
    <form onSubmit={onSubmit} aria-busy={pending} className="space-y-4" encType="multipart/form-data">
      <input type="hidden" name="source" value={source} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">{t("ask.name")} *</span><input className="input" name="name" required maxLength={120} defaultValue={name} autoComplete="name" /></label>
        <label className="block"><span className="label">{t("ask.email")} *</span><input className="input" type="email" name="email" required defaultValue={email} autoComplete="email" /></label>
        <label className="block"><span className="label">{t("ask.k.phone")}</span><input className="input" name="mobile" type="tel" maxLength={20} autoComplete="tel" />
          <span className="mt-1 block text-xs text-charcoal-500">{t("ask.k.phoneHint")}</span></label>
        <label className="block"><span className="label">{t("ask.k.country")} *</span>
          <select className="input" name="country" value={country} onChange={(e) => setCountry(e.target.value)}>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            <option value="OTHER">{t("ask.k.otherCountry")}</option>
          </select></label>
        <label className="block"><span className="label">{t("ask.k.language")} *</span>
          <select className="input" name="language" defaultValue={locale}>
            {(["en", "hi", "pa"] as const).map((l) => <option key={l} value={l}>{LOCALES[l].native}</option>)}
          </select></label>
        <label className="block"><span className="label">{t("ask.k.category")} *</span>
          <select className="input" name="topic" required defaultValue={topic ?? ""}>
            <option value="" disabled>{t("ask.choose")}</option>
            {Object.entries(topicsFor(source)).map(([k, v]) => <option key={k} value={k}>{t.label(topicLabelNs(source), k, v)}</option>)}
          </select></label>
      </div>
      {lifestyle && <label className="block"><span className="label">{t("lifestyle.contact.subject")} *</span><input className="input" name="subject" required maxLength={150} /></label>}
      <label className="block">
        <span className="label">{lifestyle ? t("lifestyle.contact.message") : t("ask.k.question")} *</span>
        <textarea className="textarea" name="message" rows={5} required minLength={10} maxLength={ENQUIRY_MAX_LENGTH} placeholder={t("ask.k.questionPlaceholder")} />
        <span className="mt-1 block text-xs text-charcoal-500">{t("ask.k.noMedical")}</span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {!lifestyle && <label className="block"><span className="label">{t("ask.k.medicineName")}</span><input className="input" name="medicineName" maxLength={120} /></label>}
        <label className="block"><span className="label">{lifestyle ? t("lifestyle.contact.attachment") : t("ask.k.labelPhoto")}</span>
          <input className="input" type="file" name="labelPhoto" accept="image/jpeg,image/png,image/webp" />
          <span className="mt-1 block text-xs text-charcoal-500">{lifestyle ? t("lifestyle.contact.attachmentHint") : t("ask.k.labelPhotoHint")}</span></label>
      </div>
      {/* Hidden from people; bots that fill every field are ignored. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {err?.emergency && (
        <div className="space-y-2 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-sm text-red-900" role="alert" data-testid="emergency-warning">
          <p className="font-semibold">{t("knowledge.help.emergency", { number: emergency })}</p>
          <label className="flex items-start gap-2" data-testid="emergency-check"><input type="checkbox" name="confirmNotEmergency" className="mt-1" /> {t("ask.notEmergencyCheck")}</label>
        </div>
      )}
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /> <Rich text={t("ask.consent")} tags={{ link: (c) => <Link href="/privacy/policy" className="underline">{c}</Link> }} /></label>
      {err && !err.emergency && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{err.error}</p>}
      <Submit pending={pending} className="btn-primary w-full" pendingText={t("ask.k.sending")}>{t("ask.k.send")}</Submit>
    </form>
  );
}
