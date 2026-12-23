/** Notification categories. `locked` ones cannot be switched off. */
export const NOTIFICATION_CATEGORIES = {
  ACCOUNT: { locked: true }, SECURITY: { locked: true }, APPOINTMENTS: { locked: false }, HEALTH: { locked: false },
  ORDERS: { locked: false }, PAYMENTS: { locked: false }, RECEIPTS: { locked: true },
  PRESCRIPTIONS: { locked: false }, GENERAL: { locked: false },
} as const;
export type NotificationCategory = keyof typeof NOTIFICATION_CATEGORIES;
export const NOTIFICATION_CHANNELS = ["IN_APP", "EMAIL", "SMS", "PUSH"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

/** Whether a message may be sent: locked categories always; otherwise unless the user switched that channel off. */
export function allowedToSend(category: string | null | undefined, channel: string, prefs: { category: string; channel: string; enabled: boolean }[]) {
  if (!category) return true; // legacy messages without a category are treated as essential
  const c = NOTIFICATION_CATEGORIES[category as NotificationCategory];
  if (!c || c.locked) return true;
  const p = prefs.find((x) => x.category === category && x.channel === channel);
  return p ? p.enabled : true;
}

// ───────────── Addendum AD P1 (23 Dec 2026): the Super Admin's rule per category ─────────────
// Pure functions (no database): used by the rules page, its server action and the outbox on every send.

export const PRIORITIES = ["CRITICAL", "HIGH", "NORMAL", "LOW"] as const;
export type Priority = (typeof PRIORITIES)[number];
/** Channels a locked category must always keep, and the lowest priority it may have. */
export const LOCKED_CHANNELS: readonly NotificationChannel[] = ["IN_APP", "EMAIL"];
export const LOCKED_MIN_PRIORITY: Priority = "HIGH";

export type Rule = { category: string; enabled: boolean; channels: NotificationChannel[]; priority: Priority };

const rank = (p: Priority) => PRIORITIES.indexOf(p); // 0 = most urgent
export const isLocked = (category: string) => !!NOTIFICATION_CATEGORIES[category as NotificationCategory]?.locked;

/** The rule that applies when the Super Admin has saved none: on, every channel, NORMAL (HIGH for locked categories). */
export function defaultRule(category: string): Rule {
  return { category, enabled: true, channels: [...NOTIFICATION_CHANNELS], priority: isLocked(category) ? LOCKED_MIN_PRIORITY : "NORMAL" };
}

/** A stored row (channels as "IN_APP,EMAIL") read back as a rule; unknown values fall back to the default and locks always apply. */
export function ruleFromRow(category: string, row: { enabled: boolean; channels: string; priority: string } | null | undefined): Rule {
  if (!row) return defaultRule(category);
  const channels = row.channels.split(",").map((c) => c.trim()).filter((c): c is NotificationChannel => (NOTIFICATION_CHANNELS as readonly string[]).includes(c));
  const priority = (PRIORITIES as readonly string[]).includes(row.priority) ? (row.priority as Priority) : "NORMAL";
  if (!isLocked(category)) return { category, enabled: row.enabled, channels, priority };
  return {
    category, enabled: true,
    channels: [...new Set([...LOCKED_CHANNELS, ...channels])].sort((a, b) => NOTIFICATION_CHANNELS.indexOf(a) - NOTIFICATION_CHANNELS.indexOf(b)),
    priority: rank(priority) <= rank(LOCKED_MIN_PRIORITY) ? priority : LOCKED_MIN_PRIORITY,
  };
}

export type RuleProblem = "unknownCategory" | "badPriority" | "lockedOff" | "lockedChannel" | "lockedPriority";

/**
 * Checks a rule someone asked to save. Locked categories are never silently corrected: a request that tries to switch one
 * off, drop email or in-app, or lower it below HIGH is refused (and audited by the caller), because only a crafted request
 * can send that – the page never offers it.
 */
export function checkRule(r: { category: string; enabled: boolean; channels: string[]; priority: string }): RuleProblem | null {
  if (!(r.category in NOTIFICATION_CATEGORIES)) return "unknownCategory";
  if (!(PRIORITIES as readonly string[]).includes(r.priority)) return "badPriority";
  if (!isLocked(r.category)) return null;
  if (!r.enabled) return "lockedOff";
  if (LOCKED_CHANNELS.some((c) => !r.channels.includes(c))) return "lockedChannel";
  if (rank(r.priority as Priority) > rank(LOCKED_MIN_PRIORITY)) return "lockedPriority";
  return null;
}

/** Whether the rule lets a message out on this channel. Messages without a category are essential and always go. */
export function ruleAllows(category: string | null | undefined, channel: string, rule: Rule | null | undefined) {
  if (!category || !rule) return true;
  if (isLocked(category) && (LOCKED_CHANNELS as readonly string[]).includes(channel)) return true;
  return rule.enabled && (rule.channels as readonly string[]).includes(channel);
}

// ───────────── Retry of failed email notifications ─────────────
/** Automatic retries after the first failure; after these a staff member may retry once more by hand. */
export const MAX_AUTO_RETRIES = 3;
/** Minutes to wait before automatic retry number `n` (1-based): urgent messages sooner. */
export function retryDelayMinutes(priority: string, n: number): number {
  const urgent = priority === "CRITICAL" || priority === "HIGH";
  const steps = urgent ? [1, 5, 15] : [5, 30, 120];
  return steps[Math.min(Math.max(n, 1), steps.length) - 1];
}
/** When the next automatic retry is due after `attempts` failed attempts, or null when none is left. */
export function nextRetryAt(priority: string, attempts: number, now = Date.now()): Date | null {
  if (attempts > MAX_AUTO_RETRIES) return null; // the first send + MAX_AUTO_RETRIES retries have all failed
  return new Date(now + retryDelayMinutes(priority, attempts) * 60_000);
}

/** A provider's error, kept short and with anything that looks like an email address or a long digit run removed. */
export function safeFailureReason(error: string | null | undefined): string {
  return (error ?? "Unknown error")
    .replace(/[^\s@<>"']+@[^\s@<>"']+/g, "[address]")
    .replace(/\d{6,}/g, "[number]")
    .slice(0, 200);
}
