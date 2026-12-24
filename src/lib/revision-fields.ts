/**
 * Revision history (CMS Phase 0, owner-approved plan 15 Dec 2026): which fields of each content type are saved as a
 * previous version and can be restored. Pure data and helpers (no database), shared by the server actions and tests.
 * Category and address are not part of a revision: moving content changes its web address, which has its own
 * redirect rules, so a restore never moves anything.
 */
export const REVISION_FIELDS = {
  KnowledgeArticle: ["title", "summary", "body", "seoTitle", "seoDescription", "references", "imageAlt", "facts", "related", "sort", "tags", "correctionNote"],
  KnowledgeFaq: ["question", "answer", "references", "articleSlug", "sort"],
  // Addendum AD phase 6: managed fixed pages keep their whole working copy (every language) per version.
  ManagedPage: ["textsJson"],
} as const;

export type RevisionEntity = keyof typeof REVISION_FIELDS;
export type RevisionData = Record<string, string | number>;

export const isRevisionEntity = (v: string): v is RevisionEntity => v in REVISION_FIELDS;

/** The saved part of a row: only the listed fields, as strings or numbers. */
export function pickRevision(entity: RevisionEntity, row: Record<string, unknown>): RevisionData {
  const out: RevisionData = {};
  for (const f of REVISION_FIELDS[entity]) {
    const v = row[f];
    out[f] = typeof v === "number" ? v : v == null ? "" : String(v);
  }
  return out;
}

/** Fields that differ between two saved versions (or a version and the current row). */
export function changedFields(entity: RevisionEntity, a: RevisionData, b: RevisionData): string[] {
  return REVISION_FIELDS[entity].filter((f) => String(a[f] ?? "") !== String(b[f] ?? ""));
}

/** Parse a stored revision safely: unknown fields are dropped, missing ones become empty. */
export function parseRevision(entity: RevisionEntity, json: string): RevisionData {
  let raw: Record<string, unknown> = {};
  try { const v = JSON.parse(json); if (v && typeof v === "object") raw = v as Record<string, unknown>; } catch { /* empty */ }
  return pickRevision(entity, raw);
}
