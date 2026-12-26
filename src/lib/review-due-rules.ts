// Growth Centre phase 3 (26 Dec 2026): review dates on published health content. Every published health page has a
// "review by" date (at most 24 months after publication); this sorts pages into overdue and due soon. Pure; unit-tested.

export const REVIEW_SOON_DAYS = 60;
export type ReviewState = "overdue" | "soon";
export type ReviewKind = "condition" | "library" | "formula" | "article";
export const REVIEW_KINDS: readonly ReviewKind[] = ["condition", "library", "formula", "article"];

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** "overdue" once the date has passed, "soon" within REVIEW_SOON_DAYS, else null (also for a missing or bad date). */
export function reviewState(due: string | null | undefined, today: string, soonDays = REVIEW_SOON_DAYS): ReviewState | null {
  if (!due || !ISO.test(due) || !ISO.test(today)) return null;
  if (due < today) return "overdue";
  return due <= addDays(today, soonDays) ? "soon" : null;
}

/** Whole days from today to the date (negative when overdue). */
export function daysUntil(due: string, today: string): number {
  return Math.round((Date.parse(`${due}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);
}

export type ReviewRow = { kind: ReviewKind; id: string; name: string; due: string; state: ReviewState; editHref: string };

/** Overdue first (oldest first), then due soon (soonest first). */
export const sortReviews = (rows: ReviewRow[]) =>
  [...rows].sort((a, b) => (a.state === b.state ? a.due.localeCompare(b.due) || a.name.localeCompare(b.name) : a.state === "overdue" ? -1 : 1));
