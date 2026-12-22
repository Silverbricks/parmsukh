import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getT } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { listKnowledgeArticles, listKnowledgeCategories, listKnowledgeFaqs } from "@/lib/knowledge-data";
import { articleHref, knowledgeCategoryHref, parseFacts } from "@/lib/knowledge-systems";
import { shCategorySlug } from "@/lib/url-map";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner, jsonLdScript } from "@/components/knowledge/chrome";
import { PrivateHelpCard, localEmergency, systemChrome } from "@/components/knowledge/system-chrome";
import { aliasList } from "@/components/knowledge/article-page";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ category: string }>; searchParams: Promise<{ q?: string }> };

/** The address carries the topic ("mens-health"); the CMS category slug has the "sh-" prefix. One address per page. */
async function category(topic: string) {
  if (topic.startsWith("sh-")) return null;
  return (await listKnowledgeCategories("SEXUAL_HEALTH")).find((c) => c.slug === shCategorySlug(topic)) ?? null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [t, c] = await Promise.all([getT(), category((await params).category)]);
  if (!c) return {};
  // A category's own SEO title and description (SRS 10.1), otherwise its name and description.
  const seo = await db.knowledgeCategory.findUnique({ where: { slug: c.slug }, select: { seoTitle: true, seoDescription: true } });
  const title = seo?.seoTitle || t("mens.sh.categoryMeta", { name: c.name });
  const description = seo?.seoDescription || c.description;
  return { title, description, alternates: { canonical: knowledgeCategoryHref("SEXUAL_HEALTH", c.slug) }, openGraph: { title, description, type: "website" } };
}

/** A Sexual Health topic (SRS §2.1): introduction, search, its conditions (including those also filed here), FAQs. */
export default async function SexualHealthCategory({ params, searchParams }: P) {
  const [{ category: topic }, sp] = await Promise.all([params, searchParams]);
  const q = (sp.q ?? "").slice(0, 60).trim().toLocaleLowerCase();
  const [t, c] = await Promise.all([getT(), category(topic)]);
  if (!c) notFound();
  const [all, faqs, cats] = await Promise.all([
    listKnowledgeArticles({ system: "SEXUAL_HEALTH", categorySlug: c.slug }), listKnowledgeFaqs("SEXUAL_HEALTH"), listKnowledgeCategories("SEXUAL_HEALTH"),
  ]);
  const sorted = [...all].sort((x, y) => x.title.localeCompare(y.title, "en", { sensitivity: "base" }));
  const articles = q ? sorted.filter((a) => `${a.title} ${a.aliases ?? ""} ${a.summary}`.toLocaleLowerCase().includes(q)) : sorted;
  const topicFaqs = faqs.filter((f) => f.category?.slug === c.slug);
  const chrome = systemChrome("SEXUAL_HEALTH", t);
  const signs = (facts: string | null) => parseFacts(facts ?? "").find((f) => /^common signs$/i.test(f.label))?.value;
  const base = siteUrl();
  return (
    <div className="container-p max-w-5xl py-8">
      {jsonLdScript({ "@context": "https://schema.org", "@type": "CollectionPage", name: c.name, description: c.description, url: `${base}${knowledgeCategoryHref("SEXUAL_HEALTH", c.slug)}`, hasPart: all.map((a) => ({ "@type": "MedicalWebPage", name: a.title, url: `${base}${articleHref("SEXUAL_HEALTH", a)}` })) })}
      <Breadcrumbs t={t} base={base} root={chrome.root} items={[{ name: c.name }]} />
      <h1 className="text-4xl font-semibold">{c.name}</h1>
      <p className="mt-3 max-w-3xl text-lg text-charcoal-700">{c.description}</p>
      <div className="mt-4"><SafetyBanner t={t} number={localEmergency(t)} textKey="mens.safetyBanner" /></div>
      {all.length > 6 && (
        <form method="get" role="search" className="mt-6 flex max-w-md gap-2">
          <label htmlFor="cat-q" className="sr-only">{t("mens.sh.searchLabel")}</label>
          <input id="cat-q" name="q" defaultValue={sp.q ?? ""} maxLength={60} className="input flex-1" placeholder={t("mens.sh.searchLabel")} />
          <button className="btn-outline" type="submit">{t("mens.sh.searchButton")}</button>
        </form>
      )}
      {articles.length === 0 ? <p className="mt-8 italic text-charcoal-600" data-testid="category-empty">{all.length ? t("mens.sh.noResults", { q }) : t("mens.sh.empty")}</p> : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2" data-testid="category-articles">
          {articles.map((a) => (
            <li key={a.id} className="card flex h-full flex-col">
              <Link href={articleHref("SEXUAL_HEALTH", a)} className="text-lg font-semibold text-forest-900 hover:underline">{a.title}</Link>
              {a.category.slug !== c.slug && <div className="text-xs font-medium uppercase tracking-wide text-gold-600">{a.category.name}</div>}
              {aliasList(a.aliases).length > 0 && <div className="text-xs text-charcoal-600">{t("mens.sh.alsoKnownAs")}: {aliasList(a.aliases).join(" · ")}</div>}
              <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
              {signs(a.facts) && <p className="mt-2 text-xs text-charcoal-600"><span className="font-medium">{t("mens.commonSigns")}:</span> {signs(a.facts)}</p>}
              <div className="mt-auto flex flex-wrap gap-3 pt-3 text-sm">
                <Link href={articleHref("SEXUAL_HEALTH", a)} className="font-medium text-forest-700 underline">{t("mens.sh.readMore")}<span className="sr-only">: {a.title}</span></Link>
                <Link href={`/sexual-health/private-help?concern=${a.slug}`} className="font-medium text-forest-700 underline">{t("mens.requestHelp")}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {topicFaqs.length > 0 && (
        <section className="mt-10" aria-labelledby="cat-faq">
          <h2 id="cat-faq" className="text-2xl font-semibold">{t("mens.sh.faqTitle")}</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm" data-testid="category-faqs">{topicFaqs.map((f) => <li key={f.id}>{f.question}</li>)}</ul>
          <Link href="/sexual-health/faq" className="mt-3 inline-block text-sm font-medium text-forest-700 underline">{t("mens.openFaq")}</Link>
        </section>
      )}
      <nav className="mt-10" aria-label={t("mens.sh.categoriesTitle")}>
        <h2 className="text-lg font-semibold">{t("mens.sh.categoriesTitle")}</h2>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {cats.filter((x) => x.slug !== c.slug).map((x) => <li key={x.id}><Link href={knowledgeCategoryHref("SEXUAL_HEALTH", x.slug)} className="rounded-full bg-ivory-100 px-3 py-1 text-forest-800 hover:underline">{x.name}</Link></li>)}
        </ul>
      </nav>
      <Link href="/sexual-health" className="btn-outline mt-8">{t("mens.sh.backToHub")}</Link>
      <PrivateHelpCard t={t} />
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="SEXUAL_HEALTH" /></div>
    </div>
  );
}
