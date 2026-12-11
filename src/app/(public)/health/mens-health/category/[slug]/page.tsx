import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeArticles, listKnowledgeCategories } from "@/lib/knowledge-data";
import { articleHref, knowledgeCategoryHref, knowledgeHref, parseFacts } from "@/lib/knowledge-systems";
import { mensCategorySlug } from "@/lib/url-map";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { PrivateHelpCard, emergencyFor, systemChrome } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string }> };

/** The address carries the topic ("sexual"); the CMS category slug has the "mh-" prefix ("mh-sexual"). */
async function category(topic: string) {
  if (topic.startsWith("mh-")) return null; // one address per page: /category/sexual, never /category/mh-sexual
  return (await listKnowledgeCategories("MENS_HEALTH")).find((c) => c.slug === mensCategorySlug(topic)) ?? null;
}

export async function generateMetadata({ params }: P) {
  const [t, c] = await Promise.all([getT(), category((await params).slug)]);
  return c ? { title: t("mens.categoryMeta", { name: c.name }), description: c.description, alternates: { canonical: knowledgeCategoryHref("MENS_HEALTH", c.slug) } } : {};
}

/** A Men's Health category (SRS §2): its conditions, filterable by name, each with its common signs. */
export default async function MensHealthCategory({ params, searchParams }: P) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const q = (sp.q ?? "").slice(0, 60).trim().toLocaleLowerCase();
  const [t, c, locale] = await Promise.all([getT(), category(slug), getLocale()]);
  if (!c) notFound();
  const [all, countries] = await Promise.all([listKnowledgeArticles({ system: "MENS_HEALTH", categorySlug: c.slug }), helpCountries(LOCALES[locale].intl)]);
  const articles = q ? all.filter((a) => `${a.title} ${a.summary}`.toLocaleLowerCase().includes(q)) : all;
  const chrome = systemChrome("MENS_HEALTH", t);
  const signs = (facts: string | null) => parseFacts(facts ?? "").find((f) => /^common signs$/i.test(f.label))?.value;
  return (
    <div className="container-p max-w-5xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[{ name: c.name }]} />
      <h1 className="text-4xl font-semibold">{c.name}</h1>
      <p className="mt-3 max-w-3xl text-lg text-charcoal-700">{c.description}</p>
      <div className="mt-4"><SafetyBanner t={t} number={emergencyFor("MENS_HEALTH", countries, t)} textKey="mens.safetyBanner" /></div>
      {all.length > 6 && (
        <form method="get" role="search" className="mt-6 flex max-w-md gap-2">
          <label htmlFor="cat-q" className="sr-only">{t("mens.filterLabel")}</label>
          <input id="cat-q" name="q" defaultValue={sp.q ?? ""} maxLength={60} className="input flex-1" placeholder={t("mens.filterLabel")} />
          <button className="btn-outline" type="submit">{t("mens.searchButton")}</button>
        </form>
      )}
      {articles.length === 0 ? <p className="mt-8 italic text-charcoal-600" data-testid="category-empty">{all.length ? t("mens.noResults", { q }) : t("mens.comingSoon")}</p> : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2" data-testid="category-articles">
          {articles.map((a) => (
            <li key={a.id} className="card flex h-full flex-col">
              <Link href={articleHref("MENS_HEALTH", a)} className="text-lg font-semibold text-forest-900 hover:underline">{a.title}</Link>
              <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
              {signs(a.facts) && <p className="mt-2 text-xs text-charcoal-600"><span className="font-medium">{t("mens.commonSigns")}:</span> {signs(a.facts)}</p>}
              <div className="mt-auto flex flex-wrap gap-3 pt-3 text-sm">
                <Link href={articleHref("MENS_HEALTH", a)} className="font-medium text-forest-700 underline">{t("mens.readMore")}</Link>
                <Link href={`/health/mens-health/private-help?concern=${a.slug}`} className="font-medium text-forest-700 underline">{t("mens.requestHelp")}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link href={knowledgeHref("MENS_HEALTH")} className="btn-outline mt-8">{t("mens.backToHub")}</Link>
      <PrivateHelpCard t={t} />
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="MENS_HEALTH" /></div>
    </div>
  );
}
