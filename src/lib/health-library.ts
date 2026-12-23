import type { Permission } from "./rbac";
import { DOSING_PATTERN, FORBIDDEN_CLAIMS } from "./catalog";
import { EVIDENCE_LABELS } from "./library";
import { DIAGNOSIS_PATTERN } from "./conditions";

/**
 * Natural Health & Treatment Library (owner request 22 Dec 2026, decisions 23 Dec 2026). Pure rules, unit-tested.
 *
 * - Conditions keep a free overview. Premium sections (self-care, prevention, the complete guide, the natural-approaches
 *   references and approved formulas) need library access when the entry is marked Premium.
 * - Safety is never paid content: emergency signs, when to see a doctor, precautions, the standard precautions below and
 *   every approved formula's contraindications, interactions and pregnancy safety are shown to everyone.
 * - Access is checked on the server. Locked sections are not sent to the browser at all.
 */

/** Library base address. Old /conditions addresses answer with a 301 (src/lib/url-map.ts). */
export const LIBRARY_BASE = "/health-library";

/**
 * How premium sections behave across the library (Super Admin setting `library.premiumMode`):
 * ENTITLED: readers need access (granted by the Super Admin while payments are off); OPEN: premium sections are free to
 * everyone for now; OFF: premium sections are not offered (staff still see them, for review).
 */
export const PREMIUM_MODES = ["ENTITLED", "OPEN", "OFF"] as const;
export type PremiumMode = (typeof PREMIUM_MODES)[number];
export const isPremiumMode = (v: string): v is PremiumMode => (PREMIUM_MODES as readonly string[]).includes(v);
export const ACCESS_LEVELS = ["FREE", "PREMIUM"] as const;

export type Grant = { scope: string; conditionId: string | null; startsAt: Date; expiresAt: Date | null; revokedAt: Date | null };
export const grantActive = (g: Grant, now = new Date()) => !g.revokedAt && g.startsAt <= now && (!g.expiresAt || g.expiresAt > now);
export const grantCovers = (g: Grant, conditionId: string) => g.scope === "ALL" || g.conditionId === conditionId;
/** Shown in history: active, scheduled (starts later), expired or revoked. */
export function grantState(g: Grant, now = new Date()): "ACTIVE" | "SCHEDULED" | "EXPIRED" | "REVOKED" {
  if (g.revokedAt) return "REVOKED";
  if (g.startsAt > now) return "SCHEDULED";
  if (g.expiresAt && g.expiresAt <= now) return "EXPIRED";
  return "ACTIVE";
}

/**
 * What a reader sees of a condition's premium sections.
 * FREE: the entry is free (everything shown). OPEN: premium is free for everyone right now. UNLOCKED: the reader has
 * access, or is staff reviewing content. LOCKED: a locked preview with "Unlock complete guide". HIDDEN: premium is off.
 */
export type Unlock = "FREE" | "OPEN" | "UNLOCKED" | "LOCKED" | "HIDDEN";
export function premiumUnlock(o: { access: string; mode: PremiumMode; staff: boolean; grants: Grant[]; conditionId: string; now?: Date }): Unlock {
  if (o.access !== "PREMIUM") return "FREE";
  if (o.staff) return "UNLOCKED";
  if (o.mode === "OFF") return "HIDDEN";
  if (o.mode === "OPEN") return "OPEN";
  return o.grants.some((g) => grantActive(g, o.now) && grantCovers(g, o.conditionId)) ? "UNLOCKED" : "LOCKED";
}
export const showsPremium = (u: Unlock) => u === "FREE" || u === "OPEN" || u === "UNLOCKED";

/** Grant lengths offered in the access manager (days); "" = no end date. */
export const GRANT_DAYS = ["30", "90", "180", "365", ""] as const;
export function expiryFrom(start: Date, days: string): Date | null {
  const n = Number(days);
  if (!days || !Number.isInteger(n) || n <= 0 || n > 3650) return null;
  return new Date(start.getTime() + n * 86_400_000);
}
/** A renewal starts when the current grant ends (or now, if it has already ended). */
export const renewalStart = (g: { expiresAt: Date | null }, now = new Date()) => (g.expiresAt && g.expiresAt > now ? g.expiresAt : now);

