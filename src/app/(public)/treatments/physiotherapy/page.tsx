import Link from "next/link";
import { Accessibility, Activity, BookOpen, CircleHelp, Dumbbell, HeartPulse, Layers, MessageCircleQuestion, PersonStanding, ShieldAlert, Stethoscope, Users, Wrench } from "lucide-react";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { Rich } from "@/i18n/rich";
import { siteUrl } from "@/lib/site";
import { helpCountries, listKnowledgeArticles, listKnowledgeCategories, listKnowledgeFaqs, searchKnowledge } from "@/lib/knowledge-data";
import { ALL_BODY_PARTS, PHYSIO_SECTIONS, knowledgeHref, sectionHref } from "@/lib/knowledge-systems";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { emergencyFor } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("physio.metaTitle"), description: t("physio.metaDescription") };
}

const SECTION_ICON: Record<string, typeof BookOpen> = {
  about: BookOpen, types: Layers, conditions: Stethoscope, exercises: Dumbbell, rehabilitation: Activity, posture: PersonStanding,
  "treatment-techniques": Wrench, "age-groups": Users, safety: ShieldAlert,
};

/**
 * Physiotherapy & Rehabilitation hub (Physiotherapy SRS §3, §25). Education comes from the shared knowledge engine
 * (system PHYSIOTHERAPY); booking uses the existing verified-practitioner and appointment system.
 */
