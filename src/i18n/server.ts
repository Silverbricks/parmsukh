// Server side of the language engine: which language this request uses, and the merged messages for it.
import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { DEFAULT_LOCALE, LOCALE_CODES, LOCALE_COOKIE, LOCALE_HEADER, PATH_HEADER, isLocale, type Locale } from "./config";
import { FILE_MESSAGES } from "./messages";
import { makeT, type Messages } from "./format";

export const TRANSLATIONS_TAG = "translations";

/** Languages switched on for the public. English is always on. Cached; publishing a change clears the cache. */
export const activeLocales = unstable_cache(async (): Promise<Locale[]> => {
  const rows = await db.language.findMany({ where: { active: true } }).catch(() => []);
  return LOCALE_CODES.filter((l) => l === DEFAULT_LOCALE || rows.some((r) => r.code === l));
}, ["active-locales"], { tags: [TRANSLATIONS_TAG], revalidate: 30 });

/** Published admin edits, per language. Cached; publishing clears the cache. */
const publishedOverrides = unstable_cache(async (): Promise<Record<string, Messages>> => {
  const rows = await db.translationEntry.findMany({ where: { value: { not: null } }, select: { locale: true, key: true, value: true } }).catch(() => []);
  const out: Record<string, Messages> = {};
  for (const r of rows) (out[r.locale] ??= {})[r.key] = r.value!;
  return out;
}, ["translation-overrides"], { tags: [TRANSLATIONS_TAG], revalidate: 30 });

/** Messages for a language: English first (the fallback for anything missing), then the language's file, then admin edits. */
export async function getMessages(locale: Locale): Promise<Messages> {
  const o = await publishedOverrides();
  if (locale === DEFAULT_LOCALE) return { ...FILE_MESSAGES.en, ...o.en };
  return { ...FILE_MESSAGES.en, ...o.en, ...FILE_MESSAGES[locale], ...o[locale] };
}

/** Staff who manage translations may preview a language before it is switched on for the public. */
async function mayPreview() {
  const s = await getSession();
  return !!s && can(s.role, "translations:edit");
}

/**
 * The language of this request: /hi or /pa address, else the saved cookie, else English. Inactive languages fall back to English.
 * Not memoised: signing in can set the cookie part-way through a request (the saved language is restored), and the
 * page rendered after that must use it.
 */
export async function getLocale(): Promise<Locale> {
  const h = await headers();
  const wanted = h.get(LOCALE_HEADER) ?? (await cookies()).get(LOCALE_COOKIE)?.value;
  if (!isLocale(wanted) || wanted === DEFAULT_LOCALE) return DEFAULT_LOCALE;
  if ((await activeLocales()).includes(wanted) || (await mayPreview())) return wanted;
  return DEFAULT_LOCALE;
}

/** The page path without a language prefix (set by middleware), for hreflang and canonical links. */
export async function getPathname() {
  return (await headers()).get(PATH_HEADER) ?? "/";
}

/** Translator for this request: t("nav.home"), t("booking.fee", { fee }), t.label("labels.system", code, fallback). */
const translatorFor = cache(async (locale: Locale) => makeT(await getMessages(locale)));
export async function getT() { return translatorFor(await getLocale()); }

/** Translator for a specific language, e.g. an email to someone who chose Hindi. */
export async function getTFor(locale: string | null | undefined) {
  const l = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const ok = l === DEFAULT_LOCALE || (await activeLocales()).includes(l);
  return makeT(await getMessages(ok ? l : DEFAULT_LOCALE));
}
