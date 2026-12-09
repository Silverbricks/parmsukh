import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";
import { DEFAULT_LOCALE } from "@/i18n/config";

/**
 * Hindi/Punjabi versions of database content (SRS Multilingual: "all dynamic content supports translations").
 * A translation is shown only when it is published AND was approved against the current English text;
 * otherwise visitors see the English with the "English only" note. IDs, slugs, SKUs, prices and brand
 * names are never translated.
 */
export const CONTENT_FIELDS = {
  condition: ["name", "altNames", "summary", "causes", "symptoms", "selfCare", "naturalApproaches", "evidenceNote", "precautions", "seekHelp", "emergencySigns", "seoTitle", "seoDescription"],
  library: ["title", "altNames", "summary", "traditional", "evidenceNote", "safety", "forms"],
  product: ["name", "description", "ingredients", "packSize", "usage", "warnings", "permittedClaims", "intendedUse"],
  category: ["name"],
} as const;
export type ContentEntity = keyof typeof CONTENT_FIELDS;
export const CONTENT_ENTITIES = Object.keys(CONTENT_FIELDS) as ContentEntity[];
export const isContentEntity = (x: unknown): x is ContentEntity => typeof x === "string" && x in CONTENT_FIELDS;
/** Fields shown as several lines (textarea) in the editor. */
export const LONG_FIELDS = new Set(["summary", "causes", "symptoms", "selfCare", "naturalApproaches", "evidenceNote", "precautions", "seekHelp", "emergencySigns", "traditional", "safety", "description", "ingredients", "usage", "warnings", "permittedClaims", "intendedUse", "seoDescription"]);
export const MAX_CONTENT_FIELD = 8000;

type Fields = Record<string, string>;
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

/** The English text of the translatable fields. */
export function sourceFields(entity: ContentEntity, row: Record<string, unknown>): Fields {
  const out: Fields = {};
  for (const f of CONTENT_FIELDS[entity]) out[f] = typeof row[f] === "string" ? (row[f] as string) : "";
  return out;
}

/** Fingerprint of the English the translation was made from. */
export function sourceHash(entity: ContentEntity, row: Record<string, unknown>) {
  return createHash("sha256").update(JSON.stringify(sourceFields(entity, row))).digest("hex").slice(0, 32);
}

export function parseFields(json: string | null | undefined): Fields {
  if (!json) return {};
  try {
    const v = JSON.parse(json);
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: Fields = {};
    for (const [k, s] of Object.entries(v)) if (typeof s === "string") out[k] = s;
    return out;
  } catch { return {}; }
}

/**
 * Problems that stop a translation being saved or published. Every field that has English text needs a
 * translation (a half-translated safety section is worse than English with a note), placeholders such as
 * links must be kept, and nothing may exceed the length limit.
 */
export function contentTranslationProblems(entity: ContentEntity, english: Fields, tr: Fields, opts: { complete: boolean }): string[] {
  const problems: string[] = [];
  for (const f of CONTENT_FIELDS[entity]) {
    const en = (english[f] ?? "").trim();
    const v = (tr[f] ?? "").trim();
    if (v.length > MAX_CONTENT_FIELD) problems.push(`tooLong:${f}`);
    if (opts.complete && en && !v) problems.push(`missing:${f}`);
    // URLs in the English (e.g. in sources or notes) must be carried over unchanged.
    for (const url of en.match(/https?:\/\/\S+/g) ?? []) if (v && !v.includes(url)) problems.push(`url:${f}`);
    // Emergency number must not be lost in translation.
    if (/\b112\b/.test(en) && v && !/112/.test(v)) problems.push(`emergency:${f}`);
  }
  return [...new Set(problems)];
}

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
