import type { Permission } from "./rbac";
import { DOSING_PATTERN, FORBIDDEN_CLAIMS } from "./catalog";

/** A dose or dosing schedule. Library and guidance text must never contain one (SRS v4.1 FR-AI-04). Defined in catalog.ts. */
export { DOSING_PATTERN };

/** Knowledge library rules (SRS v4.1 §7). Pure functions, unit-tested. */

export const LIBRARY_SYSTEMS = {
  HOMOEOPATHY: "Homoeopathy", AYURVEDA: "Ayurveda", HERBAL: "Herbal Medicine", WELLNESS: "Natural Wellness",
  EDUCATION: "General Wellness Education",
} as const;
export type LibrarySystem = keyof typeof LIBRARY_SYSTEMS;
/** Where each library system is listed (URL SRS): its own hub, or the Health Library. Entries live at /knowledge/{slug}. */
export const LIBRARY_HUBS: Record<LibrarySystem, string> = {
  HOMOEOPATHY: "/knowledge/homoeopathy", AYURVEDA: "/treatments/ayurveda", HERBAL: "/treatments/herbal-care",
  WELLNESS: "/treatments/natural-wellness", EDUCATION: "/knowledge/articles",
};
export const libraryHubHref = (system: string) => LIBRARY_HUBS[system as LibrarySystem] ?? "/knowledge/health-library";

export const EVIDENCE_LABELS = {
  ESTABLISHED: { title: "Established evidence", text: "Supported by systematic reviews or a regulator's approval for this use." },
  LIMITED: { title: "Limited evidence", text: "Some studies exist; the benefit is uncertain." },
  TRADITIONAL: { title: "Traditional use", text: "Described in classical texts or long practice; not shown to be effective in modern trials." },
  INSUFFICIENT: { title: "Insufficient evidence", text: "Claims exist without reliable support." },
} as const;
export type EvidenceLabel = keyof typeof EVIDENCE_LABELS;
export const EVIDENCE_ORDER: EvidenceLabel[] = ["ESTABLISHED", "LIMITED", "TRADITIONAL", "INSUFFICIENT"];

/** Concern categories used by health guidance and to tag library entries (SRS v4.1 §6). */
export const CONCERNS = {
  GENERAL_WELLBEING: "General wellbeing",
  DIGESTION: "Digestion and digestive comfort",
  SLEEP_STRESS: "Sleep and stress",
  SKIN_HAIR: "Skin and hair care",
  JOINT_MUSCLE: "Joint and muscle discomfort",
  BACK_NECK: "Back, neck and shoulder discomfort",
  MOBILITY: "Mobility and balance support",
  SEASONAL: "Seasonal wellbeing",
  WOMENS: "Women's wellness",
  MENS: "Men's wellness",
  CHILDRENS: "Children's general wellness",
  ELDERLY_LIVING: "Elderly care and daily living",
  OTHER: "Something else",
} as const;
export type ConcernKey = keyof typeof CONCERNS;


export type EntryForCheck = {
  system: string; title: string; summary: string; traditional: string; evidenceLabel: string; safety: string; sources: string; concerns: string;
  partsUsed?: string; preparation?: string; contraindications?: string; interactions?: string;
};

export function entryProblems(e: EntryForCheck): string[] {
  const out: string[] = [];
  if (!(e.system in LIBRARY_SYSTEMS)) out.push("Choose a library.");
  if (!e.title.trim()) out.push("Title is required.");
  if (e.summary.trim().length < 40) out.push("Write a summary of at least 40 characters.");
  if (!(e.evidenceLabel in EVIDENCE_LABELS)) out.push("Choose an evidence label.");
  // Reliable evidence does not support homoeopathy as a treatment for disease; it may never be labelled as established.
  if (e.system === "HOMOEOPATHY" && e.evidenceLabel === "ESTABLISHED") out.push("Homoeopathy entries cannot carry the “Established evidence” label.");
  if (!e.safety.trim()) out.push("Safety information is required (warnings, interactions, who should avoid it).");
  if (!e.sources.trim()) out.push("List at least one source.");
  if (!e.concerns.trim()) out.push("Tag at least one concern category.");
  // Herbal Library SRS: every herb states who should not use it and what it interacts with ("None known" is an answer).
  if (e.system === "HERBAL" && !(e.contraindications ?? "").trim()) out.push("Contraindications are required for herbal entries.");
  if (e.system === "HERBAL" && !(e.interactions ?? "").trim()) out.push("Interactions are required for herbal entries.");
  for (const [field, text] of [["Summary", e.summary], ["Traditional description", e.traditional], ["Safety", e.safety], ["Preparation", e.preparation ?? ""], ["Contraindications", e.contraindications ?? ""], ["Interactions", e.interactions ?? ""]] as const) {
    if (DOSING_PATTERN.test(text)) out.push(`${field} contains a dose or dosing schedule. Library content must not give doses.`);
    if (FORBIDDEN_CLAIMS.test(text)) out.push(`${field} contains a claim that is not allowed (cure, guarantee, "no side effects", miracle).`);
  }
  return out;
}

