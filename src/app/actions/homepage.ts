"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getHomeLayout } from "@/lib/homepage";
import { HOME_LAYOUT_KEY, layoutFromForm } from "@/lib/homepage-rules";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/** Homepage layout: goes live at once (like banners), audited with the layout before and after. */
export async function saveHomeLayout(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const before = await getHomeLayout();
  const next = layoutFromForm((n) => (fd.get(n) === null ? null : String(fd.get(n))), before);
  if (next.heroImage && !(await db.mediaAsset.findUnique({ where: { id: next.heroImage }, select: { id: true } }))) return { error: t("homepage.msg.imageMissing") };
  if (JSON.stringify(next) === JSON.stringify(before)) return { message: t("homepage.msg.noChanges") };
  await db.clinicSetting.upsert({ where: { key: HOME_LAYOUT_KEY }, update: { value: JSON.stringify(next) }, create: { key: HOME_LAYOUT_KEY, value: JSON.stringify(next) } });
  await audit(s, "HOMEPAGE_LAYOUT_SAVED", "ClinicSetting", HOME_LAYOUT_KEY, { before, after: next });
  revalidatePath("/", "layout");
  return { message: t("homepage.msg.saved") };
}
