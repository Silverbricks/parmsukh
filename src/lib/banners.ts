// Banner rules (pure module: safe for tests). Where a banner can appear, and how a link is checked.
export const BANNER_PLACEMENTS = {
  lifestyle: "Lifestyle Guidance home",
  "lifestyle-nutrition": "Lifestyle Guidance: nutrition",
  "lifestyle-exercise": "Lifestyle Guidance: exercise",
  "lifestyle-sleep": "Lifestyle Guidance: sleep",
  "lifestyle-mental-wellness": "Lifestyle Guidance: mental wellness",
  "lifestyle-weight-management": "Lifestyle Guidance: weight management",
  "mens-health": "Sexual Health home",
} as const;
export type BannerPlacement = keyof typeof BANNER_PLACEMENTS;
export const isPlacement = (p: unknown): p is BannerPlacement => typeof p === "string" && p in BANNER_PLACEMENTS;

/** Links stay on this site (/…) or go to an https address; anything else (javascript:, data:, http:) is refused. */
export function safeBannerHref(href: string): string | null {
  const h = href.trim();
  if (!h) return "";
  if (/^\/(?!\/)[^\s]*$/.test(h)) return h;
  try { const u = new URL(h); return u.protocol === "https:" ? u.toString() : null; } catch { return null; }
}

/** Is a banner showing now, in this language? */
export function bannerLive(b: { active: boolean; locale: string; startsAt: Date | null; endsAt: Date | null }, locale: string, now = new Date()) {
  return b.active && (!b.locale || b.locale === locale) && (!b.startsAt || b.startsAt <= now) && (!b.endsAt || b.endsAt > now);
}
