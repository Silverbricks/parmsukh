import Link from "next/link";
import { ShieldCheck } from "lucide-react";

/** "Your privacy matters" assurance shown next to forms. Every statement here must match what the site actually does. */
export function PrivacyNote({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="flex items-start gap-2 text-xs text-charcoal-600" data-testid="privacy-note">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-600" />
        <span>Your privacy matters. Only the staff who need your details can see them, and we never sell your information. <Link href="/privacy-centre" className="underline">Privacy Centre</Link></span>
      </p>
    );
  }
  return (
    <aside className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-sm text-charcoal-700" data-testid="privacy-note" aria-label="Your privacy">
      <div className="flex items-center gap-2 font-semibold text-forest-800"><ShieldCheck size={20} aria-hidden="true" />Your privacy matters</div>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Your details are never shown publicly and are seen only by the staff who need them to help you.</li>
        <li>We ask only for what we need to reply or provide the service you asked for.</li>
        <li>We do not sell your information or use advertising trackers.</li>
      </ul>
      <Link href="/privacy-centre" className="mt-2 inline-block text-forest-700 underline">How we protect your information</Link>
    </aside>
  );
}
