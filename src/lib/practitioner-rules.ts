/**
 * Manage Practitioners SRS (2026-12-12): categories, specialisations, per-practitioner permissions, verification
 * status, invitations, usernames and profile completeness. Pure functions (no database), unit-tested.
 *
 * Business rule: creating an account or accepting an invitation never grants clinical access. Clinical permissions
 * apply only to a practitioner who is verified, approved and active, and only those their category allows.
 */

export const PRACTITIONER_CATEGORIES = {
  HOMOEOPATHIC: { practiceType: "NATURAL", systems: ["HOMOEOPATHY"] },
  AYURVEDIC: { practiceType: "NATURAL", systems: ["AYURVEDA"] },
  HERBAL: { practiceType: "NATURAL", systems: ["HERBAL"] },
  NATUROPATH: { practiceType: "NATURAL", systems: ["WELLNESS", "HERBAL"] },
  PHYSIOTHERAPIST: { practiceType: "PHYSIOTHERAPY", systems: ["PHYSIOTHERAPY"] },
  NUTRITIONIST: { practiceType: "NATURAL", systems: ["WELLNESS"] },
  YOGA: { practiceType: "NATURAL", systems: ["WELLNESS"] },
  OTHER: { practiceType: "NATURAL", systems: ["WELLNESS"] },
} as const;
export type PractitionerCategory = keyof typeof PRACTITIONER_CATEGORIES;
export const isCategory = (c: string): c is PractitionerCategory => c in PRACTITIONER_CATEGORIES;

export const PROFESSIONAL_STATUSES = ["QUALIFIED", "EXPERIENCED", "BOTH"] as const;
export const PRACTITIONER_TITLES = ["DR", "MR", "MRS", "MS", "PROF"] as const;
export const PRACTITIONER_GENDERS = ["MALE", "FEMALE", "NON_BINARY", "OTHER", "PREFER_NOT"] as const;
export const LANGUAGES = ["English", "Hindi", "Punjabi", "Urdu", "Gujarati", "Bengali", "Marathi", "Tamil", "Telugu"] as const;

/** Specialisations, and the categories each one is shown for. */
export const SPECIALTIES: Record<string, PractitionerCategory[] | "ALL"> = {
  GENERAL: "ALL",
  SKIN_HAIR: ["HOMOEOPATHIC", "AYURVEDIC", "HERBAL", "NATUROPATH", "OTHER"],
  DIGESTIVE: ["HOMOEOPATHIC", "AYURVEDIC", "HERBAL", "NATUROPATH", "NUTRITIONIST", "OTHER"],
  JOINT_MUSCLE: ["HOMOEOPATHIC", "AYURVEDIC", "HERBAL", "NATUROPATH", "PHYSIOTHERAPIST", "YOGA", "OTHER"],
  WOMENS: ["HOMOEOPATHIC", "AYURVEDIC", "HERBAL", "NATUROPATH", "NUTRITIONIST", "YOGA", "PHYSIOTHERAPIST", "OTHER"],
  CHILDRENS: ["HOMOEOPATHIC", "AYURVEDIC", "NATUROPATH", "NUTRITIONIST", "PHYSIOTHERAPIST", "OTHER"],
  LIFESTYLE_NUTRITION: ["AYURVEDIC", "NATUROPATH", "NUTRITIONIST", "YOGA", "OTHER"],
  STRESS: ["HOMOEOPATHIC", "AYURVEDIC", "NATUROPATH", "YOGA", "OTHER"],
  CHRONIC: ["HOMOEOPATHIC", "AYURVEDIC", "HERBAL", "NATUROPATH", "OTHER"],
  SPORTS_REHAB: ["PHYSIOTHERAPIST"],
  BACK_NECK: ["PHYSIOTHERAPIST", "YOGA"],
  POST_SURGERY: ["PHYSIOTHERAPIST"],
  WEIGHT: ["NUTRITIONIST", "NATUROPATH", "YOGA", "AYURVEDIC"],
};
export function specialtiesFor(category: string): string[] {
  return Object.entries(SPECIALTIES).filter(([, cats]) => cats === "ALL" || (isCategory(category) && cats.includes(category))).map(([k]) => k);
}
export function cleanSpecialties(category: string, chosen: string[]) {
  const allowed = specialtiesFor(category);
  return [...new Set(chosen)].filter((c) => allowed.includes(c));
}

