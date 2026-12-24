"use server";
import { notifyReview } from "@/lib/review-notify";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can, canEditItem } from "@/lib/rbac";
import { str } from "@/lib/format";
import { getT } from "@/i18n/server";
import { SH_FIXED, shArticleProblems, shTopic } from "@/lib/sexual-health";
import { KNOWLEDGE_ACTIONS, MAX_BODY, articleProblems, isKnowledgeEditable, knowledgeActionProblem, needsEditorialReview, nextReviewFrom, type KnowledgeAction } from "@/lib/knowledge";
import { freeSlug, normaliseBlogTags, slugFromTitle } from "@/lib/blog";
import type { FormState } from "./auth";
import { KNOWLEDGE_SYSTEM_KEYS, RESERVED_SLUGS, articleHref, isKnowledgeSystem, knowledgeHref, splitBodyParts, systemSections, usesBodyParts } from "@/lib/knowledge-systems";
import { recordUrlChange } from "@/lib/redirects";
import { slugTaken } from "@/lib/url-addresses";
import { saveRevision } from "@/lib/revisions";
import { parseRevision, type RevisionEntity } from "@/lib/revision-fields";

/**
 * Admin → Knowledge Centre. Articles and FAQs follow the medical-content rules: only drafts are edited, a reviewer
 * who is not the author approves, and every change is audited. Whoever edits a draft becomes its author, so the
 * same person can never write and approve the same text.
 */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function revalidateKnowledge(system: string, slug?: string) {
  const base = knowledgeHref(system);
  revalidatePath(base);
  revalidatePath(`${base}/faq`);
  if (system === "HOMOEOPATHY") revalidatePath("/treatments/homoeopathy");
  // An article lives at one of these, depending on its system and category (URL SRS).
  if (slug) for (const p of [`/knowledge/${slug}`, `/knowledge/exercises/${slug}`, `/health-library/${slug}`, `/blogs/${slug}`]) revalidatePath(p);
}

/**
 * An article's address depends on its category (Men's Health lifestyle vs conditions, Physiotherapy exercises), so
 * moving an article or a category can change addresses (URL SRS). Published pages keep their old address as a 301.
 */
async function articlePaths(where: { id?: string; categoryId?: string }) {
  const rows = await db.knowledgeArticle.findMany({ where, select: { id: true, slug: true, system: true, publishedAt: true, category: { select: { slug: true, section: true } } } });
  return new Map(rows.map((a) => [a.id, { path: articleHref(a.system, a), everPublic: !!a.publishedAt }]));
}
async function recordMoves(before: Awaited<ReturnType<typeof articlePaths>>, after: Awaited<ReturnType<typeof articlePaths>>, by: { uid: string; name: string }) {
  for (const [id, b] of before) {
    const a = after.get(id);
    if (a && b.everPublic && a.path !== b.path) await recordUrlChange("KnowledgeArticle", id, b.path, a.path, by);
  }
}

function parsePublishAt(v: string): Date | null {
  if (!v) return null;
  // <input type="datetime-local"> sends "2026-12-20T10:30" in the admin's India time.
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)) return null;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function editorName(uid: string) {
  return (await db.user.findUnique({ where: { id: uid }, select: { name: true } }))?.name ?? "";
}

