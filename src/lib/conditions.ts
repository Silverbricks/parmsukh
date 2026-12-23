import { DOSING_PATTERN, FORBIDDEN_CLAIMS } from "./catalog";
import { EVIDENCE_LABELS } from "./library";
import { SYSTEMS } from "./constants";

/**
 * Health condition pages (Health Hub). Pure rules, unit-tested. Pages are general education: they never diagnose,
 * give doses, promise cures or link to products. The review workflow is the library's (ENTRY_ACTIONS in library.ts).
 */

export const CONDITION_CATEGORIES = {
  // The Natural Health & Treatment Library's nine categories (owner request 22 Dec 2026) come first.
  MENS: "Men's health",
  WOMENS: "Women's health",
  DIGESTIVE: "Digestive health",
  KIDNEY_URINARY: "Kidney & urinary health",
  HEART_METABOLIC: "Heart & metabolic health",
  SKIN_HAIR: "Skin & hair",
  STRESS_SLEEP: "Brain, sleep & mental wellbeing",
  JOINTS: "Bones, joints & muscles",
  RESPIRATORY: "Respiratory health",
  GENERAL: "General health",
  SEXUAL: "Sexual & reproductive wellbeing",
  PREGNANCY: "Pregnancy & fertility",
  CHILDREN: "Children's health",
  SENIOR: "Healthy ageing",
} as const;
export type ConditionCategory = keyof typeof CONDITION_CATEGORIES;
/** The library's nine categories, in the owner's order. The others stay available for pages that need them. */
export const LIBRARY_CATEGORIES: ConditionCategory[] = ["MENS", "WOMENS", "DIGESTIVE", "KIDNEY_URINARY", "HEART_METABOLIC", "SKIN_HAIR", "STRESS_SLEEP", "JOINTS", "RESPIRATORY"];
/** The categories an entry is listed in: its own and any others it is also shown in. */
export const categoriesOf = (c: { category: string; extraCategories?: string }) => [c.category, ...(c.extraCategories ?? "").split(",").map((x) => x.trim()).filter((x) => x && x !== c.category && x in CONDITION_CATEGORIES)];
/** An address on this website that a linked entry may stand for (a Sexual Health page today). */
export const LINK_TO = /^\/sexual-health\/[a-z0-9-]+\/[a-z0-9-]+$/;

/**
 * Groups within the three condition libraries (General, Digestive by organ, Bones/Joints/Muscles). A structural
 * taxonomy for browsing only, approved by the owner on 13 Dec 2026. These are the DEFAULTS: the live list is the
 * ConditionGroup table (src/lib/condition-groups.ts), which admins can extend without code changes. Default labels
 * live in conditions.subgroup.*.
 */
export const CONDITION_SUBGROUPS: Partial<Record<ConditionCategory, readonly string[]>> = {
  GENERAL: ["infections", "fever-pain", "allergies", "breathing", "heart-circulation", "metabolic-hormones", "blood", "kidney-urinary", "eyes-ears-nose-throat", "everyday"],
  DIGESTIVE: ["mouth-oesophagus", "stomach", "small-intestine", "bowel", "rectum-anus", "liver-gallbladder", "pancreas", "general-digestive"],
  JOINTS: ["bones", "joints", "spine-back", "muscles", "tendons-ligaments", "inflammatory"],
};
export const subgroupsOf = (category: string): readonly string[] => CONDITION_SUBGROUPS[category as ConditionCategory] ?? [];
/** Groups are configurable (ConditionGroup table); pass the live list, or the defaults are used. */
export type GroupRef = { category: string; key: string };
export const isSubgroup = (category: string, subgroup: string, groups?: readonly GroupRef[]) =>
  groups ? groups.some((g) => g.category === category && g.key === subgroup) : subgroupsOf(category).includes(subgroup);
