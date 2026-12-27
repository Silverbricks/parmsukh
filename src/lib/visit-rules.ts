/**
 * Growth Centre phase 6: first-party visit counts (owner decision 25 Dec 2026). Only a daily total per public page is
 * kept: no cookie, no visitor ID, no IP address, no outside tracker. Private pages (sexual and men's health, private
 * help, the member area, sign-in, checkout and staff areas) are never counted, and a browser's "do not track" or
 * Global Privacy Control signal turns counting off for that visitor. Pure module: the beacon, the API and tests share it.
 */

/** Addresses never counted: a visit there could reveal something private about the reader. */
export const UNCOUNTED_PREFIXES = [
  "/sexual-health", "/mens-health", "/health-library/mens-health", "/health-library/sexual-reproductive-health",
  "/account", "/admin", "/superadmin", "/practitioner", "/practitioner-invite", "/staff-invite", "/api",
  "/login", "/register", "/staff-login", "/forgot-password", "/reset-password", "/verify-email", "/activate", "/confirm-email-change",
  "/cart", "/checkout", "/orders", "/appointments", "/ask-parmsukh", "/unsubscribe", "/search", "/unavailable",
] as const;

/** Health library categories whose entries are private topics: an entry there is not counted either. */
export const UNCOUNTED_CONDITION_CATEGORIES = ["MENS", "SEXUAL"] as const;

const SAFE = /^\/[a-z0-9\-._~/]*$/;
export const PATH_MAX = 160;
/** Kept this long, then deleted (about 13 months, enough to compare a month with the same month last year). */
export const VISIT_KEEP_DAYS = 400;
/** A cap on different addresses a day, so made-up addresses cannot fill the table. */
export const PATHS_PER_DAY_MAX = 3000;

/** The address as it is counted: no query or fragment, no trailing slash, lower case; null when it is not countable. */
export function countablePath(raw: string): string | null {
  if (typeof raw !== "string") return null;
  let p = raw.trim().split(/[?#]/)[0].toLowerCase();
  if (p.length > 1) p = p.replace(/\/+$/, "");
  if (!p || p.length > PATH_MAX || !SAFE.test(p) || p.includes("//") || p.split("/").some((s) => s === "." || s === "..")) return null;
  if (UNCOUNTED_PREFIXES.some((x) => p === x || p.startsWith(`${x}/`))) return null;
  return p;
}

/** True when the visitor asked not to be tracked (Do Not Track or Global Privacy Control), from headers or the browser. */
export function optedOut(sig: { dnt?: string | null; gpc?: string | boolean | null }): boolean {
  return sig.dnt === "1" || sig.gpc === "1" || sig.gpc === true;
}

/** The counting day, as a UTC date (YYYY-MM-DD). */
export const visitDay = (d = new Date()) => d.toISOString().slice(0, 10);

/** The first day of a report covering the last `days` days, today included. */
export const rangeStart = (days: number, now = new Date()) => visitDay(new Date(now.getTime() - (days - 1) * 864e5));

export const VISIT_RANGES = [7, 30, 90] as const;
export type VisitRange = (typeof VISIT_RANGES)[number];

/** Daily totals for every day of the range, with zero for days without visits, oldest first. */
export function dailySeries(rows: { day: string; count: number }[], days: number, now = new Date()): { day: string; count: number }[] {
  const by = new Map<string, number>();
  for (const r of rows) by.set(r.day, (by.get(r.day) ?? 0) + r.count);
  return Array.from({ length: days }, (_, i) => {
    const day = visitDay(new Date(now.getTime() - (days - 1 - i) * 864e5));
    return { day, count: by.get(day) ?? 0 };
  });
}
