"use server";
// Language preference (SRS LANG-005/006): a cookie for everyone, and the user's profile when signed in.
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { LOCALE_COOKIE, isLocale } from "@/i18n/config";
import { activeLocales } from "@/i18n/server";

export async function setLanguage(locale: string): Promise<{ ok: boolean }> {
  if (!isLocale(locale)) return { ok: false };
  const s = await getSession();
  if (!(await activeLocales()).includes(locale) && !(s && can(s.role, "translations:edit"))) return { ok: false };
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
  if (s) await db.user.update({ where: { id: s.uid }, data: { locale } });
  return { ok: true };
}
