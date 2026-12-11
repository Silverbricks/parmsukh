import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { BOOKABLE_PRACTITIONER } from "@/lib/practitioners";
import { SELLABLE_PRODUCT } from "@/lib/catalog";
import { LOCALES, localePath } from "@/i18n/config";
import { activeLocales } from "@/i18n/server";
import { LIFESTYLE_SECTIONS, PHYSIO_SECTIONS, knowledgeHref } from "@/lib/knowledge-systems";

export const dynamic = "force-dynamic";

/** Public pages only: never account, admin, practitioner-portal, checkout or token pages. Each URL lists its /hi and /pa versions. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const fixed = ["", "/conditions", "/guidance", "/library", "/practitioners", "/physiotherapy", "/homoeopathy", "/ayurveda", "/book", "/store", "/equipment", "/ask", "/contact", "/about", "/privacy", "/privacy-centre", "/faqs", "/practitioner-signup", "/knowledge-centre", "/knowledge-centre/faqs", "/knowledge-centre/ask-parmsukh", "/knowledge-centre/understand-your-medicine-label", "/medical-disclaimer", "/library/natural-wellness", "/library/natural-wellness/faqs", "/library/natural-wellness/tools", "/physiotherapy/faq", "/physiotherapy/body-parts", ...PHYSIO_SECTIONS.map((x) => `/physiotherapy/${x}`), "/lifestyle-guidance", "/lifestyle-guidance/faq", "/lifestyle-guidance/tools", "/lifestyle-guidance/contact", ...LIFESTYLE_SECTIONS.map((x) => `/lifestyle-guidance/${x}`), "/mens-health", "/mens-health/faq", "/mens-health/private-help"];
  const [conditions, entries, practitioners, products, locales, articles, kcats] = await Promise.all([
    db.healthCondition.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.doctor.findMany({ where: BOOKABLE_PRACTITIONER, select: { slug: true } }),
    db.product.findMany({ where: SELLABLE_PRODUCT, select: { slug: true, updatedAt: true } }),
    activeLocales(),
    db.knowledgeArticle.findMany({ where: { status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }], category: { active: true } }, select: { slug: true, system: true, updatedAt: true, category: { select: { section: true } } } }),
    // Category pages exist only for systems without sections (Physiotherapy lists categories on its section pages).
    db.knowledgeCategory.findMany({ where: { active: true, system: "WELLNESS" }, select: { slug: true, system: true } }),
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
    ...fixed.map((p) => entry(p, { changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...conditions.map((c) => entry(`/conditions/${c.slug}`, { lastModified: c.updatedAt, priority: 0.8 })),
    ...entries.map((e) => entry(`/library/${e.slug}`, { lastModified: e.updatedAt, priority: 0.6 })),
    ...practitioners.map((d) => entry(`/practitioners/${d.slug}`, { priority: 0.6 })),
    ...articles.map((a) => entry(knowledgeHref(a.system, a.slug, a.category.section), { lastModified: a.updatedAt, priority: 0.8 })),
    ...kcats.map((c) => entry(`${knowledgeHref(c.system)}/categories/${c.slug}`, { changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => entry(`/store/${p.slug}`, { lastModified: p.updatedAt, priority: 0.5 })),
  ];
}
