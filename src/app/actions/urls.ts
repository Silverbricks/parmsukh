"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { getT } from "@/i18n/server";
import { clearRedirectCache, recordUrlChange, resolveWith } from "@/lib/redirects";
import { PRIVATE_PREFIXES, validRedirectPath } from "@/lib/url-map";
import { SLUG_RE, addressOf, isAddressEntity, slugTaken, swapInList } from "@/lib/url-addresses";
import { liveContentAt } from "@/lib/public-pages";
import type { FormState } from "./auth";

/**
 * URL management (URL SRS §CMS). Changing an item's web address keeps the old one working with a 301, updates the
 * related-content links that named it and records the change. Redirects are reviewed and managed by a Super Admin.
 */
export async function changeAddress(_: FormState, fd: FormData): Promise<FormState> {
  const entity = str(fd, "entity");
  if (!isAddressEntity(entity)) return { error: "Unknown item." };
  // A new address also adds a redirect on the live site, so Content Writers (no content:editAll) cannot change one.
  const s = await requirePermission(entity === "Product" ? "products:manage" : "content:editAll");
  const t = await getT();
  const id = str(fd, "id");
  const slug = str(fd, "slug").toLowerCase();
  if (!SLUG_RE.test(slug) || slug.length > 80) return { error: t("adminUrls.slugBad") };
  const before = await addressOf(entity, id);
  if (!before) return { error: t("adminUrls.notFound") };
  if (before.slug === slug) return { message: t("adminUrls.unchanged") };
  if (await slugTaken(entity, slug, id)) return { error: t("adminUrls.slugTaken") };

  const from = before.slug;
  await db.$transaction(async (tx) => {
    if (entity === "KnowledgeArticle") {
      await tx.knowledgeArticle.update({ where: { id }, data: { slug } });
      // Related-content links: other articles' "related" lists and FAQ "learn more" links.
      for (const r of await tx.knowledgeArticle.findMany({ where: { related: { contains: from } }, select: { id: true, related: true } })) {
        const next = swapInList(r.related, from, slug);
        if (next !== r.related) await tx.knowledgeArticle.update({ where: { id: r.id }, data: { related: next } });
      }
      await tx.knowledgeFaq.updateMany({ where: { articleSlug: from }, data: { articleSlug: slug } });
    } else if (entity === "KnowledgeCategory") {
      await tx.knowledgeCategory.update({ where: { id }, data: { slug } });
    } else if (entity === "HealthCondition") {
      await tx.healthCondition.update({ where: { id }, data: { slug } });
    } else if (entity === "LibraryEntry") {
      await tx.libraryEntry.update({ where: { id }, data: { slug } });
      for (const c of await tx.healthCondition.findMany({ where: { relatedEntries: { contains: from } }, select: { id: true, relatedEntries: true } })) {
        const next = swapInList(c.relatedEntries, from, slug);
        if (next !== c.relatedEntries) await tx.healthCondition.update({ where: { id: c.id }, data: { relatedEntries: next } });
      }
    } else {
      await tx.product.update({ where: { id }, data: { slug } });
    }
  });
  const after = await addressOf(entity, id);
  const by = { uid: s.uid, name: s.name };
  if (before.path && after?.path && before.everPublic) await recordUrlChange(entity, id, before.path, after.path, by);
  else await db.urlChange.create({ data: { entity, entityId: id, oldPath: before.path ?? from, newPath: after?.path ?? slug, action: "SLUG_CHANGE", userId: s.uid, userName: s.name } });
  await audit(s, "URL_SLUG_CHANGED", entity, id, { from, to: slug });
  if (before.path) revalidatePath(before.path);
  if (after?.path) revalidatePath(after.path);
  return { message: before.everPublic && before.path ? t("adminUrls.changedWithRedirect", { from: before.path, to: after?.path ?? "" }) : t("adminUrls.changed") };
}

