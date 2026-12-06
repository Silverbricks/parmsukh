import Link from "next/link";
import { Download, EyeOff, KeyRound, Lock, Mail, ShieldCheck, SlidersHorizontal, UserCheck, type LucideIcon } from "lucide-react";
import { CLINIC } from "@/lib/constants";

export const metadata = {
  title: "Privacy Centre – your health is personal",
  description: "How PARMSUKH protects your information: what we collect, who can see it, the safeguards we use, and how to download, correct or delete your data.",
};

// Every statement on this page describes how the site works today. Change it when the system changes.
const SAFEGUARDS: [LucideIcon, string, string][] = [
  [Lock, "Secure connection", "Every page is served over an encrypted (HTTPS) connection. Passwords are stored only as one-way hashes, never as readable text."],
  [UserCheck, "Need-to-know access", "Staff accounts have roles. Reception, store and content staff see only what their job needs, and practitioners see only the bookings made with them. Sensitive staff actions are recorded in an audit log."],
  [EyeOff, "Nothing public", "Enquiries, bookings and orders are never shown on public pages. Confirmation emails for enquiries carry only a reference number, not what you wrote."],
  [ShieldCheck, "No advertising trackers", "PARMSUKH does not use advertising or third-party analytics scripts, so what you read or search for is not shared with advertisers. We do not sell personal information."],
];

export default function PrivacyCentre() {
  return (
    <div className="container-p max-w-4xl py-12">
      <div className="flex items-center gap-3 text-forest-700"><ShieldCheck size={36} aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Privacy first</span></div>
      <h1 className="mt-2 text-4xl font-semibold">Your health is personal. Your privacy matters.</h1>
      <p className="mt-3 max-w-3xl text-charcoal-700">People come to PARMSUKH with questions they may not want to share with anyone. This page explains, in plain words, how we handle your information and what you can control. The full legal terms are in our <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>

      <h2 className="mt-10 text-2xl font-semibold">Read without signing in</h2>
      <p className="mt-2 text-charcoal-700">You can read every health condition page, library article and product page, and use health guidance, without an account. Health guidance does not store what you type, and a guest&apos;s coded answers are not linked to anyone and are deleted within a day. Search words appear in the page address, so they can stay in your browser history – use a private window on a shared device.</p>

      <h2 className="mt-10 text-2xl font-semibold">How we protect your information</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2" data-testid="safeguards">
        {SAFEGUARDS.map(([I, t, d]) => (
          <div key={t} className="card">
            <div className="flex items-center gap-2 font-semibold text-forest-800"><I size={22} aria-hidden="true" className="text-forest-600" />{t}</div>
            <p className="mt-2 text-sm text-charcoal-700">{d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-2xl font-semibold">Private enquiries and appointments</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        <li><Link href="/ask" className="underline">Ask PARMSUKH</Link> is for questions about bookings, orders and accounts. Please don&apos;t include medical details – we can&apos;t give medical advice by message, and you don&apos;t need to share them to get help.</li>
        <li>Only staff who handle enquiries can read them. Closed enquiries can be deleted.</li>
        <li>An appointment booking is seen only by you, the practitioner you booked and the reception staff who arrange it. Booking emails do not contain medical information.</li>
        <li>We do not keep clinical or treatment records.</li>
      </ul>

      <h2 className="mt-10 text-2xl font-semibold">You control your information</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="card"><div className="flex items-center gap-2 font-semibold text-forest-800"><SlidersHorizontal size={20} aria-hidden="true" />Consent</div><p className="mt-2 text-sm text-charcoal-700">Choose what you agree to, including marketing, and withdraw it at any time. Every change is recorded with the date.</p></div>
        <div className="card"><div className="flex items-center gap-2 font-semibold text-forest-800"><Download size={20} aria-hidden="true" />Access</div><p className="mt-2 text-sm text-charcoal-700">Download a copy of your profile, family members, appointments, orders and consents.</p></div>
        <div className="card"><div className="flex items-center gap-2 font-semibold text-forest-800"><KeyRound size={20} aria-hidden="true" />Correction and deletion</div><p className="mt-2 text-sm text-charcoal-700">Ask us to correct your details or delete your account. Some records, such as invoices, must be kept for the period the law requires.</p></div>
      </div>
      <Link href="/dashboard/privacy" className="btn-primary mt-4">Open my privacy settings</Link>
      <p className="mt-2 text-xs text-charcoal-500">You will be asked to sign in first.</p>

      <h2 className="mt-10 text-2xl font-semibold">What we can&apos;t promise</h2>
      <p className="mt-2 text-charcoal-700">No website can guarantee complete security or confidentiality. We may have to share information when the law requires it, or to protect someone&apos;s life in an emergency. If a data breach affects you, we will tell you and the authorities as the law requires.</p>

      <div className="card mt-10 flex flex-wrap items-center justify-between gap-4">
        <div><div className="font-semibold">Questions about your privacy?</div><p className="text-sm text-charcoal-600">Write to us and mention &ldquo;Privacy&rdquo; in the subject.</p></div>
        <a href={`mailto:${CLINIC.email}?subject=Privacy`} className="btn-outline"><Mail size={18} aria-hidden="true" />{CLINIC.email}</a>
      </div>
    </div>
  );
}