/**
 * Clinical content workflow (owner decision 13 Dec 2026): Draft → Under review → Changes requested | Approved → Published →
 * Archived. Approval (clinical sign-off by a second person with content:review) is separate from publication, so approved
 * text can wait for publication without being public. PAUSED stays for temporarily hiding a published page. WITHDRAW is
 * shown as "Archive". REJECT is shown as "Request changes".
 */
export type EntryAction = "SUBMIT" | "APPROVE" | "REJECT" | "PUBLISH" | "PAUSE" | "RESUME" | "WITHDRAW" | "REVISE";
export const ENTRY_ACTIONS: Record<EntryAction, { from: string[]; to: string; perm: Permission; label: string }> = {
  SUBMIT: { from: ["DRAFT", "CHANGES_REQUESTED"], to: "IN_REVIEW", perm: "content:edit", label: "Submit for review" },
  APPROVE: { from: ["IN_REVIEW"], to: "APPROVED", perm: "content:review", label: "Approve" },
  REJECT: { from: ["IN_REVIEW"], to: "CHANGES_REQUESTED", perm: "content:review", label: "Request changes" },
  PUBLISH: { from: ["APPROVED"], to: "PUBLISHED", perm: "content:publish", label: "Publish" },
  PAUSE: { from: ["PUBLISHED"], to: "PAUSED", perm: "content:publish", label: "Pause (hide from the public)" },
  RESUME: { from: ["PAUSED"], to: "PUBLISHED", perm: "content:publish", label: "Resume publication" },
  WITHDRAW: { from: ["APPROVED", "PUBLISHED", "PAUSED"], to: "WITHDRAWN", perm: "content:publish", label: "Archive" },
  REVISE: { from: ["WITHDRAWN"], to: "DRAFT", perm: "content:edit", label: "Revise as new version" },
};

/** Only drafts and pages sent back with requested changes can be edited, so reviewed text never changes unseen. */
export const EDITABLE_STATUSES = ["DRAFT", "CHANGES_REQUESTED"];
export const isEditable = (status: string) => EDITABLE_STATUSES.includes(status);

export function checkEntryAction(
  action: EntryAction, e: { status: string; authorId: string }, actor: { id: string; perms: (p: Permission) => boolean }, problems: string[],
): string | null {
  const t = ENTRY_ACTIONS[action];
  if (!t) return "Unknown action.";
  if (!actor.perms(t.perm)) return "You do not have permission for this action.";
  if (!t.from.includes(e.status)) return `This entry is ${e.status.toLowerCase().replace("_", " ")}; “${t.label}” is not possible.`;
  if (action === "APPROVE" && e.authorId === actor.id) return "The author of an entry cannot approve it. Another reviewer must.";
  if ((action === "SUBMIT" || action === "REVISE") && !actor.perms("content:editAll") && e.authorId !== actor.id) return "You can only change content you wrote.";
  if ((action === "SUBMIT" || action === "APPROVE" || action === "PUBLISH" || action === "RESUME") && problems.length) return problems[0];
  return null;
}

/** Actions that need a written reason. */
export const ENTRY_NOTE_REQUIRED: EntryAction[] = ["REJECT", "PAUSE", "WITHDRAW"];

/** Review date: 24 months after publication (YYYY-MM-DD). */
export function reviewDueFrom(date: string) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + 24);
  return d.toISOString().slice(0, 10);
}

export const splitList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function shownInCountry(entryCountries: string, code: string) {
  const list = splitList(entryCountries.toUpperCase());
  return list.includes("ALL") || list.includes(code.toUpperCase());
}

/** Badge colour key (see components/ui Badge) for each entry status. */
export const ENTRY_STATUS_BADGE: Record<string, string> = { DRAFT: "PENDING", IN_REVIEW: "PROCESSING", CHANGES_REQUESTED: "PENDING", APPROVED: "PROCESSING", PUBLISHED: "CONFIRMED", PAUSED: "PENDING", WITHDRAWN: "CANCELLED" };

/** Shown instead of the raw status. */
export const ENTRY_STATUS_LABELS: Record<string, string> = { DRAFT: "Draft", IN_REVIEW: "Under review", CHANGES_REQUESTED: "Changes requested", APPROVED: "Approved", PUBLISHED: "Published", PAUSED: "Paused", WITHDRAWN: "Archived" };