/**
 * Clinical functions (SRS v1.0, approved 2026-12-13): a prescription is kept apart from plans and suggestions, so a
 * practitioner can write a diet plan or exercise programme without any authority to prescribe.
 */
export const CLINICAL_FUNCTIONS = [
  "REMEDY_PRESCRIPTION", "TREATMENT_PLAN", "DIET_PLAN", "SUPPLEMENT_SUGGESTION", "EXERCISE_PLAN", "YOGA_PROGRAMME", "LIFESTYLE_GUIDANCE",
] as const;
/** Access to parts of the record and to the practitioner's own tools. */
export const RECORD_PERMISSIONS = [
  "VIEW_PATIENTS", "CASE_HISTORY", "CONSULTATION_NOTES", "MEDICAL_HISTORY", "PATIENT_DOCUMENTS", "APPOINTMENTS", "AVAILABILITY", "EARNINGS",
] as const;
/** Per-practitioner permissions the Super Admin can switch on or off. */
export const PRACTITIONER_PERMISSIONS = [...CLINICAL_FUNCTIONS, ...RECORD_PERMISSIONS] as const;
export type ClinicalFunction = (typeof CLINICAL_FUNCTIONS)[number];
export type PractitionerPermission = (typeof PRACTITIONER_PERMISSIONS)[number];
/** These touch patient clinical records: only for verified, approved, active practitioners. */
export const CLINICAL_PERMISSIONS: PractitionerPermission[] = [...CLINICAL_FUNCTIONS, "VIEW_PATIENTS", "CASE_HISTORY", "CONSULTATION_NOTES", "MEDICAL_HISTORY", "PATIENT_DOCUMENTS"];

/** D = on by default after approval · G = the Super Admin may grant it · - = never. Prescribing is never a default. */
type Cell = "D" | "G" | "-";
const M = (rx: Cell, tp: Cell, diet: Cell, supp: Cell, ex: Cell, yoga: Cell, life: Cell): Record<ClinicalFunction, Cell> =>
  ({ REMEDY_PRESCRIPTION: rx, TREATMENT_PLAN: tp, DIET_PLAN: diet, SUPPLEMENT_SUGGESTION: supp, EXERCISE_PLAN: ex, YOGA_PROGRAMME: yoga, LIFESTYLE_GUIDANCE: life });
export const FUNCTION_MATRIX: Record<PractitionerCategory, Record<ClinicalFunction, Cell>> = {
  HOMOEOPATHIC: M("G", "D", "D", "G", "-", "G", "D"),
  AYURVEDIC: M("G", "D", "D", "G", "G", "D", "D"),
  HERBAL: M("G", "D", "D", "G", "-", "-", "D"),
  NATUROPATH: M("G", "D", "D", "D", "G", "D", "D"),
  PHYSIOTHERAPIST: M("-", "D", "-", "-", "D", "G", "D"),
  NUTRITIONIST: M("-", "D", "D", "D", "-", "-", "D"),
  YOGA: M("-", "D", "-", "-", "-", "D", "D"),
  OTHER: M("G", "G", "G", "G", "G", "G", "D"),
};
const matrixFor = (category: string) => FUNCTION_MATRIX[isCategory(category) ? category : "OTHER"];
const isFunction = (p: string): p is ClinicalFunction => (CLINICAL_FUNCTIONS as readonly string[]).includes(p);

/** What a category may ever hold: every record permission, and the functions its matrix row allows. */
export function categoryAllows(category: string): PractitionerPermission[] {
  const row = matrixFor(category);
  return PRACTITIONER_PERMISSIONS.filter((p) => !isFunction(p) || row[p] !== "-");
}

/** The category's default set (used when the Super Admin has not configured this practitioner). Never includes prescribing. */
export function defaultPermissions(category: string): PractitionerPermission[] {
  const row = matrixFor(category);
  return PRACTITIONER_PERMISSIONS.filter((p) => !isFunction(p) || row[p] === "D");
}

/** "Default", "Can be granted" or "Never" for one cell of the matrix (for the admin screen). */
export const functionCell = (category: string, f: ClinicalFunction): Cell => matrixFor(category)[f];

/** Category for practitioners created before 2026-12-12 (no category stored): read from practice type and approaches. */
export function categoryOf(d: { category: string; practiceType: string; systems: string }): PractitionerCategory {
  if (isCategory(d.category)) return d.category;
  if (d.practiceType === "PHYSIOTHERAPY") return "PHYSIOTHERAPIST";
  const s = d.systems.split(",");
  return s.includes("HOMOEOPATHY") ? "HOMOEOPATHIC" : s.includes("AYURVEDA") ? "AYURVEDIC" : s.includes("HERBAL") ? "HERBAL" : "OTHER";
}

