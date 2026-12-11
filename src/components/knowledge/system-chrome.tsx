import Link from "next/link";
import type { ReactNode } from "react";
import type { T } from "@/i18n/format";
import type { KnowledgeSystem } from "@/lib/knowledge-systems";

type Crumb = { name: string; href?: string };

/** The parts of a knowledge page that differ between systems: breadcrumbs, the Ask link and the safety line. */
export function systemChrome(system: KnowledgeSystem, t: T): { root?: Crumb[]; askHref: string; safetyKey?: string; otherSystems: ReactNode } {
  if (system === "WELLNESS") {
    return {
      root: [{ name: t("wellness.library"), href: "/knowledge/health-library" }, { name: t("wellness.title"), href: "/treatments/natural-wellness" }],
      askHref: "/knowledge/homoeopathy/ask?topic=WELLNESS",
      safetyKey: "wellness.safetyBanner",
      otherSystems: <OtherSystems t={t} />,
    };
  }
  if (system === "PHYSIOTHERAPY") {
    return {
      root: [{ name: t("physio.title"), href: "/treatments/physiotherapy" }],
      askHref: "/knowledge/homoeopathy/ask?topic=PHYSIOTHERAPY",
      safetyKey: "physio.safetyBanner",
      otherSystems: <FindPhysioCard t={t} />,
    };
  }
  if (system === "LIFESTYLE") {
    return {
      root: [{ name: t("lifestyle.title"), href: "/wellness" }],
      askHref: "/wellness/contact",
      safetyKey: "lifestyle.safetyBanner",
      otherSystems: <NeedHelpCard t={t} />,
    };
  }
  if (system === "MENS_HEALTH") {
    return {
      root: [{ name: t("mens.title"), href: "/health/mens-health" }],
      askHref: "/health/mens-health/private-help",
      safetyKey: "mens.safetyBanner",
      otherSystems: <PrivateHelpCard t={t} />,
    };
  }
  return { askHref: "/knowledge/homoeopathy/ask", otherSystems: null };
}

/**
 * Emergency number(s) for the safety line (Emergency Services SRS: no number is used for every country). Lists the
 * verified number of each country the platform is switched on in, labelled with the country (e.g. "112 (India),
 * 000 (Australia)"); with none verified yet it says "your local emergency number" instead of guessing.
 */
export function emergencyFor(_system: string, countries: { code: string; name: string; emergency: string; enabled?: boolean }[], t: (key: string, vars?: Record<string, string | number>) => string) {
  const on = countries.filter((c) => c.enabled && c.emergency);
  return on.length ? t("emergency.orLocal", { numbers: on.map((c) => `${c.emergency} (${c.name})`).join(", ") }) : t("emergency.localNumber");
}

/** Physiotherapy pages end with the way to a verified physiotherapist. */
export function FindPhysioCard({ t }: { t: T }) {
  return (
    <aside className="no-print mt-6 rounded-xl bg-forest-50 p-4 text-sm" data-testid="find-physio">
      <h2 className="font-semibold text-forest-900">{t("physio.findTitle")}</h2>
      <p className="mt-1 text-charcoal-700">{t("physio.findText")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/find-care/physiotherapists" className="btn-primary">{t("systems.physio.find")}</Link>
        <Link href="/appointments/book?system=PHYSIOTHERAPY" className="btn-outline">{t("systems.physio.book")}</Link>
      </div>
    </aside>
  );
}

/** Lifestyle Guidance (SRS §16): "Need Help? We're Here to Support You." on every page. Not a clinical consultation. */
export function NeedHelpCard({ t }: { t: T }) {
  return (
    <aside className="no-print mt-6 rounded-xl bg-forest-50 p-4 text-sm" data-testid="need-help">
      <h2 className="font-semibold text-forest-900">{t("lifestyle.help.title")}</h2>
      <p className="mt-1 text-charcoal-700">{t("lifestyle.help.text")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/wellness/contact" className="btn-primary">{t("lifestyle.help.contact")}</Link>
        <Link href="/wellness/faq" className="btn-outline">{t("lifestyle.help.faq")}</Link>
        <Link href="/find-care/practitioners" className="btn-outline">{t("lifestyle.help.practitioner")}</Link>
      </div>
    </aside>
  );
}

/** Links to the other systems. Each one is a separate body of knowledge, so they are linked, never mixed. */
export function OtherSystems({ t }: { t: T }) {
  const links = [
    ["/knowledge/homoeopathy", t("wellness.other.homoeopathy")],
    ["/treatments/ayurveda", t("wellness.other.ayurveda")],
    ["/treatments/herbal-care", t("wellness.other.herbal")],
  ] as const;
  return (
    <nav aria-labelledby="other-systems" className="no-print mt-6 rounded-xl border border-ivory-200 bg-white p-4 text-sm" data-testid="other-systems">
      <h2 id="other-systems" className="font-semibold">{t("wellness.other.title")}</h2>
      <p className="mt-1 text-charcoal-700">{t("wellness.other.text")}</p>
      <ul className="mt-2 flex flex-wrap gap-2">{links.map(([href, label]) => <li key={href}><Link href={href} className="btn-outline">{label}</Link></li>)}</ul>
    </nav>
  );
}

/**
 * Men's Health (SRS §3 section 4, §4 item 14): every page ends with the way to private help. The enquiry is
 * confidential, the name can be hidden from the practitioner, and it is never an emergency service.
 */
export function PrivateHelpCard({ t, concern }: { t: T; concern?: string }) {
  return (
    <aside className="no-print mt-6 rounded-xl bg-forest-50 p-4 text-sm" data-testid="private-help-card">
      <h2 className="font-semibold text-forest-900">{t("mens.help.title")}</h2>
      <p className="mt-1 text-charcoal-700">{t("mens.help.text")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={concern ? `/health/mens-health/private-help?concern=${concern}` : "/health/mens-health/private-help"} className="btn-primary">{t("mens.help.button")}</Link>
        <Link href="/appointments/book" className="btn-outline">{t("mens.help.book")}</Link>
      </div>
    </aside>
  );
}
