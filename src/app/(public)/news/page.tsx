import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { listKnowledgeArticles, listKnowledgeCategories } from "@/lib/knowledge-data";
import { BLOG_PAGE_SIZE, blogDate } from "@/lib/blog";
import { PAGE_CLASS, PageHero } from "@/components/page-hero";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { newsOpen } from "./viewer";

export const dynamic = "force-dynamic";
type SP = { category?: string; page?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const later = (Number(sp.page) || 1) > 1;
  return {
    title: t("growth.news.title"), description: t("growth.news.sub"), alternates: { canonical: "/news" },
    ...(later || sp.category ? { robots: { index: false, follow: true } } : {}),
  };
}

/**
 * Health News (Growth Centre phase 7, built switched off): short, clinically reviewed summaries of public health news.
 * Every item links to its sources (WHO, NHS, TGA, CDC, NIH or a peer-reviewed journal). Nothing is seeded: the list is
 * empty until the team writes, reviews and publishes items.
 */
export default async function News({ searchParams }: { searchParams: Promise<SP> }) {
  if (!(await newsOpen())) notFound();
  const sp = await searchParams;
  const [t, locale, cats] = await Promise.all([getT(), getLocale(), listKnowledgeCategories("NEWS")]);
  const intl = LOCALES[locale].intl;
  const category = cats.find((c) => c.slug === sp.category)?.slug;
  const items = (await listKnowledgeArticles({ system: "NEWS", categorySlug: category }))
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
  const pages = Math.max(1, Math.ceil(items.length / BLOG_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = items.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE);
  const href = (o: { category?: string; page?: number }) => {
    const qs = new URLSearchParams({ ...(o.category ? { category: o.category } : {}), ...(o.page && o.page > 1 ? { page: String(o.page) } : {}) }).toString();
    return qs ? `/news?${qs}` : "/news";
  };
  return (
    <div className={PAGE_CLASS}>
      <PageHero title={t("growth.news.title")} intro={t("growth.news.sub")} testid="news-hero" />
      <div className="mt-6 space-y-6">
        {cats.some((c) => c._count.articles > 0) && (
          <nav className="flex flex-wrap gap-2" aria-label={t("growth.news.categories")}>
            <Link href={href({})} aria-current={!category ? "page" : undefined} className={!category ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{t("growth.news.all")}</Link>
            {cats.filter((c) => c._count.articles > 0).map((c) => <Link key={c.slug} href={href({ category: c.slug })} aria-current={c.slug === category ? "page" : undefined} className={c.slug === category ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{c.name}</Link>)}
          </nav>
        )}
        {shown.length ? (
          <ul className="space-y-4" data-testid="news-list">
            {shown.map((n) => (
              <li key={n.slug} className="card" data-testid="news-item-card">
                <p className="text-xs text-charcoal-500">{n.category.name}{n.publishedAt ? ` · ${blogDate(n.publishedAt, intl)}` : ""}</p>
                <h2 className="mt-1 font-serif text-xl font-semibold"><Link href={`/news/${n.slug}`} className="hover:underline">{n.title}</Link></h2>
                <p className="mt-2 text-sm text-charcoal-600">{n.summary}</p>
              </li>
            ))}
          </ul>
        ) : <p className="card text-sm text-charcoal-600" data-testid="news-empty">{t("growth.news.empty")}</p>}
        {pages > 1 && (
          <nav className="flex items-center gap-3 text-sm" aria-label={t("growth.news.pages")}>
            {page > 1 && <Link className="btn-outline btn-sm" href={href({ category, page: page - 1 })}>{t("blog.newer")}</Link>}
            <span>{t("blog.pageOf", { page, pages })}</span>
            {page < pages && <Link className="btn-outline btn-sm" href={href({ category, page: page + 1 })}>{t("blog.older")}</Link>}
          </nav>
        )}
        <p className="text-xs text-charcoal-600" data-testid="news-sources-note">{t("growth.news.sourcesNote")}</p>
      </div>
    </div>
  );
}
