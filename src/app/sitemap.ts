import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { BOOKABLE_PRACTITIONER } from "@/lib/practitioners";
import { SELLABLE_PRODUCT } from "@/lib/catalog";
import { LOCALES, localePath } from "@/i18n/config";
import { activeLocales } from "@/i18n/server";
import { articleHref, knowledgeCategoryHref } from "@/lib/knowledge-systems";
import { PUBLIC_FIXED_PATHS } from "@/lib/public-pages";
import { emergencyCountries } from "@/lib/emergency";
import { publishedAnatomyHrefs } from "@/lib/anatomy";

export const dynamic = "force-dynamic";

/**
 * Public pages only, each at its one canonical address (URL SRS): never account, admin, practitioner-portal,
 * checkout, search or token pages, and never an old address that redirects. Each URL lists its /hi and /pa versions.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [conditions, entries, practitioners, products, locales, articles, kcats, emCountries, anatomy] = await Promise.all([
    db.healthCondition.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.doctor.findMany({ where: BOOKABLE_PRACTITIONER, select: { slug: true } }),
    db.product.findMany({ where: SELLABLE_PRODUCT, select: { slug: true, updatedAt: true } }),
    activeLocales(),
    db.knowledgeArticle.findMany({ where: { status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }], category: { active: true } }, select: { slug: true, system: true, updatedAt: true, category: { select: { slug: true, section: true } } } }),
    // Category pages exist for Natural Wellness and Men's Health (the others list categories on a hub or section page).
    db.knowledgeCategory.findMany({ where: { active: true, system: { in: ["WELLNESS", "MENS_HEALTH"] } }, select: { slug: true, system: true, section: true } }),
    emergencyCountries(),
    publishedAnatomyHrefs(),
  ]);
  // Only languages switched on for the public are listed; English is always on.
  const alternates = (p: string) => ({
    languages: Object.fromEntries(locales.map((l) => {
      const path = localePath(l, p || "/");
      return [LOCALES[l].hreflang, `${base}${path === "/" ? "" : path}`];
    })),
  });
  const entry = (p: string, extra: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">) => ({ url: `${base}${p}`, alternates: alternates(p), ...extra });
  return [
    ...PUBLIC_FIXED_PATHS.map((p) => (p === "/" ? "" : p)).map((p) => entry(p, { changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...conditions.map((c) => entry(`/conditions/${c.slug}`, { lastModified: c.updatedAt, priority: 0.8 })),
    ...entries.map((e) => entry(`/knowledge/${e.slug}`, { lastModified: e.updatedAt, priority: 0.6 })),
    ...practitioners.map((d) => entry(`/practitioners/${d.slug}`, { priority: 0.6 })),
    ...articles.map((a) => entry(articleHref(a.system, a), { lastModified: a.updatedAt, priority: 0.8 })),
    ...kcats.map((c) => entry(knowledgeCategoryHref(c.system, c.slug, c.section), { changeFrequency: "weekly" as const, priority: 0.6 })),
    ...emCountries.map((c) => entry(`/emergency-services/${c.code.toLowerCase()}`, { changeFrequency: "weekly" as const, priority: 0.7 })),
    ...anatomy.map((a) => entry(a.href, { lastModified: a.updatedAt, priority: 0.6 })),
    ...products.map((p) => entry(`/shop/products/${p.slug}`, { lastModified: p.updatedAt, priority: 0.5 })),
  ];
}
