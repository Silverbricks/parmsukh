import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { getWithdrawnBlogPost, locateKnowledgeArticle } from "@/lib/knowledge-data";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

/** /blogs/{slug} (P5): a published blog post. Any other article reached here is sent to its own address. */
export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const found = await locateKnowledgeArticle(slug);
  if (found?.system === "BLOG") return knowledgeArticleMetadata("BLOG", slug);
  const gone = await getWithdrawnBlogPost(slug);
  return gone ? { title: (await getT())("blog.withdrawnTitle"), robots: { index: false, follow: true } } : {};
}

export default async function BlogPost({ params }: P) {
  const { slug } = await params;
  const found = await locateKnowledgeArticle(slug);
  if (!found) {
    // A withdrawn post (P5 correction and withdrawal process): say so, with the reason, instead of a bare "not found".
    const gone = await getWithdrawnBlogPost(slug);
    if (!gone) notFound();
    const [t, locale] = await Promise.all([getT(), getLocale()]);
    const date = new Intl.DateTimeFormat(LOCALES[locale].intl, { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(gone.withdrawnAt!);
    return (
      <div className="container-p max-w-3xl py-16" data-testid="blog-withdrawn">
        <h1 className="text-3xl font-semibold text-forest-900">{t("blog.withdrawnTitle")}</h1>
        <p className="mt-4 text-charcoal-700">{t("blog.withdrawnText", { title: gone.title, date })}</p>
        {gone.withdrawnNote && <p className="mt-2 text-charcoal-700">{t("blog.withdrawnReason", { reason: gone.withdrawnNote })}</p>}
        <Link href="/blogs" className="btn-primary mt-6">{t("blog.withdrawnBack")}</Link>
      </div>
    );
  }
  if (found.href !== `/blogs/${slug}`) permanentRedirect(found.href);
  return <KnowledgeArticleView system="BLOG" slug={slug} />;
}
