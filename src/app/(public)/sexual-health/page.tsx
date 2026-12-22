import Link from "next/link";
import { EyeOff, HeartPulse, Lock, ShieldCheck } from "lucide-react";
import { getT } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { listKnowledgeArticles, listKnowledgeCategories, listKnowledgeFaqs, searchKnowledge } from "@/lib/knowledge-data";
import { articleHref, knowledgeCategoryHref, parseFacts } from "@/lib/knowledge-systems";
import { SH_FILTERS, shFilterMatches, type ShFilter, isShFilter } from "@/lib/sexual-health";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner, jsonLdScript } from "@/components/knowledge/chrome";
import { localEmergency, systemChrome } from "@/components/knowledge/system-chrome";
import { aliasList } from "@/components/knowledge/article-page";
import { Banners } from "@/components/banners";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("mens.sh.metaTitle"), description: t("mens.sh.metaDescription"), alternates: { canonical: "/sexual-health" } };
}

/** Shown as "Common concerns" when published (SRS 8.1 "featured health conditions"), in this order. */
const COMMON = ["erectile-dysfunction", "premature-ejaculation", "low-libido", "vaginal-dryness", "dyspareunia", "male-infertility", "polycystic-ovary-syndrome", "chlamydia"];

type P = { searchParams: Promise<{ q?: string; show?: string }> };

/**
 * Sexual Health & Reproductive Wellness hub (owner SRS v1.0 §8.1): hero and search, topic cards, filters, common
 * concerns, latest guides, an A–Z of every published page with its other names, private help, emergency signs,
 * FAQs and the medical disclaimer. Only published (reviewed) pages ever appear.
 */
