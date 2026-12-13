import "server-only";
import { db } from "./db";
import { emailConfigured, sendSecurityNotice } from "./email";

/**
 * Security alerts to the administrators (release readiness 13 Dec 2026). They go to the dedicated security-alert
 * address set by a Super Admin in Settings (ClinicSetting "security_alert_email"); while none is set, to every active
 * Super Admin. Alerts never contain patient or clinical details, passwords, codes or tokens: only what happened, to
 * which staff account (name and role), and when, so the admin can review it in the audit log.
 * Delivery failures are recorded by the email layer and never block the action that raised the alert.
 */
export const SECURITY_ALERT_SETTING = "security_alert_email";
export const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function securityAlertRecipients(): Promise<string[]> {
  const set = (await db.clinicSetting.findUnique({ where: { key: SECURITY_ALERT_SETTING } }))?.value.trim();
  if (set && EMAIL_SHAPE.test(set)) return [set];
  const admins = await db.user.findMany({ where: { role: "SUPER_ADMIN", active: true, email: { not: null } }, select: { email: true } });
  return admins.map((a) => a.email!);
}

export async function securityAlert(title: string, body: string) {
  if (!emailConfigured()) return;
  const when = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
  const to = await securityAlertRecipients();
  await Promise.all(to.map((addr) => sendSecurityNotice(addr, `PARMSUKH security: ${title}`, `${body} Time: ${when}. Review it in PARMSUKH admin > Audit log. If this was not expected, act now.`, "en").catch(() => null)));
}
