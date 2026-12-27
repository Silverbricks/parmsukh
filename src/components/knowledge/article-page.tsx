import { LinkedPremium } from "@/components/health-library/linked-premium";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { getKnowledgeArticle, helpCountries, listKnowledgeArticles } from "@/lib/knowledge-data";
import { outline, parseBody } from "@/lib/knowledge-markup";
import { referenceList } from "@/lib/knowledge";
import { ArticleBody, KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner, jsonLdScript } from "@/components/knowledge/chrome";
import { EnglishOnlyNote } from "@/components/english-only";
import { mediaPicture } from "@/lib/media";
import { mediaPath } from "@/lib/media-rules";
import { PrintButton } from "@/components/print-button";
import { articleHref, isPrivateSystem, knowledgeCategoryHref, parseFacts, type KnowledgeSystem } from "@/lib/knowledge-systems";
import { localEmergency, systemChrome, PrivateHelpCard } from "./system-chrome";
import { readingMinutes, shareLinks, tagList } from "@/lib/blog";
import { BlogViewBeacon } from "@/components/blog-view-beacon";
import { NewsletterBox } from "@/components/newsletter-box";
import { getSiteSettings } from "@/lib/site-settings";

/** Metadata for an article page of any knowledge system. */
export async function knowledgeArticleMetadata(system: KnowledgeSystem, slug: string): Promise<Metadata> {
  const a = await getKnowledgeArticle(slug, system);
  if (!a) return {};
  const description = a.seoDescription || a.summary.slice(0, 160);
  if (system === "BLOG") {
    // Blog posts (P5): canonical address, Open Graph article data with dates, author, section, tags and picture.
    const picture = await mediaPicture(a.imageName);
    const url = articleHref(system, a);
    return {
      title: a.seoTitle || a.title, description, alternates: { canonical: url },
      openGraph: {
        type: "article", title: a.seoTitle || a.title, description, url, publishedTime: a.publishedAt?.toISOString(), modifiedTime: (a.modifiedAt ?? a.publishedAt)?.toISOString(),
        authors: a.authorName ? [a.authorName] : undefined, section: a.category.name, tags: tagList(a.tags),
        ...(picture ? { images: [{ url: `${mediaPath(picture.id)}?v=${picture.version}`, alt: a.imageAlt || picture.alt }] } : {}),
      },
      twitter: { card: picture ? "summary_large_image" : "summary", title: a.seoTitle || a.title, description },
    };
  }
  // SEO fields (Sexual Health SRS §10.1, available to every system): Open Graph wording, keywords and "noindex".
  const keywords = [a.focusKeyword, ...a.keywords.split(/[\n,]/)].map((k) => k.trim()).filter(Boolean);
  return {
    title: a.seoTitle || a.title, description,
    ...(keywords.length ? { keywords } : {}),
    ...(a.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "article", title: a.ogTitle || a.seoTitle || a.title, description: a.ogDescription || description, url: articleHref(system, a) },
  };
}

/** "Also known as" names of an article (one per line or comma-separated). */
export const aliasList = (s: string | null | undefined) => (s ?? "").split(/[\n,]/).map((x) => x.trim()).filter(Boolean);

