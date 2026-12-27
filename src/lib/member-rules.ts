// Growth Centre phase 4 (26 Dec 2026): members. "Membership" means premium health library access only (owner's
// default, Addendum AD). The state of each access grant and when its holder is reminded. Pure; unit-tested.

export const EXPIRY_REMINDER_DAYS = 14;
export const EXPIRING_SOON_DAYS = 30;
export type AccessState = "active" | "expiring" | "expired" | "revoked" | "scheduled";
export const MEMBER_FILTERS = ["active", "expiring", "expired", "revoked", "all"] as const;
export type MemberFilter = (typeof MEMBER_FILTERS)[number];

type Grant = { startsAt: Date; expiresAt: Date | null; revokedAt: Date | null; reminderSentAt?: Date | null };

export function accessState(g: Grant, now: Date, soonDays = EXPIRING_SOON_DAYS): AccessState {
  if (g.revokedAt) return "revoked";
  if (g.startsAt > now) return "scheduled";
  if (g.expiresAt && g.expiresAt <= now) return "expired";
  if (g.expiresAt && g.expiresAt.getTime() - now.getTime() <= soonDays * 864e5) return "expiring";
  return "active";
}

/** Whether the holder should now get the one reminder that their access ends soon. */
export function reminderDue(g: Grant, now: Date, days = EXPIRY_REMINDER_DAYS): boolean {
  if (g.revokedAt || g.reminderSentAt || !g.expiresAt || g.startsAt > now) return false;
  const left = g.expiresAt.getTime() - now.getTime();
  return left > 0 && left <= days * 864e5;
}

/** Whole days left (rounded up), 0 once ended; null for access without an end date. */
export const daysLeft = (expiresAt: Date | null, now: Date) => (expiresAt ? Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / 864e5)) : null);

export function matchesFilter(state: AccessState, f: MemberFilter): boolean {
  if (f === "all") return true;
  if (f === "active") return state === "active" || state === "expiring";
  return state === f;
}