/**
 * Precautions every condition page shows (owner request §5), free to everyone. Text lives in
 * healthLibrary.precautions.<key>.
 */
export const STANDARD_PRECAUTIONS = ["keepMedicines", "allergies", "interactions", "pregnancy", "kidneyLiver", "minerals", "emergency", "notReplace"] as const;

// ---------------------------------------------------------------------------------------------------------- formulas

export const FORMULA_SYSTEMS = { HOMOEOPATHY: "Homoeopathy", AYURVEDA: "Ayurveda", HERBAL: "Herbal" } as const;
export type FormulaSystem = keyof typeof FORMULA_SYSTEMS;
export const PREGNANCY_SAFETY = {
  NOT_REVIEWED: "Not yet reviewed for pregnancy",
  AVOID: "Avoid in pregnancy and breastfeeding",
  CAUTION: "Only with the pregnancy care team's agreement",
  NO_KNOWN_CONCERN: "No known concern at usual traditional use (still check with the pregnancy care team)",
} as const;

/**
 * Ingredients that need documented purity and contamination checks before approval (owner request: Shilajit and
 * mineral-based Bhasmas; also the classical metal and mineral preparations, Rasa Shastra).
 */
export const MINERAL_PATTERN = /\b(bhasm\w*|shilaji\w*|rasa\s?sindoor|sindoor|sindur|kajjali|makar\s?dhwaj|parad\w*|mandur|lauh\w*|loha|swarna|tamra|naga|vanga|yashad|abhra?k\w*|chandi|rajat|gandhak|hartal|manahshila|heavy metals?)\b/i;
export const needsSafetyChecks = (ingredients: string) => MINERAL_PATTERN.test(ingredients);

export const ingredientLines = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);

export type FormulaForCheck = {
  name: string; system: string; conditionId: string; ingredients: string; preparation: string; potency: string; traditionalUse: string;
  evidenceLabel: string; evidenceNote: string; contraindications: string; interactions: string; pregnancySafety: string; pregnancyNote: string;
  safetyChecks: string; sources: string;
};

/** Everything that stops a formula being submitted for review or approved. Empty = OK. */
export function formulaProblems(f: FormulaForCheck): string[] {
  const out: string[] = [];
  if (f.name.trim().length < 3) out.push("Formula name is required.");
  if (!(f.system in FORMULA_SYSTEMS)) out.push("Choose the medicine system.");
  if (!f.conditionId) out.push("Choose the condition this formula is for.");
  if (ingredientLines(f.ingredients).length === 0) out.push("List the ingredients, one per line.");
  if (!(f.evidenceLabel in EVIDENCE_LABELS)) out.push("Choose an evidence label.");
  if (f.system === "HOMOEOPATHY" && f.evidenceLabel === "ESTABLISHED") out.push("Homoeopathy entries cannot carry the “Established evidence” label.");
  if (f.evidenceNote.trim().length < 20) out.push("Describe the clinical evidence and its limitations.");
  if (!f.traditionalUse.trim()) out.push("Describe the traditional use.");
  if (!f.contraindications.trim()) out.push("State who should avoid it (contraindications).");
  if (!f.interactions.trim()) out.push("State known medicine interactions (\"None known\" is an answer).");
  if (!(f.pregnancySafety in PREGNANCY_SAFETY)) out.push("Choose the pregnancy safety status.");
  if (needsSafetyChecks(f.ingredients) && f.safetyChecks.trim().length < 40) out.push("Mineral preparations and shilajit need documented purity and contamination checks.");
  if (!f.sources.trim()) out.push("List at least one source.");
  const fields: [string, string][] = [
    ["Ingredients", f.ingredients], ["Preparation", f.preparation], ["Potency", f.potency], ["Traditional use", f.traditionalUse],
    ["Evidence", f.evidenceNote], ["Contraindications", f.contraindications], ["Interactions", f.interactions], ["Pregnancy note", f.pregnancyNote],
  ];
  for (const [field, text] of fields) {
    if (DOSING_PATTERN.test(text)) out.push(`${field} contains a dose or dosing schedule. Formulas must not give doses.`);
    if (FORBIDDEN_CLAIMS.test(text)) out.push(`${field} contains a claim that is not allowed (cure, guarantee, "no side effects", miracle).`);
    if (DIAGNOSIS_PATTERN.test(text)) out.push(`${field} speaks as if diagnosing the reader ("you have…"). Describe the condition in general terms.`);
  }
  return out;
}