/** Article page shared by every knowledge system (Homoeopathy Knowledge Centre, Natural Wellness, …). */
export async function KnowledgeArticleView({ system, slug }: { system: KnowledgeSystem; slug: string }) {
  const [t, a, locale] = await Promise.all([getT(), getKnowledgeArticle(slug, system), getLocale()]);
  if (!a) notFound();
  const intl = LOCALES[locale].intl;
  const picture = await mediaPicture(a.imageName);
  const chrome = systemChrome(system, t);
  // Men's Health: "Request confidential help" starts with this page's concern already chosen.
  const askHref = (system === "MENS_HEALTH" || system === "SEXUAL_HEALTH") ? `${chrome.askHref}?concern=${a.slug}` : chrome.askHref;
  const [countries, all, site] = await Promise.all([helpCountries(intl), listKnowledgeArticles({ system }), getSiteSettings()]);
  const blocks = parseBody(a.body);
  const toc = outline(blocks);
  const relatedSlugs = a.related.split(",").map((s) => s.trim()).filter(Boolean);
  const related = [...relatedSlugs.map((s) => all.find((x) => x.slug === s)), ...all.filter((x) => x.category.id === a.category.id && x.slug !== a.slug && !relatedSlugs.includes(x.slug))]
    .filter((x): x is (typeof all)[number] => !!x && x.slug !== a.slug).slice(0, 4);
  const refs = referenceList(a.references);
  const date = (d: Date | null) => (d ? new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(d) : null);
  const base = siteUrl();
  const emergency = localEmergency(t);
  const facts = parseFacts(a.facts ?? "");
  const blog = system === "BLOG";
  const modified = blog ? a.modifiedAt ?? a.publishedAt ?? a.updatedAt : a.updatedAt;
  const pageUrl = `${base}${articleHref(system, a)}`;
  const tags = blog ? tagList(a.tags) : [];
  const jsonLd = blog ? {
    // Blog posts: Article structured data (BlogPosting) with the named author and the clinical reviewer.
    "@context": "https://schema.org", "@type": "BlogPosting", headline: a.title, description: a.seoDescription || a.summary,
    url: pageUrl, mainEntityOfPage: pageUrl, inLanguage: LOCALES[a.translated ? locale : "en"].hreflang,
    datePublished: a.publishedAt?.toISOString(), dateModified: modified.toISOString(), articleSection: a.category.name,
    ...(tags.length ? { keywords: tags.join(", ") } : {}), wordCount: a.body.split(/\s+/).filter(Boolean).length,
    ...(picture ? { image: `${base}${mediaPath(picture.id)}?v=${picture.version}` } : {}),
    author: a.authorName ? { "@type": "Person", name: a.authorName } : { "@type": "Organization", name: "PARMSUKH Natural Cure Centre" },
    ...(a.reviewerName ? { reviewedBy: { "@type": "Person", name: a.reviewerName } } : {}),
    publisher: { "@type": "Organization", name: "PARMSUKH Natural Cure Centre", url: base },
    citation: refs.map((r) => r.text),
  } : {
    "@context": "https://schema.org", "@type": "MedicalWebPage", headline: a.title, name: a.title, description: a.seoDescription || a.summary,
    url: `${base}${articleHref(system, a)}`, inLanguage: LOCALES[a.translated ? locale : "en"].hreflang,
    datePublished: a.publishedAt?.toISOString(), dateModified: a.updatedAt.toISOString(), lastReviewed: a.reviewedAt?.toISOString(),
    author: { "@type": "Organization", name: "PARMSUKH Natural Cure Centre" },
    ...(a.reviewerName ? { reviewedBy: { "@type": "Person", name: a.reviewerName } } : {}),
    publisher: { "@type": "Organization", name: "PARMSUKH Natural Cure Centre", url: base },
    citation: refs.map((r) => r.text),
  };

  return (
    <div className="container-p max-w-6xl py-8">
      {jsonLdScript(jsonLd)}
      <Breadcrumbs t={t} base={base} root={chrome.root} items={[{ name: a.category.name, href: knowledgeCategoryHref(system, a.category.slug, a.category.section) }, { name: a.title }]} />
      <div className="grid gap-8 lg:grid-cols-[1fr_17rem]">
        <article className="min-w-0" data-testid="knowledge-article">
          <EnglishOnlyNote translated={a.translated} />
          <div className="text-sm font-medium uppercase tracking-wide text-gold-600">{a.category.name}</div>
          <h1 className="mt-1 text-4xl font-semibold text-forest-900">{a.title}</h1>
          <p className="mt-3 text-lg text-charcoal-700">{a.summary}</p>
          {aliasList(a.aliases).length > 0 && <p className="mt-2 text-sm text-charcoal-600" data-testid="also-known-as"><span className="font-medium">{t("mens.sh.alsoKnownAs")}:</span> {aliasList(a.aliases).join(" · ")}</p>}
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-charcoal-600" data-testid="article-meta">
            <div><dt className="inline">{t("knowledge.article.writtenBy")}: </dt><dd className="inline font-medium">{a.authorName || "PARMSUKH"}</dd></div>
            <div><dt className="inline">{t("knowledge.article.reviewedBy")}: </dt><dd className="inline font-medium">{a.reviewerName || t("knowledge.article.notReviewed")}</dd></div>
            {a.publishedAt && <div><dt className="inline">{t("knowledge.article.published")}: </dt><dd className="inline">{date(a.publishedAt)}</dd></div>}
            <div><dt className="inline">{t("knowledge.article.updated")}: </dt><dd className="inline">{date(modified)}</dd></div>
            {/* Growth Centre phase 3: reading time on every article, not only blog posts. */}
            <div data-testid={blog ? "blog-reading-time" : "reading-time"}>{t("blog.minutes", { n: readingMinutes(a.body) })}</div>
            {a.reviewDue && <div><dt className="inline">{t("knowledge.article.nextReview")}: </dt><dd className="inline">{date(new Date(`${a.reviewDue}T12:00:00Z`))}</dd></div>}
          </dl>
          <div className="mt-4"><SafetyBanner t={t} number={emergency} textKey={chrome.safetyKey} /></div>
          {blog && a.correctionNote && (
            <aside className="mt-4 rounded-xl border border-gold-300 bg-gold-50 p-4 text-sm" data-testid="blog-correction" aria-label={t("blog.correction")}>
              <b>{t("blog.correction")}</b>{a.modifiedAt && <> · {t("blog.correctionOn", { date: date(a.modifiedAt) ?? "" })}</>}
              <p className="mt-1 whitespace-pre-line">{a.correctionNote}</p>
            </aside>
          )}
          {picture && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`${mediaPath(picture.id)}?v=${picture.version}`} alt={a.imageAlt} className="mt-6 w-full rounded-xl object-cover" loading="lazy" />
          )}
          {toc.length > 2 && (
            <nav aria-label={t("knowledge.article.onThisPage")} className="no-print mt-6 rounded-xl border border-ivory-200 bg-ivory-50 p-4 lg:hidden">
              <div className="font-semibold">{t("knowledge.article.onThisPage")}</div>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-forest-700 hover:underline">{h.text}</a></li>)}</ol>
            </nav>
          )}
          {facts.length > 0 && (
            <section className="mt-6 rounded-xl border border-forest-200 bg-forest-50 p-4" aria-labelledby="at-a-glance" data-testid="at-a-glance">
              <h2 id="at-a-glance" className="font-semibold text-forest-900">{t("knowledge.article.atAGlance")}</h2>
              <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                {facts.map((f, i) => f.label ? <div key={i} className="contents"><dt className="font-medium text-charcoal-800">{f.label}</dt><dd className="text-charcoal-700">{f.value}</dd></div> : <dd key={i} className="sm:col-span-2">{f.value}</dd>)}
              </dl>
            </section>
          )}
          <div className="mt-6"><ArticleBody blocks={blocks} t={t} countries={countries} /></div>
          {system === "SEXUAL_HEALTH" && <LinkedPremium href={articleHref(system, a)} />}

          {refs.length > 0 && (
            <section className="mt-10" aria-labelledby="refs">
              <h2 id="refs" className="text-xl font-semibold">{t("knowledge.article.references")}</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-charcoal-700" data-testid="references">
                {refs.map((r, i) => <li key={i} className="break-words">{r.text}{r.url && <> <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-forest-700 underline">{r.url}</a></>}</li>)}
              </ol>
            </section>
          )}
          {blog && tags.length > 0 && (
            <nav className="no-print mt-8 flex flex-wrap items-center gap-2 text-sm" aria-label={t("blog.tags")} data-testid="blog-tags">
              <span className="font-medium">{t("blog.tags")}:</span>
              {tags.map((x) => <Link key={x} href={`/blogs?tag=${encodeURIComponent(x)}`} className="rounded-full bg-ivory-100 px-3 py-1 text-forest-800 hover:underline">{x}</Link>)}
            </nav>
          )}
          {blog && <BlogViewBeacon slug={a.slug} />}
          {/* Growth Centre phase 5: plain share links (no outside scripts) on every article, except sexual and men's
              health pages, where sharing could reveal what someone is reading. */}
          {!isPrivateSystem(system) && (
            <div className="no-print mt-6" data-testid={blog ? "blog-share" : "article-share"}>
              <div className="text-sm font-medium">{t(blog ? "blog.share" : "growth.share.page")}</div>
              <ul className="mt-2 flex flex-wrap gap-2">
                {shareLinks(pageUrl, a.title).map((l) => <li key={l.key}><a href={l.href} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">{t(`blog.shareTo.${l.key}`)}</a></li>)}
              </ul>
            </div>
          )}
          {/* Growth Centre phase 4: newsletter box when switched on; never on sexual or men's health pages. */}
          {site.newsletterOnArticles && !isPrivateSystem(system) && <NewsletterBox t={t} />}
          <div className="no-print mt-8 flex flex-wrap gap-2">
            <PrintButton label={t("knowledge.article.print")} />
            <Link href={askHref} className="btn-outline">{t("knowledge.article.ask")}</Link>
            <Link href="/contact" className="btn-primary">{t("knowledge.article.contact")}</Link>
          </div>
          <div className="mt-8"><KnowledgeDisclaimer t={t} system={system} /></div>
          {(system === "MENS_HEALTH" || system === "SEXUAL_HEALTH") ? <PrivateHelpCard t={t} concern={a.slug} /> : chrome.otherSystems}
        </article>

        <aside className="no-print space-y-6 lg:sticky lg:top-24 lg:self-start">
          {toc.length > 2 && (
            <nav aria-label={t("knowledge.article.onThisPage")} className="hidden rounded-xl border border-ivory-200 bg-white p-4 lg:block">
              <div className="font-semibold">{t("knowledge.article.onThisPage")}</div>
              <ol className="mt-2 space-y-1 text-sm">{toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-forest-700 hover:underline">{h.text}</a></li>)}</ol>
            </nav>
          )}
          {related.length > 0 && (
            <section className="rounded-xl border border-ivory-200 bg-white p-4" data-testid="related">
              <h2 className="font-semibold">{t("knowledge.article.related")}</h2>
              <ul className="mt-2 space-y-3">
                {related.map((r) => (
                  <li key={r.id}><Link href={articleHref(system, r)} className="block text-sm font-medium text-forest-700 hover:underline">{r.title}</Link>
                    <p className="text-xs text-charcoal-600">{r.summary.length > 110 ? `${r.summary.slice(0, 110)}…` : r.summary}</p></li>
                ))}
              </ul>
            </section>
          )}
          <div className="rounded-xl bg-forest-50 p-4 text-sm">
            <div className="font-semibold text-forest-900">{t("knowledge.hub.askTitle")}</div>
            <p className="mt-1 text-charcoal-700">{t("knowledge.hub.askText")}</p>
            <Link href={askHref} className="btn-primary mt-3">{t("knowledge.hub.askButton")}</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
