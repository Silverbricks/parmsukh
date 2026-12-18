import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { listKnowledgeArticles, listKnowledgeCategories } from "@/lib/knowledge-data";
import { mediaPath } from "@/lib/media-rules";
import { fmtDate } from "@/lib/format";
import { BLOG_PAGE_SIZE, matchesSearch, readingMinutes, tagList } from "@/lib/blog";
import { PageHero } from "@/components/page-hero";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
type SP = { category?: string; page?: string; q?: string; tag?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const [t, sp] = await Promise.all([getT(), searchParams]);
  // Search results and later pages are not indexed separately; the canonical address is the list itself.
  const noindex = !!(sp.q || sp.tag || (Number(sp.page) || 1) > 1);
  return {
    title: t("blog.title"), description: t("blog.sub"), alternates: { canonical: sp.category && !noindex ? `/blogs?category=${encodeURIComponent(sp.category)}` : "/blogs" },
    openGraph: { type: "website", title: t("blog.title"), description: t("blog.sub"), url: "/blogs" },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/**
 * P5 (18 Dec 2026): published blog posts, newest first, with search, categories, tags and featured posts. Every post
 * passed the editorial and the clinical review before an administrator published it.
 */
export default async function Blogs({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [t, locale, cats] = await Promise.all([getT(), getLocale(), listKnowledgeCategories("BLOG")]);
  const intl = LOCALES[locale].intl;
  const category = cats.find((c) => c.slug === sp.category)?.slug;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const tag = (sp.tag ?? "").trim().toLowerCase().slice(0, 30);
  const all = (await listKnowledgeArticles({ system: "BLOG", categorySlug: category }))
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
  const posts = all.filter((p) => matchesSearch(p, q) && (!tag || tagList(p.tags).includes(tag)));
  const filtering = !!(category || q || tag);
  const page0 = Math.max(1, Number(sp.page) || 1);
  const featured = !filtering && page0 === 1 ? posts.filter((p) => p.featured).slice(0, 3) : [];
  const rest = posts.filter((p) => !featured.includes(p));
  const pages = Math.max(1, Math.ceil(rest.length / BLOG_PAGE_SIZE));
  const page = Math.min(pages, page0);
  const shown = rest.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE);
  const pics = new Map((await db.mediaAsset.findMany({ where: { id: { in: [...shown, ...featured].map((p) => p.imageName).filter(Boolean) as string[] } }, select: { id: true, version: true } })).map((m) => [m.id, m.version]));
  const href = (o: { category?: string; page?: number }) => {
    const qs = new URLSearchParams({ ...(o.category ? { category: o.category } : {}), ...(q ? { q } : {}), ...(tag ? { tag } : {}), ...(o.page && o.page > 1 ? { page: String(o.page) } : {}) }).toString();
    return qs ? `/blogs?${qs}` : "/blogs";
  };
  const card = (p: (typeof posts)[number], big = false) => (
    <li key={p.slug} className={`card flex flex-col ${big ? "border-gold-300" : ""}`} data-testid={big ? "blog-featured-post" : "blog-post-card"}>
      {p.imageName && pics.has(p.imageName) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`${mediaPath(p.imageName)}?v=${pics.get(p.imageName)}`} alt={p.imageAlt} width={640} height={352} className="mb-3 h-44 w-full rounded-lg object-cover" loading="lazy" decoding="async" />
      )}
      <p className="text-xs text-charcoal-500">{p.category.name}{p.publishedAt ? ` · ${fmtDate(p.publishedAt, intl)}` : ""} · {t("blog.minutes", { n: readingMinutes(p.body) })}</p>
      <h3 className="mt-1 font-serif text-xl font-semibold"><Link href={`/blogs/${p.slug}`} className="hover:underline">{p.title}</Link></h3>
      <p className="mt-2 flex-1 text-sm text-charcoal-600">{p.summary}</p>
      <Link href={`/blogs/${p.slug}`} className="mt-3 text-sm font-semibold text-forest-700 hover:underline" aria-label={`${t("blog.readMore")}: ${p.title}`}>{t("blog.readMore")}</Link>
    </li>
  );
  return (
    <>
      <PageHero title={t("blog.title")} intro={t("blog.sub")} testid="blog-hero" />
      <div className="container-p space-y-6 py-10">
        <form action="/blogs" method="get" role="search" className="flex flex-wrap items-end gap-2" data-testid="blog-search">
          {category && <input type="hidden" name="category" value={category} />}
          <label className="flex-1 min-w-[14rem]"><span className="label">{t("blog.search")}</span><input className="input" type="search" name="q" defaultValue={q} maxLength={80} /></label>
          <button className="btn-primary" type="submit">{t("blog.searchButton")}</button>
          {(q || tag) && <Link className="btn-outline" href={href({ category })}>{t("blog.clear")}</Link>}
        </form>
        {cats.some((c) => c._count.articles > 0) && (
          <nav className="flex flex-wrap gap-2" aria-label={t("blog.categories")} data-testid="blog-categories">
            <Link href={href({})} aria-current={!category ? "page" : undefined} className={!category ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{t("blog.allCategories")}</Link>
            {cats.filter((c) => c._count.articles > 0).map((c) => <Link key={c.slug} href={href({ category: c.slug })} aria-current={c.slug === category ? "page" : undefined} className={c.slug === category ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{c.name}</Link>)}
          </nav>
        )}
        {tag && <p className="text-sm" data-testid="blog-tag-filter">{t("blog.taggedWith", { tag })}</p>}
        {featured.length > 0 && (
          <section aria-labelledby="blog-featured">
            <h2 id="blog-featured" className="section-title mb-3">{t("blog.featured")}</h2>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{featured.map((p) => card(p, true))}</ul>
          </section>
        )}
        {shown.length ? (
          <section aria-labelledby="blog-latest">
            <h2 id="blog-latest" className="section-title mb-3">{filtering ? t("blog.results", { n: posts.length }) : t("blog.latest")}</h2>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="blog-list">{shown.map((p) => card(p))}</ul>
          </section>
        ) : !featured.length && <p className="card text-sm text-charcoal-600" data-testid="blog-empty">{filtering ? t("blog.noResults") : t("blog.empty")}</p>}
        {pages > 1 && (
          <nav className="flex items-center gap-3 text-sm" aria-label={t("blog.pages")}>
            {page > 1 && <Link className="btn-outline btn-sm" href={href({ category, page: page - 1 })}>{t("blog.newer")}</Link>}
            <span>{t("blog.pageOf", { page, pages })}</span>
            {page < pages && <Link className="btn-outline btn-sm" href={href({ category, page: page + 1 })}>{t("blog.older")}</Link>}
          </nav>
        )}
      </div>
    </>
  );
}
