import { db } from "./db";
import { maskEmail, sendEmail } from "./email";
import { sendTemplateSms, type SmsTemplate } from "./sms";

type Channel = "SMS" | "EMAIL" | "WHATSAPP" | "IN_APP";

/**
 * Notification outbox. Messages must never include clinical details (SRS §19).
 * - SMS with a `template` is delivered through MSG91 when that template is configured.
 * - When an `email` is given on an SMS notification, the same message is also emailed (its own EMAIL row).
 * - EMAIL is delivered over SMTP when configured.
 * Delivered rows are marked SENT, failures FAILED; anything not configured stays QUEUED.
 * Delivery failures are recorded, never thrown, so a provider outage cannot break a booking or order.
 */
export async function notify(n: {
  userId?: string; mobile?: string; email?: string;
  channel: Channel; subject: string; message: string;
  template?: SmsTemplate; vars?: Record<string, string>;
}) {
  const { template, vars, email, ...base } = n;
  if (n.channel === "SMS") {
    if (n.mobile) await deliverSms({ ...base, channel: "SMS" }, template, vars);
    if (email) await deliverEmail({ ...base, mobile: undefined, email, channel: "EMAIL" });
  } else if (n.channel === "EMAIL" && email) {
    await deliverEmail({ ...base, email, channel: "EMAIL" });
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

async function deliverEmail(row: Row) {
  const rec = await db.notification.create({ data: row });
  const r = await sendEmail(row.email!, row.subject.startsWith("PARMSUKH") ? row.subject : `PARMSUKH: ${row.subject}`, row.message);
  if (!r.ok && r.error === "SMTP not configured") return; // leave QUEUED
  if (!r.ok) console.error(`[EMAIL] "${row.subject}" to ${maskEmail(row.email!)} failed: ${r.error}`);
  await db.notification.update({ where: { id: rec.id }, data: { status: r.ok ? "SENT" : "FAILED" } });
}
