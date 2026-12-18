"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getHomeDraft, getHomeHistory, getHomeLayout } from "@/lib/homepage";
import { HOME_DRAFT_KEY, HOME_HISTORY_KEY, HOME_LAYOUT_KEY, layoutFromForm, layoutStamp, pushHistory, sameLayout, type HomeLayout } from "@/lib/homepage-rules";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";
import { str } from "@/lib/format";

const put = (key: string, value: string) => db.clinicSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
const pictureMissing = async (l: HomeLayout) => !!l.heroImage && !(await db.mediaAsset.findUnique({ where: { id: l.heroImage }, select: { id: true } }));

/** Saves the form as the draft. Nothing changes for visitors until the draft is published. */
export async function saveHomeDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const [live, draft] = await Promise.all([getHomeLayout(), getHomeDraft()]);
  if (str(fd, "stamp") !== layoutStamp(draft)) return { error: t("homepage.msg.changedMeanwhile") };
  const next = layoutFromForm((n) => (fd.get(n) === null ? null : String(fd.get(n))), draft ?? live);
  if (await pictureMissing(next)) return { error: t("homepage.msg.imageMissing") };
  if (sameLayout(next, draft ?? live)) return { message: t("homepage.msg.noChanges") };
  await put(HOME_DRAFT_KEY, JSON.stringify(next));
  await audit(s, "HOMEPAGE_DRAFT_SAVED", "ClinicSetting", HOME_DRAFT_KEY, { live, draft: next });
  revalidatePath("/admin/homepage");
  return { message: t("homepage.msg.draftSaved") };
}

/** Puts the draft live. The layout it replaces is kept in the history, so it can be rolled back. */
export async function publishHomeDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const [live, draft, history] = await Promise.all([getHomeLayout(), getHomeDraft(), getHomeHistory()]);
  if (!draft) return { error: t("homepage.msg.noDraft") };
  // Publish exactly the draft this administrator saw (and previewed), never one changed since by someone else.
  if (str(fd, "stamp") !== layoutStamp(draft)) return { error: t("homepage.msg.changedMeanwhile") };
  if (await pictureMissing(draft)) return { error: t("homepage.msg.imageMissing") };
  await db.$transaction([
    put(HOME_HISTORY_KEY, JSON.stringify(pushHistory(history, live, new Date(), s.name))),
    put(HOME_LAYOUT_KEY, JSON.stringify(draft)),
    db.clinicSetting.deleteMany({ where: { key: HOME_DRAFT_KEY } }),
  ]);
  await audit(s, "HOMEPAGE_LAYOUT_SAVED", "ClinicSetting", HOME_LAYOUT_KEY, { before: live, after: draft });
  revalidatePath("/", "layout");
  return { message: t("homepage.msg.published") };
}

/** Throws the draft away; the published homepage is unchanged. */
export async function discardHomeDraft(_: FormState): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const r = await db.clinicSetting.deleteMany({ where: { key: HOME_DRAFT_KEY } });
  if (r.count) await audit(s, "HOMEPAGE_DRAFT_DISCARDED", "ClinicSetting", HOME_DRAFT_KEY);
  revalidatePath("/admin/homepage");
  return { message: t("homepage.msg.discarded") };
}

/** Rolls back to an earlier published layout. The current one goes into the history, so this can be undone too. */
export async function restoreHomeVersion(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const at = str(fd, "at");
  const [live, history] = await Promise.all([getHomeLayout(), getHomeHistory()]);
  const v = history.find((h) => h.at === at);
  if (!v) return { error: t("homepage.msg.versionMissing") };
  // A picture deleted since then is dropped instead of leaving a broken image.
  const layout = (await pictureMissing(v.layout)) ? { ...v.layout, heroImage: null } : v.layout;
  await db.$transaction([
    put(HOME_HISTORY_KEY, JSON.stringify(pushHistory(history.filter((h) => h !== v), live, new Date(), s.name))),
    put(HOME_LAYOUT_KEY, JSON.stringify(layout)),
  ]);
  await audit(s, "HOMEPAGE_ROLLED_BACK", "ClinicSetting", HOME_LAYOUT_KEY, { before: live, after: layout, versionOf: at });
  revalidatePath("/", "layout");
  return { message: t("homepage.msg.restored") };
}
