import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { helpCountries, knowledgeArticleSection, listKnowledgeArticles, listKnowledgeCategories } from "@/lib/knowledge-data";
import { PHYSIO_SECTIONS, knowledgeHref, parseFacts, type PhysioSection } from "@/lib/knowledge-systems";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { FindPhysioCard, emergencyFor, systemChrome } from "@/components/knowledge/system-chrome";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string }>; searchParams: Promise<{ level?: string }> };
const isSection = (s: string): s is PhysioSection => (PHYSIO_SECTIONS as readonly string[]).includes(s);

export async function generateMetadata({ params }: P) {
  const { section } = await params;
  if (!isSection(section)) return knowledgeArticleMetadata("PHYSIOTHERAPY", section);
  const t = await getT();
  return { title: t("physio.sectionMeta", { name: t(`physio.section.${section}.title`) }), description: t(`physio.section.${section}.intro`) };
}

/** A Physiotherapy section (/physiotherapy/conditions …): its CMS categories and their pages. */
export default async function PhysioSectionPage({ params, searchParams }: P) {
  const { section } = await params;
  if (!isSection(section)) {
    // /physiotherapy/<article-slug>: send it to the article's own section.
    const actual = await knowledgeArticleSection(section, "PHYSIOTHERAPY");
    if (actual === null) notFound();
    if (isSection(actual)) redirect(knowledgeHref("PHYSIOTHERAPY", section, actual));
    return <KnowledgeArticleView system="PHYSIOTHERAPY" slug={section} />;
  }
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const [cats, articles, countries] = await Promise.all([listKnowledgeCategories("PHYSIOTHERAPY"), listKnowledgeArticles({ system: "PHYSIOTHERAPY" }), helpCountries(LOCALES[locale].intl)]);
  const mine = cats.filter((c) => c.section === section);
  // Exercises can be narrowed by difficulty, read from each exercise's "Difficulty:" line.
  const level = section === "exercises" && sp.level && ["Beginner", "Intermediate", "Advanced"].includes(sp.level) ? sp.level : undefined;
  const difficulty = (facts: string) => parseFacts(facts).find((f) => /^difficulty$/i.test(f.label))?.value ?? "";
  const factsOf = new Map<string, string>();
  if (section === "exercises") {
    const { db } = await import("@/lib/db");
    for (const r of await db.knowledgeArticle.findMany({ where: { id: { in: articles.map((a) => a.id) } }, select: { id: true, facts: true } })) factsOf.set(r.id, r.facts);
  }
  const levelLabel = (d: string) => { const l = ["Beginner", "Intermediate", "Advanced"].find((x) => d.startsWith(x)); return l ? t(`physio.level.${l}`) : d; };
  const listFor = (id: string) => articles.filter((a) => a.category.id === id && (!level || difficulty(factsOf.get(a.id) ?? "").startsWith(level)));
  const chrome = systemChrome("PHYSIOTHERAPY", t);
  return (
    <div className="container-p max-w-5xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[{ name: t(`physio.section.${section}.title`) }]} />
      <h1 className="text-4xl font-semibold">{t(`physio.section.${section}.title`)}</h1>
      <p className="mt-3 max-w-3xl text-lg text-charcoal-700">{t(`physio.section.${section}.intro`)}</p>
      <div className="mt-4"><SafetyBanner t={t} number={emergencyFor("PHYSIOTHERAPY", countries)} textKey="physio.safetyBanner" /></div>
      {section === "exercises" && (
        <>
          <p role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="exercise-note">{t("physio.exerciseNote")}</p>
          <nav className="mt-4 flex flex-wrap gap-2" aria-label={t("physio.difficulty")}>
            {[undefined, "Beginner", "Intermediate", "Advanced"].map((l) => (
              <Link key={l ?? "all"} href={l ? `/physiotherapy/exercises?level=${l}` : "/physiotherapy/exercises"} aria-current={level === l ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-sm ${level === l ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{l ? t(`physio.level.${l}`) : t("physio.level.all")}</Link>
            ))}
          </nav>
        </>
      )}
      <div className="mt-8 space-y-8" data-testid="section-categories">
        {mine.length === 0 && <p className="italic text-charcoal-600">{t("physio.comingSoon")}</p>}
        {mine.map((c) => {
          const list = listFor(c.id);
          return (
            <section key={c.id} id={`cat-${c.slug}`} aria-labelledby={`h-${c.slug}`} className="scroll-mt-24">
              {mine.length > 1 && <h2 id={`h-${c.slug}`} className="text-2xl font-semibold">{c.name}</h2>}
              {mine.length > 1 && c.description && <p className="mt-1 text-charcoal-700">{c.description}</p>}
              {list.length === 0 ? <p className="mt-2 text-sm italic text-charcoal-600">{t("physio.comingSoon")}</p> : (
                <ul className="mt-3 grid gap-3 md:grid-cols-2">
                  {list.map((a) => (
                    <li key={a.id}>
                      <Link href={knowledgeHref("PHYSIOTHERAPY", a.slug, section)} className="card block h-full hover:border-forest-300">
                        <div className="font-semibold text-forest-900">{a.title}</div>
                        <p className="mt-1 line-clamp-3 text-sm text-charcoal-700">{a.summary}</p>
                        {level === undefined && section === "exercises" && difficulty(factsOf.get(a.id) ?? "") && <span className="mt-2 inline-block rounded-full bg-ivory-200 px-2 py-0.5 text-xs">{levelLabel(difficulty(factsOf.get(a.id) ?? ""))}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <FindPhysioCard t={t} />
      <div className="mt-8"><KnowledgeDisclaimer t={t} system="PHYSIOTHERAPY" /></div>
    </div>
  );
}