type ForPermissions = { category: string; practiceType: string; systems: string; clinicalPermissions: string | null; status: string; verified: boolean; active: boolean; registrationExpiry?: string | null };

/**
 * The permissions in force right now. Clinical ones need verified + approved + active; all are capped by category.
 * Prescribing also stops by itself once the registration's expiry date has passed (`today` = YYYY-MM-DD).
 */
export function effectivePermissions(d: ForPermissions, today: string = new Date().toISOString().slice(0, 10)): PractitionerPermission[] {
  const cat = categoryOf(d);
  const allowed = categoryAllows(cat);
  const configured = d.clinicalPermissions === null ? defaultPermissions(cat) : d.clinicalPermissions.split(",").filter(Boolean) as PractitionerPermission[];
  const approved = d.active && d.verified && d.status === "APPROVED";
  const registrationLapsed = !!d.registrationExpiry && d.registrationExpiry < today;
  return PRACTITIONER_PERMISSIONS.filter((p) => configured.includes(p) && allowed.includes(p) && (approved || !CLINICAL_PERMISSIONS.includes(p)) && !(p === "REMEDY_PRESCRIPTION" && registrationLapsed));
}
export const hasPermission = (d: ForPermissions, p: PractitionerPermission, today?: string) => effectivePermissions(d, today).includes(p);

export function cleanPermissions(category: string, chosen: string[]): PractitionerPermission[] {
  const allowed = categoryAllows(category);
  return PRACTITIONER_PERMISSIONS.filter((p) => chosen.includes(p) && allowed.includes(p));
}

// ───────────── Documents and verification ─────────────

export const PRACTITIONER_DOC_KINDS = ["QUALIFICATION", "REGISTRATION", "EXPERIENCE", "IDENTITY", "PHOTO", "OTHER"] as const;
// MORE_INFO: the verification team asked the practitioner for additional evidence (a note says what is needed).
export const DOC_STATUSES = ["PENDING", "UNDER_REVIEW", "MORE_INFO", "VERIFIED", "REJECTED", "EXPIRED"] as const;
/** Document review outcomes that must say why (the note is shown to the practitioner). */
export const DOC_NOTE_REQUIRED = ["REJECTED", "MORE_INFO"];
export type VerificationStatus = "NOT_SUBMITTED" | "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "EXPIRED";

/** Overall document verification for the profile. The required documents are a qualification and a registration certificate. */
export function verificationStatus(docs: { kind: string; status: string; expiresAt?: string | null }[], registrationExpiry: string | null | undefined, today: string): VerificationStatus {
  const required = ["QUALIFICATION", "REGISTRATION"];
  if (!docs.length) return "NOT_SUBMITTED";
  if ((registrationExpiry && registrationExpiry < today) || docs.some((d) => d.status === "EXPIRED" || (d.expiresAt && d.expiresAt < today && required.includes(d.kind)))) return "EXPIRED";
  if (docs.some((d) => d.status === "REJECTED" && required.includes(d.kind) && !docs.some((o) => o.kind === d.kind && o.status === "VERIFIED"))) return "REJECTED";
  const verifiedAll = required.every((k) => docs.some((d) => d.kind === k && d.status === "VERIFIED"));
  if (verifiedAll) return "VERIFIED";
  if (docs.some((d) => d.status === "UNDER_REVIEW" || d.status === "VERIFIED")) return "UNDER_REVIEW";
  return "PENDING";
}

/** Days until the registration expires (negative: already expired); null when no expiry date is recorded. */
export function daysToExpiry(registrationExpiry: string | null | undefined, today: string) {
  if (!registrationExpiry || !/^\d{4}-\d{2}-\d{2}$/.test(registrationExpiry)) return null;
  return Math.round((Date.parse(registrationExpiry) - Date.parse(today)) / 86_400_000);
}
export const EXPIRY_ALERT_DAYS = 60;

// ───────────── Accounts and invitations ─────────────

export const INVITE_EXPIRY_DAYS = [1, 3, 7, 14, 30] as const;
export const RESET_EXPIRY_HOURS = 24;

