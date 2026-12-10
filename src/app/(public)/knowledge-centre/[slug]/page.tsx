import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("HOMOEOPATHY", (await params).slug);
}

export default async function KnowledgeArticlePage({ params }: P) {
  return <KnowledgeArticleView system="HOMOEOPATHY" slug={(await params).slug} />;
}
