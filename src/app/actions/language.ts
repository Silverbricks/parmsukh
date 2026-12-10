"use server";
// Language preference (SRS "Language Preference & Default Settings"):
// - the header selector changes the language of this browser only (a cookie), for visitors and signed-in users alike;
// - an account's saved language (User.locale) changes only when the user saves it on their profile, or at registration;
// - at sign-in the saved language is applied, so it follows the user across devices (see startSession).
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/i18n/config";
import { activeLocales, getT, getTFor } from "@/i18n/server";
import type { FormState } from "./auth";

const setCookie = async (locale: string) => (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });

/** Header / page language switch. Temporary for a signed-in user: never changes the saved preference. */
export async function setLanguage(locale: string): Promise<{ ok: boolean }> {
  if (!isLocale(locale)) return { ok: false };
  const s = await getSession();
  if (!(await activeLocales()).includes(locale) && !(s && can(s.role, "translations:edit"))) return { ok: false };
  await setCookie(locale);
  return { ok: true };
}

/** My Account → Profile → Language preferences → "Save preference". Saves to the account and shows the site in it. */
export async function savePreferredLanguage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await getSession();
  const t = await getT();
  if (!s) return { error: t("i18n.pref.signIn") };
  const locale = String(fd.get("preferredLanguage") ?? "");
  if (!isLocale(locale) || (locale !== DEFAULT_LOCALE && !(await activeLocales()).includes(locale))) return { error: t("i18n.pref.unavailable") };
  const before = (await db.user.findUnique({ where: { id: s.uid }, select: { locale: true } }))?.locale ?? DEFAULT_LOCALE;
  await db.user.update({ where: { id: s.uid }, data: { locale } });
  if (before !== locale) await audit(s, "LANGUAGE_PREFERENCE_SAVED", "User", s.uid, { from: before, to: locale });
  await setCookie(locale);
  revalidatePath("/", "layout");
  // Confirm in the language just chosen.
  return { message: (await getTFor(locale))("i18n.pref.saved") };
}
