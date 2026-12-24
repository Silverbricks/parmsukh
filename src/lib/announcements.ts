import "server-only";
import { db } from "./db";
import { inAudience, parseTexts, shownStatus, textFor, type Audience, type Person } from "./announcement-rules";
import { notify } from "./notify";

/**
 * Announcements (Addendum AD phase 4, owner decision AD04). Everyone = a bar on public pages; members and groups = a bar in
 * the member's account and, if chosen, an in-app notification sent once when the announcement goes live. Groups are
 * chosen by rule and only their size is shown to staff (AD-A5): no screen lists the people in a group.
 */

const premiumNow = (now: Date) => ({ revokedAt: null, startsAt: { lte: now }, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] });

/** The facts a group rule is checked against, for one signed-in person. */
export async function personOf(userId: string, now = new Date()): Promise<Person | null> {
  const u = await db.user.findUnique({ where: { id: userId }, select: { role: true, locale: true, active: true } });
  if (!u || !u.active) return null;
  const [addr, premium] = await Promise.all([
    db.userAddress.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { countryCode: true } }),
    db.libraryAccess.count({ where: { userId, ...premiumNow(now) } }),
  ]);
  return { role: u.role, locale: u.locale, country: addr?.countryCode ?? null, premium: premium > 0 };
}

/** The ids of everyone a members or group audience reaches now (active accounts only). Never shown to staff. */
export async function audienceUserIds(a: Audience, now = new Date()): Promise<string[]> {
  if (a.level === "EVERYONE") return [];
  const role = a.level === "GROUP" && a.role ? a.role : "PATIENT";
  const users = await db.user.findMany({ where: { role, active: true }, select: { id: true, role: true, locale: true } });
  const ids = users.map((u) => u.id);
  const [addrs, prem] = await Promise.all([
    a.level === "GROUP" && a.country ? db.userAddress.findMany({ where: { userId: { in: ids } }, orderBy: { createdAt: "asc" }, select: { userId: true, countryCode: true } }) : Promise.resolve([]),
    a.level === "GROUP" && a.premium ? db.libraryAccess.findMany({ where: { userId: { in: ids }, ...premiumNow(now) }, select: { userId: true } }) : Promise.resolve([]),
  ]);
  const country = new Map<string, string>();
  for (const x of addrs) country.set(x.userId, x.countryCode); // the newest address wins, as in personOf
  const premium = new Set(prem.map((x) => x.userId));
  return users.filter((u) => inAudience(a, { role: u.role, locale: u.locale, country: country.get(u.id) ?? null, premium: premium.has(u.id) })).map((u) => u.id);
}

export const audienceSize = async (a: Audience) => (a.level === "EVERYONE" ? null : (await audienceUserIds(a)).length);

export type LiveAnnouncement = { id: string; heading: string; body: string; lang: string; href: string; linkLabel: string; device: string; frequency: string };

/**
 * The announcements showing now: "public" = for everyone (public pages); "account" = for this signed-in member (members
 * and groups they belong to). In the visitor's language when that translation is approved, otherwise English.
 */
export async function liveAnnouncements(where: "public" | "account", locale: string, userId?: string | null, now = new Date()): Promise<LiveAnnouncement[]> {
  const rows = await db.scheduledAnnouncement.findMany({
    where: { status: "APPROVED", AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gt: now } }] }] },
    include: { audience: true }, orderBy: { approvedAt: "desc" }, take: 20,
  }).catch(() => []);
  const person = where === "account" && userId ? await personOf(userId, now) : null;
  const out: LiveAnnouncement[] = [];
  for (const a of rows) {
    const aud = a.audience ?? { level: "EVERYONE" };
    if (where === "public" ? aud.level !== "EVERYONE" : aud.level === "EVERYONE" || !person || !inAudience(aud, person)) continue;
    const text = textFor(parseTexts(a.textsJson), locale);
    if (!text || shownStatus(a, now) !== "LIVE") continue;
    out.push({ id: a.id, heading: text.heading, body: text.body, lang: text.lang, href: a.href, linkLabel: a.linkLabel, device: a.device, frequency: a.frequency });
  }
  return out.slice(0, 3);
}

/**
 * Sends the in-app notification of each approved members or group announcement once, when it goes live (claimed first,
 * so two runs never send it twice). Each member gets it in their language if approved, else English.
 */
export async function deliverDueAnnouncements(now = new Date()) {
  const due = await db.scheduledAnnouncement.findMany({
    where: { status: "APPROVED", inApp: true, deliveredAt: null, OR: [{ startsAt: null }, { startsAt: { lte: now } }], AND: [{ OR: [{ endsAt: null }, { endsAt: { gt: now } }] }] },
    include: { audience: true }, take: 10,
  });
  let announcements = 0, people = 0;
  for (const a of due) {
    const claimed = await db.scheduledAnnouncement.updateMany({ where: { id: a.id, deliveredAt: null, status: "APPROVED" }, data: { deliveredAt: now } });
    if (!claimed.count || !a.audience) continue;
    const texts = parseTexts(a.textsJson);
    const ids = await audienceUserIds(a.audience, now);
    let here = 0;
    const locales = new Map((await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, locale: true } })).map((u) => [u.id, u.locale ?? "en"]));
    for (const id of ids) {
      const text = textFor(texts, locales.get(id) ?? "en");
      if (!text) continue;
      await notify({ channel: "IN_APP", userId: id, subject: text.heading, message: text.body || text.heading, category: "GENERAL", locale: text.lang });
      here++;
    }
    people += here;
    await db.scheduledAnnouncement.update({ where: { id: a.id }, data: { deliveredCount: here } });
    announcements++;
  }
  return { announcements, people };
}
