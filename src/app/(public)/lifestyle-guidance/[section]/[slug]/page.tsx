import { knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { SectionArticle } from "@/components/knowledge/section-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string; slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("LIFESTYLE", (await params).slug);
}

/** /lifestyle-guidance/<section>/<slug>. */
export default async function LifestyleArticle({ params }: P) {
  const { section, slug } = await params;
  return <SectionArticle system="LIFESTYLE" section={section} slug={slug} />;
}
