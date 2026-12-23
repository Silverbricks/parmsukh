// Pure helpers for database-content translations (no server-only imports), shared by the app and prisma seeds.
import { createHash } from "node:crypto";

export const CONTENT_FIELDS = {
  condition: ["name", "altNames", "summary", "causes", "symptoms", "selfCare", "naturalApproaches", "homoeopathyInfo", "ayurvedaInfo", "herbalInfo", "evidenceNote", "precautions", "seekHelp", "emergencySigns", "seoTitle", "seoDescription", "riskFactors", "diagnosis", "conventionalCare", "prevention", "faqs", "homoeopathyInfo", "ayurvedaInfo", "herbalInfo", "premiumGuide"],
  library: ["title", "altNames", "summary", "traditional", "evidenceNote", "safety", "forms", "partsUsed", "preparation", "contraindications", "interactions"],
  product: ["name", "description", "ingredients", "packSize", "usage", "warnings", "permittedClaims", "intendedUse"],
  category: ["name"],
  // Natural Health Knowledge Centre
  article: ["title", "summary", "body", "seoTitle", "seoDescription", "imageAlt", "facts"],
  faq: ["question", "answer"],
  kcategory: ["name", "description"],
  // Anatomy SRS: body system and organ pages, and their diagrams' text
  anatomy: ["title", "summary", "body", "parts"],
  diagram: ["title", "altText", "description"],
} as const;
export type ContentEntity = keyof typeof CONTENT_FIELDS;
export const CONTENT_ENTITIES = Object.keys(CONTENT_FIELDS) as ContentEntity[];
export const isContentEntity = (x: unknown): x is ContentEntity => typeof x === "string" && x in CONTENT_FIELDS;
/** Fields shown as several lines (textarea) in the editor. */
export const LONG_FIELDS = new Set(["body", "facts", "parts", "answer", "summary", "causes", "symptoms", "selfCare", "naturalApproaches", "evidenceNote", "precautions", "seekHelp", "emergencySigns", "riskFactors", "diagnosis", "conventionalCare", "prevention", "faqs", "traditional", "safety", "preparation", "contraindications", "interactions", "description", "ingredients", "usage", "warnings", "permittedClaims", "intendedUse", "seoDescription"]);
export const MAX_CONTENT_FIELD = 40000; // article bodies

export type Fields = Record<string, string>;
// Herbal Library and condition library fields (2026-12-13) are optional, so existing translations stay current.
const ADDED_LATER = new Set(["facts", "partsUsed", "preparation", "contraindications", "interactions", "riskFactors", "diagnosis", "conventionalCare", "prevention", "faqs", "homoeopathyInfo", "ayurvedaInfo", "herbalInfo"]);

/** The English text of the translatable fields. */
export function sourceFields(entity: ContentEntity, row: Record<string, unknown>): Fields {
  const out: Fields = {};
  for (const f of CONTENT_FIELDS[entity]) {
    const v = typeof row[f] === "string" ? (row[f] as string) : "";
    // Fields added later are left out while empty, so adding one does not mark existing translations out of date.
    if (!v && ADDED_LATER.has(f)) continue;
    out[f] = v;
  }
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
    // Diagrams, tools and help panels in article bodies ([[diagram:…]], [[tool:…]], [[find-help]]) must stay.
    for (const tok of en.match(/\[\[[a-z:-]+\]\]/g) ?? []) if (v && !v.includes(tok)) problems.push(`token:${f}`);
    // Emergency numbers must not be lost in translation.
    if (/\b112\b/.test(en) && v && !/112/.test(v)) problems.push(`emergency:${f}`);
    if (/\b000\b/.test(en) && v && !/\b000\b/.test(v)) problems.push(`emergency:${f}`);
  }
  return [...new Set(problems)];
}
