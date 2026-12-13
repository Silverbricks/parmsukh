import { NATURAL_SYSTEMS, SYSTEMS } from "./constants";
import { istNow } from "./format";

/**
 * Practitioner registration, verification and booking rules (SRS v1.3 §2, §8). Pure functions, unit-tested.
 * Two separate practitioner categories: natural healthcare practitioners and physiotherapists. Physiotherapy
 * is appointment booking only: no treatment recommendations, clinical notes or prescriptions anywhere.
 */

export const PRACTICE_TYPES = { NATURAL: "Natural healthcare practitioner", PHYSIOTHERAPY: "Physiotherapist" } as const;
export type PracticeType = keyof typeof PRACTICE_TYPES;

/** The booking categories a practitioner of this type may offer. */
export function systemsFor(type: string): string[] {
  return type === "PHYSIOTHERAPY" ? ["PHYSIOTHERAPY"] : [...NATURAL_SYSTEMS];
}

/** Keeps only categories that are bookable and allowed for the practice type (drops GENERAL and mixed types). */
export function cleanSystems(type: string, chosen: string[]): string[] {
  const allowed = systemsFor(type);
  return [...new Set(chosen)].filter((s) => s in SYSTEMS && allowed.includes(s));
}

export const PRACTITIONER_STATUSES = {
  DRAFT: "Registration in progress", SUBMITTED: "Waiting for verification", APPROVED: "Verified",
  REJECTED: "Changes needed", SUSPENDED: "Suspended",
} as const;

/**
 * A practitioner can be listed and booked only when they are active, verified and approved, and their professional
 * registration has not passed its expiry date (Find a Practitioner SRS: expired registrations are hidden automatically).
 */
export const BOOKABLE_PRACTITIONER = { active: true, verified: true, status: "APPROVED" } as const;
/** Prisma `where` for bookable practitioners on `today` (IST). Uses AND, so callers may still add their own OR. */
export const bookableWhere = (today: string = istNow().date) => ({ ...BOOKABLE_PRACTITIONER, AND: [{ OR: [{ registrationExpiry: null }, { registrationExpiry: "" }, { registrationExpiry: { gte: today } }] }] });
export const registrationCurrent = (d: { registrationExpiry?: string | null }, today: string = istNow().date) => !d.registrationExpiry || d.registrationExpiry >= today;
export const isBookable = (d: { active: boolean; verified: boolean; status: string; registrationExpiry?: string | null }, today?: string) =>
  d.active && d.verified && d.status === "APPROVED" && registrationCurrent(d, today);

/** Practitioners created before v1.3 have status APPROVED but may never have been verified: treat them as waiting. */
export const effectiveStatus = (d: { status: string; verified: boolean }) => (d.status === "APPROVED" && !d.verified ? "SUBMITTED" : d.status);

export const DOCUMENT_KINDS = {
  QUALIFICATION: "Qualification certificate", REGISTRATION: "Professional registration certificate", EXPERIENCE: "Experience certificate",
  IDENTITY: "Photo identity", PHOTO: "Profile photograph", OTHER: "Other supporting document",
} as const;

export type PractitionerForCheck = {
  practiceType: string; qualifications: string; registrationNo: string | null; registrationBody: string | null;
  systems: string; fee: number; slotMinutes: number; inPersonAvailable: boolean; onlineAvailable: boolean; phoneAvailable: boolean;
};

