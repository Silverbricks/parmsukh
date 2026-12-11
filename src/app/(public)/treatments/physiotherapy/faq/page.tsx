import { getT } from "@/i18n/server";
import { KnowledgeFaqView } from "@/components/knowledge/faq-page";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("physio.faqMetaTitle"), description: t("physio.faqMetaDescription") };
}

export default function PhysioFaq() {
  return <KnowledgeFaqView system="PHYSIOTHERAPY" titleKey="physio.faqTitle" introKey="physio.faqIntro" />;
}
