"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePatient, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { getT } from "@/i18n/server";
import { NOTIFICATION_CATEGORIES, NOTIFICATION_CHANNELS, type NotificationCategory } from "@/lib/emergency-rules";

type State = { error?: string; message?: string } | null;

/** Marks one of the member's own in-app messages as read. */
export async function markNotificationRead(fd: FormData) {
  const { session } = await requirePatient();
  const id = String(fd.get("id") ?? "");
  await db.notification.updateMany({ where: { id, userId: session.uid, channel: "IN_APP", readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/account", "layout");
}

export async function markAllNotificationsRead() {
  const { session } = await requirePatient();
  await db.notification.updateMany({ where: { userId: session.uid, channel: "IN_APP", readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/account", "layout");
}

/**
 * Notification settings (SRS §7.2): one switch per optional category and channel. Locked categories (account,
 * security, receipts) cannot be switched off and are not stored.
 */
export async function saveNotificationPreferences(_: State, fd: FormData): Promise<State> {
  const { session } = await requirePatient();
  const t = await getT();
  const rows: { category: string; channel: string; enabled: boolean }[] = [];
  for (const [category, c] of Object.entries(NOTIFICATION_CATEGORIES)) {
    if (c.locked) continue;
    for (const channel of NOTIFICATION_CHANNELS) rows.push({ category, channel, enabled: fd.get(`${category}:${channel}`) === "on" });
  }
  await db.$transaction(rows.map((r) => db.notificationPreference.upsert({
    where: { userId_category_channel: { userId: session.uid, category: r.category, channel: r.channel } },
    create: { userId: session.uid, ...r }, update: { enabled: r.enabled },
  })));
  await audit(session, "NOTIFICATION_PREFERENCES", "User", session.uid, { off: rows.filter((r) => !r.enabled).map((r) => `${r.category}:${r.channel}`) });
  revalidatePath("/account/notifications/settings");
  return { message: t("emergency.notifications.saved") };
}

/**
 * Admin announcement (SRS §7.3): a general in-app message to every member, sent through the one notification
 * outbox so each member's GENERAL preferences apply. Never for health details.
 */
export async function sendAnnouncement(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("notifications:manage");
  const t = await getT();
  const subject = String(fd.get("subject") ?? "").trim().slice(0, 120);
  const message = String(fd.get("message") ?? "").trim().slice(0, 1000);
  const category = String(fd.get("category") ?? "GENERAL") as NotificationCategory;
  if (subject.length < 3 || message.length < 3) return { error: t("emergency.admin.announceEmpty") };
  if (!["GENERAL", "EMERGENCY"].includes(category)) return { error: t("emergency.admin.announceEmpty") };
  const users = await db.user.findMany({ where: { role: "PATIENT", active: true }, select: { id: true } });
  for (const u of users) await notify({ channel: "IN_APP", userId: u.id, subject, message, category });
  await audit(s, "ANNOUNCEMENT_SENT", "Notification", undefined, { subject, category, recipients: users.length });
  revalidatePath("/admin/notifications");
  return { message: t("emergency.admin.announceSent", { count: users.length }) };
}
