"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { str } from "@/lib/format";
import { saveRevision } from "@/lib/revisions";
import { isPageKey, PAGE_ACTIONS, pageActionProblem, pagePath, pageProblems, parsePageTexts, type PageAction, type PageTexts } from "@/lib/managed-page-rules";
import { DESCRIPTION_MAX, PAGE_AUDIENCES, SEO_TITLE_MAX, blockProblems, blocksFromForm, canonicalOk, customKey, isCustomKey, slugOk, type PageBlock } from "@/lib/page-blocks";
import { LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

// Addendum AD phase 6 (AD-C1–C3): managed fixed pages. Saving edits the working copy only; the public sees the last
// published version until a new one is approved and published. Every save keeps the previous version (ContentRevision).

const say = async (k: string, vars?: Record<string, string | number>) => (await getT())(`adminCms.pages.msg.${k}`, vars);
/** India time (as everywhere in the admin), or empty. */
function when(v: string): Date | null | undefined {
  if (!v) return null;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)) return undefined;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}
const refresh = (key: string, slug?: string | null) => {
  revalidatePath("/admin/cms/pages");
  revalidatePath(`/admin/cms/pages/${key}`);
  if (isPageKey(key)) revalidatePath(pagePath({ key, slug }));
};
async function editorName(uid: string) { return (await db.user.findUnique({ where: { id: uid }, select: { name: true } }))?.name ?? ""; }
const sayAll = async (problems: string[]) => (await Promise.all([...new Set(problems)].map((p) => say(`problem.${p}`)))).join(" ");

/** Pictures in blocks must be images in the media library. */
async function imageIds(blocks: PageBlock[]): Promise<Set<string>> {
  const ids = blocks.flatMap((b) => (b.type === "image" && b.media ? [b.media] : []));
  if (!ids.length) return new Set();
  return new Set((await db.mediaAsset.findMany({ where: { id: { in: ids }, mime: { startsWith: "image/" } }, select: { id: true } })).map((m) => m.id));
}
/** Problems of a builder page's blocks in every language, including pictures that are not in the media library. */
async function builderProblems(texts: PageTexts, forReview: boolean): Promise<string[]> {
  const all = Object.values(texts).flatMap((v) => v?.blocks ?? []);
  return [...pageProblems(texts, { custom: true, forReview }), ...blockProblems(all, { forReview: false, mediaIds: await imageIds(all) })];
}

/** Growth Centre phase 9: a new block-builder page at /pages/{address}. It starts as an empty Draft. */
export async function createBuilderPage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const slug = str(fd, "slug").toLowerCase(), title = str(fd, "title").slice(0, 120);
  if (!slugOk(slug)) return { error: await say("problem.slug") };
  if (title.length < 2) return { error: await say("problem.title") };
  if (await db.managedPage.findFirst({ where: { OR: [{ slug }, { key: customKey(slug) }] } })) return { error: await say("problem.slugTaken") };
  const health = fd.get("health") === "on";
  const row = await db.managedPage.create({ data: { key: customKey(slug), slug, health, textsJson: JSON.stringify({ en: { title, body: "", blocks: [], approved: false } }), authorId: s.uid, updatedById: s.uid } });
  await audit(s, "BUILDER_PAGE_CREATED", "ManagedPage", row.id, { slug, health });
  refresh(row.key, slug);
  redirect(`/admin/cms/pages/${row.key}?done=created`);
}

export async function saveManagedPage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const key = str(fd, "key");
  if (!isPageKey(key)) return { error: await say("notFound") };
  const custom = isCustomKey(key);
  const cur = await db.managedPage.findUnique({ where: { key } });
  // Builder pages are created first (createBuilderPage): a made-up key cannot create one.
  if (custom && !cur) return { error: await say("notFound") };
  const get = (n: string) => String(fd.get(n) ?? "");
  const texts: PageTexts = {};
  for (const l of LOCALE_CODES) {
    const title = str(fd, `title_${l}`).slice(0, 200);
    if (custom) {
      const blocks = blocksFromForm(get, l);
      const seoTitle = str(fd, `seoTitle_${l}`).slice(0, SEO_TITLE_MAX), description = str(fd, `description_${l}`).replace(/\s+/g, " ").slice(0, DESCRIPTION_MAX);
      if (title || blocks.length) texts[l] = { title, body: "", blocks, ...(seoTitle ? { seoTitle } : {}), ...(description ? { description } : {}), approved: false };
    } else {
      const body = get(`body_${l}`).replace(/\r\n/g, "\n").trim().slice(0, 25000);
      if (title || body) texts[l] = { title, body, approved: false };
    }
  }
  const problems = custom ? await builderProblems(texts, false) : pageProblems(texts);
  if (problems.length) return { error: await sayAll(problems) };
  if (cur?.status === "ARCHIVED") return { error: await say("archived") };
  const json = JSON.stringify(texts);
  if (cur && cur.textsJson === json) return { message: await say("noChanges") };
  // Two editors at once: the save must be of the version the editor opened, or it would silently overwrite the other.
  if (cur && fd.has("version") && Number(fd.get("version")) !== cur.version) return { error: await say("changed") };
  // Guarded on the version, so of two saves made at the same moment only the first is kept.
  const changed = { textsJson: json, status: "DRAFT", authorId: s.uid, updatedById: s.uid, reviewerId: null, reviewedAt: null, version: { increment: 1 } } as const;
  if (cur && !(await db.managedPage.updateMany({ where: { id: cur.id, version: cur.version }, data: changed })).count) return { error: await say("changed") };
  // The version it replaced is kept (after the guarded update, so a refused save leaves no stray version).
  if (cur) await saveRevision("ManagedPage", { ...cur, authorName: cur.authorId ? await editorName(cur.authorId) : "" }, { uid: s.uid, name: s.name });
  // Any change goes back to Draft and needs review again; the published version stays live meanwhile.
  const row = cur ? { id: cur.id, slug: cur.slug } : await db.managedPage.create({ data: { key, textsJson: json, authorId: s.uid, updatedById: s.uid } });
  await audit(s, "MANAGED_PAGE_SAVED", "ManagedPage", row.id, { key, from: cur?.status ?? null, languages: Object.keys(texts) });
  refresh(key, row.slug);
  // The editor is rebuilt for the new version (so it never shows old text); the page shows the confirmation.
  redirect(`/admin/cms/pages/${key}?done=${cur && cur.status !== "DRAFT" ? "savedBackToDraft" : "saved"}`);
}

