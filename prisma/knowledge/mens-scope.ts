/**
 * Men's Health scope (owner decision, 15 Dec 2026): the section covers men's sexual and related problems only —
 * sexual health, penis and genital health including STIs, fertility and sperm, testosterone and hormones, plus three
 * sexual-health pages that were filed elsewhere. General health, prostate and urinary, mental wellness and fitness pages
 * are ARCHIVED (kept in the database and in the seed files so they can be restored), and their groups are hidden.
 */

/** The 27 pages taken out of Men's Health. */
export const MENS_ARCHIVED = new Set([
  // General men's health (except diabetes-and-sexual-health, which moves to Sexual health)
  "male-hair-loss", "premature-greying", "weight-gain-in-men", "high-blood-pressure-in-men", "high-cholesterol-in-men",
  "heart-health-for-men", "fatigue-and-weakness", "poor-sleep-in-men", "back-pain-in-men", "joint-pain-in-men", "digestive-problems-in-men",
  // Lifestyle & fitness (except sexual-wellness-education and relationship-wellbeing)
  "healthy-eating-for-men", "weight-management-for-men", "exercise-and-fitness-for-men", "muscle-building", "sleep-improvement-for-men",
  "healthy-ageing-for-men", "smoking-and-substance-use-support",
  // Prostate & urinary
  "prostatitis", "enlarged-prostate", "frequent-urination", "difficulty-passing-urine", "blood-in-urine", "kidney-and-urinary-health",
  // Mental wellness
  "stress-and-anxiety-in-men", "depression-in-men", "stress-management-for-men",
]);

/** Groups hidden from the Men's Health page (category.active = false). */
export const MENS_HIDDEN_CATEGORIES = new Set(["mh-general", "mh-lifestyle", "mh-prostate-urinary", "mh-mental"]);

/** Sexual-health pages that lived in a hidden group: they move to Sexual health. */
export const MENS_MOVE_TO_SEXUAL = new Set(["diabetes-and-sexual-health", "sexual-wellness-education", "relationship-wellbeing"]);

const ARCH = [...MENS_ARCHIVED].join("|");
const L = String.raw`\[[^\]]+\]\(/(?:mens-health|knowledge)/(?:${ARCH})\)`;

/** Removes links to archived pages from a body or FAQ answer, keeping the sentence readable. */
export function unlinkArchived(text: string): string {
  return text
    .replace(new RegExp(String.raw`;\s*see ${L}(?:\s+and\s+${L})*\.`, "g"), ".")
    .replace(new RegExp(String.raw`\s*See (?:also )?${L}(?:\s+and\s+${L})*\.`, "g"), "")
    .replace(new RegExp(String.raw`^- Read more in ${L}\.\r?\n`, "gm"), "")
    .replace(new RegExp(String.raw`\s+and\s+${L}`, "g"), "")
    .replace(new RegExp(String.raw`\[([^\]]+)\]\(/(?:mens-health|knowledge)/(?:${ARCH})\)`, "g"), "$1");
}

/** Related pages without the archived ones. */
export const keepRelated = (related: string[]) => related.filter((r) => !MENS_ARCHIVED.has(r));
