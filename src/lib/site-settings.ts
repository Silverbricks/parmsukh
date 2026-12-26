import "server-only";
import { cache } from "react";
import { db } from "./db";
import { MENU_DRAFT_KEY, MENU_HISTORY_KEY, MENU_LIVE_KEY, parseMenu, parseMenuHistory } from "./menu-rules";
import { SITE_SETTINGS_KEY, parseSiteSettings } from "./site-settings-rules";
import { SEO_VERIFICATION_KEY, parseVerification } from "./seo-rules";
import { mediaPicture } from "./media";
import { mediaPath } from "./media-rules";

const read = async (key: string) => (await db.clinicSetting.findUnique({ where: { key } }).catch(() => null))?.value ?? null;

/** Global site settings (logo, footer text, social links, default description). Read once per request. */
export const getSiteSettings = cache(async () => parseSiteSettings(await read(SITE_SETTINGS_KEY)));

/** Google and Bing verification codes for the site's <head> (SEO Centre). */
export const getVerification = cache(async () => parseVerification(await read(SEO_VERIFICATION_KEY)));

/** The published menu changes (what visitors see). */
export const getMenuLive = cache(async () => parseMenu(await read(MENU_LIVE_KEY)));
export async function getMenuDraft() { const v = await read(MENU_DRAFT_KEY); return v === null ? null : parseMenu(v); }
export async function getMenuHistory() { return parseMenuHistory(await read(MENU_HISTORY_KEY)); }

/** The address of the uploaded logo, or null when the built-in wordmark is used (or the picture was deleted). */
export async function logoSrc(): Promise<string | null> {
  const { logo } = await getSiteSettings();
  if (!logo) return null;
  const m = await mediaPicture(logo).catch(() => null);
  return m ? `${mediaPath(m.id)}?v=${m.version}` : null;
}

/**
 * Asks this site whether `href` opens a public page (answer 200, no redirect, no sign-in).
 * Used before a menu link is saved, so the menu never points at a missing or private page.
 */
export async function pageAnswers(href: string): Promise<"ok" | "missing" | "redirect" | "unreachable"> {
  const port = process.env.PORT || "3000";
  try {
    const r = await fetch(`http://localhost:${port}${href.split("#")[0]}`, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(8000), headers: { "x-parmsukh-link-check": "1" } });
    if (r.status === 200) return "ok";
    if (r.status >= 300 && r.status < 400) return "redirect";
    return "missing";
  } catch {
    return "unreachable";
  }
}
