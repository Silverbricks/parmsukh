import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("WELLNESS", (await params).slug);
}

export default async function WellnessArticlePage({ params }: P) {
  return <KnowledgeArticleView system="WELLNESS" slug={(await params).slug} />;
}