export async function managedPageTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit", "content:review"]);
  const key = str(fd, "key"), action = str(fd, "action") as PageAction, note = str(fd, "note").slice(0, 1000);
  if (!isPageKey(key) || !(action in PAGE_ACTIONS)) return { error: await say("notFound") };
  const p = await db.managedPage.findUnique({ where: { key } });
  if (!p) return { error: await say("notFound") };
  const err = pageActionProblem(action, p, { uid: s.uid, can: (perm) => can(s.role, perm) });
  if (err) {
    await audit(s, "MANAGED_PAGE_REFUSED", "ManagedPage", p.id, { key, action, status: p.status, reason: err });
    return { error: await say(`problem.${err}`) };
  }
  if (action === "REJECT" && note.length < 3) return { error: await say("reasonNeeded") };
  const texts = parsePageTexts(p.textsJson);
  const now = new Date();
  const data: Record<string, unknown> = { status: PAGE_ACTIONS[action].to, updatedById: s.uid };
  if (action === "SUBMIT") {
    const problems = isCustomKey(key) ? await builderProblems(texts, true) : pageProblems(texts).length ? ["body"] : [];
    if (problems.length) return { error: await sayAll(problems) };
  }
  if (action === "APPROVE") {
    // Each translation is approved on its own (AD-T2); English always is, as the page's base text.
    for (const l of Object.keys(texts)) texts[l]!.approved = l === "en" || fd.get(`approve_${l}`) === "on";
    Object.assign(data, { textsJson: JSON.stringify(texts), reviewerId: s.uid, reviewedAt: now, reviewNote: note });
  }
  if (action === "REJECT") Object.assign(data, { reviewNote: note, reviewerId: null, reviewedAt: null });
  if (action === "PUBLISH") {
    const at = when(str(fd, "publishAt"));
    if (at === undefined) return { error: await say("dates") };
    // Only approved languages go live; the rest fall back to English on the public page.
    const live: PageTexts = {};
    for (const [l, v] of Object.entries(texts)) if (v && (l === "en" || v.approved)) live[l] = v;
    Object.assign(data, { publishedJson: JSON.stringify(live), publishAt: at && at > now ? at : null, publishedById: s.uid, publishedAt: now });
  }
  if (action === "ARCHIVE" || action === "UNPUBLISH") Object.assign(data, { publishedJson: "", publishAt: null }); // off the site at once
  // Guarded: act on exactly the version that was looked at.
  const r = await db.managedPage.updateMany({ where: { id: p.id, status: p.status, updatedAt: p.updatedAt }, data });
  if (!r.count) return { error: await say("changed") };
  await audit(s, `MANAGED_PAGE_${action}`, "ManagedPage", p.id, { key, from: p.status, to: PAGE_ACTIONS[action].to, ...(note ? { note } : {}), ...(action === "APPROVE" ? { languages: Object.keys(texts).filter((l) => texts[l]!.approved) } : {}) });
  refresh(key, p.slug);
  // The step's button is gone once the status changes, so the confirmation is shown by the page itself.
  redirect(`/admin/cms/pages/${key}?done=${action}`);
}

