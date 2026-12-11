import { notFound, permanentRedirect } from "next/navigation";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { locateKnowledgeArticle } from "@/lib/knowledge-data";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("PHYSIOTHERAPY", (await params).slug);
}

/** /knowledge/exercises/{slug}: a Physiotherapy exercise page (URL SRS). Other pages move to their own address. */
export default async function ExercisePage({ params }: P) {
  const { slug } = await params;
  const found = await locateKnowledgeArticle(slug);
  if (!found) notFound();
  if (found.href !== `/knowledge/exercises/${slug}`) permanentRedirect(found.href);
  return <KnowledgeArticleView system="PHYSIOTHERAPY" slug={slug} />;
}
