import type { Permission } from "./rbac";

/**
 * Product catalogue rules for SRS v1.2 / v4.1 §8–9. Pure functions (no database) so they can be unit-tested.
 * Only Published, active, non-prescription products can be seen or bought. Prescription-only products and
 * equipment outside the allowed categories can never be published.
 */

export const PRODUCT_STATUSES = ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "PUBLISHED", "PAUSED", "REJECTED", "RECALLED"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

/** Prisma filter for products the public may see and buy. Use it everywhere products are listed or priced. */
export const SELLABLE_PRODUCT = { active: true, status: "PUBLISHED", requiresPrescription: false } as const;

export function isSellable(p: { active: boolean; status: string; requiresPrescription: boolean }) {
  return p.active && p.status === "PUBLISHED" && !p.requiresPrescription;
}

/** The only equipment categories allowed (SRS v1.2 §2). Wheelchairs, hospital and prescription equipment are out of scope. */
export const EQUIPMENT_CATEGORIES: { slug: string; name: string; description: string; mobility: boolean }[] = [
  { slug: "walking-sticks", name: "Walking sticks", description: "Adjustable, folding and ergonomic sticks", mobility: true },
  { slug: "walking-frames", name: "Walking frames", description: "Standard and folding mobility frames", mobility: true },
  { slug: "crutches", name: "Crutches", description: "Eligible everyday mobility support", mobility: true },
  { slug: "bathroom-aids", name: "Bathroom aids", description: "Shower chairs and grab rails", mobility: false },
  { slug: "exercise-equipment", name: "Exercise equipment", description: "Resistance bands and exercise balls", mobility: false },
  { slug: "support-products", name: "Support products", description: "Eligible knee, ankle and back supports", mobility: false },
  { slug: "basic-wellness-devices", name: "Basic wellness devices", description: "Eligible thermometers and simple monitoring devices", mobility: false },
  { slug: "daily-living-aids", name: "Daily living aids", description: "Reachers and everyday support products", mobility: false },
];
export const EQUIPMENT_SLUGS = EQUIPMENT_CATEGORIES.map((c) => c.slug);
export const isMobilityCategory = (slug: string) => !!EQUIPMENT_CATEGORIES.find((c) => c.slug === slug)?.mobility;

export const SUPPORT_LEVELS = { LIGHT: "Light balance support", PARTIAL: "Partial weight support", FULL: "Full support (with both hands)" } as const;
export const HANDLE_TYPES = { T_HANDLE: "T-handle", DERBY: "Derby", ERGONOMIC: "Ergonomic / anatomical", OFFSET: "Offset", CROOK: "Crook", NONE: "Not applicable" } as const;
export const AGE_SUITABILITY = { ALL: "All ages", "12_PLUS": "12 years and over", ADULTS: "Adults only (18+)" } as const;

/** Wording that may not appear in product text (SRS v4.1 CMP-03). */
export const FORBIDDEN_CLAIMS = /\bcures?\b|\bcured\b|\bguarantee(d|s)?\b|no side[- ]?effects?|100\s?% safe|completely safe|\bmiracle\b|permanent (cure|relief)|\breplaces? (your )?(medicine|treatment)/i;

export type ProductAction = "SUBMIT" | "START_REVIEW" | "APPROVE" | "REJECT" | "PUBLISH" | "PAUSE" | "RESUME" | "RECALL" | "REVISE";

export const PRODUCT_ACTIONS: Record<ProductAction, { from: ProductStatus[]; to: ProductStatus; perm: Permission; label: string }> = {
  SUBMIT: { from: ["DRAFT", "REJECTED"], to: "SUBMITTED", perm: "products:manage", label: "Submit for review" },
  START_REVIEW: { from: ["SUBMITTED"], to: "UNDER_REVIEW", perm: "products:approve", label: "Start review" },
  APPROVE: { from: ["UNDER_REVIEW"], to: "APPROVED", perm: "products:approve", label: "Approve" },
  REJECT: { from: ["SUBMITTED", "UNDER_REVIEW"], to: "REJECTED", perm: "products:approve", label: "Reject" },
  PUBLISH: { from: ["APPROVED"], to: "PUBLISHED", perm: "products:approve", label: "Publish" },
  PAUSE: { from: ["PUBLISHED"], to: "PAUSED", perm: "products:manage", label: "Pause sales" },
  RESUME: { from: ["PAUSED"], to: "PUBLISHED", perm: "products:approve", label: "Resume sales" },
  RECALL: { from: ["PUBLISHED", "PAUSED", "APPROVED"], to: "RECALLED", perm: "products:approve", label: "Recall" },
  REVISE: { from: ["PAUSED", "RECALLED", "REJECTED"], to: "DRAFT", perm: "products:manage", label: "Move back to draft" },
};

