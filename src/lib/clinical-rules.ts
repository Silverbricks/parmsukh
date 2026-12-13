/**
 * Clinical Management SRS (2026-12-13): consent, recommendation kinds and the permission each needs, record status
 * changes, versioning and care transfer. Pure functions (no database), unit-tested. Server actions call these before
 * every write, so a hidden button is never the only control.
 *
 * Rules:
 *  - No clinical record is written for a patient without current treatment consent.
 *  - A practitioner sees other practitioners' entries only when the patient has given record-sharing consent.
 *  - Each recommendation kind needs its own clinical function (practitioner-rules); prescribing is never a default.
 *  - Remedy prescriptions are for the systems the practitioner practises (homoeopathic, Ayurvedic or herbal).
 *  - Issued records are never edited or deleted: an amendment is a new version with a reason.
 *  - Improvement is recorded by the practitioner in plain categories; nothing is ever marked "cured" automatically.
 */
import type { ClinicalFunction } from "./practitioner-rules";

// ───────────── Consent ─────────────

export const CLINICAL_CONSENTS = ["TREATMENT", "RECORD_SHARING"] as const;
export type ClinicalConsent = (typeof CLINICAL_CONSENTS)[number];
/** Change a date when the consent wording changes: patients are then asked again. */
export const CONSENT_VERSIONS: Record<ClinicalConsent, string> = { TREATMENT: "2026-12-13", RECORD_SHARING: "2026-12-13" };

export type ConsentRow = { type: string; granted: boolean; version: string | null; createdAt: Date };
export type ConsentState = { granted: boolean; current: boolean; version: string | null; at: Date | null };

/** The latest decision for a consent type. `current` = granted on the wording in force now. */
export function consentState(rows: ConsentRow[], type: ClinicalConsent): ConsentState {
  const last = rows.filter((r) => r.type === type).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
  if (!last) return { granted: false, current: false, version: null, at: null };
  return { granted: last.granted, current: last.granted && last.version === CONSENT_VERSIONS[type], version: last.version, at: last.createdAt };
}

// ───────────── Recommendations and prescriptions ─────────────

/** Each kind of written recommendation and the clinical function it needs. */
export const RECOMMENDATION_KINDS: Record<string, ClinicalFunction> = {
  REMEDY_PRESCRIPTION: "REMEDY_PRESCRIPTION",
  DIET_PLAN: "DIET_PLAN",
  SUPPLEMENT_SUGGESTION: "SUPPLEMENT_SUGGESTION",
  EXERCISE_PLAN: "EXERCISE_PLAN",
  YOGA_PROGRAMME: "YOGA_PROGRAMME",
  LIFESTYLE_GUIDANCE: "LIFESTYLE_GUIDANCE",
};
export type RecommendationKind = keyof typeof RECOMMENDATION_KINDS;
export const isRecommendationKind = (k: string): k is RecommendationKind => k in RECOMMENDATION_KINDS;

/** Systems a remedy prescription can be written in. */
export const REMEDY_SYSTEMS = ["HOMOEOPATHY", "AYURVEDA", "HERBAL"] as const;

/**
 * Why this practitioner may not write this kind of recommendation, or null when they may.
 * `perms` = effectivePermissions(doctor) today; `systems` = the doctor's systems list.
 */
export function recommendationProblem(kind: string, system: string, perms: string[], systems: string[]): string | null {
  if (!isRecommendationKind(kind)) return "unknownKind";
  if (!perms.includes(RECOMMENDATION_KINDS[kind])) return "noPermission";
  if (kind === "REMEDY_PRESCRIPTION") {
    if (!(REMEDY_SYSTEMS as readonly string[]).includes(system)) return "chooseSystem";
    if (!systems.includes(system)) return "systemNotPractised";
  }
  return null;
}

/** A remedy prescription needs at least one item with a name; other kinds need some written guidance. */
export type RecommendationBody = { items: { name: string; potency?: string; dose?: string; frequency?: string; duration?: string }[]; instructions: string; precautions: string; reviewDate?: string };
export function recommendationBodyProblem(kind: RecommendationKind, b: RecommendationBody): string | null {
  const items = b.items.filter((i) => i.name.trim());
  if (kind === "REMEDY_PRESCRIPTION" && !items.length) return "addItem";
  if (kind !== "REMEDY_PRESCRIPTION" && !items.length && b.instructions.trim().length < 10) return "addGuidance";
  if (b.reviewDate && !/^\d{4}-\d{2}-\d{2}$/.test(b.reviewDate)) return "badDate";
  return null;
}

export type RecordAction = "ISSUE" | "AMEND" | "CANCEL";
/** DRAFT → ISSUED; ISSUED → SUPERSEDED (amended: a new version) or CANCELLED. Amend and cancel need a reason. */
export function recordActionProblem(action: RecordAction, status: string, reason: string): string | null {
  if (action === "ISSUE") return status === "DRAFT" ? null : "notDraft";
  if (status !== "ISSUED") return "notIssued";
  if (reason.trim().length < 5) return "needReason";
  return null;
}

// ───────────── Consultations ─────────────

