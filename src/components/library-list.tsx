import Link from "next/link";
import { db } from "@/lib/db";
import { LIBRARY_SYSTEMS, libraryHubHref, type LibrarySystem } from "@/lib/library";
import { EvidenceBadge } from "@/components/library-entry";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { getT } from "@/i18n/server";
import { localizeRows, translatedMatches } from "@/lib/content-i18n";

/**
 * Health Library listings (URL SRS): /knowledge/health-library (all), /knowledge/articles (general wellness
 * education) and /treatments/herbal-care (herbal medicine). Entries themselves live at /knowledge/{slug}.
 */
export async function libraryMetadata(system?: LibrarySystem, q?: string) {
  const t = await getT();
  return { title: system ? t.label("labels.librarySystem", system, LIBRARY_SYSTEMS[system]) : t("library.title"), ...(q ? { robots: { index: false, follow: true } } : {}) };
}

export async function LibraryList({ system, q: rawQ }: { system?: LibrarySystem; q?: string }) {
  const t = await getT();
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("library.title")} what={t("library.featureWhat")} />;
  const q = rawQ?.slice(0, 80);
  const here = system ? libraryHubHref(system) : "/knowledge/health-library";
  const inTranslation = q ? await translatedMatches("library", q) : [];
  const entries = await localizeRows("library", await db.libraryEntry.findMany({
    where: { status: "PUBLISHED", ...(system ? { system } : {}), ...(q ? { OR: [{ title: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { id: { in: inTranslation } }] } : {}) },
    orderBy: { title: "asc" },
  }));
  const sys = (k: string) => t.label("labels.librarySystem", k, LIBRARY_SYSTEMS[k as LibrarySystem]);
  return (
    <div className="container-p py-10">
      <h1 className="text-4xl font-semibold">{system ? sys(system) : t("library.title")}</h1>
      <p className="mt-2 max-w-3xl text-sm text-charcoal-600">{t(`library.intro.${system ?? "all"}`)}</p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link href="/knowledge/health-library" className={`rounded-full px-4 py-1.5 text-sm ${!system ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{t("library.all")}</Link>
        {Object.keys(LIBRARY_SYSTEMS).map((k) => (
          <Link key={k} href={libraryHubHref(k)} className={`rounded-full px-4 py-1.5 text-sm ${system === k ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{sys(k)}</Link>
        ))}
        <form action={here} className="ml-auto flex gap-2">
          <input className="input w-56" name="q" defaultValue={q} placeholder={t("library.searchPlaceholder")} aria-label={t("library.searchPlaceholder")} />
          <button className="btn-primary">{t("common.search")}</button>
        </form>
      </div>
      {entries.length === 0 ? <p className="mt-8 text-sm text-charcoal-500">{q ? t("library.emptySearch") : t("library.emptyNone")}</p> : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((e) => (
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
      <p className="mt-10 text-xs text-charcoal-500">{t("library.footer")}</p>
    </div>
  );
}