/** Extra checks at approval: the pregnancy review must be done. */
export function approvalProblems(f: FormulaForCheck): string[] {
  const out = formulaProblems(f);
  if (f.pregnancySafety === "NOT_REVIEWED") out.push("Pregnancy safety must be reviewed before approval.");
  return out;
}

/**
 * Formula workflow: Draft → In review → Approved (practitioner approval, never the author) | Changes requested.
 * WITHDRAW takes an approved formula off the website at once (emergency withdrawal). REVISE starts a new version, which
 * needs approval again (potency verification is cleared).
 */
export type FormulaAction = "SUBMIT" | "APPROVE" | "REJECT" | "WITHDRAW" | "REVISE";
export const FORMULA_ACTIONS: Record<FormulaAction, { from: string[]; to: string; perm: Permission; label: string }> = {
  SUBMIT: { from: ["DRAFT", "CHANGES_REQUESTED"], to: "IN_REVIEW", perm: "content:edit", label: "Submit for practitioner review" },
  APPROVE: { from: ["IN_REVIEW"], to: "APPROVED", perm: "formulas:approve", label: "Approve (practitioner sign-off)" },
  REJECT: { from: ["IN_REVIEW"], to: "CHANGES_REQUESTED", perm: "formulas:approve", label: "Request changes" },
  WITHDRAW: { from: ["IN_REVIEW", "APPROVED"], to: "WITHDRAWN", perm: "formulas:approve", label: "Withdraw" },
  REVISE: { from: ["WITHDRAWN"], to: "DRAFT", perm: "content:edit", label: "Revise as new version" },
};
export const FORMULA_NOTE_REQUIRED: FormulaAction[] = ["REJECT", "WITHDRAW"];
export const FORMULA_EDITABLE = ["DRAFT", "CHANGES_REQUESTED"];
export const FORMULA_STATUS_BADGE: Record<string, string> = { DRAFT: "PENDING", IN_REVIEW: "PROCESSING", CHANGES_REQUESTED: "PENDING", APPROVED: "CONFIRMED", WITHDRAWN: "CANCELLED" };
export const FORMULA_STATUS_LABELS: Record<string, string> = { DRAFT: "Draft", IN_REVIEW: "In review", CHANGES_REQUESTED: "Changes requested", APPROVED: "Approved", WITHDRAWN: "Withdrawn" };

export function checkFormulaAction(
  action: FormulaAction, f: FormulaForCheck & { status: string; authorId: string }, actor: { id: string; perms: (p: Permission) => boolean },
): string | null {
  const t = FORMULA_ACTIONS[action];
  if (!t) return "Unknown action.";
  if (!actor.perms(t.perm)) return "You do not have permission for this action.";
  if (!t.from.includes(f.status)) return `This formula is ${f.status.toLowerCase().replace("_", " ")}; “${t.label}” is not possible.`;
  if (action === "APPROVE" && f.authorId === actor.id) return "The author of a formula cannot approve it. Another practitioner must.";
  if (action === "SUBMIT") return formulaProblems(f)[0] ?? null;
  if (action === "APPROVE") return approvalProblems(f)[0] ?? null;
  return null;
}

/** Formula reference numbers: PF-0001. */
export const formulaCode = (n: number) => `PF-${String(n).padStart(4, "0")}`;

/** Shown on the website: approved, switched on, and its condition published. */
export const formulaPublic = (f: { status: string; enabled: boolean }) => f.status === "APPROVED" && f.enabled;
