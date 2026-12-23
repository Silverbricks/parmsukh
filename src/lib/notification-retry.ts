import { db } from "./db";
import { emailConfigured, sendNotificationEmail } from "./email";
import { MAX_AUTO_RETRIES, nextRetryAt, safeFailureReason } from "./notification-rules";

/**
 * Durable retry of failed email notifications (Addendum AD P1, AD-N4, 23 Dec 2026).
 * - A failed email gets up to MAX_AUTO_RETRIES automatic retries, sooner for CRITICAL and HIGH (notification-rules.ts).
 * - Each row is claimed with a guarded update (FAILED → SENDING) first, so two runs or two servers never send it twice;
 *   the Resend idempotency key stays `notify-<id>`, so even a retry after a lost answer is delivered at most once.
 * - A row left SENDING by a restart goes back to FAILED once its claim has expired.
 * - Only EMAIL rows are retried: SMS variables are not stored. QUEUED rows (email not set up) are never sent later.
 * - Nothing about the recipient or the message is logged; the run returns counts only.
 */
const CLAIM_MS = 10 * 60_000;
const BATCH = 25;

type Outcome = "sent" | "failed" | "skipped";

/** Sends one claimed row and records the result. `manual` = a staff member's extra retry beyond the automatic ones. */
async function attempt(row: { id: string; email: string | null; subject: string; message: string; priority: string; attempts: number; locale: string | null }, manual: boolean): Promise<Outcome> {
  if (!row.email) {
    await db.notification.update({ where: { id: row.id }, data: { status: "FAILED", nextAttemptAt: null, failureReason: "No email address" } });
    return "failed";
  }
  const r = await sendNotificationEmail(row.email, row.subject, row.message, `notify-${row.id}`, row.locale);
  const attempts = row.attempts + 1;
  if (r.ok) {
    await db.notification.update({ where: { id: row.id }, data: { status: "SENT", providerMessageId: r.id, attempts, nextAttemptAt: null, failureReason: null } });
    return "sent";
  }
  await db.notification.update({
    where: { id: row.id },
    data: { status: "FAILED", attempts, failureReason: safeFailureReason(r.error), nextAttemptAt: manual ? null : nextRetryAt(row.priority, attempts) },
  });
  return "failed";
}

export async function retryFailedNotifications(now = new Date()): Promise<{ sent: number; failed: number }> {
  // Expired claims (a restart mid-send) go back to FAILED, due now.
  await db.notification.updateMany({ where: { status: "SENDING", nextAttemptAt: { lt: now } }, data: { status: "FAILED", nextAttemptAt: now } });
  if (!emailConfigured()) return { sent: 0, failed: 0 };
  const due = await db.notification.findMany({
    where: { channel: "EMAIL", status: "FAILED", nextAttemptAt: { lte: now }, attempts: { lte: MAX_AUTO_RETRIES } },
    orderBy: [{ nextAttemptAt: "asc" }], take: BATCH,
    select: { id: true, email: true, subject: true, message: true, priority: true, attempts: true, locale: true },
  });
  let sent = 0, failed = 0;
  for (const row of due) {
    const claim = await db.notification.updateMany({
      where: { id: row.id, status: "FAILED", attempts: row.attempts },
      data: { status: "SENDING", nextAttemptAt: new Date(now.getTime() + CLAIM_MS) },
    });
    if (claim.count !== 1) continue; // another run took it
    const o = await attempt(row, false);
    if (o === "sent") sent++; else failed++;
  }
  return { sent, failed };
}

export type ManualRetry = "sent" | "failed" | "notFound" | "notFailed" | "emailOff";

/** A staff member's retry of one failed email notification (any number of earlier attempts). The caller audits it. */
export async function retryNotificationNow(id: string): Promise<ManualRetry> {
  const row = await db.notification.findUnique({ where: { id }, select: { id: true, channel: true, status: true, email: true, subject: true, message: true, priority: true, attempts: true, locale: true } });
  if (!row || row.channel !== "EMAIL") return "notFound";
  if (row.status !== "FAILED") return "notFailed";
  if (!emailConfigured()) return "emailOff";
  const claim = await db.notification.updateMany({ where: { id, status: "FAILED", attempts: row.attempts }, data: { status: "SENDING", nextAttemptAt: new Date(Date.now() + CLAIM_MS) } });
  if (claim.count !== 1) return "notFailed";
  const o = await attempt(row, true);
  return o === "sent" ? "sent" : "failed";
}
