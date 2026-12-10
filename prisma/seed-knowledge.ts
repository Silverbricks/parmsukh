import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { PrismaClient } from "@prisma/client";
import { sourceHash } from "../src/lib/content-fields";
import { nextReviewFrom } from "../src/lib/knowledge";
import type { SeedArticle, SeedFaq, SeedTranslation } from "./knowledge/types";
import { ARTICLES_PART1 } from "./knowledge/homoeopathy-en-part1";
import { ARTICLES_PART2, CATEGORIES, FAQS } from "./knowledge/homoeopathy-en-part2";

/**
 * Loads the Homoeopathy Knowledge Centre starter content. Idempotent: an item that already exists is never
 * changed, so edits made in Admin → Knowledge Centre survive every restart.
 *
 * - production (publish: false): articles and FAQs go to IN_REVIEW for a Content Reviewer; Hindi and Punjabi
 *   versions are saved as translation DRAFTS that a reviewer who reads the language must approve.
 * - demo and test databases (publish: true): everything is published so the pages can be seen and tested.
 */
export const SEED_AUTHOR = "PARMSUKH Content Team (AI-assisted draft)";

async function loadTranslation(file: string, name: string): Promise<Partial<SeedTranslation> | null> {
  const full = path.join(__dirname, "knowledge", file);
  if (!existsSync(full)) return null;
  const mod = await import(pathToFileURL(full).href);
  return (mod[name] ?? mod.default?.[name] ?? null) as Partial<SeedTranslation> | null;
}

function mergeTr(parts: (Partial<SeedTranslation> | null)[]): SeedTranslation {
  const out: SeedTranslation = { categories: {} as SeedTranslation["categories"], articles: {}, faqs: {} };
  for (const p of parts) {
    if (!p) continue;
    Object.assign(out.categories, p.categories ?? {});
    Object.assign(out.articles, p.articles ?? {});
    Object.assign(out.faqs, p.faqs ?? {});
  }
  return out;
}

export async function seedKnowledge(db: PrismaClient, opts: { publish: boolean; reviewerId?: string; reviewerName?: string }) {
  const now = new Date();
  const pub = opts.publish
    ? { status: "PUBLISHED", publishedAt: now, reviewedAt: now, reviewerId: opts.reviewerId ?? null, reviewerName: opts.reviewerName ?? "Demo Reviewer" }
    : { status: "IN_REVIEW" };

  const catIds = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await db.knowledgeCategory.upsert({ where: { slug: c.slug }, update: {}, create: { slug: c.slug, name: c.name, description: c.description, sort: c.sort } });
    catIds.set(c.slug, row.id);
  }

  const created = { articles: 0, faqs: 0, translations: 0 };
  const articles: SeedArticle[] = [...ARTICLES_PART1, ...ARTICLES_PART2];
  const articleRows: { id: string; slug: string; row: Record<string, unknown> }[] = [];
  for (const a of articles) {
    let row = await db.knowledgeArticle.findUnique({ where: { slug: a.slug } });
    if (!row) {
      row = await db.knowledgeArticle.create({
        data: {
          slug: a.slug, categoryId: catIds.get(a.category)!, title: a.title, summary: a.summary, body: a.body, seoTitle: a.seoTitle,
          seoDescription: a.seoDescription, references: a.references, related: a.related.join(","), sort: a.sort,
          authorName: SEED_AUTHOR, ...pub, ...(opts.publish ? { reviewDue: nextReviewFrom(now) } : {}),
        },
      });
      created.articles++;
    }
    articleRows.push({ id: row.id, slug: a.slug, row });
  }

  const faqRows: { id: string; sort: number; row: Record<string, unknown> }[] = [];
  for (const f of FAQS as SeedFaq[]) {
    const seedKey = `homoeopathy-faq-${f.sort}`;
    let row = await db.knowledgeFaq.findUnique({ where: { seedKey } });
    if (!row) {
      row = await db.knowledgeFaq.create({
        data: { seedKey, categoryId: catIds.get(f.category) ?? null, question: f.question, answer: f.answer, references: f.references, articleSlug: f.article ?? "", sort: f.sort, authorName: SEED_AUTHOR, ...pub },
      });
      created.faqs++;
    }
    faqRows.push({ id: row.id, sort: f.sort, row });
  }

  // Draft translations (never overwrite an existing translation, whatever its state).
  const langs: [string, SeedTranslation][] = [
    ["hi", mergeTr([await loadTranslation("homoeopathy-hi-part1.ts", "HI_PART1"), await loadTranslation("homoeopathy-hi-part2.ts", "HI_PART2")])],
    ["pa", mergeTr([await loadTranslation("homoeopathy-pa-part1.ts", "PA_PART1"), await loadTranslation("homoeopathy-pa-part2.ts", "PA_PART2")])],
  ];
  const cats = await db.knowledgeCategory.findMany({ where: { slug: { in: CATEGORIES.map((c) => c.slug) } } });
  for (const [locale, tr] of langs) {
    const put = async (entity: "article" | "faq" | "kcategory", entityId: string, english: Record<string, unknown>, fields: Record<string, string> | undefined) => {
      if (!fields) return;
      if (await db.contentTranslation.findUnique({ where: { entity_entityId_locale: { entity, entityId, locale } } })) return;
      const json = JSON.stringify(fields);
      await db.contentTranslation.create({
        data: {
          entity, entityId, locale, draft: json, draftAt: now, sourceHash: sourceHash(entity, english),
          ...(opts.publish ? { published: json, reviewedAt: now, reviewedById: opts.reviewerId ?? null } : {}),
        },
      });
      created.translations++;
    };
    for (const c of cats) await put("kcategory", c.id, c, tr.categories[c.slug as keyof SeedTranslation["categories"]]);
    for (const a of articleRows) await put("article", a.id, a.row, tr.articles[a.slug]);
    for (const f of faqRows) await put("faq", f.id, f.row, tr.faqs[f.sort]);
  }
  return created;
}
