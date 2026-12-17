import "server-only";
import { db } from "./db";
import { notify } from "./notify";

/**
 * Store alerts for staff (Release 3): new order, payment received, payment proof uploaded, payment to check, refund.
 * Every alert is kept as a staff notification (Notification, channel IN_APP, category STAFF, no user) and, when an
 * address is set in Admin › Online payments ("alerts.orders"), emailed there. Order numbers and amounts only: never a
 * product, condition or remedy name.
 */
export const ORDER_ALERT_KEY = "alerts.orders";

export async function orderAlertEmail() {
  return (await db.clinicSetting.findUnique({ where: { key: ORDER_ALERT_KEY } }))?.value?.trim() ?? "";
}

export async function staffAlert(subject: string, message: string) {
  await db.notification.create({ data: { channel: "IN_APP", category: "STAFF", subject: subject.slice(0, 200), message: message.slice(0, 1000), status: "SENT" } });
  const to = await orderAlertEmail();
  if (to) await notify({ channel: "EMAIL", email: to, subject: `PARMSUKH staff: ${subject}`.slice(0, 200), message }).catch(() => undefined);
}

/** Recent staff alerts for the Admin dashboard. */
export const recentStaffAlerts = (take = 10) =>
  db.notification.findMany({ where: { channel: "IN_APP", category: "STAFF", userId: null }, orderBy: { createdAt: "desc" }, take });
