"use client";
import Link from "next/link";
import { useActionState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { Submit } from "@/components/submit";
import { ENQUIRY_MAX_LENGTH, ENQUIRY_TOPICS } from "@/lib/enquiries";

export function AskForm({ name, email, topic }: { name?: string; email?: string; topic?: string }) {
  const [state, action] = useActionState<EnquiryState, FormData>(submitEnquiry, null);
  if (state && "ok" in state) {
    return (
      <div className="space-y-3 rounded-lg bg-forest-50 p-4 text-sm text-forest-900" role="status" data-testid="enquiry-done">
        <p><b>Thank you – we have received your enquiry.</b> Your reference is <b data-testid="enquiry-ref">{state.ref}</b>. We have emailed you a copy of the reference and usually reply within one working day.</p>
        {state.emergency && <p className="font-semibold text-red-800">If anyone is in danger, call 112 now. Do not wait for our reply.</p>}
        <div className="flex flex-wrap gap-2"><Link href="/book" className="btn-primary">Book an appointment</Link><Link href="/conditions" className="btn-outline">Health information</Link></div>
      </div>
    );
  }
  const err = state && "error" in state ? state : null;
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Your name *</span><input className="input" name="name" required maxLength={120} defaultValue={name} autoComplete="name" /></label>
        <label className="block"><span className="label">Email *</span><input className="input" type="email" name="email" required defaultValue={email} autoComplete="email" /></label>
        <label className="block"><span className="label">Mobile (optional)</span><input className="input" name="mobile" inputMode="numeric" maxLength={10} autoComplete="tel-national" /></label>
        <label className="block"><span className="label">What is it about? *</span>
          <select className="input" name="topic" required defaultValue={topic && topic in ENQUIRY_TOPICS ? topic : ""}>
            <option value="" disabled>Choose…</option>
            {Object.entries(ENQUIRY_TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="label">Your message *</span>
        <textarea className="textarea" name="message" rows={5} required minLength={10} maxLength={ENQUIRY_MAX_LENGTH} placeholder="For example: I would like an Ayurveda appointment on a Saturday morning." />
        <span className="mt-1 block text-xs text-charcoal-500">Please do not include symptoms, test results or other medical details. We cannot give medical advice by message – book an appointment for that.</span>
      </label>
      {/* Hidden from people; bots that fill every field are ignored. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {err?.emergency && (
        <label className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900" data-testid="emergency-check">
          <input type="checkbox" name="confirmNotEmergency" className="mt-1" /> This is not an emergency. (If it is, call 112 now.)
        </label>
      )}
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /> I agree that PARMSUKH may use these details to reply to my enquiry. See our <Link href="/privacy" className="underline">privacy policy</Link>.</label>
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{err.error}</p>}
      <Submit className="btn-primary w-full" pendingText="Sending…">Send enquiry</Submit>
    </form>
  );
}
