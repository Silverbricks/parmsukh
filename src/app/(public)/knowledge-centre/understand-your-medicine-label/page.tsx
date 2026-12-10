import Link from "next/link";
import { getT } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { LabelTool, PotencyTool } from "@/components/knowledge/tools";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("knowledge.label.metaTitle"), description: t("knowledge.label.metaDescription") };
}

export default async function LabelPage() {
  const t = await getT();
  return (
    <div className="container-p max-w-4xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} items={[{ name: t("knowledge.label.title") }]} />
      <h1 className="text-4xl font-semibold">{t("knowledge.label.title")}</h1>
      <div className="mt-4"><SafetyBanner t={t} /></div>
      <LabelTool />
      <PotencyTool />
      <div className="flex flex-wrap gap-2">
        <Link href="/knowledge-centre/homoeopathic-medicines" className="btn-outline">{t("knowledge.hub.medicinesTitle")}</Link>
        <Link href="/knowledge-centre/ask-parmsukh" className="btn-primary">{t("knowledge.hub.askButton")}</Link>
      </div>
      <div className="mt-8"><KnowledgeDisclaimer t={t} /></div>
    </div>
  );
}