/** Puts an earlier version back as the working copy (a Draft that needs review again). Audited and itself kept as a version. */
export async function restoreManagedPageVersion(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const rev = await db.contentRevision.findUnique({ where: { id: str(fd, "revisionId") } });
  if (!rev || rev.entity !== "ManagedPage") return { error: await say("notFound") };
  const p = await db.managedPage.findUnique({ where: { id: rev.entityId } });
  if (!p || p.status === "ARCHIVED") return { error: await say("notFound") };
  let textsJson = "{}";
  try { textsJson = String(JSON.parse(rev.data).textsJson ?? "{}"); } catch { /* keep empty */ }
  const texts = parsePageTexts(textsJson);
  for (const l of Object.keys(texts)) texts[l]!.approved = false;
  await saveRevision("ManagedPage", { ...p, authorName: p.authorId ? await editorName(p.authorId) : "" }, { uid: s.uid, name: s.name }, "RESTORE", rev.id);
  await db.managedPage.update({ where: { id: p.id }, data: { textsJson: JSON.stringify(texts), status: "DRAFT", authorId: s.uid, updatedById: s.uid, reviewerId: null, reviewedAt: null, version: { increment: 1 } } });
  await audit(s, "MANAGED_PAGE_RESTORED", "ManagedPage", p.id, { key: p.key, revision: rev.id, fromVersion: rev.version });
  refresh(p.key, p.slug);
  redirect(`/admin/cms/pages/${p.key}?done=restored`);
}

/**
 * Builder page settings (Growth Centre phase 9): who may open it, search-engine indexing, canonical address and the
 * sharing picture. They take effect at once (no content), so only publishers and the SEO team change them; audited.
 */
export async function saveBuilderSettings(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:publish", "seo:manage"]);
  const key = str(fd, "key");
  const p = isCustomKey(key) ? await db.managedPage.findUnique({ where: { key } }) : null;
  if (!p) return { error: await say("notFound") };
  const audience = str(fd, "audience"), canonical = str(fd, "canonical").slice(0, 300), ogImage = str(fd, "ogImage").slice(0, 40);
  if (!(PAGE_AUDIENCES as readonly string[]).includes(audience)) return { error: await say("problem.audience") };
  if (!canonicalOk(canonical)) return { error: await say("problem.canonical") };
  if (ogImage && !(await imageIds([{ type: "image", media: ogImage, alt: "x", caption: "" }])).has(ogImage)) return { error: await say("problem.blockImage") };
  const settings = { noindex: fd.get("noindex") === "on", canonical, ogImage };
  await db.managedPage.update({ where: { id: p.id }, data: { audience, settingsJson: JSON.stringify(settings) } });
  await audit(s, "BUILDER_PAGE_SETTINGS", "ManagedPage", p.id, { key, before: { audience: p.audience, settings: p.settingsJson }, after: { audience, settings } });
  refresh(key, p.slug);
  redirect(`/admin/cms/pages/${key}?done=settings`);
}

/** A copy of a builder page's working text at a new address, as a new Draft by the person copying it. */
export async function duplicateBuilderPage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const src = isCustomKey(str(fd, "key")) ? await db.managedPage.findUnique({ where: { key: str(fd, "key") } }) : null;
  if (!src) return { error: await say("notFound") };
  const slug = str(fd, "slug").toLowerCase();
  if (!slugOk(slug)) return { error: await say("problem.slug") };
  if (await db.managedPage.findFirst({ where: { OR: [{ slug }, { key: customKey(slug) }] } })) return { error: await say("problem.slugTaken") };
  const texts = parsePageTexts(src.textsJson);
  for (const l of Object.keys(texts)) texts[l]!.approved = false;
  const row = await db.managedPage.create({ data: { key: customKey(slug), slug, health: src.health, audience: src.audience, settingsJson: JSON.stringify({ ...JSON.parse(src.settingsJson || "{}"), canonical: "" }), textsJson: JSON.stringify(texts), authorId: s.uid, updatedById: s.uid } });
  await audit(s, "BUILDER_PAGE_DUPLICATED", "ManagedPage", row.id, { from: src.key, slug });
  refresh(row.key, slug);
  redirect(`/admin/cms/pages/${row.key}?done=duplicated`);
}

/**
 * Deletes a builder page that was never published (a draft started by mistake). Anything that has been on the site is
 * archived instead, so its history stays. The audit entry keeps what was deleted.
 */
export async function deleteBuilderDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const p = isCustomKey(str(fd, "key")) ? await db.managedPage.findUnique({ where: { key: str(fd, "key") } }) : null;
  if (!p) return { error: await say("notFound") };
  if (p.publishedAt || p.publishedJson || p.status === "PUBLISHED") return { error: await say("problem.wasPublished") };
  if (fd.get("confirm") !== "on") return { error: await say("problem.confirm") };
  if (!can(s.role, "content:editAll") && p.authorId !== s.uid) return { error: await say("problem.notYours") };
  await db.managedPage.delete({ where: { id: p.id } });
  await audit(s, "BUILDER_PAGE_DELETED", "ManagedPage", p.id, { key: p.key, status: p.status, textsJson: p.textsJson.slice(0, 4000) });
  refresh(p.key, p.slug);
  redirect("/admin/cms/pages?done=deleted");
}
