/**
 * Patient Registry SRS (2026-12-12): the choices on the registration form and the rules that check them.
 * Pure functions (no database), so they are unit-tested directly.
 */

export const TITLES = ["MR", "MRS", "MS", "MISS", "DR", "MASTER", "OTHER"] as const;
export const GENDERS = ["MALE", "FEMALE", "NON_BINARY", "OTHER", "PREFER_NOT"] as const;
export const REG_CONCERNS = [
  "GENERAL", "DIGESTIVE", "SKIN_HAIR", "WEIGHT", "JOINTS", "RESPIRATORY", "SLEEP",
  "STRESS", "WOMEN", "MEN", "CHILDREN", "HAIR_LOSS", "ALLERGIES", "OTHER",
] as const;
export const REG_METHODS = ["ONLINE", "ADMIN", "GUEST"] as const;

/** The policy versions a new registration accepts. Change the date when the Terms or Privacy Policy change. */
export const POLICY_VERSIONS = { terms: "2026-12-12", privacy: "2026-12-12" } as const;

export type Concerns = { concerns: string[]; other: string; comments: string };

const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim().slice(0, max);

/** Health concerns from the form: known codes only, "other" text kept only when Other is ticked. */
export function readConcerns(values: string[], other: unknown, comments: unknown): Concerns {
  const set = new Set(values.filter((v): v is (typeof REG_CONCERNS)[number] => (REG_CONCERNS as readonly string[]).includes(v)));
  const concerns = REG_CONCERNS.filter((c) => set.has(c));
  return { concerns, other: set.has("OTHER") ? clean(other, 200) : "", comments: clean(comments, 1000) };
}

export const isTitle = (v: string) => (TITLES as readonly string[]).includes(v);
export const isGender = (v: string) => (GENDERS as readonly string[]).includes(v);

/** Account status shown in the registry. */
export type AccountStatus = "ACTIVE" | "PENDING" | "DISABLED" | "GUEST";
export function accountStatus(user: { active: boolean; emailVerifiedAt: Date | null } | null | undefined): AccountStatus {
  if (!user) return "GUEST";
  if (!user.active) return "DISABLED";
  return user.emailVerifiedAt ? "ACTIVE" : "PENDING";
}

/** Name as shown to staff: "Mr John David Smith" (title only when it is a real title, never "OTHER"). */
export function displayName(p: { title?: string | null; firstName: string; middleName?: string | null; lastName?: string | null }, titleLabel?: (code: string) => string) {
  const title = p.title && p.title !== "OTHER" ? (titleLabel ? titleLabel(p.title) : p.title.charAt(0) + p.title.slice(1).toLowerCase()) : "";
  return [title, p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ");
}

/** Fields an administrator may change, and the before/after list for the change log (unchanged fields left out). */
export const EDITABLE_FIELDS = ["title", "firstName", "middleName", "lastName", "gender", "dob", "mobile", "whatsapp", "email", "city", "state", "pinCode", "country"] as const;
export type EditableField = (typeof EDITABLE_FIELDS)[number];
export function diffFields(before: Partial<Record<EditableField, string | null>>, after: Partial<Record<EditableField, string | null>>) {
  const out: { field: EditableField; from: string; to: string }[] = [];
  for (const f of EDITABLE_FIELDS) {
    if (!(f in after)) continue;
    const a = (before[f] ?? "").toString(), b = (after[f] ?? "").toString();
    if (a !== b) out.push({ field: f, from: a, to: b });
  }
  return out;
}

/** Duplicate check for an admin-created patient: same mobile, or same email (case-insensitive). */
export function duplicateReason(input: { mobile: string; email?: string | null }, existing: { mobile: string; email?: string | null }[]) {
  const email = input.email?.trim().toLowerCase();
  for (const e of existing) {
    if (e.mobile === input.mobile) return "mobile" as const;
    if (email && e.email?.trim().toLowerCase() === email) return "email" as const;
  }
  return null;
}
