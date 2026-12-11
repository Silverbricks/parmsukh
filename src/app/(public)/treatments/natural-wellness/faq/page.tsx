import { getT } from "@/i18n/server";
import { KnowledgeFaqView } from "@/components/knowledge/faq-page";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("wellness.faqsMetaTitle"), description: t("wellness.faqsMetaDescription") };
}

export default function WellnessFaqs() {
  return <KnowledgeFaqView system="WELLNESS" titleKey="wellness.faqTitle" introKey="wellness.faqIntro" />;
}
