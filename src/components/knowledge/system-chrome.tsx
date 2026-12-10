import Link from "next/link";
import type { ReactNode } from "react";
import type { T } from "@/i18n/format";
import type { KnowledgeSystem } from "@/lib/knowledge-systems";

type Crumb = { name: string; href?: string };

/** The parts of a knowledge page that differ between systems: breadcrumbs, the Ask link and the safety line. */
export function systemChrome(system: KnowledgeSystem, t: T): { root?: Crumb[]; askHref: string; safetyKey?: string; otherSystems: ReactNode } {
  if (system === "WELLNESS") {
    return {
      root: [{ name: t("wellness.library"), href: "/library" }, { name: t("wellness.title"), href: "/library/natural-wellness" }],
      askHref: "/knowledge-centre/ask-parmsukh?topic=WELLNESS",
      safetyKey: "wellness.safetyBanner",
      otherSystems: <OtherSystems t={t} />,
    };
  }
  return { askHref: "/knowledge-centre/ask-parmsukh", otherSystems: null };
}

/** Links to the other systems. Each one is a separate body of knowledge, so they are linked, never mixed. */
export function OtherSystems({ t }: { t: T }) {
  const links = [
    ["/knowledge-centre", t("wellness.other.homoeopathy")],
    ["/ayurveda", t("wellness.other.ayurveda")],
    ["/library?system=HERBAL", t("wellness.other.herbal")],
  ] as const;
  return (
    <nav aria-labelledby="other-systems" className="no-print mt-6 rounded-xl border border-ivory-200 bg-white p-4 text-sm" data-testid="other-systems">
      <h2 id="other-systems" className="font-semibold">{t("wellness.other.title")}</h2>
      <p className="mt-1 text-charcoal-700">{t("wellness.other.text")}</p>
      <ul className="mt-2 flex flex-wrap gap-2">{links.map(([href, label]) => <li key={href}><Link href={href} className="btn-outline">{label}</Link></li>)}</ul>
    </nav>
  );
}
