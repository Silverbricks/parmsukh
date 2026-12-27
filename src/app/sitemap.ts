import { customPath, parseSettings } from "@/lib/page-blocks";
import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { bookableWhere } from "@/lib/practitioners";
import { SELLABLE_PRODUCT } from "@/lib/catalog";
import { LOCALES, localePath } from "@/i18n/config";
import { activeLocales } from "@/i18n/server";
import { articleHref, knowledgeCategoryHref } from "@/lib/knowledge-systems";
import { PUBLIC_FIXED_PATHS } from "@/lib/public-pages";
import { publishedAnatomyHrefs } from "@/lib/anatomy";
import { publishedPolicies } from "@/lib/policies";
import { publicStories, storiesPublic } from "@/lib/stories";
import { featureStates } from "@/lib/features";
import { defaultState, gate, moduleForPath } from "@/lib/modules";

export const dynamic = "force-dynamic";

/**
 * Public pages only, each at its one canonical address (URL SRS): never account, admin, practitioner-portal,
 * checkout, search or token pages, and never an old address that redirects. Each URL lists its /hi and /pa versions.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [conditions, entries, practitioners, products, locales, articles, kcats, anatomy, policies, storiesOn, stories, states, builderPages] = await Promise.all([
    db.healthCondition.findMany({ where: { status: "PUBLISHED", linkTo: "" }, select: { slug: true, updatedAt: true } }),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.doctor.findMany({ where: bookableWhere(), select: { slug: true } }),
    db.product.findMany({ where: SELLABLE_PRODUCT, select: { slug: true, updatedAt: true } }),
    activeLocales(),
    db.knowledgeArticle.findMany({ where: { status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }], category: { active: true } }, select: { slug: true, system: true, updatedAt: true, category: { select: { slug: true, section: true } } } }),
    // Category pages exist for Natural Wellness and Sexual Health (the others list categories on a hub or section page).
    db.knowledgeCategory.findMany({ where: { active: true, system: { in: ["WELLNESS", "SEXUAL_HEALTH"] } }, select: { slug: true, system: true, section: true } }),
    publishedAnatomyHrefs(),
    publishedPolicies(),
    // Health Stories: only while the section is public, and only stories that pass every consent and review rule now.
    storiesPublic(),
    publicStories(),
    featureStates(),
    // Growth Centre phase 9: published public builder pages that are not set to noindex.
    db.managedPage.findMany({ where: { slug: { not: null }, audience: "PUBLIC", status: "PUBLISHED", publishedJson: { not: "" }, OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] }, select: { slug: true, settingsJson: true, updatedAt: true } }),
  ]);
  // Feature Control Centre: pages of a module that visitors cannot open right now are left out.
  const open = (u: { url: string }) => {
    const p = u.url.slice(base.length) || "/";
    const m = moduleForPath(p);
    return !m || !gate(m, states.get(m.key) ?? defaultState(m), "GUEST");
  };
  // Only languages switched on for the public are listed; English is always on.
  const alternates = (p: string) => ({
    languages: Object.fromEntries(locales.map((l) => {
      const path = localePath(l, p || "/");
      return [LOCALES[l].hreflang, `${base}${path === "/" ? "" : path}`];
    })),
  });
  const entry = (p: string, extra: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">) => ({ url: `${base}${p}`, alternates: alternates(p), ...extra });
  const all: MetadataRoute.Sitemap = [
    ...PUBLIC_FIXED_PATHS.map((p) => (p === "/" ? "" : p)).map((p) => entry(p, { changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...conditions.map((c) => entry(`/health-library/${c.slug}`, { lastModified: c.updatedAt, priority: 0.8 })),
    ...entries.map((e) => entry(`/knowledge/${e.slug}`, { lastModified: e.updatedAt, priority: 0.6 })),
    ...practitioners.map((d) => entry(`/practitioners/${d.slug}`, { priority: 0.6 })),
    ...articles.map((a) => entry(articleHref(a.system, a), { lastModified: a.updatedAt, priority: 0.8 })),
    ...kcats.map((c) => entry(knowledgeCategoryHref(c.system, c.slug, c.section), { changeFrequency: "weekly" as const, priority: 0.6 })),
    ...anatomy.map((a) => entry(a.href, { lastModified: a.updatedAt, priority: 0.6 })),
    ...products.map((p) => entry(`/shop/products/${p.slug}`, { lastModified: p.updatedAt, priority: 0.5 })),
    ...policies.map((p) => entry(`/policies/${p}`, { changeFrequency: "monthly" as const, priority: 0.3 })),
    ...builderPages.filter((b) => !parseSettings(b.settingsJson).noindex).map((b) => entry(customPath(b.slug!), { lastModified: b.updatedAt, priority: 0.5 })),
    ...(storiesOn ? [entry("/health-stories", { changeFrequency: "weekly" as const, priority: 0.5 }), ...stories.map((x) => entry(`/health-stories/${x.slug}`, { lastModified: x.updatedAt, priority: 0.5 }))] : []),
  ];
  return all.filter(open);
}
