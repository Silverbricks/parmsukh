// Central language settings (SRS Multilingual LANG-001..015). Pure module: safe for middleware, server and client.
// Adding a language: add it here, add src/locales/<code>/*.json, and register the files in messages.ts.
// Punjabi starts in Gurmukhi ("pa"); Shahmukhi would be a separate locale ("pa-Arab", dir "rtl") and Roman Punjabi "pa-Latn".
export const LOCALES = {
  en: { name: "English", native: "English", hreflang: "en", intl: "en-IN", dir: "ltr", script: "Latin" },
  hi: { name: "Hindi", native: "हिन्दी", hreflang: "hi", intl: "hi-IN", dir: "ltr", script: "Devanagari" },
  pa: { name: "Punjabi", native: "ਪੰਜਾਬੀ", hreflang: "pa", intl: "pa-IN", dir: "ltr", script: "Gurmukhi" },
} as const;
export type Locale = keyof typeof LOCALES;
export const LOCALE_CODES = Object.keys(LOCALES) as Locale[];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "ps_lang";
/** Request header set by middleware: the language of this request (from a /hi or /pa address, or the cookie). */
export const LOCALE_HEADER = "x-ps-locale";
/** Request header set by middleware: the page path without any language prefix (for hreflang and canonical links). */
export const PATH_HEADER = "x-ps-path";

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && v in LOCALES;

/** "/hi/conditions" → { locale: "hi", path: "/conditions" }. English has no prefix. */
export function splitLocalePath(pathname: string): { locale: Locale | null; path: string } {
  const m = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  if (m && isLocale(m[1]) && m[1] !== DEFAULT_LOCALE) return { locale: m[1], path: m[2] || "/" };
  return { locale: null, path: pathname };
}

/** The address of a page in a language: English unprefixed, others under /hi or /pa. */
export function localePath(locale: Locale, path: string) {
  const clean = splitLocalePath(path).path;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** First supported language in an Accept-Language list or navigator.languages, if any. */
export function detectLocale(prefs: readonly string[]): Locale | null {
  for (const p of prefs) {
    const base = p.trim().toLowerCase().split(/[-_;]/)[0];
    if (isLocale(base)) return base;
  }
  return null;
}
