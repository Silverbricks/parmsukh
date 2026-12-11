import { getT } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { Breadcrumbs } from "@/components/knowledge/chrome";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { BreathingGuide, DailyChecklist } from "@/components/knowledge/tools";
import { systemChrome } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("wellness.tools.metaTitle"), description: t("wellness.tools.metaDescription") };
}

export default async function WellnessTools() {
  const t = await getT();
  const chrome = systemChrome("WELLNESS", t);
  return (
    <div className="container-p max-w-4xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[{ name: t("wellness.tools.title") }]} />
      <h1 className="text-4xl font-semibold">{t("wellness.tools.title")}</h1>
      <p className="mt-2 text-charcoal-700">{t("wellness.tools.intro")}</p>
      <BreathingGuide />
      <DailyChecklist />
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="WELLNESS" /></div>
    </div>
  );
}
