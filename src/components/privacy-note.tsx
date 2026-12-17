import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getT } from "@/i18n/server";

/** "Your privacy matters" assurance shown next to forms. Every statement here must match what the site actually does. */
export async function PrivacyNote({ compact = false }: { compact?: boolean }) {
  const t = await getT();
  if (compact) {
    return (
      <p className="flex items-start gap-2 text-xs text-charcoal-600" data-testid="privacy-note">
        <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-forest-600" />
        <span>{t("legal.note.compact")} <Link href="/privacy" className="underline">{t("legal.note.privacyCentre")}</Link></span>
      </p>
    );
  }
  return (
    <aside className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-sm text-charcoal-700" data-testid="privacy-note" aria-label={t("legal.note.label")}>
      <div className="flex items-center gap-2 font-semibold text-forest-800"><ShieldCheck size={20} aria-hidden="true" />{t("legal.note.title")}</div>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>{t("legal.note.p1")}</li>
        <li>{t("legal.note.p2")}</li>
        <li>{t("legal.note.p3")}</li>
      </ul>
      <Link href="/privacy" className="mt-2 inline-block text-forest-700 underline">{t("legal.note.more")}</Link>
    </aside>
  );
}

/**
 * The Privacy & Confidentiality Promise (Phase 16; Master Development Command §9). Wording is in locales privacy.promise.*
 * and avoids absolute claims ("subject to the law", "reasonable safeguards"); the owner approves any change of meaning.
 * Shown on registration, the patient dashboard, enquiries, story submission, feedback/contact forms, the Privacy Centre
 * and (compact) in the footer.
 */
export async function PrivacyPromise({ compact = false, tone = "light" }: { compact?: boolean; tone?: "light" | "dark" }) {
  const t = await getT();
  if (compact) {
    return (
      <p className={`flex items-start gap-1.5 text-xs ${tone === "dark" ? "text-ivory-100/90" : "text-charcoal-600"}`} data-testid="privacy-promise-compact">
        <ShieldCheck size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
        <span><b>{t("privacy.promise.title")}</b> <Link href="/privacy#promise" className="underline">{t("privacy.promise.short")}</Link></span>
      </p>
    );
  }
  return (
    <aside className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-sm text-charcoal-700" data-testid="privacy-promise" aria-label={t("privacy.promise.short")}>
      <div className="flex items-center gap-2 font-semibold text-forest-800"><ShieldCheck size={20} aria-hidden="true" />{t("privacy.promise.title")}</div>
      <p className="mt-2">{t("privacy.promise.text")}</p>
      <Link href="/privacy/policy" className="mt-2 inline-block text-forest-700 underline">{t("privacy.promise.link")}</Link>
    </aside>
  );
}