export async function saveArticle(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id");
  const data = {
    title: str(fd, "title").slice(0, 160), summary: str(fd, "summary").slice(0, 600), body: String(fd.get("body") ?? "").replace(/\r\n/g, "\n").trim().slice(0, MAX_BODY + 1),
    seoTitle: str(fd, "seoTitle").slice(0, 120), seoDescription: str(fd, "seoDescription").slice(0, 300), references: String(fd.get("references") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 6000),
    imageAlt: str(fd, "imageAlt").slice(0, 200), facts: String(fd.get("facts") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 2000), related: fd.getAll("related").map(String).filter((x) => SLUG.test(x)).slice(0, 8).join(","),
    sort: Math.max(0, Math.min(999, Math.round(Number(str(fd, "sort")) || 0))), publishAt: parsePublishAt(str(fd, "publishAt")),
    // P5 Blogs: tags, the public correction note (reviewed with the text) and the internal AI-assisted flag.
    tags: normaliseBlogTags(str(fd, "tags")), correctionNote: str(fd, "correctionNote").slice(0, 600), aiAssisted: fd.get("aiAssisted") === "on",
  };
  const categoryId = str(fd, "categoryId");
  const category = categoryId ? await db.knowledgeCategory.findUnique({ where: { id: categoryId } }) : null;
  if (!category) return { error: t("adminKnowledge.categoryRequired") };
  // Main picture: a media library asset (or none). Without its own description it uses the library's.
  const imageId = str(fd, "imageName");
  const media = imageId ? await db.mediaAsset.findUnique({ where: { id: imageId }, select: { id: true, alt: true } }) : null;
  if (imageId && !media) return { error: t("adminKnowledge.imageMissing") };
  const imageFields = { imageName: media?.id ?? null, imageAlt: media ? data.imageAlt || media.alt : data.imageAlt };
  // An article belongs to its category's system (Homoeopathy, Natural Wellness, …).
  const system = category.system;
  // Sexual Health: alternative names, SEO and social fields, and extra topics (the primary topic is never an extra).
  const sexual = system === "SEXUAL_HEALTH";
  const shData = sexual ? {
    aliases: str(fd, "aliases").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 20).join(", ").slice(0, 600),
    focusKeyword: str(fd, "focusKeyword").slice(0, 100), keywords: str(fd, "keywords").slice(0, 400),
    ogTitle: str(fd, "ogTitle").slice(0, 120), ogDescription: str(fd, "ogDescription").slice(0, 300), noindex: fd.get("noindex") === "on",
  } : {};
  const extraIds = sexual ? (await db.knowledgeCategory.findMany({ where: { system, id: { in: fd.getAll("extraCategories").map(String).filter((x) => x !== categoryId) } }, select: { id: true } })).map((c) => c.id) : [];
  const setExtras = async (articleId: string) => { if (!sexual) return; await db.knowledgeArticleCategory.deleteMany({ where: { articleId } }); if (extraIds.length) await db.knowledgeArticleCategory.createMany({ data: extraIds.map((categoryId) => ({ articleId, categoryId })) }); };
  if (!data.title || !data.summary || !data.body) return { error: t("adminKnowledge.required") };
  const author = { authorId: s.uid, authorName: await editorName(s.uid) };
  const problems = articleProblems(data, { forPublish: true });
  const msg = problems.length ? t("adminKnowledge.savedBut", { problem: t.label("adminKnowledge.problem", problems[0], problems[0]) }) : t("adminKnowledge.saved");
  if (id) {
    const a = await db.knowledgeArticle.findUnique({ where: { id } });
    if (!a) return { error: t("adminKnowledge.notFound") };
    if (!isKnowledgeEditable(a.status)) return { error: t("adminKnowledge.onlyDrafts") };
    if (!canEditItem(s.role, s.uid, a.authorId)) return { error: t("adminCms.notYours") };
    const before = await articlePaths({ id });
    await saveRevision("KnowledgeArticle", a, s);
    const r = await db.knowledgeArticle.updateMany({ where: { id, status: a.status, updatedAt: a.updatedAt }, data: { ...data, ...shData, ...imageFields, categoryId, system, ...author } });
    if (!r.count) return { error: t("adminKnowledge.changed") };
    await setExtras(id);
    await recordMoves(before, await articlePaths({ id }), s);
    await audit(s, "KNOWLEDGE_ARTICLE_UPDATED", "KnowledgeArticle", id);
    revalidatePath(`/admin/knowledge/${id}`);
    return { message: msg };
  }
  // Without a web address one is made from the title; a made-up one never takes an address already in use ("-2", "-3", …).
  const given = str(fd, "slug").toLowerCase();
  const slug = given || (await freeSlug(slugFromTitle(data.title), (x) => slugTaken("KnowledgeArticle", x))) || "";
  if (!SLUG.test(slug) || slug.length > 80 || RESERVED_SLUGS.has(slug)) return { error: t("adminKnowledge.slugBad") };
  if (await slugTaken("KnowledgeArticle", slug)) return { error: t("adminKnowledge.slugTaken") };
  const a = await db.knowledgeArticle.create({ data: { ...data, ...shData, ...imageFields, slug, categoryId, system, ...author } });
  await setExtras(a.id);
  await audit(s, "KNOWLEDGE_ARTICLE_CREATED", "KnowledgeArticle", a.id, { slug });
  redirect(`/admin/knowledge/${a.id}`);
}