/** What must be in place before a practitioner can be submitted for, or given, verification. */
export function practitionerProblems(d: PractitionerForCheck, docs: { kind: string }[], availabilityBlocks: number, activeLocations: number): string[] {
  const out: string[] = [];
  if (!(d.practiceType in PRACTICE_TYPES)) out.push("Choose the practitioner category.");
  if (!d.qualifications.trim()) out.push("Add your qualifications.");
  if (!d.registrationNo?.trim() || !d.registrationBody?.trim()) out.push("Add your professional registration number and the council or board you are registered with.");
  const systems = d.systems.split(",").filter(Boolean);
  if (!systems.length) out.push(d.practiceType === "PHYSIOTHERAPY" ? "Physiotherapy must be your booking category." : "Choose at least one approach you practise.");
  if (systems.some((s) => !systemsFor(d.practiceType).includes(s))) out.push("A physiotherapist can offer physiotherapy appointments only, and a natural healthcare practitioner cannot offer physiotherapy.");
  if (!(d.fee > 0)) out.push("Set an appointment fee.");
  if (!(d.slotMinutes >= 10 && d.slotMinutes <= 120)) out.push("Appointment length must be between 10 and 120 minutes.");
  if (!d.inPersonAvailable && !d.onlineAvailable && !d.phoneAvailable) out.push("Offer at least one appointment type (in person, video or phone).");
  if (d.inPersonAvailable && activeLocations === 0) out.push("Add at least one clinic location for in-person appointments.");
  if (availabilityBlocks === 0) out.push("Set your weekly availability.");
  if (!docs.some((x) => x.kind === "QUALIFICATION")) out.push("Upload a qualification certificate.");
  if (!docs.some((x) => x.kind === "REGISTRATION")) out.push("Upload your professional registration certificate.");
  return out;
}

export type PractitionerAction = "SUBMIT" | "APPROVE" | "REJECT" | "ESCALATE" | "SUSPEND" | "REINSTATE";
export const PRACTITIONER_ACTIONS: Record<PractitionerAction, { from: string[]; to: string; by: "PRACTITIONER" | "ADMIN"; label: string; needsNote: boolean }> = {
  SUBMIT: { from: ["DRAFT", "REJECTED"], to: "SUBMITTED", by: "PRACTITIONER", label: "Submit for verification", needsNote: false },
  APPROVE: { from: ["SUBMITTED"], to: "APPROVED", by: "ADMIN", label: "Approve – credentials verified", needsNote: false },
  REJECT: { from: ["SUBMITTED"], to: "REJECTED", by: "ADMIN", label: "Send back for changes", needsNote: true },
  ESCALATE: { from: ["SUBMITTED"], to: "SUBMITTED", by: "ADMIN", label: "Escalate to a senior admin", needsNote: true },
  SUSPEND: { from: ["APPROVED"], to: "SUSPENDED", by: "ADMIN", label: "Suspend", needsNote: true },
  REINSTATE: { from: ["SUSPENDED"], to: "APPROVED", by: "ADMIN", label: "Reinstate", needsNote: false },
};

/** Verification Team (practitioners:verify without doctors:manage): verification decisions only (owner decision 13 Dec 2026). */
export const VERIFY_ONLY_ACTIONS: PractitionerAction[] = ["APPROVE", "REJECT", "ESCALATE"];
/** Which admin decisions an actor may take. An escalated application waits for a senior admin. */
export function allowedDecision(action: PractitionerAction, actor: { manage: boolean }, d: { verificationEscalated?: boolean }): boolean {
  if (actor.manage) return action !== "ESCALATE" || !d.verificationEscalated;
  if (!VERIFY_ONLY_ACTIONS.includes(action)) return false;
  return !d.verificationEscalated;
}

export function checkPractitionerAction(action: PractitionerAction, d: { status: string; verified: boolean }, by: "PRACTITIONER" | "ADMIN", problems: string[], note: string): string | null {
  const t = PRACTITIONER_ACTIONS[action];
  if (!t) return "Unknown action.";
  if (t.by !== by) return "You cannot take this action.";
  if (!t.from.includes(effectiveStatus(d))) return `This practitioner is ${PRACTITIONER_STATUSES[effectiveStatus(d) as keyof typeof PRACTITIONER_STATUSES]?.toLowerCase() ?? d.status}; “${t.label}” is not possible.`;
  if (t.needsNote && note.trim().length < 5) return "Please give a reason.";
  if ((action === "SUBMIT" || action === "APPROVE" || action === "REINSTATE") && problems.length) return problems[0];
  return null;
}

// ───────────── Appointments ─────────────

