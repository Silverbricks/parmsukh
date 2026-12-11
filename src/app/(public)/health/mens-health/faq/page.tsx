import { getT } from "@/i18n/server";
import { KnowledgeFaqView } from "@/components/knowledge/faq-page";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("mens.faqMetaTitle"), description: t("mens.faqMetaDescription"), alternates: { canonical: "/health/mens-health/faq" } };
}

export default function MensHealthFaq() {
  return <KnowledgeFaqView system="MENS_HEALTH" titleKey="mens.faqTitle" introKey="mens.faqIntro" />;
}