async function transition(kind: "article" | "faq", fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id"), action = str(fd, "action") as KnowledgeAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in KNOWLEDGE_ACTIONS)) return { error: t("adminKnowledge.problem.unknownAction") };
  const item = kind === "article"
    ? await db.knowledgeArticle.findUnique({ where: { id } })
    : await db.knowledgeFaq.findUnique({ where: { id } });
  if (!item) return { error: t("adminKnowledge.notFound") };
  const err = knowledgeActionProblem(action, item, { uid: s.uid, can: (p) => can(s.role, p) });
  if (err) {
    // Refused attempts are kept too (who, what, why), so attempts to skip a review are visible in the audit log.
    await audit(s, `KNOWLEDGE_${kind.toUpperCase()}_REFUSED`, kind === "article" ? "KnowledgeArticle" : "KnowledgeFaq", id, { action, status: item.status, reason: err });
    return { error: t.label("adminKnowledge.problem", err, err) };
  }
  if (action === "REJECT" && !note) return { error: t("adminKnowledge.giveReason") };
  const editorial = kind === "article" && needsEditorialReview(item.system);
  // Withdrawing a live blog post (P5 correction and withdrawal process) needs a reason; it is shown on the post's page.
  const withdrawing = editorial && action === "ARCHIVE" && item.status === "PUBLISHED";
  if (withdrawing && !note) return { error: t("adminKnowledge.giveWithdrawReason") };
  if ((action === "SUBMIT" || action === "APPROVE" || action === "PUBLISH") && kind === "article") {
    const problems = articleProblems(item as Parameters<typeof articleProblems>[0], { forPublish: true });
    if (problems.length) return { error: t.label("adminKnowledge.problem", problems[0], problems[0]) };
  }
  // Sexual Health pages must meet the medical template (sections, FAQs, references, safety boxes) before approval or publication.
  if ((action === "APPROVE" || action === "PUBLISH") && kind === "article" && item.system === "SEXUAL_HEALTH") {
    const sh = shArticleProblems({ ...(item as Parameters<typeof shArticleProblems>[0]), category: await db.knowledgeCategory.findUnique({ where: { id: (item as { categoryId: string }).categoryId }, select: { slug: true } }) });
    if (sh.length) return { error: t("adminKnowledge.shTemplateBlocked", { problem: sh[0] }) };
  }
  const now = new Date();
  const to = KNOWLEDGE_ACTIONS[action].to;
  const data: Record<string, unknown> = { status: to };
  const clearEditorial = editorial ? { editorialById: null, editorialByName: "", editorialAt: null } : {};
  if (action === "SUBMIT") Object.assign(data, { reviewNote: "", ...clearEditorial });
  if (action === "EDITORIAL") Object.assign(data, { editorialById: s.uid, editorialByName: await editorName(s.uid), editorialAt: now, reviewNote: note });
  if (action === "APPROVE") Object.assign(data, { reviewerId: s.uid, reviewerName: await editorName(s.uid), reviewedAt: now, reviewNote: note });
  if (action === "PUBLISH") {
    // A blog post keeps its first publication date; publishing it again records the update (shown as "Updated").
    const first = editorial && item.publishedAt ? item.publishedAt : now;
    Object.assign(data, { publishedAt: first, ...(kind === "article" ? { reviewDue: nextReviewFrom(now) } : {}), ...(editorial ? { modifiedAt: first === now ? null : now, withdrawnNote: "", withdrawnAt: null } : {}) });
  }
  if (action === "REJECT") Object.assign(data, { reviewNote: note, reviewerId: s.uid });
  if (action === "REVISE") Object.assign(data, { version: { increment: 1 }, reviewerId: null, reviewerName: "", reviewedAt: null, ...clearEditorial });
  if (withdrawing) Object.assign(data, { withdrawnNote: note, withdrawnAt: now, featured: false });
  const where = { id, status: item.status, updatedAt: item.updatedAt };
  const r = kind === "article" ? await db.knowledgeArticle.updateMany({ where, data }) : await db.knowledgeFaq.updateMany({ where, data });
  if (!r.count) return { error: t("adminKnowledge.changed") };
  await audit(s, `KNOWLEDGE_${kind.toUpperCase()}_${action}`, kind === "article" ? "KnowledgeArticle" : "KnowledgeFaq", id, { from: item.status, to, ...(note ? { note } : {}) });
  await notifyReview(action, { title: "title" in item ? item.title : item.question, authorId: item.authorId }, { uid: s.uid, name: s.name }, { editorial });
  revalidatePath(kind === "article" ? `/admin/knowledge/${id}` : `/admin/knowledge/faqs/${id}`);
  revalidateKnowledge(item.system, "slug" in item ? item.slug : undefined);
  if (item.system === "BLOG") revalidatePath("/", "layout"); // the footer's Blog link appears with the first published post
  return { message: t("adminKnowledge.done", { action: t(`adminKnowledge.action.${action}`) }) };
}

