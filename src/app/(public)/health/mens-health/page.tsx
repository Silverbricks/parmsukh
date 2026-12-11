import Link from "next/link";
import { EyeOff, HeartPulse, Lock, ShieldCheck } from "lucide-react";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeArticles, listKnowledgeCategories, listKnowledgeFaqs, searchKnowledge } from "@/lib/knowledge-data";
import { articleHref, knowledgeCategoryHref, knowledgeHref, parseFacts } from "@/lib/knowledge-systems";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { emergencyFor, systemChrome } from "@/components/knowledge/system-chrome";
import { Banners } from "@/components/banners";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("mens.metaTitle"), description: t("mens.metaDescription"), alternates: { canonical: "/health/mens-health" } };
}

/** Conditions shown as "Common concerns" cards (SRS §3 section 3), when published. Order is the display order. */
const COMMON = ["erectile-dysfunction", "premature-ejaculation", "low-libido", "performance-anxiety", "male-infertility", "low-testosterone", "enlarged-prostate", "sexually-transmitted-infections"];

/** Men's Health hub (SRS §3): hero, categories, common concerns, confidential help, red flags. */
export default async function MensHealthHub({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 100).trim();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [cats, articles, faqs, results, countries] = await Promise.all([
    listKnowledgeCategories("MENS_HEALTH"), listKnowledgeArticles({ system: "MENS_HEALTH" }), listKnowledgeFaqs("MENS_HEALTH"),
    q ? searchKnowledge(q, "MENS_HEALTH") : null, helpCountries(LOCALES[locale].intl),
  ]);
  const chrome = systemChrome("MENS_HEALTH", t);
  const emergency = emergencyFor("MENS_HEALTH", countries, t);
  const base = knowledgeHref("MENS_HEALTH");
  const count = (id: string) => articles.filter((a) => a.category.id === id).length;
  const common = COMMON.map((s) => articles.find((a) => a.slug === s)).filter((a): a is (typeof articles)[number] => !!a);
  const signs = (facts: string | null) => parseFacts(facts ?? "").find((f) => /^common signs$/i.test(f.label))?.value;
  const sexual = cats.find((c) => c.slug === "mh-sexual");
  return (
    <div className="container-p max-w-6xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[]} />
      <section className="rounded-2xl bg-forest-800 px-5 py-10 text-ivory-50 sm:px-10" data-testid="mens-hero">
        <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-gold-300"><Lock size={16} aria-hidden="true" /> {t("mens.eyebrow")}</div>
        <h1 className="mt-2 text-4xl font-semibold text-ivory-50 sm:text-5xl">{t("mens.heroTitle")}</h1>
        <p className="mt-4 max-w-3xl text-ivory-100">{t("mens.heroText")}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href="#categories" className="btn bg-gold-500 font-semibold text-charcoal-900 hover:bg-gold-300">{t("mens.explore")}</a>
          {sexual && <Link href={knowledgeCategoryHref("MENS_HEALTH", sexual.slug)} className="btn border border-ivory-200 text-ivory-50 hover:bg-forest-700">{t("mens.sexualButton")}</Link>}
          <Link href="/health/mens-health/private-help" className="btn border border-ivory-200 text-ivory-50 hover:bg-forest-700">{t("mens.privateButton")}</Link>
        </div>
        <form action={base} method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="mh-q" className="sr-only">{t("mens.searchLabel")}</label>
          <input id="mh-q" name="q" defaultValue={q} maxLength={100} className="input flex-1" placeholder={t("mens.searchPlaceholder")} />
          <button className="btn bg-ivory-50 font-semibold text-forest-900 hover:bg-ivory-200" type="submit">{t("mens.searchButton")}</button>
        </form>
      </section>

      <div className="mt-6"><SafetyBanner t={t} number={emergency} textKey="mens.safetyBanner" /></div>
      <div className="mt-6"><Banners placement="mens-health" /></div>

      {results && (
        <section className="mt-8" data-testid="mens-results" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{t("mens.resultsFor", { q })}</h2>
            <Link href={base} className="text-sm text-forest-700 underline">{t("mens.clearSearch")}</Link>
          </div>
          {results.articles.length === 0 ? <p className="mt-3 text-charcoal-700">{t("mens.noResults", { q })}</p> : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {results.articles.map((a) => <li key={a.id}><Link href={articleHref("MENS_HEALTH", a)} className="card block h-full hover:border-forest-300"><div className="font-semibold text-forest-900">{a.title}</div><p className="mt-1 text-sm text-charcoal-700">{a.summary}</p></Link></li>)}
            </ul>
          )}
        </section>
      )}

      <section id="categories" className="mt-10 scroll-mt-24" aria-labelledby="mh-cats">
        <h2 id="mh-cats" className="text-3xl font-semibold">{t("mens.categoriesTitle")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="mens-categories">
          {cats.map((c) => (
            <li key={c.id}>
              <Link href={knowledgeCategoryHref("MENS_HEALTH", c.slug)} className="card block h-full hover:border-forest-300">
                <div className="text-lg font-semibold text-forest-900">{c.name}</div>
                <p className="mt-1 text-sm text-charcoal-700">{c.description}</p>
                <p className="mt-2 text-xs text-charcoal-500">{count(c.id) ? t("mens.pages", { n: count(c.id) }) : t("mens.comingSoon")}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {common.length > 0 && (
        <section className="mt-10" aria-labelledby="mh-common">
          <h2 id="mh-common" className="text-3xl font-semibold">{t("mens.commonTitle")}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4" data-testid="mens-common">
            {common.map((a) => (
              <li key={a.id} className="card flex h-full flex-col">
                <HeartPulse className="text-forest-700" size={22} aria-hidden="true" />
                <h3 className="mt-2 text-lg font-semibold text-forest-900">{a.title}</h3>
                <p className="mt-1 text-sm text-charcoal-700">{a.summary.length > 140 ? `${a.summary.slice(0, 140)}…` : a.summary}</p>
                {signs(a.facts) && <p className="mt-2 text-xs text-charcoal-600"><span className="font-medium">{t("mens.commonSigns")}:</span> {signs(a.facts)}</p>}
                <div className="mt-auto flex flex-wrap gap-3 pt-3 text-sm">
                  <Link href={articleHref("MENS_HEALTH", a)} className="font-medium text-forest-700 underline">{t("mens.readMore")}</Link>
                  <Link href={`/health/mens-health/private-help?concern=${a.slug}`} className="font-medium text-forest-700 underline">{t("mens.requestHelp")}</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10 grid gap-6 rounded-2xl border border-forest-200 bg-forest-50 p-6 md:grid-cols-[1fr_auto]" data-testid="mens-confidential" aria-labelledby="mh-conf">
        <div>
          <h2 id="mh-conf" className="text-2xl font-semibold text-forest-900">{t("mens.confTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("mens.confText")}</p>
          <ul className="mt-3 space-y-1 text-sm text-charcoal-700">
            <li className="flex gap-2"><EyeOff size={16} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("mens.conf1")}</li>
            <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("mens.conf2")}</li>
            <li className="flex gap-2"><Lock size={16} className="mt-0.5 shrink-0 text-forest-700" aria-hidden="true" />{t("mens.conf3")}</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2 self-center">
          <Link href="/health/mens-health/private-help" className="btn-primary">{t("mens.confButton")}</Link>
          <Link href="/appointments/book" className="btn-outline">{t("mens.help.book")}</Link>
        </div>
      </section>

      <section className="mt-10 rounded-2xl border-2 border-red-700 bg-red-50 p-5 text-red-900" data-testid="mens-red-flags" aria-labelledby="mh-red">
        <h2 id="mh-red" className="text-xl font-semibold">{t("mens.redTitle")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{[1, 2, 3, 4, 5, 6].map((i) => <li key={i}>{t(`mens.red.${i}`)}</li>)}</ul>
        <p className="mt-3 font-semibold">{t("mens.redCall", { number: emergency })}</p>
        <p className="mt-1 text-sm">{t("mens.notMonitored")}</p>
      </section>

      <section className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory-100 p-5">
        <div><h2 className="text-xl font-semibold">{t("mens.faqTitle")}</h2><p className="text-sm text-charcoal-700">{t("mens.questions", { n: faqs.length })}</p></div>
        <Link href="/health/mens-health/faq" className="btn-outline">{t("mens.openFaq")}</Link>
      </section>

      <div className="mt-8"><KnowledgeDisclaimer t={t} system="MENS_HEALTH" /></div>
    </div>
  );
}