export type AppointmentAction = "ACCEPT" | "DECLINE" | "COMPLETE" | "NO_SHOW" | "CANCEL";
export const APPOINTMENT_ACTIONS: Record<AppointmentAction, { from: string[]; to: string; label: string; needsNote: boolean; freesSlot: boolean; afterStart: boolean }> = {
  ACCEPT: { from: ["REQUESTED"], to: "CONFIRMED", label: "Accept", needsNote: false, freesSlot: false, afterStart: false },
  DECLINE: { from: ["REQUESTED"], to: "CANCELLED", label: "Decline", needsNote: true, freesSlot: true, afterStart: false },
  CANCEL: { from: ["CONFIRMED"], to: "CANCELLED", label: "Cancel", needsNote: true, freesSlot: true, afterStart: false },
  COMPLETE: { from: ["CONFIRMED"], to: "COMPLETED", label: "Mark attended", needsNote: false, freesSlot: false, afterStart: true },
  NO_SHOW: { from: ["CONFIRMED"], to: "NO_SHOW", label: "Mark no-show", needsNote: false, freesSlot: false, afterStart: true },
};

/** `now` is the IST date and time ("YYYY-MM-DD", "HH:mm"). */
export function checkAppointmentAction(action: AppointmentAction, a: { status: string; date: string; time: string }, now: { date: string; time: string }, note: string): string | null {
  const t = APPOINTMENT_ACTIONS[action];
  if (!t) return "Unknown action.";
  if (!t.from.includes(a.status)) return `This booking is ${a.status.toLowerCase().replace("_", " ")}; “${t.label}” is not possible.`;
  const started = `${a.date} ${a.time}` <= `${now.date} ${now.time}`;
  if (t.afterStart && !started) return "You can only record attendance once the appointment time has passed.";
  if (!t.afterStart && started && action !== "DECLINE") return "This appointment time has already passed.";
  if (t.needsNote && note.trim().length < 5) return "Please give the patient a short reason.";
  return null;
}

/** Patients may cancel or reschedule up to this many hours before the appointment, and reschedule at most this many times. */
export const PATIENT_CHANGE_CUTOFF_HOURS = 4;
export const MAX_RESCHEDULES = 3;

const minutes = (date: string, time: string) => Date.parse(`${date}T${time}:00Z`) / 60_000;

export function patientChangeProblem(a: { status: string; date: string; time: string; rescheduleCount: number }, now: { date: string; time: string }, kind: "CANCEL" | "RESCHEDULE"): string | null {
  if (!["REQUESTED", "CONFIRMED"].includes(a.status)) return "Only upcoming bookings can be changed.";
  if (minutes(a.date, a.time) - minutes(now.date, now.time) < PATIENT_CHANGE_CUTOFF_HOURS * 60)
    return `Bookings can be changed online up to ${PATIENT_CHANGE_CUTOFF_HOURS} hours before the appointment. Please contact the practitioner.`;
  if (kind === "RESCHEDULE" && a.rescheduleCount >= MAX_RESCHEDULES) return `A booking can be rescheduled online at most ${MAX_RESCHEDULES} times. Please cancel and book again.`;
  return null;
}

/** Reminder window: confirmed appointments starting within the next 24 hours that have not had a reminder. */
export const REMINDER_HOURS = 24;
export function needsReminder(a: { status: string; date: string; time: string; reminderSentAt: Date | null }, now: { date: string; time: string }) {
  if (a.status !== "CONFIRMED" || a.reminderSentAt) return false;
  const diff = minutes(a.date, a.time) - minutes(now.date, now.time);
  return diff > 0 && diff <= REMINDER_HOURS * 60;
}

// ───────────── Family profiles ─────────────

export const RELATIONSHIPS = { CHILD: "Child", PARENT: "Parent", SPOUSE: "Spouse / partner", SIBLING: "Brother or sister", GRANDPARENT: "Grandparent", OTHER: "Other dependant" } as const;
export const MAX_FAMILY_MEMBERS = 10;

export function ageOnDate(dob: string, on: string) {
  const [y, m, d] = dob.split("-").map(Number), [ty, tm, td] = on.split("-").map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

export function familyMemberProblem(f: { firstName: string; dob: string; relationship: string }, today: string): string | null {
  if (!f.firstName.trim()) return "First name is required.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.dob) || f.dob > today || f.dob < "1900-01-01") return "Enter a valid date of birth.";
  if (!(f.relationship in RELATIONSHIPS)) return "Choose the relationship.";
  return null;
}