export async function articleTransition(_: FormState, fd: FormData) { return transition("article", fd); }
export async function faqTransition(_: FormState, fd: FormData) { return transition("faq", fd); }

/**
 * Addendum AD phase 6: bulk actions on articles. Each one goes through exactly the same checks as its own button
 * (transition above: permissions, author rules, required fields, the guarded update and its audit entry), so nothing is
 * skipped. Approval is never offered in bulk: the clinical sign-off is always given article by article.
 */
const BULK_ARTICLE_ACTIONS = ["SUBMIT", "PUBLISH", "ARCHIVE", "RESTORE"] as const;
export async function bulkArticleTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const action = str(fd, "bulkAction");
  const ids = [...new Set(fd.getAll("ids").map(String))].filter((x) => /^c[a-z0-9]{20,32}$/.test(x)).slice(0, 50);
  if (!(BULK_ARTICLE_ACTIONS as readonly string[]).includes(action)) return { error: t("adminKnowledge.bulk.chooseAction") };
  if (!ids.length) return { error: t("adminKnowledge.bulk.chooseItems") };
  let done = 0;
  const refused: string[] = [];
  for (const id of ids) {
    const one = new FormData();
    one.set("id", id); one.set("action", action);
    const r = await transition("article", one);
    if (r && "error" in r && r.error) refused.push(r.error); else done++;
  }
  await audit(s, "KNOWLEDGE_BULK_ACTION", "KnowledgeArticle", undefined, { action, chosen: ids.length, done, refused: refused.length });
  const msg = t("adminKnowledge.bulk.result", { done, refused: refused.length });
  return refused.length ? { error: `${msg} ${[...new Set(refused)].slice(0, 3).join(" ")}` } : { message: msg };
}

export async function saveFaq(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id");
  const categoryId = str(fd, "categoryId") || null;
  const category = categoryId ? await db.knowledgeCategory.findUnique({ where: { id: categoryId } }) : null;
  if (categoryId && !category) return { error: t("adminKnowledge.categoryRequired") };
  const formSystem = str(fd, "system");
  const system = category?.system ?? (isKnowledgeSystem(formSystem) ? formSystem : "HOMOEOPATHY");
  const data = {
    question: str(fd, "question").slice(0, 300), answer: String(fd.get("answer") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 4000),
    references: String(fd.get("references") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 3000), articleSlug: SLUG.test(str(fd, "articleSlug")) ? str(fd, "articleSlug") : "",
    sort: Math.max(0, Math.min(999, Math.round(Number(str(fd, "sort")) || 0))), categoryId, system,
  };
  if (!data.question || !data.answer) return { error: t("adminKnowledge.faqRequired") };
  const author = { authorId: s.uid, authorName: await editorName(s.uid) };
  if (id) {
    const f = await db.knowledgeFaq.findUnique({ where: { id } });
    if (!f) return { error: t("adminKnowledge.notFound") };
    if (!isKnowledgeEditable(f.status)) return { error: t("adminKnowledge.onlyDrafts") };
    if (!canEditItem(s.role, s.uid, f.authorId)) return { error: t("adminCms.notYours") };
    await saveRevision("KnowledgeFaq", f, s);
    await db.knowledgeFaq.update({ where: { id }, data: { ...data, ...author } });
    await audit(s, "KNOWLEDGE_FAQ_UPDATED", "KnowledgeFaq", id);
    revalidatePath(`/admin/knowledge/faqs/${id}`);
    return { message: t("adminKnowledge.saved") };
  }
  const f = await db.knowledgeFaq.create({ data: { ...data, ...author } });
  await audit(s, "KNOWLEDGE_FAQ_CREATED", "KnowledgeFaq", f.id);
  redirect(`/admin/knowledge/faqs/${f.id}`);
}

