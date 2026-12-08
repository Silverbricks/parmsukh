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
        <span>{t("legal.note.compact")} <Link href="/privacy-centre" className="underline">{t("legal.note.privacyCentre")}</Link></span>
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
      <Link href="/privacy-centre" className="mt-2 inline-block text-forest-700 underline">{t("legal.note.more")}</Link>
    </aside>
  );
}
