import Link from "next/link";
import { Apple, BedDouble, Brain, CalendarCheck, CircleHelp, Dumbbell, HeartPulse, LifeBuoy, Salad, Scale, Sparkles, Users, Utensils, Wrench } from "lucide-react";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeArticles, listKnowledgeFaqs, searchKnowledge } from "@/lib/knowledge-data";
import { LIFESTYLE_SECTIONS, knowledgeHref } from "@/lib/knowledge-systems";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { NeedHelpCard, emergencyFor } from "@/components/knowledge/system-chrome";
import { Banners } from "@/components/banners";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("lifestyle.metaTitle"), description: t("lifestyle.metaDescription"), alternates: { canonical: "/lifestyle-guidance" } };
}

const ICON: Record<string, typeof Apple> = {
  health: HeartPulse, nutrition: Apple, "healthy-diet": Salad, "meal-planning": Utensils, "weight-management": Scale, exercise: Dumbbell,
  sleep: BedDouble, "mental-wellness": Brain, "healthy-habits": CalendarCheck, "age-based-guidance": Users, "special-topics": Sparkles,
};

/**
 * Lifestyle Guidance & Healthy Living (Lifestyle SRS §3, §25). Content comes from the shared knowledge engine
 * (system LIFESTYLE, managed in Admin → Knowledge Centre); banners from Admin → Banners; enquiries go to the shared
 * enquiry system.
 */
