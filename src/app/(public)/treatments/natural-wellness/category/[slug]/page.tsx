import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeArticles, listKnowledgeCategories } from "@/lib/knowledge-data";
import { knowledgeHref } from "@/lib/knowledge-systems";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { systemChrome } from "@/components/knowledge/system-chrome";
import { wellnessIcon } from "@/components/knowledge/wellness-icons";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

async function category(slug: string) {
  return (await listKnowledgeCategories("WELLNESS")).find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata({ params }: P) {
  const [t, c] = await Promise.all([getT(), category((await params).slug)]);
  return c ? { title: t("wellness.categoryMeta", { name: c.name }), description: c.description } : {};
}

export default async function WellnessCategory({ params }: P) {
  const { slug } = await params;
  const [t, c, locale] = await Promise.all([getT(), category(slug), getLocale()]);
  if (!c) notFound();
  const [articles, countries] = await Promise.all([listKnowledgeArticles({ system: "WELLNESS", categorySlug: slug }), helpCountries(LOCALES[locale].intl)]);
  const chrome = systemChrome("WELLNESS", t);
  const Icon = wellnessIcon(c.slug);
  return (
    <div className="container-p max-w-5xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[{ name: c.name }]} />
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><Icon size={24} /></span>
        <h1 className="text-4xl font-semibold">{c.name}</h1>
      </div>
      <p className="mt-3 max-w-3xl text-lg text-charcoal-700">{c.description}</p>
      <div className="mt-4"><SafetyBanner t={t} number={countries.find((x) => x.code === "IN")?.emergency ?? "112"} textKey="wellness.safetyBanner" /></div>
      {articles.length === 0 ? <p className="mt-8 italic text-charcoal-600" data-testid="category-empty">{t("wellness.comingSoon")}</p> : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2" data-testid="category-articles">
          {articles.map((a) => (
            <li key={a.id}>
              <Link href={knowledgeHref("WELLNESS", a.slug)} className="card block h-full hover:border-forest-300">
                <div className="text-lg font-semibold text-forest-900">{a.title}</div>
                <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
                <span className="mt-2 inline-block text-sm font-medium text-forest-700 underline">{t("wellness.readArticle")}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href={knowledgeHref("WELLNESS")} className="btn-outline mt-8">{t("wellness.backToTopics")}</Link>
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="WELLNESS" /></div>
    </div>
  );
}
