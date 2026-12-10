import Link from "next/link";
import { MessageCircleQuestion, Wrench } from "lucide-react";
import { db } from "@/lib/db";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeArticles, listKnowledgeCategories, listKnowledgeFaqs, searchKnowledge } from "@/lib/knowledge-data";
import { localizeRows } from "@/lib/content-i18n";
import { knowledgeHref } from "@/lib/knowledge-systems";
import { parseInline } from "@/lib/knowledge-markup";
import { Inl, KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { EvidenceKey } from "@/components/knowledge/evidence";
import { OtherSystems, systemChrome } from "@/components/knowledge/system-chrome";
import { wellnessIcon } from "@/components/knowledge/wellness-icons";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("wellness.metaTitle"), description: t("wellness.metaDescription") };
}

export default async function NaturalWellnessHub({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 100).trim();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [cats, articles, faqs, results, countries, entries] = await Promise.all([
    listKnowledgeCategories("WELLNESS"), listKnowledgeArticles({ system: "WELLNESS" }), listKnowledgeFaqs("WELLNESS"),
    q ? searchKnowledge(q, "WELLNESS") : null, helpCountries(LOCALES[locale].intl),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED", system: "WELLNESS" }, orderBy: { title: "asc" }, select: { id: true, slug: true, title: true, summary: true } }).then((r) => localizeRows("library", r)),
  ]);
  const chrome = systemChrome("WELLNESS", t);
  const byCat = (id: string) => articles.filter((a) => a.category.id === id);
  const emergency = countries.find((c) => c.code === "IN")?.emergency ?? "112";
  const base = knowledgeHref("WELLNESS");
  return (
    <div className="container-p max-w-6xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[]} />
      <section className="rounded-2xl bg-forest-800 px-5 py-10 text-ivory-50 sm:px-10" data-testid="wellness-hero">
        <div className="text-sm font-medium uppercase tracking-wide text-gold-300">{t("wellness.eyebrow")}</div>
        <h1 className="mt-2 text-4xl font-semibold text-ivory-50 sm:text-5xl">{t("wellness.title")}</h1>
        <p className="mt-4 max-w-3xl text-ivory-100">{t("wellness.intro")}</p>
        <p className="mt-4 font-serif text-lg italic text-gold-300">{t("wellness.guiding")}</p>
        <form action={base} method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="nw-q" className="sr-only">{t("wellness.searchLabel")}</label>
          <input id="nw-q" name="q" defaultValue={q} maxLength={100} className="input flex-1" placeholder={t("wellness.searchPlaceholder")} />
          <button className="btn bg-gold-500 font-semibold text-charcoal-900 hover:bg-gold-300" type="submit">{t("wellness.searchButton")}</button>
        </form>
      </section>

      <div className="mt-6"><SafetyBanner t={t} number={emergency} textKey="wellness.safetyBanner" /></div>

      {results && (
        <section className="mt-8" data-testid="wellness-results" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{t("wellness.resultsFor", { q })}</h2>
            <Link href={base} className="text-sm text-forest-700 underline">{t("wellness.clearSearch")}</Link>
          </div>
          {results.articles.length + results.faqs.length === 0 ? <p className="mt-3 text-charcoal-700">{t("wellness.noResults", { q })}</p> : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {results.articles.map((a) => (
                <Link key={a.id} href={knowledgeHref("WELLNESS", a.slug)} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{a.category.name}</div>
                  <div className="mt-1 font-semibold text-forest-900">{a.title}</div>
                  <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
                </Link>
              ))}
              {results.faqs.map((f) => (
                <Link key={f.id} href={`${base}/faqs#faq-${f.sort}`} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{t("wellness.faqTitle")}</div>
                  <div className="mt-1 font-semibold text-forest-900">{f.question}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10" aria-labelledby="nw-topics">
        <h2 id="nw-topics" className="text-3xl font-semibold">{t("wellness.categoriesTitle")}</h2>
        <p className="mt-1 max-w-3xl text-charcoal-700">{t("wellness.categoriesText")}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="wellness-categories">
          {cats.map((c) => {
            const Icon = wellnessIcon(c.slug);
            const list = byCat(c.id);
            return (
              <article key={c.id} className="card flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><Icon size={20} /></span>
                  <h3 className="text-lg font-semibold text-forest-900"><Link href={`${base}/categories/${c.slug}`} className="hover:underline">{c.name}</Link></h3>
                </div>
                <p className="mt-2 text-sm text-charcoal-700">{c.description}</p>
                {list.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-sm">
                    {list.slice(0, 4).map((a) => <li key={a.id}><Link href={knowledgeHref("WELLNESS", a.slug)} className="text-forest-700 underline-offset-2 hover:underline">{a.title}</Link></li>)}
                  </ul>
                ) : <p className="mt-3 text-xs italic text-charcoal-600">{t("wellness.comingSoon")}</p>}
                <div className="mt-auto pt-3 text-xs text-charcoal-600">{t("wellness.articles", { n: list.length })}</div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="card bg-forest-50">
          <h2 className="flex items-center gap-2 text-2xl font-semibold"><Wrench size={22} aria-hidden="true" />{t("wellness.toolsTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("wellness.toolsText")}</p>
          <Link href={`${base}/tools`} className="btn-primary mt-4">{t("wellness.toolsLink")}</Link>
        </div>
        <div className="card">
          <h2 className="flex items-center gap-2 text-2xl font-semibold"><MessageCircleQuestion size={22} aria-hidden="true" />{t("wellness.askTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("wellness.askText")}</p>
          <Link href={chrome.askHref} className="btn-outline mt-4">{t("wellness.askButton")}</Link>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="nw-evidence">
        <h2 id="nw-evidence" className="text-2xl font-semibold">{t("wellness.evidenceTitle")}</h2>
        <p className="mt-1 max-w-3xl text-charcoal-700">{t("wellness.evidenceText")}</p>
        <div className="mt-4"><EvidenceKey t={t} /></div>
      </section>

      {faqs.length > 0 && (
        <section className="mt-10" aria-labelledby="nw-faq">
          <h2 id="nw-faq" className="text-3xl font-semibold">{t("wellness.faqTitle")}</h2>
          <div className="mt-4 divide-y divide-ivory-200 rounded-xl border border-ivory-200 bg-white">
            {faqs.slice(0, 5).map((f) => (
              <details key={f.id} className="group p-4">
                <summary className="cursor-pointer list-none font-medium text-forest-900 marker:hidden">{f.question}</summary>
                <div className="mt-2 text-sm text-charcoal-700"><Inl items={parseInline(f.answer.split("\n\n")[0])} /></div>
              </details>
            ))}
          </div>
          <Link href={`${base}/faqs`} className="btn-outline mt-4">{t("wellness.faqLink")}</Link>
        </section>
      )}

      {entries.length > 0 && (
        <section className="mt-10" aria-labelledby="nw-entries">
          <h2 id="nw-entries" className="text-2xl font-semibold">{t("wellness.entriesTitle")}</h2>
          <p className="mt-1 text-charcoal-700">{t("wellness.entriesText")}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {entries.map((e) => (
              <Link key={e.id} href={`/library/${e.slug}`} className="card hover:border-forest-300">
                <div className="font-semibold text-forest-900">{e.title}</div>
                <p className="mt-1 line-clamp-3 text-sm text-charcoal-700">{e.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <OtherSystems t={t} />
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="WELLNESS" /></div>
    </div>
  );
}
