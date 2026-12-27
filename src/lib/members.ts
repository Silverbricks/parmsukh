import "server-only";
import { db } from "./db";
import { maskEmail } from "./email";
import { notify } from "./notify";
import { getTFor } from "@/i18n/server";
import { LOCALES, type Locale } from "@/i18n/config";
import { fmtDate } from "./format";
import { accessState, daysLeft, matchesFilter, reminderDue, type AccessState, type MemberFilter } from "./member-rules";

export type MemberRow = {
  id: string; userId: string; name: string; email: string; patientCode: string; scope: string; condition: string;
  source: string; startsAt: Date; expiresAt: Date | null; state: AccessState; daysLeft: number | null; reminded: boolean;
};

/** Premium library access grants with their holders, filtered by state and by name, email or PAR number. */
export async function listMembers(filter: MemberFilter, q: string, now = new Date()): Promise<{ rows: MemberRow[]; counts: Record<AccessState, number> }> {
  const grants = await db.libraryAccess.findMany({ orderBy: { createdAt: "desc" }, take: 2000 });
  const userIds = [...new Set(grants.map((g) => g.userId))];
  const [users, patients, conditions] = await Promise.all([
    db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true } }),
    db.patient.findMany({ where: { userId: { in: userIds } }, select: { userId: true, patientCode: true } }),
    db.healthCondition.findMany({ where: { id: { in: grants.map((g) => g.conditionId).filter((x): x is string => !!x) } }, select: { id: true, name: true } }),
  ]);
  const user = new Map(users.map((u) => [u.id, u]));
  const code = new Map(patients.map((p) => [p.userId, p.patientCode]));
  const cond = new Map(conditions.map((c) => [c.id, c.name]));
  const counts: Record<AccessState, number> = { active: 0, expiring: 0, expired: 0, revoked: 0, scheduled: 0 };
  const needle = q.trim().toLowerCase();
  const rows: MemberRow[] = [];
  for (const g of grants) {
    const state = accessState(g, now);
    counts[state]++;
    const u = user.get(g.userId);
    const row: MemberRow = {
      id: g.id, userId: g.userId, name: u?.name ?? "—", email: u?.email ? maskEmail(u.email) : "", patientCode: code.get(g.userId) ?? "",
      scope: g.scope, condition: g.conditionId ? cond.get(g.conditionId) ?? "" : "", source: g.source, startsAt: g.startsAt, expiresAt: g.expiresAt,
      state, daysLeft: daysLeft(g.expiresAt, now), reminded: !!g.reminderSentAt,
    };
    if (!matchesFilter(state, filter)) continue;
    // Search the full address server-side, but only ever show it masked.
    if (needle && ![row.name, u?.email ?? "", row.patientCode].some((v) => v.toLowerCase().includes(needle))) continue;
    rows.push(row);
  }
  return { rows, counts };
}

/**
 * One in-app reminder to each member whose premium access ends within EXPIRY_REMINDER_DAYS, in their language.
 * In-app only (no email), sent once per grant. Returns how many were sent.
 */
export async function accessExpiryReminders(now = new Date()): Promise<number> {
  const soon = new Date(now.getTime() + 15 * 864e5);
  const grants = await db.libraryAccess.findMany({ where: { revokedAt: null, reminderSentAt: null, expiresAt: { gt: now, lte: soon } } });
  let n = 0;
  for (const g of grants) {
    if (!reminderDue(g, now)) continue;
    const u = await db.user.findUnique({ where: { id: g.userId }, select: { id: true, locale: true, active: true } });
    // Claim the grant first, so two servers or a restart never send the reminder twice.
    const claimed = await db.libraryAccess.updateMany({ where: { id: g.id, reminderSentAt: null }, data: { reminderSentAt: now } });
    if (!claimed.count || !u?.active) continue;
    const t = await getTFor(u.locale);
    const locale = (u.locale && u.locale in LOCALES ? u.locale : "en") as Locale;
    const date = fmtDate(g.expiresAt!, LOCALES[locale].intl);
    await notify({ channel: "IN_APP", userId: u.id, subject: t("growth.members.notify.subject"), message: t("growth.members.notify.message", { date }) });
    n++;
  }
  return n;
}
