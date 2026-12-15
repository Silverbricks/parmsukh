/**
 * Loads the first English Ayurveda drafts (prisma/knowledge/ayurveda-en.ts) into an existing database as IN_REVIEW
 * (owner instruction 15 Dec 2026). Only these articles: nothing else is created or changed, an article whose slug
 * already exists is skipped (never overwritten), and nothing is published. A qualified Ayurveda reviewer approves each
 * one in Admin → Knowledge Centre; Hindi and Punjabi versions follow after clinical approval.
 *
 * Usage inside the app container (from /app):  ./node_modules/.bin/tsx ops/content/2026-12-15-load-ayurveda.ts
 * (dry run), then APPLY=1 to write. Each created article gets a KNOWLEDGE_ARTICLE_CREATED audit entry.
 */
import { PrismaClient } from "@prisma/client";
import { AYURVEDA_ARTICLES } from "../../prisma/knowledge/ayurveda-en";
import { SEED_AUTHOR } from "../../prisma/seed-knowledge";
import { articleProblems } from "../../src/lib/knowledge";

async function main() {
  const apply = process.env.APPLY === "1";
  const db = new PrismaClient();
  const cats = new Map((await db.knowledgeCategory.findMany({ where: { system: "AYURVEDA" } })).map((c) => [c.slug, c]));
  const todo: { a: (typeof AYURVEDA_ARTICLES)[number]; cat: { id: string; name: string } }[] = [];
  for (const a of AYURVEDA_ARTICLES) {
    const problems = articleProblems(a, { forPublish: true });
    if (problems.length) throw new Error(`${a.slug}: ${problems.join(", ")}`);
    const cat = cats.get(a.category);
    if (!cat) throw new Error(`${a.slug}: category ${a.category} missing`);
    const existing = await db.knowledgeArticle.findUnique({ where: { slug: a.slug } });
    if (existing) { console.log(`skip ${a.slug}: exists (${existing.system}, ${existing.status})`); continue; }
    console.log(`create ${a.slug} in "${cat.name}" as IN_REVIEW`);
    todo.push({ a, cat });
  }
  console.log(`${todo.length} to create. ${apply ? "APPLYING…" : "Dry run: nothing written (APPLY=1 to write)."}`);
  if (apply && todo.length) {
    await db.$transaction(async (tx) => {
      for (const { a, cat } of todo) {
        const row = await tx.knowledgeArticle.create({
          data: {
            slug: a.slug, system: "AYURVEDA", categoryId: cat.id, title: a.title, summary: a.summary, body: a.body, seoTitle: a.seoTitle,
            seoDescription: a.seoDescription, references: a.references, related: a.related.join(","), sort: a.sort, facts: a.facts ?? "",
            authorName: SEED_AUTHOR, status: "IN_REVIEW",
          },
        });
        await tx.auditLog.create({ data: { userId: null, role: "SYSTEM", action: "KNOWLEDGE_ARTICLE_CREATED", entity: "KnowledgeArticle", entityId: row.id, meta: JSON.stringify({ slug: a.slug, status: "IN_REVIEW", note: "Ayurveda first English draft (owner instruction 15 Dec 2026), loaded by ops/content/2026-12-15-load-ayurveda.ts for clinical review" }) } });
      }
    }, { timeout: 60_000 });
    console.log("Applied.");
  }
  await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
