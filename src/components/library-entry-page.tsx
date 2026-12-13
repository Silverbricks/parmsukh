import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { LIBRARY_SYSTEMS, libraryHubHref, type LibrarySystem } from "@/lib/library";
import { LibraryEntryView } from "@/components/library-entry";
import { fmtDate } from "@/lib/format";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { EnglishOnlyNote } from "@/components/english-only";
import { getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config";
import { contentSelect, localizeRow } from "@/lib/content-i18n";

/**
 * A Health Library entry, served at /knowledge/{slug} (URL SRS). Library and knowledge-article slugs never collide:
 * the CMS refuses a slug used by the other.
 */
export const libraryEntryExists = async (slug: string) => (await db.libraryEntry.count({ where: { slug, status: "PUBLISHED" } })) > 0;

// No page-level `alternates`: the root layout sets the canonical and hreflang links for the current language.
export async function libraryEntryMetadata(slug: string): Promise<Metadata> {
  const found = await db.libraryEntry.findUnique({ where: { slug }, select: contentSelect("library", { slug: true, status: true }) });
  if (!found || found.status !== "PUBLISHED") return { title: (await getT())("library.entry.notFound") };
  const e = await localizeRow("library", found);
  return { title: e.title, description: e.summary.slice(0, 155) };
}

export async function LibraryEntryPage({ slug }: { slug: string }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title={t("library.title")} what={t("library.featureWhat")} />;
  const found = await db.libraryEntry.findUnique({ where: { slug } });
  if (!found || found.status !== "PUBLISHED") notFound();
  const e = await localizeRow("library", found);
  const intl = LOCALES[locale].intl;
  const reviewer = e.reviewerId ? (await db.user.findUnique({ where: { id: e.reviewerId }, select: { name: true } }))?.name : null;
  // English keeps the short system name it always showed; other languages use the translated label.
  const crumb = locale === DEFAULT_LOCALE ? e.system.charAt(0) + e.system.slice(1).toLowerCase() : t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem] ?? e.system);
  return (
    <div className="container-p max-w-3xl py-10">
      <nav className="mb-4 text-sm text-charcoal-500"><Link href="/knowledge/health-library" className="hover:underline">{t("library.title")}</Link> / <Link href={libraryHubHref(e.system)} className="hover:underline">{crumb}</Link></nav>
      <div className="mb-4"><EnglishOnlyNote translated={e.translated} /></div>
      <LibraryEntryView e={e} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/health-guidance" className="btn-outline">{t("library.entry.guidance")}</Link>
        <Link href="/find-care/practitioners" className="btn-primary">{t("library.entry.findPractitioner")}</Link>
      </div>
      <p className="mt-6 text-xs text-charcoal-500">{t("library.entry.reviewed", {
        date: e.publishedAt ? fmtDate(e.publishedAt, intl) : "",
        version: e.version,
        next: e.reviewDue ? t("library.entry.nextReview", { date: fmtDate(e.reviewDue, intl) }) : "",
      })}{reviewer && <> <span data-testid="entry-reviewer">{t("library.entry.reviewedBy", { name: reviewer })}</span></>}</p>
    </div>
  );
}
