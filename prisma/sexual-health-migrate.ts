/**
 * Moves the Men's Health pages into Sexual Health & Reproductive Wellness (owner decision 20 Dec 2026) and keeps the
 * module's untouched drafts up to date. Runs at every container start after the knowledge seed; idempotent.
 *
 * - A Men's Health article in the catalogue becomes a Sexual Health article: system, primary category, other
 *   categories and alternative names from the catalogue. Its status, review history, author and views are kept.
 *   Its old addresses answer with a 301 (src/lib/url-map.ts, src/lib/redirects.ts).
 * - Men's Health FAQs (not archived) move to the Sexual Health FAQ page, keeping their status.
 * - Text is replaced by the new SRS-template draft only while the article is an untouched seeded draft: written by
 *   the content team (seed author), In review, and no signed-in person has ever acted on it (audit log). Anything a
 *   person has worked on is never overwritten.
 * - The two archived pages the SRS lists again (prostatitis, enlarged prostate) return to the review queue, rewritten,
 *   only when their new draft exists and nobody has worked on them.
 * - Men's Health categories left with no visible articles are switched off (never deleted).
 * Nothing is published: every change keeps or sets a review status.
 */
import type { PrismaClient } from "@prisma/client";
import { SH_PAGES } from "./knowledge/sexual-catalogue";
import { loadShContent } from "./knowledge/sexual-content";
import { SEED_AUTHOR } from "./seed-knowledge";

export async function migrateSexualHealth(db: PrismaClient) {
  const out = { moved: 0, refreshed: 0, restored: 0, faqs: 0, extras: 0, categoriesOff: 0 };
  const cats = new Map((await db.knowledgeCategory.findMany({ where: { system: "SEXUAL_HEALTH" }, select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  if (cats.size === 0) return out; // the seed creates the categories first
  const drafts = new Map((await loadShContent()).map(({ article }) => [article.slug, article]));

  for (const pg of SH_PAGES) {
    const row = await db.knowledgeArticle.findUnique({ where: { slug: pg.slug } });
    if (!row || !["MENS_HEALTH", "SEXUAL_HEALTH"].includes(row.system)) continue;
    const primary = cats.get(pg.primary);
    if (!primary) continue;
    // Untouched: a seeded draft nobody has acted on. Scripted maintenance (logged without a user) does not count; any
    // action by a signed-in person (edit, review, send back, archive, restore) does.
    const untouched = row.authorName === SEED_AUTHOR && !row.reviewerId && !row.editorialById && !row.reviewNote && !row.publishedAt && !row.authorId
      && (await db.auditLog.count({ where: { entityId: row.id, userId: { not: null } } })) === 0;
    const d = drafts.get(pg.slug);
    const data: Record<string, unknown> = {};
    if (row.system === "MENS_HEALTH") {
      if (row.status === "ARCHIVED" && !(pg.restore && untouched && d)) continue; // archived stays archived unless restored below
      Object.assign(data, { system: "SEXUAL_HEALTH", categoryId: primary, aliases: pg.aliases.join("\n") });
      out.moved++;
    }
    if (pg.restore && row.status === "ARCHIVED" && untouched && d) { data.status = "IN_REVIEW"; out.restored++; }
    const reviewable = row.status === "IN_REVIEW" || data.status === "IN_REVIEW";
    if (d && untouched && reviewable && (row.body !== d.body || row.references !== d.references || row.summary !== d.summary)) {
      Object.assign(data, {
        title: pg.title, summary: d.summary, body: d.body, references: d.references, seoTitle: d.seoTitle, seoDescription: d.seoDescription,
        facts: d.facts ?? "", related: d.related.join(","), aliases: pg.aliases.join("\n"),
      });
      out.refreshed++;
    }
    const moving = row.system === "MENS_HEALTH";
    if (Object.keys(data).length) await db.knowledgeArticle.update({ where: { id: row.id }, data });
    // Other categories: the catalogue's are added when a page moves in or while nobody has worked on it. Once a person
    // has edited the page, its topics are theirs: a topic they removed is not put back at the next start.
    if (moving || untouched) for (const c of pg.also) {
      const categoryId = cats.get(c);
      if (!categoryId) continue;
      const r = await db.knowledgeArticleCategory.upsert({ where: { articleId_categoryId: { articleId: row.id, categoryId } }, update: {}, create: { articleId: row.id, categoryId } });
      if (r) out.extras++;
    }
  }

  const mensCat = cats.get("sh-mens-health");
  if (mensCat) {
    const f = await db.knowledgeFaq.updateMany({ where: { system: "MENS_HEALTH", status: { not: "ARCHIVED" } }, data: { system: "SEXUAL_HEALTH", categoryId: mensCat } });
    out.faqs = f.count;
  }
  for (const c of await db.knowledgeCategory.findMany({ where: { system: "MENS_HEALTH", active: true }, select: { id: true } })) {
    const left = await db.knowledgeArticle.count({ where: { categoryId: c.id, status: { not: "ARCHIVED" } } });
    if (left === 0) { await db.knowledgeCategory.update({ where: { id: c.id }, data: { active: false } }); out.categoriesOff++; }
  }
  return out;
}