export const GROUP_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Problems with a new or edited group (pure, unit-tested). */
export function groupProblem(g: { category: string; key: string; name: string }): string | null {
  if (!(g.category in CONDITION_CATEGORIES)) return "groupCategory";
  if (!GROUP_KEY.test(g.key) || g.key.length > 40) return "groupKey";
  if (g.name.trim().length < 2 || g.name.length > 80) return "groupName";
  return null;
}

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
  groups?: readonly GroupRef[];
  homoeopathyInfo?: string; ayurvedaInfo?: string; herbalInfo?: string;
  name: string; category: string; subgroup?: string; summary: string; causes: string; symptoms: string; selfCare: string; naturalApproaches: string;
  evidenceLabel: string; precautions: string; seekHelp: string; emergencySigns: string; sources: string; practitionerSystems: string; seoDescription: string;
  riskFactors?: string; diagnosis?: string; conventionalCare?: string; prevention?: string; faqs?: string;
  /** Library entry that is a link to an existing page (Sexual Health): only its card text is checked. */
  linkTo?: string;
  /** The detailed guide shown to premium readers (Natural Health & Treatment Library). */
  premiumGuide?: string;
};

export function conditionProblems(c: ConditionForCheck): string[] {
  const out: string[] = [];
  // A linked entry stands for an existing page (owner decision 23 Dec 2026: link, do not duplicate). Only its card is
  // written here; the page it links to carries the full text and its own review.
  if (c.linkTo) {
    if (!c.name.trim()) out.push("Name is required.");
    if (!(c.category in CONDITION_CATEGORIES)) out.push("Choose a category.");
    if (!LINK_TO.test(c.linkTo)) out.push("A linked entry must point to a Sexual Health page address (/sexual-health/topic/page).");
    if (c.summary.trim().length < 40) out.push("Write a library card description of at least 40 characters.");
    for (const text of [c.summary, c.premiumGuide ?? "", c.homoeopathyInfo ?? "", c.ayurvedaInfo ?? "", c.herbalInfo ?? "", c.naturalApproaches]) {
      if (DOSING_PATTERN.test(text)) { out.push("Linked entry text contains a dose or dosing schedule."); break; }
      if (FORBIDDEN_CLAIMS.test(text)) { out.push("Linked entry text contains a claim that is not allowed (cure, guarantee, \"no side effects\", miracle)."); break; }
    }
    return out;
  }
  if (!c.name.trim()) out.push("Name is required.");
  if (!(c.category in CONDITION_CATEGORIES)) out.push("Choose a category.");
  if (c.subgroup && !isSubgroup(c.category, c.subgroup, c.groups)) out.push("Choose a group that belongs to the category.");
  if (c.faqs?.trim() && parseConditionFaqs(c.faqs).length === 0) out.push('Write each FAQ as a "Q:" line followed by an "A:" line.');
  if (c.summary.trim().length < 60) out.push("Write an overview of at least 60 characters.");
  if (!c.symptoms.trim()) out.push("Describe the common signs.");
  if (!c.seekHelp.trim()) out.push("Say when to see a doctor.");
  if (!c.emergencySigns.trim()) out.push("List the warning signs that need emergency care.");
  if (!c.sources.trim()) out.push("List at least one source.");
  const natural = [c.naturalApproaches, c.homoeopathyInfo ?? "", c.ayurvedaInfo ?? "", c.herbalInfo ?? ""];
  if (natural.some((x) => x.trim()) && !(c.evidenceLabel in EVIDENCE_LABELS)) out.push("Choose an evidence label for the natural approaches.");
  // Same rule as the library: reliable evidence does not support homoeopathy as a treatment for disease.
  if ((c.homoeopathyInfo ?? "").trim() && c.evidenceLabel === "ESTABLISHED") out.push("Homoeopathy information cannot carry the “Established evidence” label.");
  if (c.seoDescription.length > 160) out.push("Search description must be 160 characters or fewer.");
  for (const s of c.practitionerSystems.split(",").filter(Boolean)) if (!(s in SYSTEMS)) out.push(`Unknown practitioner category: ${s}.`);
  const fields: [string, string][] = [
    ["Overview", c.summary], ["Causes", c.causes], ["Signs", c.symptoms], ["Self-care", c.selfCare], ["Natural approaches", c.naturalApproaches],
    ["Homoeopathy information", c.homoeopathyInfo ?? ""], ["Ayurveda information", c.ayurvedaInfo ?? ""], ["Herbal information", c.herbalInfo ?? ""],
    ["Precautions", c.precautions], ["When to see a doctor", c.seekHelp],
    ["Risk factors", c.riskFactors ?? ""], ["Diagnosis", c.diagnosis ?? ""], ["Conventional care", c.conventionalCare ?? ""],
    ["Prevention", c.prevention ?? ""], ["FAQs", c.faqs ?? ""], ["Complete guide", c.premiumGuide ?? ""],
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