export default async function SexualHealthHub({ searchParams }: P) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 100).trim();
  const show: ShFilter | null = isShFilter(sp.show) ? sp.show : null;
  const t = await getT();
  const [cats, articles, faqs, results] = await Promise.all([
    listKnowledgeCategories("SEXUAL_HEALTH"), listKnowledgeArticles({ system: "SEXUAL_HEALTH" }), listKnowledgeFaqs("SEXUAL_HEALTH"),
    q ? searchKnowledge(q, "SEXUAL_HEALTH") : null,
  ]);
  const chrome = systemChrome("SEXUAL_HEALTH", t);
  const emergency = localEmergency(t);
  const slugsOf = (a: (typeof articles)[number]) => [a.category.slug, ...a.extraCategories.map((e) => e.category.slug)];
  const count = (slug: string) => articles.filter((a) => slugsOf(a).includes(slug)).length;
  const visible = show ? articles.filter((a) => shFilterMatches(show, slugsOf(a))) : articles;
  const common = COMMON.map((s) => visible.find((a) => a.slug === s)).filter((a): a is (typeof articles)[number] => !!a);
  const latest = [...visible].filter((a) => a.publishedAt).sort((x, y) => +y.publishedAt! - +x.publishedAt!).slice(0, 4);
  const signs = (facts: string | null) => parseFacts(facts ?? "").find((f) => /^common signs$/i.test(f.label))?.value;
  // A–Z: every published page, and each of its other names pointing to it (SRS 8.3 alphabetical browsing, synonyms).
  const az = [
    ...visible.map((a) => ({ key: `${a.slug}`, name: a.title, href: articleHref("SEXUAL_HEALTH", a), see: null as string | null })),
    ...visible.flatMap((a) => aliasList(a.aliases).map((n) => ({ key: `${a.slug}:${n}`, name: n, href: articleHref("SEXUAL_HEALTH", a), see: a.title }))),
  ].sort((x, y) => x.name.localeCompare(y.name, "en", { sensitivity: "base" }));
  const letters = [...new Set(az.map((e) => e.name[0].toLocaleUpperCase()))];
  const base = siteUrl();
  const filterHref = (f: ShFilter | null) => (f ? `/sexual-health?show=${f}#browse` : "/sexual-health#browse");
  return (
    <div className="container-p max-w-6xl py-8">
      {jsonLdScript({ "@context": "https://schema.org", "@type": "MedicalWebPage", name: t("mens.sh.title"), description: t("mens.sh.metaDescription"), url: `${base}/sexual-health`, audience: { "@type": "Patient" }, publisher: { "@type": "Organization", name: "PARMSUKH Natural Cure Centre", url: base } })}
      <Breadcrumbs t={t} base={base} root={chrome.root} items={[]} />
      <section className="rounded-2xl bg-forest-800 px-5 py-10 text-ivory-50 sm:px-10" data-testid="sh-hero">
        <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-gold-300"><Lock size={16} aria-hidden="true" /> {t("mens.sh.eyebrow")}</div>
        <h1 className="mt-2 text-4xl font-semibold text-ivory-50 sm:text-5xl">{t("mens.sh.heroTitle")}</h1>
        <p className="mt-4 max-w-3xl text-ivory-100">{t("mens.sh.heroText")}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href="#categories" className="btn bg-gold-500 font-semibold text-charcoal-900 hover:bg-gold-300">{t("mens.sh.explore")}</a>
          <Link href="/sexual-health/private-help" className="btn border border-ivory-200 text-ivory-50 hover:bg-forest-700">{t("mens.sh.privateButton")}</Link>
        </div>
        <form action="/sexual-health" method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="sh-q" className="sr-only">{t("mens.sh.searchLabel")}</label>
          <input id="sh-q" name="q" defaultValue={q} maxLength={100} className="input flex-1" placeholder={t("mens.sh.searchPlaceholder")} />
          <button className="btn bg-ivory-50 font-semibold text-forest-900 hover:bg-ivory-200" type="submit">{t("mens.sh.searchButton")}</button>
        </form>
      </section>

      <div className="mt-6"><SafetyBanner t={t} number={emergency} textKey="mens.safetyBanner" /></div>
      <div className="mt-6"><Banners placement="mens-health" /></div>

      {results && (
        <section className="mt-8" data-testid="sh-results" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{t("mens.sh.resultsFor", { q })}</h2>
            <Link href="/sexual-health" className="text-sm text-forest-700 underline">{t("mens.sh.clearSearch")}</Link>
          </div>
          {results.articles.length === 0 ? <p className="mt-3 text-charcoal-700" data-testid="sh-no-results">{t("mens.sh.noResults", { q })}</p> : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {results.articles.map((a) => (
                <li key={a.id}><Link href={articleHref("SEXUAL_HEALTH", a)} className="card block h-full hover:border-forest-300">
                  <div className="font-semibold text-forest-900">{a.title}</div>
                  {aliasList(a.aliases).length > 0 && <div className="text-xs text-charcoal-600">{t("mens.sh.alsoKnownAs")}: {aliasList(a.aliases).join(" · ")}</div>}
                  <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section id="categories" className="mt-10 scroll-mt-24" aria-labelledby="sh-cats">
        <h2 id="sh-cats" className="text-3xl font-semibold">{t("mens.sh.categoriesTitle")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-testid="sh-categories">
          {cats.map((c) => (
            <li key={c.id}>
              <Link href={knowledgeCategoryHref("SEXUAL_HEALTH", c.slug)} className="card block h-full hover:border-forest-300">
                <div className="text-lg font-semibold text-forest-900">{c.name}</div>
                <p className="mt-1 text-sm text-charcoal-700">{c.description}</p>
                <p className="mt-2 text-xs text-charcoal-500">{count(c.slug) ? t("mens.sh.pages", { n: count(c.slug) }) : t("mens.sh.inReview")}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="browse" className="mt-10 scroll-mt-24" aria-labelledby="sh-browse">
        <h2 id="sh-browse" className="sr-only">{t("mens.sh.filterTitle")}</h2>
        <nav aria-label={t("mens.sh.filterTitle")} className="flex flex-wrap items-center gap-2 text-sm" data-testid="sh-filters">
          <span className="font-medium">{t("mens.sh.filterTitle")}:</span>
          <Link href={filterHref(null)} aria-current={show ? undefined : "page"} className={`rounded-full px-3 py-1 ${show ? "bg-ivory-100 text-forest-800" : "bg-forest-700 text-ivory-50"}`}>{t("mens.sh.filterAll")}</Link>
          {SH_FILTERS.map((f) => <Link key={f} href={filterHref(f)} aria-current={show === f ? "page" : undefined} className={`rounded-full px-3 py-1 ${show === f ? "bg-forest-700 text-ivory-50" : "bg-ivory-100 text-forest-800"}`}>{t(`mens.sh.filter.${f}`)}</Link>)}
        </nav>
      </section>

      {common.length > 0 && (
        <section className="mt-8" aria-labelledby="sh-common">
          <h2 id="sh-common" className="text-3xl font-semibold">{t("mens.sh.featuredTitle")}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4" data-testid="sh-common">
            {common.map((a) => (
              <li key={a.id} className="card flex h-full flex-col">
                <HeartPulse className="text-forest-700" size={22} aria-hidden="true" />
                <h3 className="mt-2 text-lg font-semibold text-forest-900">{a.title}</h3>
                <div className="text-xs font-medium uppercase tracking-wide text-gold-600">{a.category.name}</div>
                <p className="mt-1 text-sm text-charcoal-700">{a.summary.length > 140 ? `${a.summary.slice(0, 140)}…` : a.summary}</p>
                {signs(a.facts) && <p className="mt-2 text-xs text-charcoal-600"><span className="font-medium">{t("mens.commonSigns")}:</span> {signs(a.facts)}</p>}
                <Link href={articleHref("SEXUAL_HEALTH", a)} className="mt-auto pt-3 text-sm font-medium text-forest-700 underline">{t("mens.sh.readMore")}<span className="sr-only">: {a.title}</span></Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {latest.length > 0 && (
        <section className="mt-10" aria-labelledby="sh-latest">
          <h2 id="sh-latest" className="text-2xl font-semibold">{t("mens.sh.latestTitle")}</h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-2" data-testid="sh-latest">
            {latest.map((a) => <li key={a.id}><Link href={articleHref("SEXUAL_HEALTH", a)} className="card block h-full hover:border-forest-300"><div className="font-semibold text-forest-900">{a.title}</div><p className="mt-1 text-sm text-charcoal-700">{a.summary}</p></Link></li>)}
          </ul>
        </section>
      )}

      <section className="mt-10" aria-labelledby="sh-az" data-testid="sh-az">
        <h2 id="sh-az" className="text-2xl font-semibold">{t("mens.sh.azTitle")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("mens.sh.azIntro")}</p>
        {az.length === 0 ? <p className="mt-3 italic text-charcoal-600" data-testid="sh-az-empty">{t("mens.sh.empty")}</p> : (
          <>
            <nav aria-label={t("mens.sh.azTitle")} className="mt-3 flex flex-wrap gap-1 text-sm">{letters.map((l) => <a key={l} href={`#az-${l}`} className="rounded bg-ivory-100 px-2 py-1 font-medium text-forest-800 hover:underline">{l}</a>)}</nav>
            <div className="mt-4 columns-1 gap-8 sm:columns-2 lg:columns-3">
              {letters.map((l) => (
                <div key={l} className="mb-4 break-inside-avoid">
                  <h3 id={`az-${l}`} className="scroll-mt-24 font-semibold text-forest-900">{l}</h3>
                  <ul className="mt-1 space-y-1 text-sm">
                    {az.filter((e) => e.name[0].toLocaleUpperCase() === l).map((e) => (
                      <li key={e.key}><Link href={e.href} className="text-forest-700 hover:underline">{e.name}</Link>{e.see && <span className="text-charcoal-500"> → {e.see}</span>}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="mt-10 grid gap-6 rounded-2xl border border-forest-200 bg-forest-50 p-6 md:grid-cols-[1fr_auto]" data-testid="sh-confidential" aria-labelledby="sh-conf">
        <div>
          <h2 id="sh-conf" className="text-2xl font-semibold text-forest-900">{t("mens.sh.confTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("mens.sh.confText")}</p>
          <ul className="mt-3 space-y-1 text-sm text-charcoal-700">
            <li className="flex gap-2"><EyeOff size={16} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("mens.conf1")}</li>
            <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("mens.conf2")}</li>
            <li className="flex gap-2"><Lock size={16} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("mens.conf3")}</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2 self-center">
          <Link href="/sexual-health/private-help" className="btn-primary">{t("mens.confButton")}</Link>
          <Link href="/appointments/book" className="btn-outline">{t("mens.help.book")}</Link>
        </div>
      </section>

      <section className="mt-10 rounded-2xl border-2 border-red-700 bg-red-50 p-5 text-red-900" data-testid="sh-red-flags" aria-labelledby="sh-red">
        <h2 id="sh-red" className="text-xl font-semibold">{t("mens.sh.redTitle")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <li key={i}>{t(`mens.sh.red.${i}`)}</li>)}</ul>
        <p className="mt-3 font-semibold">{t("mens.redCall", { number: emergency })}</p>
        <p className="mt-1 text-sm">{t("mens.notMonitored")}</p>
      </section>

      <section className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory-100 p-5">
        <div><h2 className="text-xl font-semibold">{t("mens.sh.faqTitle")}</h2><p className="text-sm text-charcoal-700">{t("mens.questions", { n: faqs.length })}</p></div>
        <Link href="/sexual-health/faq" className="btn-outline">{t("mens.openFaq")}</Link>
      </section>

      <p className="mt-8 text-sm text-charcoal-600" data-testid="sh-review-note">{t("mens.sh.reviewNote")}</p>
      <div className="mt-4"><KnowledgeDisclaimer t={t} system="SEXUAL_HEALTH" /></div>
    </div>
  );
}
