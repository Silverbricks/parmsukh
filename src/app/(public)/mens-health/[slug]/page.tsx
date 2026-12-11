import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("MENS_HEALTH", (await params).slug);
}

/** A Men's Health condition page (SRS §4): /mens-health/<slug>. */
export default async function MensHealthArticle({ params }: P) {
  return <KnowledgeArticleView system="MENS_HEALTH" slug={(await params).slug} />;
}
