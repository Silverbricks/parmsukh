// Addendum AD phase 7 (AD-T1–T3): one side-by-side view of every language of every kind of managed text. Pure: no
// database. The states mean the same thing everywhere:
//   live     – visitors (or recipients) see this language now
//   approved – checked and approved, waiting for its publishing time (or ready to send)
//   draft    – written but not approved; visitors see the English instead
//   missing  – not written; the English is used
//   outdated – the English changed after this translation was approved; the English is shown until it is updated
//   ended    – archived, withdrawn or expired
// A translation that is not approved is never shown anywhere (the English shows instead): this view only reports it.
export const LANG_STATES = ["live", "approved", "draft", "missing", "outdated", "ended"] as const;
export type LangState = (typeof LANG_STATES)[number];

type PageTexts = Partial<Record<string, { title: string; body: string; approved?: boolean }>>;
/** Managed pages: published copy first, then the working copy. */
export function pageLangState(texts: PageTexts, published: PageTexts, locale: string, live: boolean, archived: boolean): LangState {
  if (archived) return "ended";
  if (published[locale] && live) return "live";
  const w = texts[locale];
  if (!w || !w.title.trim()) return "missing";
  return w.approved ? "approved" : "draft";
}

type AnnTexts = Partial<Record<string, { heading: string; body: string; approved?: boolean }>>;
/** Announcements: `shown` is shownStatus() (DRAFT | IN_REVIEW | SCHEDULED | LIVE | EXPIRED | WITHDRAWN). */
export function announcementLangState(texts: AnnTexts, shown: string, locale: string): LangState {
  const v = texts[locale];
  if (!v || !(v.heading.trim() || v.body.trim())) return "missing";
  if (shown === "EXPIRED" || shown === "WITHDRAWN") return "ended";
  if (locale !== "en" && !v.approved) return "draft";
  if (shown === "LIVE") return "live";
  if (shown === "SCHEDULED") return "approved";
  return "draft";
}

/** Marketing message templates: one row per language (status DRAFT | APPROVED | ARCHIVED). */
export function templateLangState(row: { status: string } | undefined): LangState {
  if (!row) return "missing";
  if (row.status === "ARCHIVED") return "ended";
  return row.status === "APPROVED" ? "approved" : "draft";
}

/** Database content (conditions, library, articles…): the ContentTranslation row against the English fingerprint. */
export function contentLangState(tr: { published: string | null; draft: string | null; sourceHash: string | null } | undefined, englishHash: string): LangState {
  if (!tr?.published) return tr?.draft ? "draft" : "missing";
  if (tr.sourceHash !== englishHash) return "outdated";
  return "live";
}

export type Tally = Record<LangState, number> & { total: number };
export const emptyTally = (): Tally => ({ total: 0, live: 0, approved: 0, draft: 0, missing: 0, outdated: 0, ended: 0 });
export function tally(states: LangState[]): Tally {
  const t = emptyTally();
  for (const s of states) { t[s]++; t.total++; }
  return t;
}

/**
 * Website, email and notification wording (TranslationEntry over the built-in files), per namespace. `reviewed` counts
 * keys whose current text a person has checked; `drafts` keys with a change waiting for a second person's approval.
 */
export function namespaceCoverage(
  ns: string, locale: string, enKeys: string[], fileText: Record<string, string | undefined>,
  rows: { key: string; value: string | null; draft: string | null; reviewedValue: string | null }[],
): { total: number; translated: number; reviewed: number; drafts: number } {
  const keys = enKeys.filter((k) => k.startsWith(`${ns}.`));
  const byKey = new Map(rows.map((r) => [r.key, r]));
  let translated = 0, reviewed = 0, drafts = 0;
  for (const k of keys) {
    const r = byKey.get(k);
    const current = r?.value ?? fileText[k];
    if (current) translated++;
    if (locale === "en" ? !r?.value || r.reviewedValue === r.value : !!current && r?.reviewedValue === current) reviewed++;
    if (r?.draft) drafts++;
  }
  return { total: keys.length, translated, reviewed, drafts };
}
