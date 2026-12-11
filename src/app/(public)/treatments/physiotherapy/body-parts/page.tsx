import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { bodyPartIndex, helpCountries } from "@/lib/knowledge-data";
import { ALL_BODY_PARTS } from "@/lib/knowledge-systems";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { BodyExplorer } from "@/components/knowledge/body-explorer";
import { emergencyFor, systemChrome } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("physio.bodyPartsMetaTitle"), description: t("physio.bodyPartsIntro") };
}

export default async function BodyParts({ searchParams }: { searchParams: Promise<{ part?: string }> }) {
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const [items, countries] = await Promise.all([bodyPartIndex("PHYSIOTHERAPY"), helpCountries(LOCALES[locale].intl)]);
  const initial = sp.part && (ALL_BODY_PARTS as string[]).includes(sp.part) ? sp.part : undefined;
  return (
    <div className="container-p max-w-6xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={systemChrome("PHYSIOTHERAPY", t).root} items={[{ name: t("physio.nav.bodyParts") }]} />
      <h1 className="text-4xl font-semibold">{t("physio.bodyPartsTitle")}</h1>
      <p className="mt-2 max-w-3xl text-charcoal-700">{t("physio.bodyPartsIntro")}</p>
      <div className="mt-4"><SafetyBanner t={t} number={emergencyFor("PHYSIOTHERAPY", countries, t)} textKey="physio.safetyBanner" /></div>
      <div className="mt-6"><BodyExplorer items={items} initial={initial} /></div>
      <div className="mt-10"><KnowledgeDisclaimer t={t} system="PHYSIOTHERAPY" /></div>
    </div>
  );
}
