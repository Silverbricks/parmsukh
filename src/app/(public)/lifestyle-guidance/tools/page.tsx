import { getT } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { Breadcrumbs } from "@/components/knowledge/chrome";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { BreathingGuide, DailyChecklist } from "@/components/knowledge/tools";
import { BmiCalculator, DailyLog } from "@/components/knowledge/lifestyle-tools";
import { NeedHelpCard, systemChrome } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("lifestyle.tools.metaTitle"), description: t("lifestyle.tools.metaDescription"), alternates: { canonical: "/lifestyle-guidance/tools" } };
}

/** Lifestyle tools (SRS §7.2, §17). Calculated and stored on the visitor's device only; none of them diagnoses. */
export default async function LifestyleTools() {
  const t = await getT();
  return (
    <div className="container-p max-w-4xl space-y-6 py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={systemChrome("LIFESTYLE", t).root} items={[{ name: t("lifestyle.tools.title") }]} />
      <h1 className="text-4xl font-semibold">{t("lifestyle.tools.title")}</h1>
      <p className="text-lg text-charcoal-700">{t("lifestyle.tools.intro")}</p>
      <p role="note" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="tools-note">{t("lifestyle.tools.limits")}</p>
      <BmiCalculator />
      <section className="card space-y-2"><h2 className="text-2xl font-semibold">{t("lifestyle.tools.checklistTitle")}</h2><DailyChecklist /></section>
      <DailyLog kind="water" />
      <DailyLog kind="walking" />
      <DailyLog kind="activity" />
      <DailyLog kind="sleep" />
      <DailyLog kind="food" />
      <section className="card space-y-2"><h2 className="text-2xl font-semibold">{t("lifestyle.tools.breathingTitle")}</h2><BreathingGuide /></section>
      <NeedHelpCard t={t} />
      <KnowledgeDisclaimer t={t} system="LIFESTYLE" />
    </div>
  );
}
