"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { removeUpload } from "@/lib/files";
import { mediaUsage, storeMediaFile } from "@/lib/media";
import { normaliseTags, readMediaText } from "@/lib/media-rules";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/**
 * Media library (master command phase 4, 18 Dec 2026). Public website pictures only: whoever uploads or replaces one
 * confirms it is not a patient photo and that PARMSUKH may use it. Every change is audited. An asset that anything uses
 * cannot be deleted (replace it instead: the address stays the same).
 */
const m = async (key: string, vars?: Record<string, string | number>) => (await getT())(`media.msg.${key}`, vars);

export async function uploadMedia(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("media:manage");
  const text = readMediaText(str(fd, "title"), str(fd, "alt"));
  if ("error" in text) return { error: await m(text.error) };
  if (fd.get("rights") !== "on") return { error: await m("rights") };
  const f = await storeMediaFile(fd.get("file") as File);
  if ("error" in f) return { error: await m(f.error) };
  const a = await db.mediaAsset.create({ data: { ...f, ...text, tags: normaliseTags(str(fd, "tags")), uploadedById: s.uid } });
  await audit(s, "MEDIA_UPLOADED", "MediaAsset", a.id, { title: a.title, size: a.size, originalSize: a.originalSize });
  revalidatePath("/admin/media");
  redirect(`/admin/media/${a.id}`);
}

export async function updateMedia(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("media:manage");
  const id = str(fd, "id");
  const a = await db.mediaAsset.findUnique({ where: { id } });
  if (!a) return { error: await m("notFound") };
  const text = readMediaText(str(fd, "title"), str(fd, "alt"));
  if ("error" in text) return { error: await m(text.error) };
  const tags = normaliseTags(str(fd, "tags"));
  if (text.title === a.title && text.alt === a.alt && tags === a.tags) return { message: await m("noChanges") };
  await db.mediaAsset.update({ where: { id }, data: { ...text, tags, updatedById: s.uid } });
  await audit(s, "MEDIA_UPDATED", "MediaAsset", id, { title: text.title });
  revalidatePath(`/admin/media/${id}`);
  revalidatePath("/admin/media");
  return { message: await m("saved") };
}

/** A new picture under the same address: every page using the asset shows it. The old file is removed afterwards. */
export async function replaceMedia(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("media:manage");
  const id = str(fd, "id");
  const a = await db.mediaAsset.findUnique({ where: { id } });
  if (!a) return { error: await m("notFound") };
  if (fd.get("rights") !== "on") return { error: await m("rights") };
  const f = await storeMediaFile(fd.get("file") as File);
  if ("error" in f) return { error: await m(f.error) };
  // A picture is replaced by a picture and a document by a document: pages showing it expect the same kind.
  if (f.kind !== a.kind) { await removeUpload(f.storedName); return { error: await m("kindChanged") }; }
  // Only if nobody replaced it meanwhile; otherwise the new file is discarded.
  const r = await db.mediaAsset.updateMany({ where: { id, version: a.version }, data: { ...f, version: { increment: 1 }, updatedById: s.uid } });
  if (!r.count) { await removeUpload(f.storedName); return { error: await m("changed") }; }
  await removeUpload(a.storedName);
  await audit(s, "MEDIA_REPLACED", "MediaAsset", id, { version: a.version + 1, size: f.size });
  revalidatePath(`/admin/media/${id}`);
  revalidatePath("/admin/media");
  return { message: await m("replaced") };
}

export async function deleteMedia(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("media:manage");
  const id = str(fd, "id");
  if (fd.get("confirm") !== "on") return { error: await m("confirm") };
  const a = await db.mediaAsset.findUnique({ where: { id } });
  if (!a) return { error: await m("notFound") };
  const uses = await mediaUsage(id);
  if (uses.length) return { error: await m("inUse", { n: uses.length }) };
  await db.mediaAsset.delete({ where: { id } });
  await removeUpload(a.storedName);
  await audit(s, "MEDIA_DELETED", "MediaAsset", id, { title: a.title, originalName: a.originalName });
  revalidatePath("/admin/media");
  redirect("/admin/media");
}
