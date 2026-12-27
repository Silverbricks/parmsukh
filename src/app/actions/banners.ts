"use server";
import { claimWarnings } from "@/lib/marketing-rules";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { removeUpload, storeImageUpload } from "@/lib/files";
import { isPlacement, safeBannerHref } from "@/lib/banners";
import { isLocale } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/** <input type="datetime-local"> in India time, or empty. */
function when(v: string): Date | null | undefined {
  if (!v) return null;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)) return undefined;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

const revalidateBanners = () => { revalidatePath("/admin/banners"); revalidatePath("/wellness", "layout"); };

/** Admin → Banners: create or edit a banner. Banners are presentation, not medical claims: content editors publish them. */
export async function saveBanner(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const id = str(fd, "id");
  const placement = str(fd, "placement"), locale = str(fd, "locale");
  if (!isPlacement(placement)) return { error: t("adminBanners.err.placement") };
  const href = safeBannerHref(str(fd, "href"));
  if (href === null) return { error: t("adminBanners.err.href") };
  const startsAt = when(str(fd, "startsAt")), endsAt = when(str(fd, "endsAt"));
  if (startsAt === undefined || endsAt === undefined) return { error: t("adminBanners.err.date") };
  if (startsAt && endsAt && endsAt <= startsAt) return { error: t("adminBanners.err.order") };
  const data = {
    placement, locale: isLocale(locale) ? locale : "", heading: str(fd, "heading").slice(0, 120), description: str(fd, "description").slice(0, 300),
    buttonLabel: str(fd, "buttonLabel").slice(0, 40), href, imageAlt: str(fd, "imageAlt").slice(0, 200),
    sort: Math.max(0, Math.min(999, Math.round(Number(str(fd, "sort")) || 0))), startsAt, endsAt, active: fd.get("active") === "on", device: ["DESKTOP", "MOBILE"].includes(str(fd, "device")) ? str(fd, "device") : "BOTH", updatedById: s.uid,
  };
  if (!data.heading) return { error: t("adminBanners.err.heading") };
  if (data.buttonLabel && !data.href) return { error: t("adminBanners.err.buttonLink") };
  // Growth Centre phase 4: promotions must not make health claims (TGA / Ahpra advertising rules). Wording that may be a
  // claim needs the editor to confirm it was checked with the clinical team; that confirmation is audited.
  const claims = claimWarnings([data.heading, data.description, data.buttonLabel].join(" "));
  const claimsChecked = claims.length > 0 && fd.get("claimsChecked") === "on";
  if (claims.length && !claimsChecked) return { error: t("growth.promo.claims", { words: claims.join(", ") }) };
  const photo = fd.get("image");
  let image: { imageFile: string; imageMime: string } | null = null;
  if (photo instanceof File && photo.size > 0) {
    const up = await storeImageUpload(photo);
    if ("error" in up) return { error: t("adminBanners.err.image") };
    image = { imageFile: up.storedName, imageMime: up.mime };
  }
  if (image && !data.imageAlt) { await removeUpload(image.imageFile); return { error: t("adminBanners.err.alt") }; }
  if (id) {
    const old = await db.banner.findUnique({ where: { id } });
    if (!old) return { error: t("adminBanners.err.notFound") };
    if (!image && old.imageFile && !data.imageAlt) return { error: t("adminBanners.err.alt") };
    await db.banner.update({ where: { id }, data: { ...data, ...(image ?? {}) } });
    if (image && old.imageFile) await removeUpload(old.imageFile);
    await audit(s, "BANNER_UPDATED", "Banner", id, { placement, active: data.active, ...(claimsChecked ? { claimsChecked: claims } : {}) });
  } else {
    const b = await db.banner.create({ data: { ...data, ...(image ?? {}) } });
    await audit(s, "BANNER_CREATED", "Banner", b.id, { placement, ...(claimsChecked ? { claimsChecked: claims } : {}) });
  }
  revalidateBanners();
  return { message: t("adminBanners.saved") };
}

export async function deleteBanner(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const b = await db.banner.findUnique({ where: { id: str(fd, "id") } });
  if (!b) return { error: t("adminBanners.err.notFound") };
  await db.banner.delete({ where: { id: b.id } });
  await removeUpload(b.imageFile);
  await audit(s, "BANNER_DELETED", "Banner", b.id, { placement: b.placement });
  revalidateBanners();
  return { message: t("adminBanners.deleted") };
}