/** A dose or dosing schedule. Library, guidance and product text must never contain one (SRS v1.3: no dosage recommendations). */
export const DOSING_PATTERN =
  /\b(\d+(\.\d+)?|one|two|three|four|five|six|half( a)?)\s?(mg|mcg|µg|g|gm|grams?|ml|millilit(re|er)s?|drops?|tablets?|tabs?|capsules?|caps|pills?|globules?|tsp|teaspoons?|tbsp|tablespoons?)\b|\b(once|twice|thrice|\d+\s?(x|times))\s+(a|per|each)\s+(day|daily|week)\b|\bdosage\b|\bdaily dose\b/i;

export type ProductForCheck = {
  kind: string; requiresPrescription: boolean; name: string; manufacturer: string; description: string;
  ingredients: string; warnings: string; usage: string; permittedClaims: string; regulatoryInfo: string;
  categorySlug: string; categoryKind: string; weightCapacityKg: number | null; intendedUse: string;
};

/** Everything that blocks a product from being submitted or approved. Empty = OK. */
export function productProblems(p: ProductForCheck): string[] {
  const out: string[] = [];
  if (p.requiresPrescription) out.push("Prescription-only products cannot be sold on PARMSUKH.");
  if (p.kind !== p.categoryKind) out.push("The category does not belong to this store (natural products vs equipment).");
  if (!p.manufacturer.trim()) out.push("Manufacturer is required.");
  if (!p.warnings.trim()) out.push("Warnings and precautions are required.");
  if (!p.regulatoryInfo.trim()) out.push("Regulatory classification / licence details are required.");
  for (const [field, text] of [["Description", p.description], ["Usage", p.usage], ["Permitted claims", p.permittedClaims], ["Name", p.name]] as const)
    if (FORBIDDEN_CLAIMS.test(text)) out.push(`${field} contains a claim that is not allowed (cure, guarantee, "no side effects", miracle).`);
  if (p.kind === "NATURAL" && !p.ingredients.trim()) out.push("Ingredients are required for natural products.");
  // SRS v1.3: no dosage recommendations. Product pages say "follow the directions on the pack" instead of a dose.
  if (p.kind === "NATURAL") for (const [field, text] of [["Description", p.description], ["Usage", p.usage], ["Permitted claims", p.permittedClaims]] as const)
    if (DOSING_PATTERN.test(text)) out.push(`${field} contains a dose or dosing schedule. Say "follow the directions on the pack" instead.`);
  if (p.kind === "EQUIPMENT") {
    if (!EQUIPMENT_SLUGS.includes(p.categorySlug)) out.push("Equipment must be in one of the allowed equipment categories.");
    if (!p.intendedUse.trim()) out.push("Intended use is required for equipment.");
    if (isMobilityCategory(p.categorySlug) && !p.weightCapacityKg) out.push("Maximum user weight is required for mobility aids.");
  }
  return out;
}

/** Whether `action` may be applied. `actorId` must differ from the submitter for APPROVE (two-person rule). */
export function checkProductAction(
  action: ProductAction, p: { status: string; submittedById: string | null }, actor: { id: string; perms: (perm: Permission) => boolean }, problems: string[],
): string | null {
  const t = PRODUCT_ACTIONS[action];
  if (!t) return "Unknown action.";
  if (!actor.perms(t.perm)) return "You do not have permission for this action.";
  if (!(t.from as readonly string[]).includes(p.status)) return `A product that is ${p.status.toLowerCase().replace("_", " ")} cannot be moved with “${t.label}”.`;
  if (action === "APPROVE" && p.submittedById === actor.id) return "The person who submitted a product cannot approve it.";
  if ((action === "SUBMIT" || action === "APPROVE" || action === "PUBLISH" || action === "RESUME") && problems.length) return problems[0];
  return null;
}

/** Fields whose change sends a live product back for review. Price, stock and visibility do not. */
export const REVIEWED_FIELDS = [
  "name", "brand", "manufacturer", "categoryId", "system", "description", "ingredients", "usage", "warnings", "regulatoryInfo",
  "requiresPrescription", "permittedClaims", "ageSuitability", "kind", "weightCapacityKg", "heightMinCm", "heightMaxCm", "intendedUse", "supportLevel",
] as const;
