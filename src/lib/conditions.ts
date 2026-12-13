import { DOSING_PATTERN, FORBIDDEN_CLAIMS } from "./catalog";
import { EVIDENCE_LABELS } from "./library";
import { SYSTEMS } from "./constants";

/**
 * Health condition pages (Health Hub). Pure rules, unit-tested. Pages are general education: they never diagnose,
 * give doses, promise cures or link to products. The review workflow is the library's (ENTRY_ACTIONS in library.ts).
 */

export const CONDITION_CATEGORIES = {
  GENERAL: "General health",
  DIGESTIVE: "Digestive health",
  JOINTS: "Bones, joints & muscles",
  SKIN_HAIR: "Skin & hair",
  STRESS_SLEEP: "Stress, sleep & relationships",
  WOMENS: "Women's health",
  MENS: "Men's health",
  SEXUAL: "Sexual & reproductive wellbeing",
  PREGNANCY: "Pregnancy & fertility",
  CHILDREN: "Children's health",
  SENIOR: "Healthy ageing",
} as const;
export type ConditionCategory = keyof typeof CONDITION_CATEGORIES;

/**
 * Groups within the three condition libraries (General, Digestive by organ, Bones/Joints/Muscles). A structural
 * taxonomy for browsing only, set by PARMSUKH; the owner may change it. Labels live in conditions.subgroup.*.
 */
export const CONDITION_SUBGROUPS: Partial<Record<ConditionCategory, readonly string[]>> = {
  GENERAL: ["infections", "fever-pain", "allergies", "breathing", "heart-circulation", "metabolic-hormones", "blood", "kidney-urinary", "eyes-ears-nose-throat", "everyday"],
  DIGESTIVE: ["mouth-oesophagus", "stomach", "small-intestine", "bowel", "rectum-anus", "liver-gallbladder", "pancreas", "general-digestive"],
  JOINTS: ["bones", "joints", "spine-back", "muscles", "tendons-ligaments", "inflammatory"],
};
export const subgroupsOf = (category: string): readonly string[] => CONDITION_SUBGROUPS[category as ConditionCategory] ?? [];
export const isSubgroup = (category: string, subgroup: string) => subgroupsOf(category).includes(subgroup);

/** Condition FAQs are written as "Q: question" lines each followed by "A: answer" lines. */
export function parseConditionFaqs(s: string): { q: string; a: string }[] {
  const out: { q: string; a: string }[] = [];
  for (const raw of s.replace(/\r\n/g, "\n").split("\n")) {
    const l = raw.trim();
    if (/^Q:/i.test(l)) out.push({ q: l.slice(2).trim(), a: "" });
    else if (/^A:/i.test(l) && out.length) out[out.length - 1].a = [out[out.length - 1].a, l.slice(2).trim()].filter(Boolean).join(" ");
    else if (l && out.length && out[out.length - 1].a) out[out.length - 1].a += ` ${l}`;
  }
  return out.filter((f) => f.q && f.a);
}

/**
 * Categories covered by India's Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954 (for example sexual
 * disorders, fertility and conception). Their pages carry an extra notice and must never be used to promote remedies.
 */
export const RESTRICTED_CATEGORIES: ConditionCategory[] = ["SEXUAL", "PREGNANCY"];

/** Wording that tells the reader what they have. Condition pages describe conditions; they do not diagnose the reader. */
export const DIAGNOSIS_PATTERN = /\b(you (?:have|are suffering from|definitely|probably have)|this means you|self[- ]diagnos\w*|diagnose yourself)\b/i;

export type ConditionForCheck = {
  name: string; category: string; subgroup?: string; summary: string; causes: string; symptoms: string; selfCare: string; naturalApproaches: string;
  evidenceLabel: string; precautions: string; seekHelp: string; emergencySigns: string; sources: string; practitionerSystems: string; seoDescription: string;
  riskFactors?: string; diagnosis?: string; conventionalCare?: string; prevention?: string; faqs?: string;
};

export function conditionProblems(c: ConditionForCheck): string[] {
  const out: string[] = [];
  if (!c.name.trim()) out.push("Name is required.");
  if (!(c.category in CONDITION_CATEGORIES)) out.push("Choose a category.");
  if (c.subgroup && !isSubgroup(c.category, c.subgroup)) out.push("Choose a group that belongs to the category.");
  if (c.faqs?.trim() && parseConditionFaqs(c.faqs).length === 0) out.push('Write each FAQ as a "Q:" line followed by an "A:" line.');
  if (c.summary.trim().length < 60) out.push("Write an overview of at least 60 characters.");
  if (!c.symptoms.trim()) out.push("Describe the common signs.");
  if (!c.seekHelp.trim()) out.push("Say when to see a doctor.");
  if (!c.emergencySigns.trim()) out.push("List the warning signs that need emergency care.");
  if (!c.sources.trim()) out.push("List at least one source.");
  if (c.naturalApproaches.trim() && !(c.evidenceLabel in EVIDENCE_LABELS)) out.push("Choose an evidence label for the natural approaches.");
  if (c.seoDescription.length > 160) out.push("Search description must be 160 characters or fewer.");
  for (const s of c.practitionerSystems.split(",").filter(Boolean)) if (!(s in SYSTEMS)) out.push(`Unknown practitioner category: ${s}.`);
  const fields: [string, string][] = [
    ["Overview", c.summary], ["Causes", c.causes], ["Signs", c.symptoms], ["Self-care", c.selfCare], ["Natural approaches", c.naturalApproaches],
    ["Precautions", c.precautions], ["When to see a doctor", c.seekHelp],
    ["Risk factors", c.riskFactors ?? ""], ["Diagnosis", c.diagnosis ?? ""], ["Conventional care", c.conventionalCare ?? ""],
    ["Prevention", c.prevention ?? ""], ["FAQs", c.faqs ?? ""],
  ];
  for (const [field, text] of fields) {
    if (DOSING_PATTERN.test(text)) out.push(`${field} contains a dose or dosing schedule. Condition pages must not give doses.`);
    if (FORBIDDEN_CLAIMS.test(text)) out.push(`${field} contains a claim that is not allowed (cure, guarantee, "no side effects", miracle).`);
    if (DIAGNOSIS_PATTERN.test(text)) out.push(`${field} speaks as if diagnosing the reader ("you have…"). Describe the condition in general terms.`);
  }
  return out;
}

export const splitCsv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
