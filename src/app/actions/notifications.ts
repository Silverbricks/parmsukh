"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePatient, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { clearNotificationRuleCache, notify } from "@/lib/notify";
import { retryNotificationNow } from "@/lib/notification-retry";
import { getT } from "@/i18n/server";
import { headers } from "next/headers";
import { removePushSubscriptionByEndpoint, savePushSubscription, type SaveResult, type SubscriptionInput } from "@/lib/push";
import { NOTIFICATION_CATEGORIES, NOTIFICATION_CHANNELS, checkRule, ruleFromRow, type NotificationCategory } from "@/lib/notification-rules";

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
  await db.notification.updateMany({ where: { userId: session.uid, channel: "IN_APP", readAt: null, archivedAt: null }, data: { readAt: new Date() } });
  revalidatePath("/account", "layout");
}

/** Addendum AD P3 (AD-N8): the member archives one of their own messages (it is also marked read), or brings it back. */
export async function archiveNotification(fd: FormData) {
  const { session } = await requirePatient();
  const id = String(fd.get("id") ?? "");
  const now = new Date();
  if (fd.get("undo") === "1") await db.notification.updateMany({ where: { id, userId: session.uid, channel: "IN_APP", archivedAt: { not: null } }, data: { archivedAt: null } });
  else {
    await db.notification.updateMany({ where: { id, userId: session.uid, channel: "IN_APP", archivedAt: null, readAt: null }, data: { readAt: now } });
    await db.notification.updateMany({ where: { id, userId: session.uid, channel: "IN_APP", archivedAt: null }, data: { archivedAt: now } });
  }
  revalidatePath("/account", "layout");
}

/**
 * Addendum AD P3 (AD-N6): this browser's push subscription, sent by the opt-in button after the member allowed
 * notifications. Only for the signed-in member; the subscription is encrypted before it is stored.
 */
export async function savePushDevice(sub: SubscriptionInput): Promise<SaveResult> {
  const { session } = await requirePatient();
  const ua = (await headers()).get("user-agent") ?? "";
  const r = await savePushSubscription(session.uid, sub ?? {}, ua);
  if (r === "saved") await audit(session, "PUSH_DEVICE_ADDED", "PushSubscription", session.uid);
  revalidatePath("/account/notifications/settings");
  return r;
}

/** Turns push off for this browser (by its endpoint). removePushDeviceById removes one listed device. */
export async function removePushDevice(endpoint: string): Promise<boolean> {
  const { session } = await requirePatient();
  const n = await removePushSubscriptionByEndpoint(session.uid, String(endpoint ?? ""));
  if (n) await audit(session, "PUSH_DEVICE_REMOVED", "PushSubscription", session.uid);
  revalidatePath("/account/notifications/settings");
  return n > 0;
}

export async function removePushDeviceById(fd: FormData) {
  const { session } = await requirePatient();
  const n = (await db.pushSubscription.deleteMany({ where: { id: String(fd.get("id") ?? ""), userId: session.uid } })).count;
  if (n) await audit(session, "PUSH_DEVICE_REMOVED", "PushSubscription", session.uid);
  revalidatePath("/account/notifications/settings");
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
  return { message: t("notifications.centre.saved") };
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
  if (subject.length < 3 || message.length < 3) return { error: t("notifications.admin.announceEmpty") };
  if (category !== "GENERAL") return { error: t("notifications.admin.announceEmpty") };
  const users = await db.user.findMany({ where: { role: "PATIENT", active: true }, select: { id: true } });
  for (const u of users) await notify({ channel: "IN_APP", userId: u.id, subject, message, category });
  await audit(s, "ANNOUNCEMENT_SENT", "Notification", undefined, { subject, category, recipients: users.length });
  revalidatePath("/admin/notifications");
  return { message: t("notifications.admin.announceSent", { count: users.length }) };
}

// ───────────── Addendum AD P1 (23 Dec 2026): notification rules per category and manual retry ─────────────

/**
 * Saves the Super Admin's rule for every category in one go (AD-N1, AD-N2). Each category posts `<CAT>:enabled`,
 * `<CAT>:ch:<CHANNEL>` and `<CAT>:priority`. A request that would switch a locked category off, drop its email or in-app
 * channel or lower it below HIGH is refused as a whole, nothing is saved, and the attempt is audited: the page never
 * offers those choices, so only a crafted request can send them.
 */
export async function saveNotificationRules(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("notifications:manage");
  const t = await getT();
  const wanted = Object.keys(NOTIFICATION_CATEGORIES).map((category) => ({
    category,
    enabled: fd.get(`${category}:enabled`) === "on",
    channels: NOTIFICATION_CHANNELS.filter((ch) => fd.get(`${category}:ch:${ch}`) === "on"),
    priority: String(fd.get(`${category}:priority`) ?? ""),
  }));
  for (const w of wanted) {
    const problem = checkRule(w);
    if (problem) {
      await audit(s, "NOTIFICATION_RULE_REFUSED", "NotificationRule", w.category, { problem });
      return { error: t(`notifications.rules.problem.${problem}`) };
    }
  }
  const before = await db.notificationRule.findMany();
  const changed: string[] = [];
  for (const w of wanted) {
    const old = ruleFromRow(w.category, before.find((b) => b.category === w.category));
    const next = ruleFromRow(w.category, { enabled: w.enabled, channels: w.channels.join(","), priority: w.priority });
    if (old.enabled === next.enabled && old.priority === next.priority && old.channels.join() === next.channels.join()) continue;
    changed.push(`${w.category}: ${next.enabled ? "on" : "off"}, ${next.channels.join("+") || "no channel"}, ${next.priority}`);
    await db.notificationRule.upsert({
      where: { category: w.category },
      create: { category: w.category, enabled: next.enabled, channels: next.channels.join(","), priority: next.priority, updatedBy: s.uid },
      update: { enabled: next.enabled, channels: next.channels.join(","), priority: next.priority, updatedBy: s.uid },
    });
  }
  clearNotificationRuleCache();
  if (changed.length) await audit(s, "NOTIFICATION_RULES_SAVED", "NotificationRule", undefined, { changed });
  revalidatePath("/admin/notifications/rules");
  return { message: changed.length ? t("notifications.rules.saved", { count: changed.length }) : t("notifications.rules.unchanged") };
}

/** One more attempt at a failed email notification, by a staff member (AD-N4). Audited with the outcome only. */
export async function retryNotification(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("notifications:manage");
  const id = String(fd.get("id") ?? "");
  const outcome = await retryNotificationNow(id);
  await audit(s, "NOTIFICATION_RETRY", "Notification", id, { outcome });
  revalidatePath("/admin/notifications/history");
  // A sent row leaves the failed list (and its form with it), so the outcome is shown at the top of the page instead.
  redirect(`/admin/notifications/history?retried=${outcome}`);
}
