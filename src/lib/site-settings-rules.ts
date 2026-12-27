// Growth Centre phase 1 (25 Dec 2026): global site settings the Super Admin edits without a developer.
// Logo, footer text, social profile links and the default search description. Stored as one JSON value in
// ClinicSetting so no schema change is needed. Pure rules here (unit-tested); reading and saving live elsewhere.

export const SITE_SETTINGS_KEY = "site.settings";
export const SITE_LANGS = ["en", "hi", "pa"] as const;
export type SiteLang = (typeof SITE_LANGS)[number];
export type Lang3 = Record<SiteLang, string>;

export const SOCIAL_NETWORKS = ["facebook", "instagram", "youtube", "x", "linkedin", "whatsapp"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
export const SOCIAL_NAMES: Record<SocialNetwork, string> = {
  facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", x: "X (Twitter)", linkedin: "LinkedIn", whatsapp: "WhatsApp",
};
// Each profile link must point at that network's own site: a link cannot send visitors anywhere else.
const SOCIAL_HOSTS: Record<SocialNetwork, string[]> = {
  facebook: ["facebook.com", "www.facebook.com", "m.facebook.com"],
  instagram: ["instagram.com", "www.instagram.com"],
  youtube: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"],
  x: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
  linkedin: ["linkedin.com", "www.linkedin.com"],
  whatsapp: ["wa.me", "api.whatsapp.com", "whatsapp.com", "www.whatsapp.com"],
};

export const FOOTER_TEXT_MAX = 500;
export const SEO_DESCRIPTION_MAX = 300;
/** Search engines usually show about this many characters of a description. */
export const SEO_DESCRIPTION_IDEAL = 160;

export type SiteSettings = {
  /** Media library picture shown instead of the built-in wordmark, or null for the wordmark. */
  logo: string | null;
  footerText: Lang3;
  seoDescription: Lang3;
  social: Record<SocialNetwork, string>;
  /** Growth Centre phase 4: a newsletter sign-up box at the end of articles (off until switched on). */
  newsletterOnArticles: boolean;
};

const emptyLang = (): Lang3 => ({ en: "", hi: "", pa: "" });
const emptySocial = () => Object.fromEntries(SOCIAL_NETWORKS.map((n) => [n, ""])) as Record<SocialNetwork, string>;
export const DEFAULT_SITE_SETTINGS: SiteSettings = { logo: null, footerText: emptyLang(), seoDescription: emptyLang(), social: emptySocial(), newsletterOnArticles: false };

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");
const lang3 = (v: unknown, max: number): Lang3 => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { en: clean(o.en, max), hi: clean(o.hi, max), pa: clean(o.pa, max) };
};

/** True when `url` is an https address on the network's own site. */
export function socialUrlOk(network: SocialNetwork, url: string): boolean {
  let u: URL;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
  return SOCIAL_HOSTS[network].includes(u.hostname.toLowerCase());
}

/** Reads the stored value; anything damaged or unsafe falls back to the default for that field. */
export function parseSiteSettings(json: string | null | undefined): SiteSettings {
  let o: Record<string, unknown> = {};
  try { const v = JSON.parse(json ?? "{}"); if (v && typeof v === "object") o = v; } catch { /* default */ }
  const social = emptySocial();
  const s = (o.social && typeof o.social === "object" ? o.social : {}) as Record<string, unknown>;
  for (const n of SOCIAL_NETWORKS) { const v = clean(s[n], 300); if (v && socialUrlOk(n, v)) social[n] = v; }
  const logo = typeof o.logo === "string" && /^[a-z0-9]{8,40}$/i.test(o.logo) ? o.logo : null;
  return { logo, footerText: lang3(o.footerText, FOOTER_TEXT_MAX), seoDescription: lang3(o.seoDescription, SEO_DESCRIPTION_MAX), social, newsletterOnArticles: o.newsletterOnArticles === true };
}

export type SettingsProblem = { field: string; code: "social" | "tooLong" };

/** The settings from the admin form, with the problems that stop it being saved. */
export function settingsFromForm(get: (name: string) => string | null): { settings: SiteSettings; problems: SettingsProblem[] } {
  const problems: SettingsProblem[] = [];
  const text = (name: string, max: number) => {
    const raw = (get(name) ?? "").trim();
    if (raw.length > max) problems.push({ field: name, code: "tooLong" });
    return clean(raw, max);
  };
  const social = emptySocial();
  for (const n of SOCIAL_NETWORKS) {
    const v = (get(`social_${n}`) ?? "").trim();
    if (!v) continue;
    if (!socialUrlOk(n, v)) problems.push({ field: `social_${n}`, code: "social" });
    else social[n] = v;
  }
  const logoRaw = (get("logo") ?? "").trim();
  const settings: SiteSettings = {
    logo: /^[a-z0-9]{8,40}$/i.test(logoRaw) ? logoRaw : null,
    footerText: { en: text("footer_en", FOOTER_TEXT_MAX), hi: text("footer_hi", FOOTER_TEXT_MAX), pa: text("footer_pa", FOOTER_TEXT_MAX) },
    seoDescription: { en: text("seo_en", SEO_DESCRIPTION_MAX), hi: text("seo_hi", SEO_DESCRIPTION_MAX), pa: text("seo_pa", SEO_DESCRIPTION_MAX) },
    social,
    newsletterOnArticles: get("newsletter_articles") === "on",
  };
  return { settings, problems };
}

/** The text for a language: the language's own wording, else the English wording, else "". */
export const pickLang = (l: Lang3, lang: string): string => (SITE_LANGS as readonly string[]).includes(lang) ? (l[lang as SiteLang] || l.en) : l.en;

/** The social links that are filled in, in display order. */
export const socialLinks = (s: SiteSettings) => SOCIAL_NETWORKS.filter((n) => s.social[n]).map((n) => ({ network: n, name: SOCIAL_NAMES[n], url: s.social[n] }));
