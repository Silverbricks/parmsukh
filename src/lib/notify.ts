import { db } from "./db";
import { sendNotificationEmail } from "./email";
import { sendSms, type SmsTemplate } from "./sms";
import { allowedToSend, nextRetryAt, ruleAllows, ruleFromRow, safeFailureReason, type Rule } from "./notification-rules";

type Channel = "SMS" | "EMAIL" | "WHATSAPP" | "IN_APP";

// Addendum AD P1: the Super Admin's rule per category, cached for 10 seconds (saving a rule clears the cache in this process).
const RULE_TTL_MS = 10_000;
const ruleCache = new Map<string, { at: number; rule: Rule }>();
export function clearNotificationRuleCache() { ruleCache.clear(); }
export async function notificationRule(category: string): Promise<Rule> {
  const hit = ruleCache.get(category);
  if (hit && Date.now() - hit.at < RULE_TTL_MS) return hit.rule;
  let row = null;
  try { row = await db.notificationRule.findUnique({ where: { category } }); } catch { /* a database hiccup never blocks a message: the default rule applies */ }
  const rule = ruleFromRow(category, row);
  ruleCache.set(category, { at: Date.now(), rule });
  return rule;
}

/**
 * Notification outbox. Messages must never include clinical details (SRS §19).
 * - SMS with a `template` is delivered through the SMS provider in use (Twilio or MSG91, see sms.ts).
 * - When an `email` is given on an SMS notification, the same message is also emailed (its own EMAIL row).
 * - EMAIL is delivered through Resend when configured (the Resend message id is stored on the row).
 * Delivered rows are marked SENT, failures FAILED; anything not configured stays QUEUED.
 * Delivery failures are recorded, never thrown, so a provider outage cannot break a booking or order.
 * Addendum AD P1: a category's rule (on/off, channels, priority) applies before the member's own preferences; a failed
 * email is retried automatically (notification-retry.ts) with the same idempotency key, so it is never sent twice.
 */
export async function notify(n: {
  userId?: string; mobile?: string; email?: string;
  channel: Channel; subject: string; message: string;
  template?: SmsTemplate; vars?: Record<string, string>;
  /** Recipient's language for the email's surrounding text (subject and message are already written in it). */
  locale?: string | null;
  /**
   * Notification category. Optional categories respect the member's preferences per
   * channel; ACCOUNT, SECURITY and RECEIPTS (and messages without a category) are always sent.
   */
  category?: string;
}) {
  const { template, vars, email, locale, category, ...base } = n;
  if (category) {
    const rule = await notificationRule(category);
    const userId = n.userId ?? (email ? (await db.user.findUnique({ where: { email }, select: { id: true } }))?.id : undefined)
      ?? (n.mobile ? (await db.user.findUnique({ where: { mobile: n.mobile }, select: { id: true } }))?.id : undefined);
    const prefs = userId ? await db.notificationPreference.findMany({ where: { userId, category } }) : [];
    const ok = (ch: string) => ruleAllows(category, ch, rule) && allowedToSend(category, ch, prefs);
    const priority = rule.priority;
    if (n.channel === "SMS") {
      if (n.mobile && ok("SMS")) await deliverSms({ ...base, channel: "SMS", category, priority }, template, vars);
      if (email && ok("EMAIL")) await deliverEmail({ ...base, mobile: undefined, email, channel: "EMAIL", category, priority }, locale);
    } else if (n.channel === "EMAIL" && email) {
      if (ok("EMAIL")) await deliverEmail({ ...base, email, channel: "EMAIL", category, priority }, locale);
    } else if (ok(n.channel)) {
      await db.notification.create({ data: { ...base, email, category, priority, userId: base.userId ?? userId } });
      if (n.channel === "IN_APP" && userId && ok("PUSH")) await pushToDevices({ userId, category, priority, locale });
    }
    return;
  }
  if (n.channel === "SMS") {
    if (n.mobile) await deliverSms({ ...base, channel: "SMS" }, template, vars);
    if (email) await deliverEmail({ ...base, mobile: undefined, email, channel: "EMAIL" }, locale);
  } else if (n.channel === "EMAIL" && email) {
    return { notificationId: await deliverEmail({ ...base, email, channel: "EMAIL" }, locale) };
  } else {
    await db.notification.create({ data: { ...base, email } });
    if (n.channel === "IN_APP" && n.userId) await pushToDevices({ userId: n.userId, locale });
  }
}

/** Addendum AD P3: an in-app notification also reaches the member's opted-in browsers. Never blocks or throws. */
async function pushToDevices(p: { userId: string; category?: string; priority?: string; locale?: string | null }) {
  try {
    const { deliverPush } = await import("./push");
    await deliverPush(p);
  } catch (e) {
    console.warn("[push] delivery skipped:", e instanceof Error ? e.message.slice(0, 120) : "error");
  }
}

type Row = { userId?: string; mobile?: string; email?: string; channel: Channel; subject: string; message: string; category?: string; priority?: string };

async function deliverSms(row: Row, template?: SmsTemplate, vars?: Record<string, string>) {
  const rec = await db.notification.create({ data: row });
  if (!template) return;
  const r = await sendSms(row.mobile!, template, vars ?? {});
  if (!r.ok && r.notConfigured) return; // not configured: leave QUEUED
  // SMS is not retried automatically: its variables are not stored (they can hold codes), so a failure is final.
  await db.notification.update({ where: { id: rec.id }, data: r.ok ? { status: "SENT", providerMessageId: r.id ?? null } : { status: "FAILED", attempts: 1, failureReason: "SMS provider refused the message" } });
}

/** Returns the notification row id, so a caller can show the delivery status later (sent, queued, failed and retried). */
async function deliverEmail(row: Row, locale?: string | null): Promise<string> {
  const rec = await db.notification.create({ data: { ...row, locale: locale ?? null } });
  const r = await sendNotificationEmail(row.email!, row.subject, row.message, `notify-${rec.id}`, locale);
  if (!r.ok && r.error === "Resend not configured") return rec.id; // leave QUEUED
  await db.notification.update({
    where: { id: rec.id },
    data: r.ok
      ? { status: "SENT", providerMessageId: r.id, attempts: 1 }
      : { status: "FAILED", attempts: 1, failureReason: safeFailureReason(r.error), nextAttemptAt: nextRetryAt(row.priority ?? "NORMAL", 1) },
  });
  return rec.id;
}
