/**
 * Men's Health scope change (owner decision, 15 Dec 2026: "we need only men's sexual related problems").
 * - 27 general, prostate/urinary, mental wellness and fitness pages → ARCHIVED (kept, restorable from Admin → Knowledge).
 * - FAQs that point at an archived page → ARCHIVED; FAQs left in a hidden group move to Sexual health.
 * - Groups mh-general, mh-lifestyle, mh-prostate-urinary, mh-mental → switched off.
 * - Three sexual-health pages move to Sexual health; kept pages lose links to archived pages.
 * Nothing is deleted. Each change is audited; a translation that was current stays current.
 *
 * Usage inside the app container (from /app): ./node_modules/.bin/tsx ops/content/2026-12-15-mens-sexual-scope.ts
 * (dry run), then APPLY=1 to write in one transaction.
 */
import { PrismaClient } from "@prisma/client";
import { sourceHash } from "../../src/lib/content-fields";
import { MENS_ARCHIVED, MENS_HIDDEN_CATEGORIES, MENS_MOVE_TO_SEXUAL, keepRelated, unlinkArchived } from "../../prisma/knowledge/mens-scope";

async function main() {
  const apply = process.env.APPLY === "1";
  const db = new PrismaClient();
  const NOTE = "Owner decision 15 Dec 2026: Men's Health covers sexual and related problems only; ops/content/2026-12-15-mens-sexual-scope.ts";
  type Tx = Pick<PrismaClient, "knowledgeArticle" | "knowledgeFaq" | "knowledgeCategory" | "contentTranslation" | "auditLog">;
  const plan: ((c: Tx) => Promise<unknown>)[] = [];
  const log = (role: string, action: string, entity: string, entityId: string, meta: object) =>
    plan.push((c) => c.auditLog.create({ data: { userId: null, role, action, entity, entityId, meta: JSON.stringify({ ...meta, note: NOTE }) } }));
  const counts = { archivedArticles: 0, archivedFaqs: 0, hiddenGroups: 0, editedArticles: 0, editedFaqs: 0, translationsKept: 0 };

  const cats = await db.knowledgeCategory.findMany({ where: { system: "MENS_HEALTH" } });
  const sexual = cats.find((c) => c.slug === "mh-sexual");
  if (!sexual) throw new Error("mh-sexual missing");
  const catSlug = new Map(cats.map((c) => [c.id, c.slug]));
  for (const c of cats) if (MENS_HIDDEN_CATEGORIES.has(c.slug) && c.active) {
    counts.hiddenGroups++; console.log(`hide group ${c.slug}`);
    plan.push((x) => x.knowledgeCategory.update({ where: { id: c.id }, data: { active: false } }));
    log("SYSTEM", "KNOWLEDGE_CATEGORY_UPDATED", "KnowledgeCategory", c.id, { slug: c.slug, active: false });
  }

  const keepHash = async (entity: "article" | "faq", before: Record<string, unknown> & { id: string }, after: Record<string, unknown>) => {
    for (const tr of await db.contentTranslation.findMany({ where: { entity, entityId: before.id } })) {
      if (tr.sourceHash === sourceHash(entity, before)) { counts.translationsKept++; plan.push((c) => c.contentTranslation.update({ where: { id: tr.id }, data: { sourceHash: sourceHash(entity, after) } })); }
    }
  };

  for (const a of await db.knowledgeArticle.findMany({ where: { system: "MENS_HEALTH" }, orderBy: { sort: "asc" } })) {
    if (MENS_ARCHIVED.has(a.slug)) {
      if (a.status === "ARCHIVED") continue;
      if (a.status === "PUBLISHED") throw new Error(`${a.slug} is published: stop and ask the owner`);
      counts.archivedArticles++; console.log(`archive ${a.slug} (${a.status})`);
      plan.push((c) => c.knowledgeArticle.update({ where: { id: a.id }, data: { status: "ARCHIVED" } }));
      log("SYSTEM", "KNOWLEDGE_ARTICLE_ARCHIVE", "KnowledgeArticle", a.id, { slug: a.slug, from: a.status, to: "ARCHIVED" });
      continue;
    }
    const body = unlinkArchived(a.body);
    const related = keepRelated(a.related.split(",").filter(Boolean)).join(",");
    const categoryId = MENS_MOVE_TO_SEXUAL.has(a.slug) ? sexual.id : a.categoryId;
    if (body === a.body && related === a.related && categoryId === a.categoryId) continue;
    const fields = [body !== a.body && "body", related !== a.related && "related", categoryId !== a.categoryId && "category"].filter(Boolean);
    counts.editedArticles++; console.log(`edit ${a.slug}: ${fields.join(", ")}${categoryId !== a.categoryId ? ` (${catSlug.get(a.categoryId)} → mh-sexual)` : ""}`);
    await keepHash("article", a, { ...a, body, related, categoryId });
    plan.push((c) => c.knowledgeArticle.update({ where: { id: a.id }, data: { body, related, categoryId, version: a.version + 1 } }));
    log("SYSTEM", "KNOWLEDGE_ARTICLE_UPDATED", "KnowledgeArticle", a.id, { slug: a.slug, fields, version: a.version + 1 });
  }

  for (const f of await db.knowledgeFaq.findMany({ where: { system: "MENS_HEALTH" }, orderBy: { sort: "asc" } })) {
    if (f.articleSlug && MENS_ARCHIVED.has(f.articleSlug)) {
      if (f.status === "ARCHIVED") continue;
      if (f.status === "PUBLISHED") throw new Error(`FAQ ${f.sort} is published: stop and ask the owner`);
      counts.archivedFaqs++; console.log(`archive FAQ ${f.sort}: ${f.question}`);
      plan.push((c) => c.knowledgeFaq.update({ where: { id: f.id }, data: { status: "ARCHIVED" } }));
      log("SYSTEM", "KNOWLEDGE_FAQ_ARCHIVE", "KnowledgeFaq", f.id, { sort: f.sort, from: f.status, to: "ARCHIVED" });
      continue;
    }
    const answer = unlinkArchived(f.answer);
    const categoryId = f.categoryId && MENS_HIDDEN_CATEGORIES.has(catSlug.get(f.categoryId) ?? "") ? sexual.id : f.categoryId;
    if (answer === f.answer && categoryId === f.categoryId) continue;
    const fields = [answer !== f.answer && "answer", categoryId !== f.categoryId && "category"].filter(Boolean);
    counts.editedFaqs++; console.log(`edit FAQ ${f.sort}: ${fields.join(", ")}`);
    await keepHash("faq", f, { ...f, answer, categoryId });
    plan.push((c) => c.knowledgeFaq.update({ where: { id: f.id }, data: { answer, categoryId, version: f.version + 1 } }));
    log("SYSTEM", "KNOWLEDGE_FAQ_UPDATED", "KnowledgeFaq", f.id, { sort: f.sort, fields, version: f.version + 1 });
  }

  const ui = await db.translationEntry.findMany({ where: { key: { in: ["mens.metaDescription", "mens.heroText", "mens.searchPlaceholder", "mens.faqMetaDescription"] } }, select: { locale: true, key: true } });
  console.log(`\nDatabase overrides of the page wording (update by hand if any): ${ui.length ? ui.map((u) => `${u.locale}:${u.key}`).join(", ") : "none"}`);
  console.log(JSON.stringify(counts));
  console.log(`${plan.length} writes. ${apply ? "APPLYING…" : "Dry run: nothing written (APPLY=1 to write)."}`);
  if (apply && plan.length) {
    await db.$transaction(async (tx) => { for (const p of plan) await p(tx); }, { timeout: 120_000 });
    console.log("Applied.");
  }
  await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
