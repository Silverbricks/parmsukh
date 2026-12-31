import "server-only";
import { db } from "./db";
import { healthDataReady, lookupHashes, openText, sealText } from "./secure-data";
import { allowedEndpoint, b64u, deviceType, sendPush, urgencyOf, validVapidKeys, type VapidKeys } from "./web-push";
import { makeT } from "@/i18n/format";
import { FILE_MESSAGES } from "@/i18n/messages";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

/**
 * Browser push (Addendum AD phase 3, owner decision AD03). Off until the server has its own VAPID key pair
 * (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT: separate for production and staging) and the health-data key that
 * encrypts subscriptions. A push says only that something new is waiting, never the message itself (AD-N6: push text never
 * contains health details), and opens the member's notification centre.
 */
export function vapidKeys(): VapidKeys | null {
  const k = { publicKey: process.env.VAPID_PUBLIC_KEY?.trim(), privateKey: process.env.VAPID_PRIVATE_KEY?.trim(), subject: process.env.VAPID_SUBJECT?.trim() };
  return validVapidKeys(k) ? k : null;
}
export const pushReady = () => !!vapidKeys() && healthDataReady();
export const pushPublicKey = () => vapidKeys()?.publicKey ?? null;

const MAX_DEVICES = 10;
/** A failing (but not gone) subscription is dropped after this many failures in a row. */
const MAX_FAILURES = 5;

export type SubscriptionInput = { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
export type SaveResult = "saved" | "off" | "invalid" | "tooMany";

/** Stores (or refreshes) this browser's subscription for the member. */
export async function savePushSubscription(userId: string, input: SubscriptionInput, userAgent: string): Promise<SaveResult> {
  if (!pushReady()) return "off";
  const endpoint = typeof input.endpoint === "string" ? input.endpoint : "";
  const p256dh = typeof input.keys?.p256dh === "string" ? input.keys.p256dh : "";
  const auth = typeof input.keys?.auth === "string" ? input.keys.auth : "";
  if (!allowedEndpoint(endpoint) || b64u.dec(p256dh).length !== 65 || b64u.dec(auth).length !== 16) return "invalid";
  // During a key rotation the browser may still be stored under the previous key's value: find it by either.
  const hashes = lookupHashes("push", endpoint);
  const endpointHash = hashes[0];
  const data = { userId, endpointEnc: sealText(endpoint), p256dhEnc: sealText(p256dh), authEnc: sealText(auth), deviceType: deviceType(userAgent), failures: 0 };
  const existing = await db.pushSubscription.findFirst({ where: { endpointHash: { in: hashes } } });
  if (!existing && (await db.pushSubscription.count({ where: { userId } })) >= MAX_DEVICES) return "tooMany";
  // The same browser signing in as someone else takes the subscription over: pushes follow the account now using it.
  if (existing) await db.pushSubscription.update({ where: { id: existing.id }, data: { ...data, endpointHash } });
  else await db.pushSubscription.create({ data: { ...data, endpointHash } });
  return "saved";
}

/** Removes this browser's subscription (by its endpoint) for the member. */
export async function removePushSubscriptionByEndpoint(userId: string, endpoint: string) {
  if (!healthDataReady() || typeof endpoint !== "string" || !endpoint) return 0;
  return (await db.pushSubscription.deleteMany({ where: { userId, endpointHash: { in: lookupHashes("push", endpoint) } } })).count;
}

/**
 * Sends a push to each of the member's devices and records one PUSH delivery row per device (AD-N7). Called by the
 * notification outbox after an in-app notification is stored; never throws.
 */
export async function deliverPush(n: { userId: string; category?: string | null; priority?: string | null; locale?: string | null }) {
  const keys = vapidKeys();
  if (!keys || !healthDataReady()) return { sent: 0, failed: 0 };
  const subs = await db.pushSubscription.findMany({ where: { userId: n.userId } });
  if (!subs.length) return { sent: 0, failed: 0 };
  // In the member's language (the person who caused the notification may use another).
  const loc = n.locale ?? (await db.user.findUnique({ where: { id: n.userId }, select: { locale: true } }))?.locale;
  const t = makeT(FILE_MESSAGES[isLocale(loc) ? loc : DEFAULT_LOCALE]);
  const title = t("notifications.push.title");
  const body = t("notifications.push.body");
  let sent = 0, failed = 0;
  for (const s of subs) {
    const endpoint = openText(s.endpointEnc), p256dh = openText(s.p256dhEnc), auth = openText(s.authEnc);
    if (!endpoint || !p256dh || !auth) { await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {}); continue; }
    const r = await sendPush({ endpoint, p256dh, auth }, { title, body, url: "/account/notifications", tag: "parmsukh" }, keys, { urgency: urgencyOf(n.priority ?? "NORMAL") });
    await db.notification.create({ data: {
      userId: n.userId, channel: "PUSH", device: s.deviceType, subject: title, message: body, category: n.category ?? null, priority: n.priority ?? "NORMAL",
      status: r.ok ? "SENT" : "FAILED", attempts: 1, failureReason: r.ok ? null : r.gone ? "Device unsubscribed" : `Push service answered ${r.status || "no reply"}`,
    } });
    if (r.ok) { sent++; await db.pushSubscription.update({ where: { id: s.id }, data: { lastUsedAt: new Date(), failures: 0 } }); continue; }
    failed++;
    if (r.gone || s.failures + 1 >= MAX_FAILURES) await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
    else await db.pushSubscription.update({ where: { id: s.id }, data: { failures: { increment: 1 } } });
  }
  return { sent, failed };
}
