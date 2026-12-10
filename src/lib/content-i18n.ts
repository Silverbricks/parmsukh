import "server-only";
import { db } from "./db";
import { DEFAULT_LOCALE } from "@/i18n/config";

/**
 * Hindi/Punjabi versions of database content (SRS Multilingual: "all dynamic content supports translations").
 * A translation is shown only when it is published AND was approved against the current English text;
 * otherwise visitors see the English with the "English only" note. IDs, slugs, SKUs, prices and brand
 * names are never translated.
 */
export * from "./content-fields";
import { CONTENT_FIELDS, parseFields, sourceHash, type ContentEntity } from "./content-fields";

/**
 * The visitor's language. Loaded on use, and English outside a web request (scripts and unit tests call the
 * store helpers directly), so this module never breaks code that runs without a visitor.
 */
const currentLocale = async (): Promise<string> => {
  try { return await (await import("@/i18n/server")).getLocale(); } catch (e) {
    // Next.js signals (dynamic rendering, redirects) carry a digest and must pass through.
    if (e && typeof e === "object" && "digest" in e) throw e;
    return DEFAULT_LOCALE;
  }
};
export type SourceRow = { id: string } & Record<string, unknown>;


/**
 * Overlay published, up-to-date translations onto rows. `translated` tells the page whether to show the
 * "English only" note. With English selected the rows are returned unchanged.
 */
export async function localizeRows<T extends SourceRow>(entity: ContentEntity, rows: T[], locale?: string): Promise<(T & { translated: boolean })[]> {
  const l = locale ?? (await currentLocale());
  if (l === DEFAULT_LOCALE || rows.length === 0) return rows.map((r) => ({ ...r, translated: l === DEFAULT_LOCALE }));
  const trs = await db.contentTranslation.findMany({
    where: { entity, locale: l, entityId: { in: rows.map((r) => r.id) }, published: { not: null } },
    select: { entityId: true, published: true, sourceHash: true },
  });
  const byId = new Map(trs.map((t) => [t.entityId, t]));
  return rows.map((r) => {
    const t = byId.get(r.id);
    if (!t || t.sourceHash !== sourceHash(entity, r)) return { ...r, translated: false };
    const fields = parseFields(t.published);
    const merged: Record<string, unknown> = { ...r };
    for (const f of CONTENT_FIELDS[entity]) if (fields[f]) merged[f] = fields[f];
    return { ...(merged as T), translated: true };
  });
}

export async function localizeRow<T extends SourceRow>(entity: ContentEntity, row: T, locale?: string) {
  return (await localizeRows(entity, [row], locale))[0];
}

/** Products carry their category; translate both. */
export async function localizeProducts<T extends SourceRow & { category?: SourceRow | null }>(rows: T[], locale?: string) {
  const out = await localizeRows("product", rows, locale);
  const cats = rows.map((r) => r.category).filter((c): c is SourceRow => !!c);
  if (!cats.length) return out;
  const unique = [...new Map(cats.map((c) => [c.id, c])).values()];
  const localized = new Map((await localizeRows("category", unique, locale)).map((c) => [c.id, c]));
  return out.map((p) => (p.category ? { ...p, category: localized.get(p.category.id) ?? p.category } : p));
}

/** IDs whose published translation in this language contains the search text (multilingual search). */
export async function translatedMatches(entity: ContentEntity, q: string, locale?: string): Promise<string[]> {
  const l = locale ?? (await currentLocale());
  if (l === DEFAULT_LOCALE || q.trim().length < 2) return [];
  const rows = await db.contentTranslation.findMany({ where: { entity, locale: l, published: { contains: q.trim() } }, select: { entityId: true }, take: 200 });
  return rows.map((r) => r.entityId);
}

/** Prisma `select` with every field the translation fingerprint needs, plus any extra fields. */
export function contentSelect<E extends ContentEntity, X extends Record<string, true>>(entity: E, extra: X) {
  const s: Record<string, true> = { id: true };
  for (const f of CONTENT_FIELDS[entity]) s[f] = true;
  return { ...s, ...extra } as { id: true } & { [K in (typeof CONTENT_FIELDS)[E][number]]: true } & X;
}
