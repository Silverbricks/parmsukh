import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { getKnowledgeArticle } from "@/lib/knowledge-data";
import { articleHref } from "@/lib/knowledge-systems";
import { shTopic } from "@/lib/url-map";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ category: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  return knowledgeArticleMetadata("SEXUAL_HEALTH", (await params).slug);
}

/**
 * A Sexual Health condition page (SRS §7). One address per page: a page filed in several categories lives under its
 * primary one, and the others answer with a permanent redirect there (duplicate content prevention, SRS 10.2).
 */
export default async function SexualHealthCondition({ params }: P) {
  const { category, slug } = await params;
  const a = await getKnowledgeArticle(slug, "SEXUAL_HEALTH");
  if (!a) notFound();
  if (shTopic(a.category.slug) !== category) permanentRedirect(articleHref("SEXUAL_HEALTH", a));
  return <KnowledgeArticleView system="SEXUAL_HEALTH" slug={slug} />;
}
