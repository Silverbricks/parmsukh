import { getT } from "@/i18n/server";
import { KnowledgeFaqView } from "@/components/knowledge/faq-page";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("knowledge.faqs.metaTitle"), description: t("knowledge.faqs.metaDescription") };
}

export default function KnowledgeFaqs() {
  return <KnowledgeFaqView system="HOMOEOPATHY" />;
}
