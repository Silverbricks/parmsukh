import Link from "next/link";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { db } from "@/lib/db";
import { helpCountries, knowledgeArticleSection, listKnowledgeArticles, listKnowledgeCategories } from "@/lib/knowledge-data";
import { knowledgeHref, levelSection, parseFacts, sectionKey, systemNs, systemSections, type KnowledgeSystem } from "@/lib/knowledge-systems";
import { KnowledgeArticleView, knowledgeArticleMetadata } from "@/components/knowledge/article-page";
import { KnowledgeDisclaimer } from "@/components/knowledge/article-body";
import { Breadcrumbs, SafetyBanner } from "@/components/knowledge/chrome";
import { emergencyFor, systemChrome } from "@/components/knowledge/system-chrome";

/**
 * Shared pages of the sectioned knowledge systems (Physiotherapy, Lifestyle Guidance):
 * <base>/<section> lists the section's CMS categories and their pages; <base>/<section>/<slug> is an article.
 */
export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const isSection = (system: string, s: string) => systemSections(system).includes(s);

export async function sectionMetadata(system: KnowledgeSystem, section: string) {
  if (!isSection(system, section)) return knowledgeArticleMetadata(system, section);
  const t = await getT();
  const ns = systemNs(system);
  return { title: t(`${ns}.sectionMeta`, { name: t(sectionKey(system, section)) }), description: t(sectionKey(system, section, "intro")) };
}

export async function SectionPage({ system, section, level: rawLevel, intro, footer }: { system: KnowledgeSystem; section: string; level?: string; intro?: ReactNode; footer?: ReactNode }) {
  if (!isSection(system, section)) {
    // <base>/<article-slug>: send it to the article's own section.
    const actual = await knowledgeArticleSection(section, system);
    if (actual === null) notFound();
    if (isSection(system, actual)) redirect(knowledgeHref(system, section, actual));
    return <KnowledgeArticleView system={system} slug={section} />;
  }
  const ns = systemNs(system);
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [cats, articles, countries] = await Promise.all([listKnowledgeCategories(system), listKnowledgeArticles({ system }), helpCountries(LOCALES[locale].intl)]);
  const mine = cats.filter((c) => c.section === section);
  // Exercise sections can be narrowed by difficulty, read from each page's "Difficulty:" line (CMS "At a glance").
  const withLevels = levelSection(system, section);
  const level = withLevels && rawLevel && (LEVELS as readonly string[]).includes(rawLevel) ? rawLevel : undefined;
  const difficulty = (facts: string) => parseFacts(facts).find((f) => /^difficulty$/i.test(f.label))?.value ?? "";
  const factsOf = new Map<string, string>();
  if (withLevels) for (const r of await db.knowledgeArticle.findMany({ where: { id: { in: articles.map((a) => a.id) } }, select: { id: true, facts: true } })) factsOf.set(r.id, r.facts);
  const levelLabel = (d: string) => { const l = LEVELS.find((x) => d.startsWith(x)); return l ? t(`${ns}.level.${l}`) : d; };
  const listFor = (id: string) => articles.filter((a) => a.category.id === id && (!level || difficulty(factsOf.get(a.id) ?? "").startsWith(level)));
  const chrome = systemChrome(system, t);
  const here = `${knowledgeHref(system)}/${section}`;
  return (
    <div className="container-p max-w-5xl py-8">
      <Breadcrumbs t={t} base={siteUrl()} root={chrome.root} items={[{ name: t(sectionKey(system, section)) }]} />
      <h1 className="text-4xl font-semibold">{t(sectionKey(system, section))}</h1>
      <p className="mt-3 max-w-3xl text-lg text-charcoal-700">{t(sectionKey(system, section, "intro"))}</p>
      {chrome.safetyKey && <div className="mt-4"><SafetyBanner t={t} number={emergencyFor(system, countries)} textKey={chrome.safetyKey} /></div>}
      {intro}
      {withLevels && (
        <nav className="mt-4 flex flex-wrap gap-2" aria-label={t(`${ns}.difficulty`)} data-testid="level-filter">
          {[undefined, ...LEVELS].map((l) => (
            <Link key={l ?? "all"} href={l ? `${here}?level=${l}` : here} aria-current={level === l ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm ${level === l ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{l ? t(`${ns}.level.${l}`) : t(`${ns}.level.all`)}</Link>
          ))}
        </nav>
      )}
      <div className="mt-8 space-y-8" data-testid="section-categories">
        {mine.length === 0 && <p className="italic text-charcoal-600">{t(`${ns}.comingSoon`)}</p>}
        {mine.map((c) => {
          const list = listFor(c.id);
          return (
            <section key={c.id} id={`cat-${c.slug}`} aria-labelledby={`h-${c.slug}`} className="scroll-mt-24">
              {mine.length > 1 && <h2 id={`h-${c.slug}`} className="text-2xl font-semibold">{c.name}</h2>}
              {mine.length > 1 && c.description && <p className="mt-1 text-charcoal-700">{c.description}</p>}
              {list.length === 0 ? <p className="mt-2 text-sm italic text-charcoal-600">{t(`${ns}.comingSoon`)}</p> : (
                <ul className="mt-3 grid gap-3 md:grid-cols-2">
                  {list.map((a) => (
                    <li key={a.id}>
                      <Link href={knowledgeHref(system, a.slug, section)} className="card block h-full hover:border-forest-300">
                        <div className="font-semibold text-forest-900">{a.title}</div>
                        <p className="mt-1 line-clamp-3 text-sm text-charcoal-700">{a.summary}</p>
                        {level === undefined && withLevels && difficulty(factsOf.get(a.id) ?? "") && <span className="mt-2 inline-block rounded-full bg-ivory-200 px-2 py-0.5 text-xs">{levelLabel(difficulty(factsOf.get(a.id) ?? ""))}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      {footer}
      <div className="mt-8"><KnowledgeDisclaimer t={t} system={system} /></div>
    </div>
  );
}

/** <base>/<section>/<slug>. An article reached under the wrong section moves to its own address. */
export async function SectionArticle({ system, section, slug }: { system: KnowledgeSystem; section: string; slug: string }) {
  if (!isSection(system, section)) notFound();
  const actual = await knowledgeArticleSection(slug, system);
  if (actual === null) notFound();
  if (actual !== section) redirect(knowledgeHref(system, slug, actual));
  return <KnowledgeArticleView system={system} slug={slug} />;
}