/** Categories are labels, not medical content, but they change the live site at once: site:manage (CMS Phase 0). */
export async function saveKnowledgeCategory(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const id = str(fd, "id");
  const data = { name: str(fd, "name").slice(0, 80), description: str(fd, "description").slice(0, 300), sort: Math.round(Number(str(fd, "sort")) || 0), active: fd.get("active") === "on" };
  // Sexual Health topic pages have their own search title and description (SRS SEO rules).
  const seo = (system: string) => (system === "SEXUAL_HEALTH" ? { seoTitle: str(fd, "seoTitle").slice(0, 120), seoDescription: str(fd, "seoDescription").slice(0, 300) } : {});
  if (!data.name) return { error: t("adminKnowledge.required") };
  // Physiotherapy places each category in a section (conditions, exercises, …) and on parts of the body explorer.
  const placement = (system: string) => {
    const section = str(fd, "section");
    return { section: systemSections(system).includes(section) ? section : "", bodyParts: usesBodyParts(system) ? splitBodyParts(fd.getAll("bodyParts").map(String).join(",")).join(",") : "" };
  };
  if (id) {
    const cur = await db.knowledgeCategory.findUnique({ where: { id }, select: { system: true, active: true } });
    if (!cur) return { error: t("adminKnowledge.categoryRequired") };
    // Blog categories used by live posts stay on: hiding one would take those posts off the site without review (P5).
    if (cur.system === "BLOG" && cur.active && !data.active && (await db.knowledgeArticle.count({ where: { categoryId: id, status: "PUBLISHED" } })))
      return { error: t("adminKnowledge.categoryInUse") };
    const before = await articlePaths({ categoryId: id });
    await db.knowledgeCategory.update({ where: { id }, data: { ...data, ...seo(cur.system), ...(systemSections(cur.system).length ? placement(cur.system) : {}) } });
    await recordMoves(before, await articlePaths({ categoryId: id }), s);
    await audit(s, "KNOWLEDGE_CATEGORY_UPDATED", "KnowledgeCategory", id, { active: data.active });
  } else {
    const slug = str(fd, "slug").toLowerCase();
    const system = str(fd, "system");
    if (!SLUG.test(slug)) return { error: t("adminKnowledge.slugBad") };
    if (!isKnowledgeSystem(system)) return { error: t("adminKnowledge.systemRequired") };
    // A Sexual Health topic lives at /sexual-health/{topic}: its slug starts sh- and never takes a fixed page's address.
    if (system === "SEXUAL_HEALTH" && (!slug.startsWith("sh-") || (SH_FIXED as readonly string[]).includes(shTopic(slug)))) return { error: t("adminKnowledge.shSlugBad") };
    if (await db.knowledgeCategory.findUnique({ where: { slug } })) return { error: t("adminKnowledge.slugTaken") };
    const c = await db.knowledgeCategory.create({ data: { ...data, ...seo(system), ...placement(system), slug, system } });
    await audit(s, "KNOWLEDGE_CATEGORY_CREATED", "KnowledgeCategory", c.id);
  }
  revalidatePath("/admin/knowledge/categories");
  for (const sys of KNOWLEDGE_SYSTEM_KEYS) revalidateKnowledge(sys);
  return { message: t("adminKnowledge.categorySaved") };
}

/**
 * Restore a previous version (CMS Phase 0). Same rule as editing: only drafts and items sent back for changes, so
 * reviewed text never changes unseen; the restored text goes through review again. The current text is kept first.
 */
