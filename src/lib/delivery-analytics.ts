// Addendum AD phase 8: delivery analytics. Pure: counts in, figures out. Only delivery outcomes the providers report
// (accepted, delivered, delayed, bounced, complaint, failed) and our own sending records. There is NO open or click
// tracking: emails carry no tracking pixel and no rewritten links, and the Resend webhook ignores open and click events
// (resend-webhook.ts). "Delivered" means the receiving mail server accepted the email, not that anyone read it.
export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];
export const parsePeriod = (v: unknown): Period => (PERIODS as readonly number[]).includes(Number(v)) ? (Number(v) as Period) : 30;
export const periodStart = (days: number, now = new Date()) => new Date(now.getTime() - days * 864e5);

/** A percentage with one decimal, or null when there is nothing to divide by (shown as "–", never as 0%). */
export const pct = (n: number, d: number): number | null => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);

type Count = { status: string; count: number };
const sum = (rows: Count[], statuses: string[]) => rows.filter((r) => statuses.includes(r.status)).reduce((n, r) => n + r.count, 0);

export const EMAIL_ACCEPTED = ["SENT", "DELIVERED", "DELAYED", "BOUNCED", "COMPLAINED"];
/** Emails: what the site tried, what Resend accepted, and what happened next. SENT = accepted, no later event yet. */
export function emailSummary(rows: Count[]) {
  const attempted = sum(rows, [...EMAIL_ACCEPTED, "FAILED"]);
  const accepted = sum(rows, EMAIL_ACCEPTED);
  const delivered = sum(rows, ["DELIVERED"]), bounced = sum(rows, ["BOUNCED"]), complained = sum(rows, ["COMPLAINED"]);
  const delayed = sum(rows, ["DELAYED"]), awaiting = sum(rows, ["SENT"]), failed = sum(rows, ["FAILED"]);
  return {
    attempted, accepted, delivered, delayed, awaiting, bounced, complained, failed,
    deliveryRate: pct(delivered, accepted), bounceRate: pct(bounced, accepted), complaintRate: pct(complained, accepted), failureRate: pct(failed, attempted),
  };
}

/** SMS: SENT = accepted by the provider; DELIVERED / UNDELIVERED only where the provider reports back. */
export function smsSummary(rows: Count[]) {
  const attempted = sum(rows, ["SENT", "DELIVERED", "UNDELIVERED", "FAILED"]);
  const accepted = sum(rows, ["SENT", "DELIVERED", "UNDELIVERED"]);
  const delivered = sum(rows, ["DELIVERED"]), undelivered = sum(rows, ["UNDELIVERED"]), failed = sum(rows, ["FAILED"]);
  return { attempted, accepted, delivered, undelivered, failed, deliveryRate: pct(delivered, accepted), failureRate: pct(failed, attempted) };
}

/** In-app and browser-push notifications (our own records). `read` is the member opening it in their notification centre. */
export function channelSummary(rows: (Count & { channel: string })[], channel: string) {
  const mine = rows.filter((r) => r.channel === channel);
  const sent = sum(mine, ["SENT"]), failed = sum(mine, ["FAILED"]), waiting = sum(mine, ["QUEUED", "SENDING"]);
  return { total: sent + failed + waiting, sent, failed, waiting, failureRate: pct(failed, sent + failed) };
}

/** Group counts by a label (an email's tag, an SMS type), largest first, with the problem count beside the total. */
export function byLabel(rows: { label: string; status: string; count: number }[], problem: string[]) {
  const m = new Map<string, { label: string; total: number; problems: number }>();
  for (const r of rows) {
    const e = m.get(r.label) ?? { label: r.label, total: 0, problems: 0 };
    e.total += r.count;
    if (problem.includes(r.status)) e.problems += r.count;
    m.set(r.label, e);
  }
  return [...m.values()].sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
}

/** India-time calendar day (as everywhere in the admin). */
export const istDay = (d: Date) => new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 10);

/** One row per day of the period, oldest first, including days with nothing sent. */
export function daily(rows: { createdAt: Date; status: string }[], days: number, problem: string[], now = new Date()) {
  const out = new Map<string, { day: string; total: number; problems: number }>();
  for (let i = days - 1; i >= 0; i--) { const d = istDay(new Date(now.getTime() - i * 864e5)); out.set(d, { day: d, total: 0, problems: 0 }); }
  for (const r of rows) {
    const e = out.get(istDay(r.createdAt));
    if (!e) continue;
    e.total++;
    if (problem.includes(r.status)) e.problems++;
  }
  return [...out.values()];
}
