import { notFound, permanentRedirect } from "next/navigation";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { locateKnowledgeArticle } from "@/lib/knowledge-data";
import { newsOpen } from "../viewer";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

/** /news/{slug} (Growth Centre phase 7): a published Health News item. Any other article reached here is sent to its own address. */
export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  if (!(await newsOpen())) return {};
  const found = await locateKnowledgeArticle(slug);
  return found?.system === "NEWS" ? knowledgeArticleMetadata("NEWS", slug) : {};
}

export default async function NewsItem({ params }: P) {
  if (!(await newsOpen())) notFound();
  const { slug } = await params;
  const found = await locateKnowledgeArticle(slug);
  if (!found) notFound();
  if (found.href !== `/news/${slug}`) permanentRedirect(found.href);
  return <KnowledgeArticleView system="NEWS" slug={slug} />;
}