export async function restoreRevision(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const rev = await db.contentRevision.findUnique({ where: { id: str(fd, "revisionId") } });
  if (!rev || (rev.entity !== "KnowledgeArticle" && rev.entity !== "KnowledgeFaq")) return { error: t("adminCms.rev.notFound") };
  const entity = rev.entity as RevisionEntity;
  const data = parseRevision(entity, rev.data);
  const author = { authorId: s.uid, authorName: await editorName(s.uid) };
  const item = entity === "KnowledgeArticle"
    ? await db.knowledgeArticle.findUnique({ where: { id: rev.entityId } })
    : await db.knowledgeFaq.findUnique({ where: { id: rev.entityId } });
  if (!item) return { error: t("adminKnowledge.notFound") };
  if (!isKnowledgeEditable(item.status)) return { error: t("adminCms.rev.onlyDrafts") };
  if (!canEditItem(s.role, s.uid, item.authorId)) return { error: t("adminCms.notYours") };
  await saveRevision(entity, item, s, "RESTORE", rev.id);
  const where = { id: item.id, status: item.status, updatedAt: item.updatedAt };
  const r = entity === "KnowledgeArticle"
    ? await db.knowledgeArticle.updateMany({ where, data: { ...data, sort: Number(data.sort) || 0, ...author } })
    : await db.knowledgeFaq.updateMany({ where, data: { ...data, sort: Number(data.sort) || 0, ...author } });
  if (!r.count) return { error: t("adminKnowledge.changed") };
  await audit(s, entity === "KnowledgeArticle" ? "KNOWLEDGE_ARTICLE_REVISION_RESTORED" : "KNOWLEDGE_FAQ_REVISION_RESTORED", entity, item.id, { revisionId: rev.id, savedAt: rev.createdAt.toISOString(), version: rev.version });
  const path = entity === "KnowledgeArticle" ? `/admin/knowledge/${item.id}` : `/admin/knowledge/faqs/${item.id}`;
  revalidatePath(path);
  // Reload so the editor shows the restored text; the notice survives the reload.
  redirect(`${path}?restored=1`);
}

/**
 * Delete a category (P5, owner decision 18 Dec 2026), only when nothing uses it: no article in any state (published,
 * draft, archived or withdrawn) and no FAQ. Otherwise move them first; existing content is never deleted with it.
 */
export async function deleteKnowledgeCategory(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const t = await getT();
  const id = str(fd, "id");
  if (fd.get("confirm") !== "on") return { error: t("adminKnowledge.confirmDelete") };
  const c = await db.knowledgeCategory.findUnique({ where: { id }, select: { id: true, slug: true, system: true, name: true } });
  if (!c) return { error: t("adminKnowledge.categoryRequired") };
  const [articles, faqs] = await Promise.all([db.knowledgeArticle.count({ where: { categoryId: id } }), db.knowledgeFaq.count({ where: { categoryId: id } })]);
  if (articles || faqs) return { error: t("adminKnowledge.categoryNotEmpty", { articles, faqs }) };
  await db.$transaction([
    db.contentTranslation.deleteMany({ where: { entity: "kcategory", entityId: id } }),
    db.knowledgeCategory.delete({ where: { id } }),
  ]);
  await audit(s, "KNOWLEDGE_CATEGORY_DELETED", "KnowledgeCategory", id, { slug: c.slug, system: c.system, name: c.name });
  revalidatePath("/admin/knowledge/categories");
  revalidateKnowledge(c.system);
  return { message: t("adminKnowledge.categoryDeleted") };
}

/** Feature a live blog post on /blogs, or stop featuring it (placement only; the text is not changed). */
export async function setArticleFeatured(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:publish");
  const t = await getT();
  const id = str(fd, "id"), on = str(fd, "featured") === "1";
  const a = await db.knowledgeArticle.findUnique({ where: { id }, select: { id: true, system: true, status: true, slug: true } });
  if (!a || a.system !== "BLOG") return { error: t("adminKnowledge.notFound") };
  if (on && a.status !== "PUBLISHED") return { error: t("adminKnowledge.featureLiveOnly") };
  await db.$executeRaw`UPDATE "KnowledgeArticle" SET "featured" = ${on} WHERE "id" = ${id}`;
  await audit(s, on ? "BLOG_FEATURED" : "BLOG_UNFEATURED", "KnowledgeArticle", id);
  revalidatePath(`/admin/knowledge/${id}`);
  revalidateKnowledge("BLOG", a.slug);
  return { message: t(on ? "adminKnowledge.featuredOn" : "adminKnowledge.featuredOff") };
}