/** Problems with a redirect a Super Admin wants to add or change; null when it can be saved. */
async function redirectProblem(t: Awaited<ReturnType<typeof getT>>, fromPath: string, toPath: string, exceptId?: string) {
  if (!validRedirectPath(fromPath) || !validRedirectPath(toPath)) return t("adminUrls.pathBad");
  if (fromPath === toPath) return t("adminUrls.samePath");
  if (fromPath === "/" || PRIVATE_PREFIXES.some((p) => fromPath === p.replace(/\/$/, "") || fromPath.startsWith(p.endsWith("/") ? p : `${p}/`))) return t("adminUrls.privatePath");
  if (await liveContentAt(fromPath)) return t("adminUrls.liveConflict");
  // Would it loop? Resolve the target with this redirect in place.
  const rows = await db.urlRedirect.findMany({ where: { active: true, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { fromPath: true, toPath: true } });
  const map = new Map(rows.map((r) => [r.fromPath, r.toPath]));
  map.set(fromPath, toPath);
  const end = resolveWith({ map, ctx: {} }, toPath, "");
  if (end && (end.to.split("?")[0] === fromPath || end.used.includes(fromPath))) return t("adminUrls.loop");
  return null;
}

export async function saveRedirect(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("urls:manage");
  const t = await getT();
  const id = str(fd, "id");
  const fromPath = str(fd, "fromPath").replace(/\/+$/, "") || "/";
  const toPath = str(fd, "toPath").replace(/\/+$/, "") || "/";
  const note = str(fd, "note").slice(0, 300);
  const problem = await redirectProblem(t, fromPath, toPath, id || undefined);
  if (problem) return { error: problem };
  const by = { userId: s.uid, userName: s.name };
  if (id) {
    const cur = await db.urlRedirect.findUnique({ where: { id } });
    if (!cur) return { error: t("adminUrls.notFound") };
    if (cur.fromPath !== fromPath && await db.urlRedirect.findUnique({ where: { fromPath } })) return { error: t("adminUrls.duplicate") };
    await db.urlRedirect.update({ where: { id }, data: { fromPath, toPath, note } });
    await db.urlChange.create({ data: { entity: "UrlRedirect", entityId: id, oldPath: fromPath, newPath: toPath, action: "REDIRECT_EDIT", ...by } });
  } else {
    if (await db.urlRedirect.findUnique({ where: { fromPath } })) return { error: t("adminUrls.duplicate") };
    const r = await db.urlRedirect.create({ data: { fromPath, toPath, note, source: "MANUAL", createdById: s.uid } });
    await db.urlChange.create({ data: { entity: "UrlRedirect", entityId: r.id, oldPath: fromPath, newPath: toPath, action: "REDIRECT_ADD", ...by } });
  }
  // No chains: redirects that ended at the old address now go straight to the new one.
  for (const r of await db.urlRedirect.findMany({ where: { toPath: fromPath, active: true } })) {
    await db.urlRedirect.update({ where: { id: r.id }, data: { toPath } });
    await db.urlChange.create({ data: { entity: "UrlRedirect", entityId: r.id, oldPath: r.fromPath, newPath: toPath, action: "REDIRECT_RETARGET", ...by } });
  }
  await audit(s, id ? "URL_REDIRECT_UPDATED" : "URL_REDIRECT_CREATED", "UrlRedirect", id || undefined, { fromPath, toPath });
  clearRedirectCache();
  revalidatePath("/admin/redirects");
  return { message: t("adminUrls.saved") };
}

/** Switch a redirect off or on. Redirects are never deleted, so the history stays complete. */
export async function toggleRedirect(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("urls:manage");
  const t = await getT();
  const r = await db.urlRedirect.findUnique({ where: { id: str(fd, "id") } });
  if (!r) return { error: t("adminUrls.notFound") };
  if (!r.active) {
    const problem = await redirectProblem(t, r.fromPath, r.toPath, r.id);
    if (problem) return { error: problem };
  }
  await db.urlRedirect.update({ where: { id: r.id }, data: { active: !r.active } });
  await db.urlChange.create({ data: { entity: "UrlRedirect", entityId: r.id, oldPath: r.fromPath, newPath: r.toPath, action: r.active ? "REDIRECT_OFF" : "REDIRECT_ON", userId: s.uid, userName: s.name } });
  await audit(s, r.active ? "URL_REDIRECT_OFF" : "URL_REDIRECT_ON", "UrlRedirect", r.id);
  clearRedirectCache();
  revalidatePath("/admin/redirects");
  return { message: r.active ? t("adminUrls.switchedOff") : t("adminUrls.switchedOn") };
}