export default async function Physiotherapy({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 100).trim();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [cats, articles, faqs, results, countries] = await Promise.all([
    listKnowledgeCategories("PHYSIOTHERAPY"), listKnowledgeArticles({ system: "PHYSIOTHERAPY" }), listKnowledgeFaqs("PHYSIOTHERAPY"),
    q ? searchKnowledge(q, "PHYSIOTHERAPY") : null, helpCountries(LOCALES[locale].intl),
  ]);
  const count = (section: string) => articles.filter((a) => a.category.section === section).length;
  const common = articles.filter((a) => a.category.section === "conditions").slice(0, 8);
  const usedParts = new Set(cats.flatMap((c) => c.bodyParts.split(",").map((x) => x.trim())));
  const parts = ALL_BODY_PARTS.filter((p) => usedParts.has(p));
  return (
    <div className="container-p max-w-6xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={[]} items={[{ name: t("physio.title") }]} />
      <section className="rounded-2xl bg-forest-800 px-5 py-10 text-ivory-50 sm:px-10" data-testid="physio-hero">
        <div className="text-sm font-medium uppercase tracking-wide text-gold-300">{t("physio.title")}</div>
        <h1 className="mt-2 text-4xl font-semibold text-ivory-50 sm:text-5xl">{t("physio.heroTitle")}</h1>
        <p className="mt-4 max-w-3xl text-ivory-100">{t("physio.heroText")}</p>
        <p className="mt-3 font-serif text-lg italic text-gold-300">{t("physio.tagline")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/knowledge/physiotherapy-conditions" className="btn bg-gold-500 font-semibold text-charcoal-900 hover:bg-gold-300">{t("physio.exploreConditions")}</Link>
          <Link href="/find-care/physiotherapists" className="btn border border-ivory-100 text-ivory-50 hover:bg-forest-700">{t("systems.physio.find")}</Link>
        </div>
        <form action="/treatments/physiotherapy" method="get" role="search" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="pt-q" className="sr-only">{t("physio.searchLabel")}</label>
          <input id="pt-q" name="q" defaultValue={q} maxLength={100} className="input flex-1" placeholder={t("physio.searchPlaceholder")} />
          <button className="btn bg-ivory-100 font-semibold text-charcoal-900 hover:bg-white" type="submit">{t("physio.searchButton")}</button>
        </form>
      </section>

      <div className="mt-6"><SafetyBanner t={t} number={emergencyFor("PHYSIOTHERAPY", countries, t)} textKey="physio.safetyBanner" /></div>

      {results && (
        <section className="mt-8" data-testid="physio-results" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{t("physio.resultsFor", { q })}</h2>
            <Link href="/treatments/physiotherapy" className="text-sm text-forest-700 underline">{t("physio.clearSearch")}</Link>
          </div>
          {results.articles.length + results.faqs.length === 0 ? <p className="mt-3 text-charcoal-700">{t("physio.noResults", { q })}</p> : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {results.articles.map((a) => (
                <Link key={a.id} href={knowledgeHref("PHYSIOTHERAPY", a.slug, a.category.section)} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{a.category.name}</div>
                  <div className="mt-1 font-semibold text-forest-900">{a.title}</div>
                  <p className="mt-1 text-sm text-charcoal-700">{a.summary}</p>
                </Link>
              ))}
              {results.faqs.map((f) => (
                <Link key={f.id} href={`/treatments/physiotherapy/faq#faq-${f.sort}`} className="card hover:border-forest-300">
                  <div className="text-xs uppercase tracking-wide text-gold-600">{t("physio.faqTitle")}</div>
                  <div className="mt-1 font-semibold text-forest-900">{f.question}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10" aria-labelledby="pt-body">
        <h2 id="pt-body" className="text-3xl font-semibold">{t("physio.bodyPartsTitle")}</h2>
        <p className="mt-1 max-w-3xl text-charcoal-700">{t("physio.bodyPartsIntro")}</p>
        <ul className="mt-4 flex flex-wrap gap-2" data-testid="physio-body-parts">
          {(parts.length ? parts : ALL_BODY_PARTS).map((p) => <li key={p}><Link href={`/treatments/physiotherapy/body-parts?part=${p}`} className="inline-block rounded-full border border-ivory-200 bg-white px-4 py-2 text-sm hover:border-forest-300">{t(`physio.part.${p}`)}</Link></li>)}
        </ul>
        <Link href="/treatments/physiotherapy/body-parts" className="btn-outline mt-4"><Accessibility size={16} aria-hidden="true" />{t("physio.openExplorer")}</Link>
      </section>

      {common.length > 0 && (
        <section className="mt-10" aria-labelledby="pt-common">
          <h2 id="pt-common" className="text-3xl font-semibold">{t("physio.commonTitle")}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="physio-common">
            {common.map((a) => <li key={a.id}><Link href={knowledgeHref("PHYSIOTHERAPY", a.slug, "conditions")} className="card block h-full font-medium text-forest-900 hover:border-forest-300">{a.title}</Link></li>)}
          </ul>
        </section>
      )}

      <section className="mt-10" aria-labelledby="pt-learn">
        <h2 id="pt-learn" className="text-3xl font-semibold">{t("physio.learnTitle")}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="physio-sections">
          {PHYSIO_SECTIONS.map((s) => {
            const Icon = SECTION_ICON[s] ?? BookOpen;
            const n = count(s);
            return (
              <Link key={s} href={sectionHref("PHYSIOTHERAPY", s)} className="card flex flex-col hover:border-forest-300">
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><Icon size={20} /></span>
                  <span className="text-lg font-semibold text-forest-900">{t(`physio.section.${s}.title`)}</span>
                </span>
                <span className="mt-2 text-sm text-charcoal-700">{t(`physio.section.${s}.intro`)}</span>
                <span className="mt-auto pt-3 text-xs text-charcoal-600">{n ? t("physio.pages", { n }) : t("physio.comingSoon")}</span>
              </Link>
            );
          })}
          <Link href="/treatments/physiotherapy/faq" className="card flex flex-col hover:border-forest-300">
            <span className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest-700" aria-hidden="true"><CircleHelp size={20} /></span><span className="text-lg font-semibold text-forest-900">{t("physio.faqTitle")}</span></span>
            <span className="mt-2 text-sm text-charcoal-700">{t("physio.faqIntro")}</span>
            <span className="mt-auto pt-3 text-xs text-charcoal-600">{faqs.length ? t("physio.pages", { n: faqs.length }) : t("physio.comingSoon")}</span>
          </Link>
        </div>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2" aria-labelledby="pt-find">
        <div className="card bg-forest-50" data-testid="physio-booking">
          <h2 id="pt-find" className="text-2xl font-semibold">{t("physio.findTitle")}</h2>
          <p className="mt-2 text-charcoal-700">{t("systems.physio.intro")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/find-care/physiotherapists" className="btn-primary">{t("systems.physio.find")}</Link>
            <Link href="/appointments/book?system=PHYSIOTHERAPY" className="btn-outline">{t("systems.physio.book")}</Link>
          </div>
          <h3 className="mt-5 font-semibold">{t("systems.physio.doesTitle")}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-charcoal-700">
            <li>{t("systems.physio.does1")}</li>
            <li>{t("systems.physio.does2")}</li>
            <li>{t("systems.physio.does3")}</li>
          </ul>
          <p className="mt-4 text-sm"><Rich text={t("systems.physio.join")} tags={{ link: (s) => <Link href="/practitioners/join?type=PHYSIOTHERAPY" className="text-forest-700 underline">{s}</Link> }} /></p>
        </div>
        <div className="space-y-4">
          <div className="card border-red-200 bg-red-50" data-testid="physio-red-flags">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-red-900"><HeartPulse size={20} aria-hidden="true" />{t("physio.redFlagsTitle")}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-900">{[1, 2, 3, 4, 5, 6].map((i) => <li key={i}>{t(`physio.redFlags.${i}`)}</li>)}</ul>
            <p className="mt-2 text-sm font-semibold text-red-900">{t("physio.redFlagsCall", { number: emergencyFor("PHYSIOTHERAPY", countries, t) })}</p>
            <Link href="/treatments/physiotherapy/safety" className="mt-2 inline-block text-sm font-medium text-red-900 underline">{t("physio.readSafety")}</Link>
          </div>
          <div className="card">
            <h2 className="flex items-center gap-2 text-xl font-semibold"><MessageCircleQuestion size={20} aria-hidden="true" />{t("physio.askTitle")}</h2>
            <p className="mt-2 text-sm text-charcoal-700">{t("physio.askText")}</p>
            <Link href="/knowledge/homoeopathy/ask?topic=PHYSIOTHERAPY" className="btn-outline mt-3">{t("physio.askButton")}</Link>
          </div>
        </div>
      </section>

      <div className="mt-10"><KnowledgeDisclaimer t={t} system="PHYSIOTHERAPY" /></div>
    </div>
  );
}
