import Link from "next/link";
import { getT } from "@/i18n/server";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("knowledge.pages.disclaimerTitle"), description: t("knowledge.disclaimer.p1").slice(0, 155) };
}

/** Medical Disclaimer (Knowledge Centre SRS §16). Will move into the CMS Policies & Legal manager (versioned, legally reviewed). */
export default async function MedicalDisclaimer() {
  const t = await getT();
  return (
    <div className="container-p max-w-3xl py-10">
      <h1 className="text-4xl font-semibold">{t("knowledge.pages.disclaimerTitle")}</h1>
      <div className="mt-6 space-y-4 text-charcoal-800" data-testid="disclaimer-page">
        <p>{t("knowledge.disclaimer.p1")}</p>
        <p className="font-medium">{t("knowledge.disclaimer.p2")}</p>
        <p>{t("knowledge.disclaimer.p3")}</p>
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">{t("common.emergencyShort")}</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/knowledge/homoeopathy" className="btn-outline">{t("knowledge.centre")}</Link>
        <Link href="/privacy/policy" className="btn-outline">{t("nav.footer.privacyPolicy")}</Link>
      </div>
    </div>
  );
}
