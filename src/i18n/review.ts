// Pure rules for translation edits (shared by the admin actions and unit tests).
import { FILE_MESSAGES } from "./messages";
import { LOCALES, type Locale } from "./config";

export const MAX_TRANSLATION_LENGTH = 5000;
/** Placeholders like {name} and tags like <link>…</link> must survive translation unchanged. */
export const tokensOf = (s: string) => [...s.matchAll(/\{(\w+)\}|<\/?(\w+)>/g)].map((m) => m[0]).sort().join(" ");

/** Why a proposed translation cannot be saved, or null. */
export function translationProblem(locale: string, key: string, value: string): string | null {
  if (!(locale in LOCALES)) return "Unknown language.";
  const en = FILE_MESSAGES.en[key];
  if (en === undefined) return `Unknown key: ${key}`;
  const v = value.trim();
  if (!v) return "The translation cannot be empty.";
  if (v.length > MAX_TRANSLATION_LENGTH) return `Keep it under ${MAX_TRANSLATION_LENGTH} characters.`;
  if (tokensOf(v) !== tokensOf(en)) return `Keep these exactly as they are: ${tokensOf(en) || "(none)"}`;
  return null;
}

/** Keys of one language that are flagged as safety-critical: emergency, medical and legal wording. Reviewers see these first. */
export const isSafetyKey = (key: string) => /emergency|safety|warning|disclaimer|consent|privacy|legal|112|urgent|medical|evidence/i.test(key);

export type Coverage = { total: number; translated: number; reviewed: number; drafts: number };

/** Translated = has text in this language (file or published edit); reviewed = a person approved the current text. */
export function coverage(locale: Locale, rows: { key: string; value: string | null; draft: string | null; reviewedValue: string | null }[]): Coverage {
  const en = FILE_MESSAGES.en;
  const keys = Object.keys(en);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  let translated = 0, reviewed = 0, drafts = 0;
  for (const k of keys) {
    const r = byKey.get(k);
    const current = r?.value ?? FILE_MESSAGES[locale][k];
    if (current) translated++;
    if (locale === "en" ? !r?.value || r.reviewedValue === r.value : current && r?.reviewedValue === current) reviewed++;
    if (r?.draft) drafts++;
  }
  return { total: keys.length, translated, reviewed, drafts };
}
