"use server";
import { notifyReview } from "@/lib/review-notify";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can, canEditItem } from "@/lib/rbac";
import { str } from "@/lib/format";
import { readUpload, removeUpload, storeImageUpload } from "@/lib/files";
import { KNOWLEDGE_ACTIONS, isKnowledgeEditable, knowledgeActionProblem, type KnowledgeAction } from "@/lib/knowledge";
import { anatomyHref, diagramProblem, imageSize, pageProblem, parseHotspots, splitSlugs } from "@/lib/anatomy-rules";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/**
 * Anatomy SRS CMS. Pages and diagrams follow the Knowledge Centre workflow: an editor drafts, a content reviewer
 * (never the author) approves, and only approved items are public. Published items are changed by first taking
 * them back to draft ("Revise"). Every change is audited.
 */
const editorName = async (uid: string) => (await db.user.findUnique({ where: { id: uid }, select: { name: true } }))?.name ?? "";
const PAGE_FIELDS = ["kind", "slug", "system", "title", "summary", "body", "parts", "relatedConditions", "relatedArticles", "sources", "sort"] as const;

function refresh(slug?: string, kind?: string) {
  revalidatePath("/admin/anatomy", "layout");
  revalidatePath("/anatomy", "layout");
  if (slug && kind) revalidatePath(anatomyHref({ kind, slug }));
}

export async function saveAnatomyPage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id");
  const kind = str(fd, "kind") || "PART";
  const data = {
    kind, slug: str(fd, "slug").toLowerCase().slice(0, 80), system: str(fd, "system"), title: str(fd, "title").slice(0, 120),
    summary: str(fd, "summary").slice(0, 400), body: str(fd, "body").slice(0, 20000), parts: str(fd, "parts").slice(0, 4000),
    relatedConditions: splitSlugs(str(fd, "relatedConditions")).join(","), relatedArticles: splitSlugs(str(fd, "relatedArticles")).join(","),
    sources: str(fd, "sources").slice(0, 4000), sort: Math.max(0, Math.min(999, Math.round(Number(str(fd, "sort")) || 0))),
  };
  if (kind === "SYSTEM") data.slug = data.system;
  const problem = pageProblem(data);
  if (problem) return { error: t(`anatomy.admin.problem.${problem}`) };
  const clash = await db.anatomyPage.findUnique({ where: { slug: data.slug } });
  if (clash && clash.id !== id) return { error: t("anatomy.admin.problem.slugTaken") };
  if (id) {
    const before = await db.anatomyPage.findUnique({ where: { id } });
    if (!before) return { error: t("anatomy.admin.notFound") };
    if (!isKnowledgeEditable(before.status)) return { error: t("anatomy.admin.problem.notDraft") };
    if (!canEditItem(s.role, s.uid, before.authorId)) return { error: t("adminCms.notYours") };
    if (before.slug !== data.slug && before.publishedAt) return { error: t("anatomy.admin.problem.slugLocked") }; // a published address stays (URL SRS)
    await db.anatomyPage.update({ where: { id }, data });
    await audit(s, "ANATOMY_PAGE_UPDATE", "AnatomyPage", id, {
      changed: PAGE_FIELDS.filter((k) => String(before[k]) !== String(data[k])),
    });
    refresh(data.slug, data.kind);
    return { message: t("anatomy.admin.saved") };
  }
  const created = await db.anatomyPage.create({ data: { ...data, status: "DRAFT", authorId: s.uid, authorName: await editorName(s.uid) } });
  await audit(s, "ANATOMY_PAGE_CREATE", "AnatomyPage", created.id, { slug: created.slug, kind: created.kind });
  refresh();
  redirect(`/admin/anatomy/${created.id}`);
}

/** Submit, approve, reject, archive, restore or revise a page or a diagram. */
export async function anatomyTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id"), what = str(fd, "what") === "diagram" ? "diagram" : "page";
  const action = str(fd, "action") as KnowledgeAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in KNOWLEDGE_ACTIONS)) return { error: t.label("adminKnowledge.problem", "unknownAction", "unknownAction") };
  const item = what === "page" ? await db.anatomyPage.findUnique({ where: { id } }) : await db.anatomyDiagram.findUnique({ where: { id } });
  if (!item) return { error: t("anatomy.admin.notFound") };
  const err = knowledgeActionProblem(action, item, { uid: s.uid, can: (p) => can(s.role, p) });
  if (err) return { error: t.label("adminKnowledge.problem", err, err) };
  if (action === "REJECT" && !note) return { error: t("adminKnowledge.giveReason") };
  if (action === "SUBMIT" || action === "APPROVE" || action === "PUBLISH") {
    const problem = what === "page" ? pageProblem(item as Parameters<typeof pageProblem>[0], true) : diagramProblem(item as Parameters<typeof diagramProblem>[0], true);
    if (problem) return { error: t(`anatomy.admin.problem.${problem}`) };
  }
  const now = new Date();
  const to = KNOWLEDGE_ACTIONS[action].to;
  const data: Record<string, unknown> = { status: to };
  if (action === "SUBMIT") data.reviewNote = "";
  if (action === "APPROVE") Object.assign(data, { reviewerId: s.uid, reviewerName: await editorName(s.uid), reviewedAt: now, reviewNote: note });
  if (action === "PUBLISH" && what === "page") data.publishedAt = now;
  if (action === "REJECT") Object.assign(data, { reviewNote: note, reviewerId: s.uid });
  if (action === "REVISE") Object.assign(data, { version: { increment: 1 }, reviewerId: null, reviewerName: "", reviewedAt: null });
  const where = { id, status: item.status, updatedAt: item.updatedAt };
  const r = what === "page" ? await db.anatomyPage.updateMany({ where, data }) : await db.anatomyDiagram.updateMany({ where, data });
  if (!r.count) return { error: t("adminKnowledge.changed") };
  await audit(s, `ANATOMY_${what.toUpperCase()}_${action}`, what === "page" ? "AnatomyPage" : "AnatomyDiagram", id, { from: item.status, to, ...(note ? { note } : {}) });
  await notifyReview(action, { title: item.title, authorId: item.authorId }, { uid: s.uid, name: s.name });
  const page = what === "page" ? item as { slug: string; kind: string } : await db.anatomyPage.findUnique({ where: { id: (item as { pageId: string }).pageId } });
  refresh(page?.slug, page?.kind);
  return { message: t("adminKnowledge.done", { action: t(`adminKnowledge.action.${action}`) }) };
}

