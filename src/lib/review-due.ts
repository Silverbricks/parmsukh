import "server-only";
import { db } from "./db";
import { REVIEW_SOON_DAYS, reviewState, sortReviews, type ReviewRow } from "./review-due-rules";

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Published health content whose review date has passed or falls within the next REVIEW_SOON_DAYS days. */
export async function reviewsDue(now = new Date()): Promise<ReviewRow[]> {
  const today = iso(now);
  const until = iso(new Date(now.getTime() + REVIEW_SOON_DAYS * 864e5));
  const due = { not: null, lte: until };
  const [conditions, library, formulas, articles] = await Promise.all([
    db.healthCondition.findMany({ where: { status: "PUBLISHED", reviewDue: due }, select: { id: true, name: true, reviewDue: true } }),
    db.libraryEntry.findMany({ where: { status: "PUBLISHED", reviewDue: due }, select: { id: true, title: true, reviewDue: true } }),
    db.healthFormula.findMany({ where: { status: "APPROVED", enabled: true, reviewDue: due }, select: { id: true, name: true, reviewDue: true } }),
    db.knowledgeArticle.findMany({ where: { status: "PUBLISHED", reviewDue: due }, select: { id: true, title: true, reviewDue: true } }),
  ]);
  const rows: ReviewRow[] = [];
  const add = (kind: ReviewRow["kind"], id: string, name: string, d: string | null, editHref: string) => {
    const state = reviewState(d, today);
    if (state && d) rows.push({ kind, id, name, due: d, state, editHref });
  };
  for (const c of conditions) add("condition", c.id, c.name, c.reviewDue, `/admin/conditions/${c.id}`);
  for (const l of library) add("library", l.id, l.title, l.reviewDue, `/admin/library/${l.id}`);
  for (const f of formulas) add("formula", f.id, f.name, f.reviewDue, `/admin/health-library/formulas/${f.id}`);
  for (const a of articles) add("article", a.id, a.title, a.reviewDue, `/admin/knowledge/${a.id}`);
  return sortReviews(rows);
}

/** How many published health pages are past their review date (for the reminder at the top of the admin area). */
export async function overdueReviewCount(now = new Date()): Promise<number> {
  const today = iso(now);
  const past = { not: null, lt: today };
  const counts = await Promise.all([
    db.healthCondition.count({ where: { status: "PUBLISHED", reviewDue: past } }),
    db.libraryEntry.count({ where: { status: "PUBLISHED", reviewDue: past } }),
    db.healthFormula.count({ where: { status: "APPROVED", enabled: true, reviewDue: past } }),
    db.knowledgeArticle.count({ where: { status: "PUBLISHED", reviewDue: past } }),
  ]).catch(() => [0]);
  return counts.reduce((a, b) => a + b, 0);
}
