import Link from "next/link";
import { db } from "@/lib/db";
import { LIBRARY_SYSTEMS, libraryHubHref, type LibrarySystem } from "@/lib/library";
import { EvidenceBadge } from "@/components/library-entry";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { getT } from "@/i18n/server";
import { localizeRows, translatedMatches } from "@/lib/content-i18n";
import { KNOWLEDGE_SYSTEM_KEYS, articleHref, knowledgeHref } from "@/lib/knowledge-systems";
import { FilterChip, PAGE_CLASS, PageHero } from "@/components/page-hero";

/** Order of the knowledge hubs on the main library page. */
const HUB_ORDER = ["WELLNESS", "LIFESTYLE", "HOMOEOPATHY", "PHYSIOTHERAPY", "AYURVEDA", "SEXUAL_HEALTH"] as const;

/**
 * Health Library listings (URL SRS): /knowledge/health-library (all), /knowledge/articles (general wellness
 * education) and /treatments/herbal-care (herbal medicine). Entries themselves live at /knowledge/{slug}.
 */
export async function libraryMetadata(system?: LibrarySystem, q?: string) {
  const t = await getT();
  return { title: system ? t.label("labels.librarySystem", system, LIBRARY_SYSTEMS[system]) : t("library.title"), ...(q ? { robots: { index: false, follow: true } } : {}) };
}

/** `letter` (A–Z) narrows a single library to entries starting with that letter (Herbal Library directory). */
export async function LibraryList({ system, q: rawQ, letter: rawLetter }: { system?: LibrarySystem; q?: string; letter?: string }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("library.title")} what={t("library.featureWhat")} />;
  const q = rawQ?.slice(0, 80);
  const letter = system && rawLetter && /^[A-Za-z]$/.test(rawLetter) ? rawLetter.toUpperCase() : undefined;
  const emergency = t("common.localEmergencyNumber");
  const here = system ? libraryHubHref(system) : "/knowledge/health-library";
  const inTranslation = q ? await translatedMatches("library", q) : [];
  const entries = await localizeRows("library", await db.libraryEntry.findMany({
    where: { status: "PUBLISHED", ...(system ? { system } : {}), ...(q ? { OR: [{ title: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { id: { in: inTranslation } }] } : {}) },
    orderBy: { title: "asc" },
  }));
  const letters = system ? [...new Set(entries.map((e) => e.title.charAt(0).toUpperCase()).filter((c) => /[A-Z]/.test(c)))].sort() : [];
  const shown = letter ? entries.filter((e) => e.title.toUpperCase().startsWith(letter)) : entries;
  const sys = (k: string) => t.label("labels.librarySystem", k, LIBRARY_SYSTEMS[k as LibrarySystem]);
  // The main library also shows the knowledge hubs (their articles live in the knowledge engine, not library entries).
  const counts = system ? [] : await db.knowledgeArticle.groupBy({ by: ["system"], where: { status: "PUBLISHED", system: { in: KNOWLEDGE_SYSTEM_KEYS } }, _count: { _all: true } });
  const hubs = HUB_ORDER.map((k) => ({ k, n: counts.find((c) => c.system === k)?._count._all ?? 0 })).filter((h) => h.n > 0);
  const articles = !system && q ? await db.knowledgeArticle.findMany({
    where: { status: "PUBLISHED", system: { in: KNOWLEDGE_SYSTEM_KEYS }, OR: [{ title: { contains: q } }, { summary: { contains: q } }] },
    orderBy: { title: "asc" }, take: 30, select: { id: true, slug: true, system: true, title: true, summary: true, category: { select: { slug: true, section: true } } },
  }) : [];
  const nothing = entries.length === 0 && articles.length === 0 && (q || hubs.length === 0);
  return (
    <div className={PAGE_CLASS}>
      <PageHero section={system === "HERBAL" ? "treatments" : "knowledge"} title={system ? sys(system) : t("library.title")} intro={<p>{t(`library.intro.${system ?? "all"}`)}</p>} />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <FilterChip href="/knowledge/health-library" on={!system}>{t("library.all")}</FilterChip>
        {Object.keys(LIBRARY_SYSTEMS).map((k) => (
          <FilterChip key={k} href={libraryHubHref(k)} on={system === k}>{sys(k)}</FilterChip>
        ))}
        <form action={here} className="ml-auto flex gap-2">
          <input className="input w-56" name="q" defaultValue={q} placeholder={t("library.searchPlaceholder")} aria-label={t("library.searchPlaceholder")} />
          <button className="btn-primary">{t("common.search")}</button>
        </form>
      </div>
      {!q && hubs.length > 0 && (
        <section className="mt-8" data-testid="library-hubs">
          <h2 className="text-xl font-semibold">{t("library.hubs.title")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hubs.map(({ k, n }) => (
              <Link key={k} href={knowledgeHref(k)} className="card group flex flex-col transition hover:border-forest-400 hover:shadow-md">
                <div className="text-lg font-semibold text-forest-800 group-hover:underline">{t(`library.hubs.${k}`)}</div>
                <p className="mt-1 flex-1 text-sm text-charcoal-600">{t(`library.hubs.${k}Text`)}</p>
                <span className="mt-3 text-sm font-semibold text-forest-700">{t("library.hubs.count", { n })} →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {articles.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="library-article-results">
          {articles.map((a) => (
            <Link key={a.id} href={articleHref(a.system, a)} className="card block transition hover:shadow-md">
              <div className="text-xs uppercase tracking-wide text-charcoal-500">{t(`library.hubs.${a.system}`)}</div>
              <div className="mt-1 text-lg font-semibold">{a.title}</div>
              <p className="mt-2 line-clamp-3 text-sm text-charcoal-700">{a.summary}</p>
            </Link>
          ))}
        </div>
      )}
      {system && letters.length > 1 && (
        <nav className="mt-6 flex flex-wrap items-center gap-1" aria-label={t("library.entry.directory")} data-testid="az-directory">
          <span className="mr-2 text-sm font-semibold">{t("library.entry.directory")}</span>
          <FilterChip href={here} on={!letter}>{t("library.entry.allLetters")}</FilterChip>
          {letters.map((c) => <FilterChip key={c} href={`${here}?letter=${c}`} on={letter === c}>{c}</FilterChip>)}
        </nav>
      )}
      {nothing ? <p className="mt-8 text-sm text-charcoal-500">{q ? t("library.emptySearch") : t("library.emptyNone")}</p> : shown.length === 0 ? null : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="library-entries">
          {shown.map((e) => (
            <Link key={e.id} href={`/knowledge/${e.slug}`} className="card block transition hover:shadow-md">
              <div className="text-xs uppercase tracking-wide text-charcoal-500">{sys(e.system)}</div>
              <div className="mt-1 text-lg font-semibold">{e.title}</div>
              {e.altNames && <div className="text-xs text-charcoal-500">{e.altNames}</div>}
              <p className="mt-2 line-clamp-3 text-sm text-charcoal-700">{e.summary}</p>
              <div className="mt-3"><EvidenceBadge label={e.evidenceLabel} /></div>
            </Link>
          ))}
        </div>
      )}
      <p className="mt-10 text-xs text-charcoal-500">{t("library.footer", { number: emergency })}</p>
    </div>
  );
}
