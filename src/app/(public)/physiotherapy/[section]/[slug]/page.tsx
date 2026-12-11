import { knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { SectionArticle } from "@/components/knowledge/section-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string; slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("PHYSIOTHERAPY", (await params).slug);
}

/** /physiotherapy/<section>/<slug>. */
export default async function PhysioArticle({ params }: P) {
  const { section, slug } = await params;
  return <SectionArticle system="PHYSIOTHERAPY" section={section} slug={slug} />;
}
