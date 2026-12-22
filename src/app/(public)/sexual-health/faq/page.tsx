import { getT } from "@/i18n/server";
import { KnowledgeFaqView } from "@/components/knowledge/faq-page";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("mens.sh.faqMetaTitle"), description: t("mens.sh.faqMetaDescription"), alternates: { canonical: "/sexual-health/faq" } };
}

export default function SexualHealthFaq() {
  return <KnowledgeFaqView system="SEXUAL_HEALTH" titleKey="mens.sh.faqTitle" introKey="mens.sh.faqIntro" />;
}
