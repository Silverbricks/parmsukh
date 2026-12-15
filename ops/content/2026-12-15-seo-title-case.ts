/**
 * Sentence case for article titles and SEO titles in every Knowledge Centre system (owner instruction "check and fix
 * all", 15 Dec 2026). Only letter case changes; wording, status and review state are untouched. A translation that was
 * current stays current (source hash recalculated).
 *
 * Usage inside the app container (from /app):  ./node_modules/.bin/tsx ops/content/2026-12-15-seo-title-case.ts
 * (dry run, prints every change), then APPLY=1 to write in one transaction with an audit entry per article.
 */
import { PrismaClient } from "@prisma/client";
import { sourceHash } from "../../src/lib/content-fields";
import { sentenceCase } from "./sentence-case";

async function main() {
  const apply = process.env.APPLY === "1";
  const db = new PrismaClient();
  const NOTE = "Owner-approved heading style correction (sentence case), 15 Dec 2026; ops/content/2026-12-15-seo-title-case.ts";
  type Tx = Pick<PrismaClient, "knowledgeArticle" | "contentTranslation" | "auditLog">;
  const plan: ((c: Tx) => Promise<unknown>)[] = [];
  let n = 0;
  for (const a of await db.knowledgeArticle.findMany({ orderBy: [{ system: "asc" }, { sort: "asc" }] })) {
    const title = sentenceCase(a.title), seoTitle = sentenceCase(a.seoTitle);
    if (title === a.title && seoTitle === a.seoTitle) continue;
    n++;
    console.log(`${a.system.slice(0, 6)} ${a.status.slice(0, 4)} ${a.slug}`);
    if (title !== a.title) console.log(`  title:    ${a.title}  =>  ${title}`);
    if (seoTitle !== a.seoTitle) console.log(`  seoTitle: ${a.seoTitle}  =>  ${seoTitle}`);
    const after = { ...a, title, seoTitle };
    for (const tr of await db.contentTranslation.findMany({ where: { entity: "article", entityId: a.id } })) {
      if (tr.sourceHash === sourceHash("article", a)) plan.push((c) => c.contentTranslation.update({ where: { id: tr.id }, data: { sourceHash: sourceHash("article", after) } }));
    }
    plan.push((c) => c.knowledgeArticle.update({ where: { id: a.id }, data: { title, seoTitle, version: a.version + 1 } }));
    plan.push((c) => c.auditLog.create({ data: { userId: null, role: "SYSTEM", action: "KNOWLEDGE_ARTICLE_UPDATED", entity: "KnowledgeArticle", entityId: a.id, meta: JSON.stringify({ slug: a.slug, fields: [title !== a.title && "title", seoTitle !== a.seoTitle && "seoTitle"].filter(Boolean), version: a.version + 1, note: NOTE }) } }));
  }
  console.log(`\n${n} articles, ${plan.length} writes. ${apply ? "APPLYING…" : "Dry run: nothing written (APPLY=1 to write)."}`);
  if (apply && plan.length) {
    await db.$transaction(async (tx) => { for (const p of plan) await p(tx); }, { timeout: 120_000 });
    console.log("Applied.");
  }
  await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
