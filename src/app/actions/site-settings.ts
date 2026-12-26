"use server";
// Growth Centre phase 1: global site settings and the editable main menu.
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import { str } from "@/lib/format";
import { mediaPicture } from "@/lib/media";
import { navFor } from "@/lib/navigation";
import { SITE_SETTINGS_KEY, SOCIAL_NAMES, settingsFromForm, type SocialNetwork } from "@/lib/site-settings-rules";
import { getMenuDraft, getMenuHistory, getMenuLive, getSiteSettings, pageAnswers } from "@/lib/site-settings";
import { MENU_DRAFT_KEY, MENU_HISTORY_KEY, MENU_LIVE_KEY, menuFromForm, menuStamp, pushMenuHistory, sameMenu } from "@/lib/menu-rules";
import type { FormState } from "./auth";

const put = (key: string, value: string) => db.clinicSetting.upsert({ where: { key }, update: { value }, create: { key, value } });

/** Saves the global settings. They apply at once (no draft): each change is in the audit log with before and after. */
export async function saveSiteSettings(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const { settings, problems } = settingsFromForm((n) => (fd.get(n) === null ? null : String(fd.get(n))));
  if (problems.length) {
    const p = problems[0];
    return { error: p.code === "social" ? t("growth.site.err.social", { field: SOCIAL_NAMES[p.field.replace("social_", "") as SocialNetwork] }) : t("growth.site.err.tooLong") };
  }
  if (settings.logo && !(await mediaPicture(settings.logo))) return { error: t("growth.site.err.logo") };
  const before = await getSiteSettings();
  if (JSON.stringify(before) === JSON.stringify(settings)) return { message: t("growth.site.noChanges") };
  await put(SITE_SETTINGS_KEY, JSON.stringify(settings));
  await audit(s, "SITE_SETTINGS_SAVED", "ClinicSetting", SITE_SETTINGS_KEY, { before, after: settings });
  revalidatePath("/", "layout");
  return { message: t("growth.site.saved") };
}

/** Saves the menu form as the draft; any new link must open a public page on this site first. */
export async function saveMenuDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const [live, draft] = await Promise.all([getMenuLive(), getMenuDraft()]);
  if (str(fd, "stamp") !== menuStamp(draft)) return { error: t("growth.menu.err.changedMeanwhile") };
  const base = navFor(() => true);
  const { menu, newLink, problem } = menuFromForm((n) => (fd.get(n) === null ? null : String(fd.get(n))), base, draft ?? live, randomBytes(6).toString("hex"));
  if (problem) return { error: t(`growth.menu.err.${problem}`) };
  if (newLink) {
    const answer = await pageAnswers(newLink.href);
    if (answer !== "ok") return { error: t(`growth.menu.err.link_${answer}`, { href: newLink.href }) };
  }
  if (sameMenu(menu, draft ?? live)) return { message: t("growth.menu.noChanges") };
  await put(MENU_DRAFT_KEY, JSON.stringify(menu));
  await audit(s, "MENU_DRAFT_SAVED", "ClinicSetting", MENU_DRAFT_KEY, { live, draft: menu });
  revalidatePath("/admin/menus");
  return { message: t("growth.menu.draftSaved") };
}

/** Puts the draft live after checking every added link again; the menu it replaces goes into the history. */
export async function publishMenuDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const [live, draft, history] = await Promise.all([getMenuLive(), getMenuDraft(), getMenuHistory()]);
  if (!draft) return { error: t("growth.menu.err.noDraft") };
  if (str(fd, "stamp") !== menuStamp(draft)) return { error: t("growth.menu.err.changedMeanwhile") };
  for (const e of draft.extra) {
    const answer = await pageAnswers(e.href);
    if (answer !== "ok") return { error: t(`growth.menu.err.link_${answer}`, { href: e.href }) };
  }
  await db.$transaction([
    put(MENU_HISTORY_KEY, JSON.stringify(pushMenuHistory(history, live, new Date(), s.name))),
    put(MENU_LIVE_KEY, JSON.stringify(draft)),
    db.clinicSetting.deleteMany({ where: { key: MENU_DRAFT_KEY } }),
  ]);
  await audit(s, "MENU_PUBLISHED", "ClinicSetting", MENU_LIVE_KEY, { before: live, after: draft });
  revalidatePath("/", "layout");
  // The publish button goes with the draft, so the confirmation is shown by the page itself.
  redirect("/admin/menus?done=published");
}

export async function discardMenuDraft(_: FormState): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const r = await db.clinicSetting.deleteMany({ where: { key: MENU_DRAFT_KEY } });
  if (r.count) await audit(s, "MENU_DRAFT_DISCARDED", "ClinicSetting", MENU_DRAFT_KEY);
  revalidatePath("/admin/menus");
  redirect("/admin/menus?done=discarded");
}

/** Rolls the live menu back to an earlier version; the current one goes into the history, so this can be undone. */
export async function restoreMenuVersion(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const at = str(fd, "at");
  const [live, history] = await Promise.all([getMenuLive(), getMenuHistory()]);
  const v = history.find((h) => h.at === at);
  if (!v) return { error: t("growth.menu.err.versionMissing") };
  await db.$transaction([
    put(MENU_HISTORY_KEY, JSON.stringify(pushMenuHistory(history.filter((h) => h !== v), live, new Date(), s.name))),
    put(MENU_LIVE_KEY, JSON.stringify(v.menu)),
  ]);
  await audit(s, "MENU_ROLLED_BACK", "ClinicSetting", MENU_LIVE_KEY, { before: live, after: v.menu, versionOf: at });
  revalidatePath("/", "layout");
  redirect("/admin/menus?done=restored");
}
