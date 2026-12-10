import { notFound, redirect } from "next/navigation";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { knowledgeArticleSection } from "@/lib/knowledge-data";
import { PHYSIO_SECTIONS, knowledgeHref } from "@/lib/knowledge-systems";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string; slug: string }> };

export async function generateMetadata({ params }: P) {
  return knowledgeArticleMetadata("PHYSIOTHERAPY", (await params).slug);
}

/** /physiotherapy/<section>/<slug>. An article reached under the wrong section moves to its own address. */
export default async function PhysioArticle({ params }: P) {
  const { section, slug } = await params;
  if (!(PHYSIO_SECTIONS as readonly string[]).includes(section)) notFound();
  const actual = await knowledgeArticleSection(slug, "PHYSIOTHERAPY");
  if (actual === null) notFound();
  if (actual !== section) redirect(knowledgeHref("PHYSIOTHERAPY", slug, actual));
  return <KnowledgeArticleView system="PHYSIOTHERAPY" slug={slug} />;
}