/**
 * Add or edit a diagram: image (JPG/PNG/WEBP, metadata stripped), text alternative and licence. Drafts only; the
 * licence and credit are required before it can be submitted for review.
 */
export async function saveDiagram(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id"), pageId = str(fd, "pageId");
  const page = await db.anatomyPage.findUnique({ where: { id: pageId } });
  if (!page) return { error: t("anatomy.admin.notFound") };
  const data = {
    title: str(fd, "title").slice(0, 120), altText: str(fd, "altText").slice(0, 300), description: str(fd, "description").slice(0, 4000),
    sourceName: str(fd, "sourceName").slice(0, 120), sourceUrl: str(fd, "sourceUrl").slice(0, 500), licence: str(fd, "licence").slice(0, 60),
    licenceUrl: str(fd, "licenceUrl").slice(0, 500), attribution: str(fd, "attribution").slice(0, 600), adapted: fd.get("adapted") === "on",
    sort: Math.max(0, Math.min(99, Math.round(Number(str(fd, "sort")) || 0))),
  };
  const problem = diagramProblem({ ...data, imageFile: "x" });
  if (problem) return { error: t(`anatomy.admin.problem.${problem}`) };
  const file = fd.get("image");
  let image: { imageFile: string; imageMime: string; width: number; height: number } | null = null;
  if (file instanceof File && file.size > 0) {
    const up = await storeImageUpload(file);
    if ("error" in up) return { error: t("anatomy.admin.problem.imageType") };
    image = { imageFile: up.storedName, imageMime: up.mime, ...imageSize(await readUpload(up.storedName)) };
  }
  if (id) {
    const before = await db.anatomyDiagram.findUnique({ where: { id } });
    if (!before || before.pageId !== pageId) { if (image) await removeUpload(image.imageFile); return { error: t("anatomy.admin.notFound") }; }
    if (!isKnowledgeEditable(before.status)) { if (image) await removeUpload(image.imageFile); return { error: t("anatomy.admin.problem.notDraft") }; }
    if (!canEditItem(s.role, s.uid, before.authorId)) { if (image) await removeUpload(image.imageFile); return { error: t("adminCms.notYours") }; }
    await db.anatomyDiagram.update({ where: { id }, data: { ...data, ...(image ?? {}) } });
    if (image && before.imageFile) await removeUpload(before.imageFile);
    await audit(s, "ANATOMY_DIAGRAM_UPDATE", "AnatomyDiagram", id, { newImage: !!image, licence: data.licence });
  } else {
    const d = await db.anatomyDiagram.create({ data: { ...data, ...(image ?? {}), pageId, authorId: s.uid } });
    await audit(s, "ANATOMY_DIAGRAM_CREATE", "AnatomyDiagram", d.id, { pageId, licence: data.licence });
  }
  refresh(page.slug, page.kind);
  return { message: t("anatomy.admin.saved") };
}

/** Hotspots drawn in the editor (percent positions); malformed entries are dropped. Drafts only. */
export async function saveHotspots(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const d = await db.anatomyDiagram.findUnique({ where: { id: str(fd, "id") } });
  if (!d) return { error: t("anatomy.admin.notFound") };
  if (!isKnowledgeEditable(d.status)) return { error: t("anatomy.admin.problem.notDraft") };
  if (!canEditItem(s.role, s.uid, d.authorId)) return { error: t("adminCms.notYours") };
  const spots = parseHotspots(String(fd.get("hotspots") ?? "[]"));
  await db.anatomyDiagram.update({ where: { id: d.id }, data: { hotspots: JSON.stringify(spots) } });
  await audit(s, "ANATOMY_HOTSPOTS_UPDATE", "AnatomyDiagram", d.id, { count: spots.length });
  revalidatePath(`/admin/anatomy/${d.pageId}`);
  return { message: t("anatomy.admin.hotspotsSaved", { count: spots.length }) };
}