export default async function LifestyleGuidance({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 100).trim();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [articles, faqs, results, countries] = await Promise.all([
    listKnowledgeArticles({ system: "LIFESTYLE" }), listKnowledgeFaqs("LIFESTYLE"), q ? searchKnowledge(q, "LIFESTYLE") : null, helpCountries(LOCALES[locale].intl),
  ]);
  const count = (section: string) => articles.filter((a) => a.category.section === section).length;
  const popular = ["balanced-diet-explained", "protein-rich-foods", "bmi-and-its-limitations", "walking-for-health", "bedtime-routine-and-sleep-hygiene", "managing-everyday-stress", "dietary-fibre", "example-day-of-healthy-eating"]
    .map((s) => articles.find((a) => a.slug === s)).filter((a) => a !== undefined);
  return (
    <div className="container-p max-w-6xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={[]} items={[{ name: t("lifestyle.title") }]} />
      <section className="rounded-2xl bg-forest-800 px-5 py-10 text-ivory-50 sm:px-10" data-testid="lifestyle-hero">
        <div className="text-sm font-medium uppercase tracking-wide text-gold-300">{t("lifestyle.title")}</div>
        <h1 className="mt-2 text-4xl font-semibold text-ivory-50 sm:text-5xl">{t("lifestyle.heroTitle")}</h1>
        <p className="mt-4 max-w-3xl text-ivory-100">{t("lifestyle.heroText")}</p>
        <p className="mt-3 font-serif text-lg italic text-gold-300">{t("lifestyle.tagline")}</p>
        <form action="/lifestyle-guidance" method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="ls-q" className="sr-only">{t("lifestyle.searchLabel")}</label>
          <input id="ls-q" name="q" defaultValue={q} maxLength={100} className="input flex-1" placeholder={t("lifestyle.searchPlaceholder")} />
          <button className="btn bg-ivory-100 font-semibold text-charcoal-900 hover:bg-white" type="submit">{t("lifestyle.searchButton")}</button>
        </form>
      </section>

      <Banners placement="lifestyle" />
      <div className="mt-6"><SafetyBanner t={t} number={emergencyFor("LIFESTYLE", countries)} textKey="lifestyle.safetyBanner" /></div>

      {results && (
        <section className="mt-8" data-testid="lifestyle-results" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{t("lifestyle.resultsFor", { q })}</h2>
            <Link href="/lifestyle-guidance" className="text-sm text-forest-700 underline">{t("lifestyle.clearSearch")}</Link>
          </div>
          {results.articles.length + results.faqs.length === 0 ? <p className="mt-3 text-charcoal-700">{t("lifestyle.noResults", { q })}</p> : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {results.articles.map((a) => (
                <Link key={a.id} href={knowledgeHref("LIFESTYLE", a.slug, a.category.section)} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{a.category.name}</div>
                  <div className="mt-1 font-semibold text-forest-900">{a.title}</div>
                  <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
                </Link>
              ))}
              {results.faqs.map((f) => (
                <Link key={f.id} href={`/lifestyle-guidance/faq#faq-${f.sort}`} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{t("lifestyle.faqTitle")}</div>
                  <div className="mt-1 font-semibold text-forest-900">{f.question}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10" aria-labelledby="ls-learn">
        <h2 id="ls-learn" className="text-3xl font-semibold">{t("lifestyle.learnTitle")}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="lifestyle-sections">
          {LIFESTYLE_SECTIONS.map((s) => {
            const Icon = ICON[s] ?? HeartPulse;
            const n = count(s);
            return (
              <Link key={s} href={`/lifestyle-guidance/${s}`} className="card flex flex-col hover:border-forest-300">
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><Icon size={20} /></span>
                  <span className="text-lg font-semibold text-forest-900">{t(`lifestyle.section.${s}.title`)}</span>
                </span>
                <span className="mt-2 text-sm text-charcoal-700">{t(`lifestyle.section.${s}.intro`)}</span>
                <span className="mt-auto pt-3 text-xs text-charcoal-600">{n ? t("lifestyle.pages", { n }) : t("lifestyle.comingSoon")}</span>
              </Link>
            );
          })}
          <Link href="/lifestyle-guidance/faq" className="card flex flex-col hover:border-forest-300">
            <span className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><CircleHelp size={20} /></span><span className="text-lg font-semibold text-forest-900">{t("lifestyle.faqTitle")}</span></span>
            <span className="mt-2 text-sm text-charcoal-700">{t("lifestyle.faqIntro")}</span>
            <span className="mt-auto pt-3 text-xs text-charcoal-600">{faqs.length ? t("lifestyle.questions", { n: faqs.length }) : t("lifestyle.comingSoon")}</span>
          </Link>
        </div>
      </section>

      {popular.length > 0 && (
        <section className="mt-10" aria-labelledby="ls-popular">
          <h2 id="ls-popular" className="text-3xl font-semibold">{t("lifestyle.popularTitle")}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="lifestyle-popular">
            {popular.map((a) => <li key={a.id}><Link href={knowledgeHref("LIFESTYLE", a.slug, a.category.section)} className="card block h-full font-medium text-forest-900 hover:border-forest-300">{a.title}</Link></li>)}
          </ul>
        </section>
      )}

      <section className="mt-10 grid gap-4 md:grid-cols-2" aria-labelledby="ls-tools">
        <div className="card">
          <h2 id="ls-tools" className="flex items-center gap-2 text-2xl font-semibold"><Wrench size={20} aria-hidden="true" />{t("lifestyle.toolsTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("lifestyle.toolsText")}</p>
          <Link href="/lifestyle-guidance/tools" className="btn-primary mt-3">{t("lifestyle.openTools")}</Link>
        </div>
        <div className="card border-red-200 bg-red-50" data-testid="lifestyle-crisis">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-red-900"><LifeBuoy size={20} aria-hidden="true" />{t("lifestyle.crisisTitle")}</h2>
          <p className="mt-2 text-sm text-red-900">{t("lifestyle.crisisText", { number: emergencyFor("LIFESTYLE", countries) })}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-red-900">
            {countries.filter((c) => c.enabled && c.crisis).map((c) => <li key={c.code}>{c.name}: {c.crisis}</li>)}
          </ul>
        </div>
      </section>

      <NeedHelpCard t={t} />
      <div className="mt-10"><KnowledgeDisclaimer t={t} system="LIFESTYLE" /></div>
    </div>
  );
}