export const CONSULTATION_STATUSES = ["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"] as const;
const CONSULTATION_MOVES: Record<string, string[]> = {
  SCHEDULED: ["IN_PROGRESS", "CANCELLED", "NO_SHOW"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [], CANCELLED: [], NO_SHOW: [],
};
export const canMoveConsultation = (from: string, to: string) => (CONSULTATION_MOVES[from] ?? []).includes(to);
/** Notes can be written while the consultation is open; a completed one takes case-history entries instead. */
export const consultationEditable = (status: string) => status === "SCHEDULED" || status === "IN_PROGRESS";

// ───────────── Case history, improvement and follow-ups ─────────────

export const CASE_ENTRY_KINDS = ["NOTE", "ASSESSMENT", "IMPROVEMENT", "CORRECTION"] as const;
/** Practitioner-recorded progress. There is deliberately no "cured". */
export const IMPROVEMENT_LEVELS = ["MUCH_BETTER", "BETTER", "NO_CHANGE", "WORSE", "MUCH_WORSE"] as const;
export const IMPROVEMENT_SCORE: Record<string, number> = { MUCH_WORSE: 1, WORSE: 2, NO_CHANGE: 3, BETTER: 4, MUCH_BETTER: 5 };

/** First and latest improvement scores, for "compare first and latest". */
export function improvementSummary(entries: { level: string; at: Date }[]) {
  const scored = entries.filter((e) => e.level in IMPROVEMENT_SCORE).sort((a, b) => a.at.getTime() - b.at.getTime());
  if (!scored.length) return null;
  const first = scored[0], latest = scored[scored.length - 1];
  return { first: first.level, latest: latest.level, change: IMPROVEMENT_SCORE[latest.level] - IMPROVEMENT_SCORE[first.level], count: scored.length };
}

export const FOLLOW_UP_STATUSES = ["DUE", "BOOKED", "DONE", "MISSED", "CANCELLED"] as const;
const FOLLOW_UP_MOVES: Record<string, string[]> = { DUE: ["BOOKED", "DONE", "MISSED", "CANCELLED"], BOOKED: ["DONE", "MISSED", "CANCELLED"], DONE: [], MISSED: ["BOOKED", "DONE"], CANCELLED: [] };
export const canMoveFollowUp = (from: string, to: string) => (FOLLOW_UP_MOVES[from] ?? []).includes(to);
/** A due follow-up whose date has passed shows as overdue (status is changed only by the practitioner). */
export const followUpOverdue = (f: { status: string; dueDate: string }, today: string) => (f.status === "DUE" || f.status === "BOOKED") && f.dueDate < today;

// ───────────── Treatment plans ─────────────

/** A new plan version replaces the active one; every version after the first needs a reason for the change. */
export function planVersionProblem(hasActive: boolean, reason: string, goals: string): string | null {
  if (goals.trim().length < 5) return "needGoals";
  if (hasActive && reason.trim().length < 5) return "needReason";
  return null;
}

/**
 * Treatment plan status (owner decision 13 Dec 2026): Active, Paused, Completed or Discontinued. Only the treating
 * practitioner changes it; a reason is required except when resuming. A new version replaces the current plan
 * (SUPERSEDED). ENDED is the status used before this decision and reads as an earlier, closed plan.
 */
export const CURRENT_PLAN_STATUSES = ["ACTIVE", "PAUSED"];
export const CLOSED_PLAN_STATUSES = ["COMPLETED", "DISCONTINUED", "ENDED"];
export const PLAN_STATUS_MOVES: Record<string, string[]> = { ACTIVE: ["PAUSED", "COMPLETED", "DISCONTINUED"], PAUSED: ["ACTIVE", "COMPLETED", "DISCONTINUED"] };
export function planStatusProblem(from: string, to: string, reason: string): string | null {
  if (!PLAN_STATUS_MOVES[from]?.includes(to)) return "badMove";
  if (to !== "ACTIVE" && reason.trim().length < 5) return "needReason";
  return null;
}
/** The versions of one plan, newest first, following previousId links from the given version. */
export function planChain<P extends { id: string; previousId: string | null }>(latest: P, all: P[]): P[] {
  const byId = new Map(all.map((p) => [p.id, p]));
  const out: P[] = [];
  for (let p: P | undefined = latest; p && !out.includes(p); p = p.previousId ? byId.get(p.previousId) : undefined) out.push(p);
  return out;
}

// ───────────── Care assignment and transfer ─────────────

/** Moving a patient's care to another practitioner: needs a reason and a different, bookable practitioner. */
export function transferProblem(fromId: string | null, toId: string, toBookable: boolean, reason: string): string | null {
  if (!toId) return "chooseTo";
  if (fromId && fromId === toId) return "sameDoctor";
  if (!toBookable) return "toNotBookable";
  if (reason.trim().length < 5) return "needReason";
  return null;
}

/** Entries written by other practitioners are visible only with record-sharing consent. */
export const visibleToDoctor = (entryDoctorId: string, doctorId: string, sharing: boolean) => entryDoctorId === doctorId || sharing;

// ───────────── Status view for reception and admins ─────────────

/** What non-clinical staff may see: counts and dates only. */
export type StatusView = { consultations: number; lastConsultation: string | null; openFollowUps: number; nextFollowUp: string | null; activePlan: boolean; issuedRecommendations: number };

// ───────────── Patient documents ─────────────

export const CARE_DOC_CATEGORIES = ["LAB_REPORT", "IMAGING", "PRESCRIPTION", "REFERRAL", "PHOTO", "CONSENT", "OTHER"] as const;
export const isCareDocCategory = (c: string) => (CARE_DOC_CATEGORIES as readonly string[]).includes(c);
/**
 * A treating practitioner (with the documents permission and current treatment consent) sees what the patient
 * uploaded and what they uploaded themselves; documents from other practitioners need record-sharing consent.
 */
export const documentVisibleToDoctor = (docDoctorId: string | null, doctorId: string, sharing: boolean) => docDoctorId === null || docDoctorId === doctorId || sharing;