export type AccountState = "INVITATION_PENDING" | "INVITATION_EXPIRED" | "NOT_INVITED" | "ACTIVE" | "SUSPENDED" | "DEACTIVATED";
export function accountState(
  u: { active: boolean; passwordHash: string | null },
  d: { status: string },
  invites: { kind: string; expiresAt: Date; revokedAt: Date | null; acceptedAt: Date | null }[],
  now: Date,
): AccountState {
  if (!u.active) return "DEACTIVATED";
  if (d.status === "SUSPENDED") return "SUSPENDED";
  if (u.passwordHash) return "ACTIVE";
  const open = invites.filter((i) => i.kind === "INVITE" && !i.revokedAt && !i.acceptedAt);
  if (open.some((i) => i.expiresAt > now)) return "INVITATION_PENDING";
  return open.length ? "INVITATION_EXPIRED" : "NOT_INVITED";
}

const ascii = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
/** Username like dr.firstname.lastname, with a number added when taken. */
export function makeUsername(title: string, first: string, last: string, taken: (u: string) => boolean) {
  const base = [title === "DR" || title === "PROF" ? title.toLowerCase() : "", ascii(first), ascii(last)].filter(Boolean).join(".") || "practitioner";
  if (!taken(base)) return base;
  for (let i = 2; i < 1000; i++) if (!taken(`${base}${i}`)) return `${base}${i}`;
  return `${base}.${Date.now().toString(36)}`;
}

export function displayNameFor(d: { title: string; firstName: string; lastName: string; displayName: string }, titleLabel: (c: string) => string = (c) => c.charAt(0) + c.slice(1).toLowerCase()) {
  if (d.displayName.trim()) return d.displayName.trim();
  const t = d.title && (PRACTITIONER_TITLES as readonly string[]).includes(d.title) ? titleLabel(d.title) : d.title;
  return [t, d.firstName, d.lastName].filter(Boolean).join(" ").trim();
}

export const practitionerNo = (n: number) => `PAR-PR-${String(n).padStart(5, "0")}`;

/** Registration numbers compared without spaces, dashes or case, so "PB/123" and "pb 123" are the same. */
export const normaliseRegNo = (s: string | null | undefined) => (s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");

// ───────────── Profile completeness ─────────────

export type CompletionInput = {
  firstName: string; lastName: string; category: string; qualifications: string; professionalStatus: string; specialtyCodes: string; specialtyCustom: string;
  registrationNo: string | null; registrationBody: string | null; languages: string; bio: string; fee: number;
  onlineAvailable: boolean; inPersonAvailable: boolean; phoneAvailable: boolean; mobile: string | null;
};
export function profileCompletion(d: CompletionInput, docs: { kind: string; status: string }[], availabilityBlocks: number, activeLocations: number) {
  const checks: [string, boolean][] = [
    ["name", !!d.firstName.trim() && !!d.lastName.trim()],
    ["category", isCategory(d.category)],
    ["qualification", !!d.qualifications.trim()],
    ["professionalStatus", (PROFESSIONAL_STATUSES as readonly string[]).includes(d.professionalStatus)],
    ["specialisation", !!d.specialtyCodes || !!d.specialtyCustom.trim()],
    ["registration", !!d.registrationNo?.trim() && !!d.registrationBody?.trim()],
    ["languages", !!d.languages.trim()],
    ["bio", d.bio.trim().length >= 40],
    ["fee", d.fee > 0],
    ["consultationType", d.onlineAvailable || d.inPersonAvailable || d.phoneAvailable],
    ["mobile", !!d.mobile],
    ["location", !d.inPersonAvailable || activeLocations > 0],
    ["availability", availabilityBlocks > 0],
    ["qualificationDoc", docs.some((x) => x.kind === "QUALIFICATION" && x.status !== "REJECTED")],
    ["registrationDoc", docs.some((x) => x.kind === "REGISTRATION" && x.status !== "REJECTED")],
    ["identityDoc", docs.some((x) => x.kind === "IDENTITY" && x.status !== "REJECTED")],
    ["photo", docs.some((x) => x.kind === "PHOTO" && x.status !== "REJECTED")],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([k]) => k);
  return { percent: Math.round(((checks.length - missing.length) / checks.length) * 100), missing };
}

/** Appointment fee for a mode and service: a separate online fee when set, the follow-up fee for follow-ups. */
export function feeFor(d: { fee: number; onlineFee: number; followUpFee: number }, mode: string, service: string) {
  if (service === "FOLLOW_UP" && d.followUpFee) return d.followUpFee;
  return (mode === "ONLINE" || mode === "PHONE") && d.onlineFee > 0 ? d.onlineFee : d.fee;
}
