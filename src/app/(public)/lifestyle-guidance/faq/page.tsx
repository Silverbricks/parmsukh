import { getT } from "@/i18n/server";
import { KnowledgeFaqView } from "@/components/knowledge/faq-page";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("lifestyle.faqMetaTitle"), description: t("lifestyle.faqMetaDescription"), alternates: { canonical: "/lifestyle-guidance/faq" } };
}

/** Lifestyle Guidance FAQ centre (SRS §14): searchable, each answer reviewed and linked to an article. */
export default function LifestyleFaq() {
  return <KnowledgeFaqView system="LIFESTYLE" titleKey="lifestyle.faqTitle" introKey="lifestyle.faqIntro" />;
}
