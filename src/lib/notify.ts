import { db } from "./db";
import { sendNotificationEmail } from "./email";
import { sendTemplateSms, type SmsTemplate } from "./sms";

type Channel = "SMS" | "EMAIL" | "WHATSAPP" | "IN_APP";

/**
 * Notification outbox. Messages must never include clinical details (SRS §19).
 * - SMS with a `template` is delivered through MSG91 when that template is configured.
 * - When an `email` is given on an SMS notification, the same message is also emailed (its own EMAIL row).
 * - EMAIL is delivered through Resend when configured (the Resend message id is stored on the row).
 * Delivered rows are marked SENT, failures FAILED; anything not configured stays QUEUED.
 * Delivery failures are recorded, never thrown, so a provider outage cannot break a booking or order.
 */
export async function notify(n: {
  userId?: string; mobile?: string; email?: string;
  channel: Channel; subject: string; message: string;
  template?: SmsTemplate; vars?: Record<string, string>;
  /** Recipient's language for the email's surrounding text (subject and message are already written in it). */
  locale?: string | null;
}) {
  const { template, vars, email, locale, ...base } = n;
  if (n.channel === "SMS") {
    if (n.mobile) await deliverSms({ ...base, channel: "SMS" }, template, vars);
    if (email) await deliverEmail({ ...base, mobile: undefined, email, channel: "EMAIL" }, locale);
  } else if (n.channel === "EMAIL" && email) {
    await deliverEmail({ ...base, email, channel: "EMAIL" }, locale);
  } else {
    await db.notification.create({ data: { ...base, email } });
  }
}

type Row = { userId?: string; mobile?: string; email?: string; channel: Channel; subject: string; message: string };

async function deliverSms(row: Row, template?: SmsTemplate, vars?: Record<string, string>) {
  const rec = await db.notification.create({ data: row });
  if (!template) return;
  const r = await sendTemplateSms(row.mobile!, template, vars ?? {});
  if (!r.ok && r.error.endsWith("not set")) return; // not configured: leave QUEUED
  if (!r.ok) console.error(`[SMS] ${template} to ******${row.mobile!.slice(-4)} failed: ${r.error}`);
  await db.notification.update({ where: { id: rec.id }, data: { status: r.ok ? "SENT" : "FAILED" } });
}

async function deliverEmail(row: Row, locale?: string | null) {
  const rec = await db.notification.create({ data: row });
  const r = await sendNotificationEmail(row.email!, row.subject, row.message, `notify-${rec.id}`, locale);
  if (!r.ok && r.error === "Resend not configured") return; // leave QUEUED
  await db.notification.update({ where: { id: rec.id }, data: r.ok ? { status: "SENT", providerMessageId: r.id } : { status: "FAILED" } });
}
