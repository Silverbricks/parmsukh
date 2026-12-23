import { db } from "./db";
import { RESERVED_SLUGS, articleHref, isKnowledgeSystem, knowledgeCategoryHref } from "./knowledge-systems";

/**
 * Public addresses of CMS items (URL SRS §CMS). Knowledge articles, Health Library entries and health conditions
 * share address spaces (/knowledge/{slug}, /health-library/{slug}), so one slug is never used by two of them.
 */
export const ADDRESS_ENTITIES = ["KnowledgeArticle", "KnowledgeCategory", "HealthCondition", "LibraryEntry", "Product"] as const;
export type AddressEntity = (typeof ADDRESS_ENTITIES)[number];
export const isAddressEntity = (v: string): v is AddressEntity => (ADDRESS_ENTITIES as readonly string[]).includes(v);
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Is this slug already used (or reserved) in the item's address space? `except` is the item itself. */
export async function slugTaken(entity: AddressEntity, slug: string, exceptId?: string): Promise<boolean> {
  const not = exceptId ? { id: { not: exceptId } } : {};
  if (entity === "KnowledgeCategory") return (await db.knowledgeCategory.count({ where: { slug, ...not } })) > 0;
  if (entity === "Product") return (await db.product.count({ where: { slug, ...not } })) > 0;
  if (RESERVED_SLUGS.has(slug)) return true;
  const [a, l, c] = await Promise.all([
    db.knowledgeArticle.count({ where: { slug, ...(entity === "KnowledgeArticle" ? not : {}) } }),
    db.libraryEntry.count({ where: { slug, ...(entity === "LibraryEntry" ? not : {}) } }),
    db.healthCondition.count({ where: { slug, ...(entity === "HealthCondition" ? not : {}) } }),
  ]);
  return a + l + c > 0;
}

export type Address = { slug: string; path: string | null; everPublic: boolean };

/** The item's slug, its public page (null where it has no page of its own) and whether it has ever been public. */
export async function addressOf(entity: AddressEntity, id: string): Promise<Address | null> {
  switch (entity) {
    case "KnowledgeArticle": {
      const a = await db.knowledgeArticle.findUnique({ where: { id }, select: { slug: true, system: true, publishedAt: true, status: true, category: { select: { slug: true, section: true } } } });
      return a ? { slug: a.slug, path: articleHref(a.system, a), everPublic: !!a.publishedAt || a.status === "PUBLISHED" } : null;
    }
    case "KnowledgeCategory": {
      const c = await db.knowledgeCategory.findUnique({ where: { id }, select: { slug: true, system: true, section: true } });
      if (!c) return null;
      const href = isKnowledgeSystem(c.system) ? knowledgeCategoryHref(c.system, c.slug, c.section) : "";
      // Only Natural Wellness and Men's Health categories have pages; the others are a place on a section page.
      return { slug: c.slug, path: href.includes("#") || !href.includes("/category/") ? null : href, everPublic: true };
    }
    case "HealthCondition": {
      const c = await db.healthCondition.findUnique({ where: { id }, select: { slug: true, publishedAt: true, status: true } });
      return c ? { slug: c.slug, path: `/health-library/${c.slug}`, everPublic: !!c.publishedAt || c.status === "PUBLISHED" } : null;
    }
    case "LibraryEntry": {
      const e = await db.libraryEntry.findUnique({ where: { id }, select: { slug: true, publishedAt: true, status: true } });
      return e ? { slug: e.slug, path: `/knowledge/${e.slug}`, everPublic: !!e.publishedAt || e.status === "PUBLISHED" } : null;
    }
    case "Product": {
      const p = await db.product.findUnique({ where: { id }, select: { slug: true, status: true } });
      return p ? { slug: p.slug, path: `/shop/products/${p.slug}`, everPublic: p.status === "PUBLISHED" } : null;
    }
  }
}

/** Replace one slug in a comma-separated list ("a,b,c"). */
export const swapInList = (csv: string, from: string, to: string) => csv.split(",").map((s) => (s.trim() === from ? to : s.trim())).filter(Boolean).join(",");
