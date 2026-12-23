import "server-only";
import { db } from "./db";
import { can } from "./rbac";
import type { SessionPayload } from "./session";
import { formulaPublic, isPremiumMode, premiumUnlock, type PremiumMode, type Unlock } from "./health-library";
import { SH_BASE } from "./url-map";

/** Natural Health & Treatment Library: data helpers for the public pages, the account page and the admin pages. */

export const PREMIUM_MODE_KEY = "library.premiumMode";

/** The Super Admin's premium setting (default: readers need access). */
export async function premiumMode(): Promise<PremiumMode> {
  const v = (await db.clinicSetting.findUnique({ where: { key: PREMIUM_MODE_KEY } }))?.value ?? "";
  return isPremiumMode(v) ? v : "ENTITLED";
}

/** Staff who work on library content see premium sections whatever the setting, so they can review them. */
export const reviewsLibrary = (s: SessionPayload | null) =>
  !!s && (can(s.role, "content:edit") || can(s.role, "content:review") || can(s.role, "formulas:approve") || can(s.role, "library:premium"));

export const grantsOf = (userId: string) => db.libraryAccess.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });

/** What this reader sees of one entry's premium sections. Decided here, on the server, for every request. */
export async function unlockFor(c: { id: string; access: string }, s: SessionPayload | null): Promise<Unlock> {
  if (c.access !== "PREMIUM") return "FREE";
  const [mode, grants] = await Promise.all([premiumMode(), s ? grantsOf(s.uid) : Promise.resolve([])]);
  return premiumUnlock({ access: c.access, mode, staff: reviewsLibrary(s), grants, conditionId: c.id });
}

/** Approved, switched-on formulas of a published entry. */
export async function publicFormulas(conditionId: string) {
  const rows = await db.healthFormula.findMany({ where: { conditionId, status: "APPROVED", enabled: true }, orderBy: [{ system: "asc" }, { name: "asc" }] });
  return rows.filter(formulaPublic);
}

/**
 * Linked entries stand for Sexual Health pages (owner decision 23 Dec 2026). A card is shown only while the page it
 * leads to is published, so the library never links to a page that is not public.
 */
export async function liveLinkTargets(linkTos: string[]): Promise<Set<string>> {
  const wanted = linkTos.filter((l) => l.startsWith(`${SH_BASE}/`));
  if (!wanted.length) return new Set();
  const slugs = wanted.map((l) => l.split("/").pop()!);
  const live = await db.knowledgeArticle.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED", system: "SEXUAL_HEALTH" }, select: { slug: true } });
  const ok = new Set(live.map((a) => a.slug));
  return new Set(wanted.filter((l) => ok.has(l.split("/").pop()!)));
}

/** The published library entry that a Sexual Health page stands in for, if any (premium sections attach to that page). */
export const entryForPage = (href: string) => db.healthCondition.findFirst({ where: { linkTo: href, status: "PUBLISHED" } });
