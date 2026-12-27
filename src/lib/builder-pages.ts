import "server-only";
import { db } from "./db";
import { getSession } from "./auth";
import { isAdminPortalRole } from "./session";
import { pageLive, parsePageTexts, publishedText } from "./managed-page-rules";
import { audienceAllows, audienceOf, parseSettings, slugOk } from "./page-blocks";

/**
 * A published builder page for this visitor (Growth Centre phase 9), or null: not found, not published yet, archived,
 * or not open to this visitor. Unpublished working copies are never served here (the editor has its own preview).
 */
export async function builderPageFor(slug: string, locale: string) {
  if (!slugOk(slug)) return null;
  const p = await db.managedPage.findUnique({ where: { slug } }).catch(() => null);
  if (!p || !p.key.startsWith("c-") || !pageLive(p)) return null;
  const s = await getSession().catch(() => null);
  const viewer = !s ? "GUEST" : isAdminPortalRole(s.role) ? "STAFF" : "MEMBER";
  const audience = audienceOf(p.audience);
  if (!audienceAllows(audience, viewer)) return { blocked: true as const, audience };
  const text = publishedText(parsePageTexts(p.publishedJson), locale);
  if (!text) return null;
  return { blocked: false as const, page: p, text, audience, settings: parseSettings(p.settingsJson) };
}
