"use client";
import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { Submit } from "@/components/submit";
import { useKeepingSubmit } from "@/components/action-form";
import { CONTACT_SUBJECT_MAX, CONTACT_TOPICS, ENQUIRY_MAX_LENGTH } from "@/lib/enquiries";
import { Rich, useT } from "@/i18n/client";

/**
 * Contact Us form (SRS-PAR-BOOK-001 §5; field guidance PBS-SRS-CONTACT-001 §4, 30 Dec 2026). Saved as an enquiry
 * (source "contact") in the existing Enquiries inbox. Every field has a short explanation linked to it for screen
 * readers; choosing a phone call makes the mobile number required. Spam protection: hidden honeypot field, the time the
 * page was opened (a form sent faster than a person could fill it is ignored), per-address and per-email limits on the
 * server. No file uploads. What was typed stays in the form after an error (useKeepingSubmit).
 */
export function ContactForm({ startedAt, name, email }: { startedAt: number; name?: string; email?: string }) {
  const t = useT();
  const id = useId();
  const help = (k: string) => `${id}-${k}`;
  // The time the form was first opened. Kept in state: the page re-renders after each send, and a fresh time would
  // make a quick, corrected resend look like a robot.
  const [openedAt] = useState(startedAt);
  const [topic, setTopic] = useState("");
  const [reply, setReply] = useState("email");
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, null);
  const onSubmit = useKeepingSubmit(action, pending);
  if (state && "ok" in state) {
    return (
      <div className="space-y-2 rounded-lg bg-forest-50 p-4 text-sm text-forest-900" role="status" data-testid="contact-done">
        <p className="font-semibold">{t("contact.doneTitle")}</p>
        <p><Rich text={t("contact.done", { ref: state.ref })} tags={{ ref: (c) => <b data-testid="contact-ref">{c}</b> }} /></p>
        {state.emergency && <p className="font-semibold text-red-800">{t("ask.danger")}</p>}
      </div>
    );
  }
  const err = state && "error" in state ? state : null;
  const hint = (k: string, text: string) => <span id={help(k)} className="mt-1 block text-xs text-charcoal-600">{text}</span>;
  return (
    <form onSubmit={onSubmit} aria-busy={pending} className="space-y-5" data-testid="contact-form">
      <input type="hidden" name="source" value="contact" />
      <input type="hidden" name="startedAt" value={openedAt} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className="label">{t("contact.f.name")} *</span>
          <input className="input" name="name" required maxLength={120} defaultValue={name} autoComplete="name" placeholder={t("contact.ph.name")} aria-describedby={help("name")} />
          {hint("name", t("contact.help.name"))}
        </label>
        <label className="block"><span className="label">{t("contact.f.email")} *</span>
          <input className="input" type="email" name="email" required maxLength={254} defaultValue={email} autoComplete="email" placeholder={t("contact.ph.email")} aria-describedby={help("email")} />
          {hint("email", t("contact.help.email"))}
        </label>
        <label className="block"><span className="label">{t("contact.f.mobile")}{reply === "phone" ? " *" : ""}</span>
          <input className="input" name="mobile" type="tel" maxLength={16} autoComplete="tel" placeholder={t("contact.ph.mobile")} required={reply === "phone"} aria-describedby={help("mobile")} data-testid="contact-mobile" />
          {hint("mobile", reply === "phone" ? t("contact.help.mobilePhone") : t("contact.f.mobileHint"))}
        </label>
        <label className="block"><span className="label">{t("contact.f.topic")} *</span>
          <select className="input" name="topic" required defaultValue="" onChange={(e) => setTopic(e.target.value)} aria-describedby={help("topic")}>
            <option value="" disabled>{t("ask.choose")}</option>
            {Object.entries(CONTACT_TOPICS).map(([k, v]) => <option key={k} value={k}>{t.label("labels.contactTopic", k, v)}</option>)}
          </select>
          <span id={help("topic")} className="mt-1 block text-xs text-charcoal-600" aria-live="polite" data-testid="contact-topic-help">
            {topic ? t(`contact.topicHelp.${topic}`) : t("contact.help.topic")}
          </span>
        </label>
      </div>
      <label className="block"><span className="label">{t("contact.f.subject")} *</span>
        <input className="input" name="subject" required maxLength={CONTACT_SUBJECT_MAX} placeholder={t("contact.ph.subject")} aria-describedby={help("subject")} />
        {hint("subject", t("contact.help.subject"))}
      </label>
      <label className="block">
        <span className="label">{t("contact.f.message")} *</span>
        <textarea className="textarea" name="message" rows={6} required minLength={10} maxLength={ENQUIRY_MAX_LENGTH} placeholder={t("contact.ph.message")} aria-describedby={`${help("message")} ${help("noMedical")}`} />
        {hint("message", t("contact.help.message"))}
        <span id={help("noMedical")} className="mt-1 block text-xs font-medium text-forest-800">{t("contact.help.noMedical")}</span>
      </label>
      <fieldset aria-describedby={help("reply")}>
        <legend className="label">{t("contact.f.reply")}</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="radio" name="reply" value="email" defaultChecked onChange={() => setReply("email")} /> {t("contact.f.replyEmail")}</label>
          <label className="flex items-center gap-2"><input type="radio" name="reply" value="phone" onChange={() => setReply("phone")} /> {t("contact.f.replyPhone")}</label>
        </div>
        {hint("reply", t("contact.help.reply"))}
      </fieldset>
      {/* Hidden from people; bots that fill every field are ignored. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {err?.emergency && (
        <label className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900" data-testid="emergency-check">
          <input type="checkbox" name="confirmNotEmergency" className="mt-1" /> {t("ask.notEmergencyCheck")}
        </label>
      )}
      <div>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" aria-describedby={help("consent")} /> <span><Rich text={t("contact.f.consent")} tags={{ link: (c) => <Link href="/privacy/policy" className="underline">{c}</Link> }} /></span></label>
        <span id={help("consent")} className="mt-1 block pl-6 text-xs text-charcoal-600"><Rich text={t("contact.help.consent")} tags={{ centre: (c) => <Link href="/privacy" className="underline">{c}</Link> }} /></span>
      </div>
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{err.error}</p>}
      <Submit pending={pending} className="btn-primary w-full sm:w-auto" pendingText={t("ask.sending")}>{t("contact.f.send")}</Submit>
    </form>
  );
}
