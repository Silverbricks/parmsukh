import "server-only";
import { db } from "./db";
import { getMessages } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/format";

/** The wording of service emails in a language: as published, or with every pending draft of "emails.*" applied. */
export async function serviceEmailMessages(lang: Locale, pending: boolean): Promise<Messages> {
  const published = await getMessages(lang);
  if (!pending) return published;
  const drafts = await db.translationEntry.findMany({ where: { locale: lang, key: { startsWith: "emails." }, draft: { not: null } }, select: { key: true, draft: true } });
  return { ...published, ...Object.fromEntries(drafts.map((d) => [d.key, d.draft!])) };
}
