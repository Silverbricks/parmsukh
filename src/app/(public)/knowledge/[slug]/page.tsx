import { notFound, permanentRedirect } from "next/navigation";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { LibraryEntryPage, libraryEntryExists, libraryEntryMetadata } from "@/components/library-entry-page";
import { locateKnowledgeArticle } from "@/lib/knowledge-data";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

/**
 * /knowledge/{slug} (URL SRS): the one address of every knowledge article (Homoeopathy, Natural Wellness, Lifestyle,
 * Physiotherapy, Men's Health lifestyle pages) and of Health Library entries. Exercises and Men's Health conditions
 * have their own address; reaching one here sends the reader there.
 */
export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const found = await locateKnowledgeArticle(slug);
  if (found) return knowledgeArticleMetadata(found.system, slug);
  return libraryEntryMetadata(slug);
}

export default async function KnowledgePage({ params }: P) {
  const { slug } = await params;
  const found = await locateKnowledgeArticle(slug);
  if (found) {
    if (found.href !== `/knowledge/${slug}`) permanentRedirect(found.href);
    return <KnowledgeArticleView system={found.system} slug={slug} />;
  }
  if (await libraryEntryExists(slug)) return <LibraryEntryPage slug={slug} />;
  notFound();
}
