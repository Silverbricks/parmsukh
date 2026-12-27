import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { PrismaClient } from "@prisma/client";
import { sourceHash } from "../src/lib/content-fields";
import { nextReviewFrom } from "../src/lib/knowledge";
import type { SeedArticle, SeedCategory, SeedFaq, SeedTranslation } from "./knowledge/types";
import { ARTICLES_PART1 } from "./knowledge/homoeopathy-en-part1";
import { ARTICLES_PART2, CATEGORIES, FAQS } from "./knowledge/homoeopathy-en-part2";
import { PHYSIO_CATEGORIES, PHYSIO_CATEGORIES_HI, PHYSIO_CATEGORIES_PA } from "./knowledge/physio-categories";
import { MENS_ARCHIVED } from "./knowledge/mens-scope";
import { SH_PAGES } from "./knowledge/sexual-catalogue";
import { SH_CATEGORY_LIST, SH_CATEGORIES_HI, SH_CATEGORIES_PA } from "./knowledge/sexual-categories";
import { loadShContent } from "./knowledge/sexual-content";
import { LIFESTYLE_CATEGORIES, LIFESTYLE_CATEGORIES_HI, LIFESTYLE_CATEGORIES_PA } from "./knowledge/lifestyle-categories";
import { WELLNESS_CATEGORIES, WELLNESS_CATEGORIES_HI, WELLNESS_CATEGORIES_PA } from "./knowledge/wellness-categories";
import { AYURVEDA_CATEGORIES, AYURVEDA_CATEGORIES_HI, AYURVEDA_CATEGORIES_PA } from "./knowledge/ayurveda-categories";
import { BLOG_CATEGORIES, BLOG_CATEGORIES_HI, BLOG_CATEGORIES_PA } from "./knowledge/blog-categories";
import { NEWS_CATEGORIES, NEWS_CATEGORIES_HI, NEWS_CATEGORIES_PA } from "./knowledge/news-categories";

/**
 * Loads the starter content of every knowledge system (Homoeopathy Knowledge Centre, Natural Wellness, Physiotherapy, Lifestyle Guidance, Men's Health). Idempotent: an item that already exists is never
 * changed, so edits made in Admin → Knowledge Centre survive every restart.
 *
 * - production (publish: false): articles and FAQs go to IN_REVIEW for a Content Reviewer; Hindi and Punjabi
 *   versions are saved as translation DRAFTS that a reviewer who reads the language must approve.
 * - demo and test databases (publish: true): everything is published so the pages can be seen and tested.
 */
export const SEED_AUTHOR = "PARMSUKH Content Team (AI-assisted draft)";

/** Content files are optional: a pack loads whatever parts exist. */
async function loadExport<X>(file: string, name: string): Promise<X | null> {
  const full = path.join(__dirname, "knowledge", file);
  if (!existsSync(full)) return null;
  const mod = await import(pathToFileURL(full).href);
  return (mod[name] ?? mod.default?.[name] ?? null) as X | null;
}
const loadTranslation = (file: string, name: string) => loadExport<Partial<SeedTranslation>>(file, name);

type Pack = {
  system: string;
  faqKey: string;                            // seedKey prefix, e.g. "homoeopathy-faq"
  categories: SeedCategory<string>[];
  articles: SeedArticle<string>[];
  faqs: SeedFaq<string>[];
  translations: [string, AnyTranslation][];
  /** Sexual Health: other categories (by slug) and alternative names of each article. */
  extras?: Map<string, string[]>;
  aliases?: Map<string, string>;
};

async function packs(): Promise<Pack[]> {
  const list = async <X>(parts: [string, string][]) => (await Promise.all(parts.map(([f, n]) => loadExport<X[]>(f, n)))).flatMap((x) => x ?? []);
  return [
    {
      system: "HOMOEOPATHY", faqKey: "homoeopathy-faq", categories: CATEGORIES, articles: [...ARTICLES_PART1, ...ARTICLES_PART2], faqs: FAQS,
      translations: [
        ["hi", mergeTr([await loadTranslation("homoeopathy-hi-part1.ts", "HI_PART1"), await loadTranslation("homoeopathy-hi-part2.ts", "HI_PART2")])],
        ["pa", mergeTr([await loadTranslation("homoeopathy-pa-part1.ts", "PA_PART1"), await loadTranslation("homoeopathy-pa-part2.ts", "PA_PART2")])],
      ],
    },
    {
      system: "WELLNESS", faqKey: "wellness-faq", categories: WELLNESS_CATEGORIES,
      articles: await list<SeedArticle<string>>([["wellness-en-part1.ts", "WELLNESS_ARTICLES_PART1"], ["wellness-en-part2.ts", "WELLNESS_ARTICLES_PART2"], ["wellness-en-part3.ts", "WELLNESS_ARTICLES_PART3"]]),
      faqs: await list<SeedFaq<string>>([["wellness-en-faqs.ts", "WELLNESS_FAQS"]]),
      translations: [
        ["hi", mergeTr([WELLNESS_CATEGORIES_HI, await loadTranslation("wellness-hi.ts", "WELLNESS_HI")])],
        ["pa", mergeTr([WELLNESS_CATEGORIES_PA, await loadTranslation("wellness-pa.ts", "WELLNESS_PA")])],
      ],
    },
    {
      system: "PHYSIOTHERAPY", faqKey: "physio-faq", categories: PHYSIO_CATEGORIES,
      articles: await list<SeedArticle<string>>([
        ["physio-en-about.ts", "PHYSIO_ARTICLES_ABOUT"], ["physio-en-conditions-a.ts", "PHYSIO_CONDITIONS_A"], ["physio-en-conditions-b.ts", "PHYSIO_CONDITIONS_B"],
        ["physio-en-exercises.ts", "PHYSIO_EXERCISES"], ["physio-en-exercises.ts", "PHYSIO_POSTURE"], ["physio-en-techniques.ts", "PHYSIO_TECHNIQUES"],
      ]),
      faqs: await list<SeedFaq<string>>([["physio-en-techniques.ts", "PHYSIO_FAQS"]]),
      translations: [["hi", mergeTr([PHYSIO_CATEGORIES_HI])], ["pa", mergeTr([PHYSIO_CATEGORIES_PA])]],
    },
    {
      system: "LIFESTYLE", faqKey: "lifestyle-faq", categories: LIFESTYLE_CATEGORIES,
      articles: await list<SeedArticle<string>>([
        ["lifestyle-en-health-habits.ts", "LIFESTYLE_HEALTH_HABITS"], ["lifestyle-en-nutrition.ts", "LIFESTYLE_NUTRITION"],
        ["lifestyle-en-vitamins-1.ts", "LIFESTYLE_VITAMINS_1"], ["lifestyle-en-vitamins-2.ts", "LIFESTYLE_VITAMINS_2"],
        ["lifestyle-en-minerals-foods.ts", "LIFESTYLE_MINERALS"], ["lifestyle-en-minerals-foods.ts", "LIFESTYLE_FOODS"],
        ["lifestyle-en-diet-meals.ts", "LIFESTYLE_DIET_MEALS"], ["lifestyle-en-weight-exercise.ts", "LIFESTYLE_WEIGHT"], ["lifestyle-en-weight-exercise.ts", "LIFESTYLE_EXERCISE"],
        ["lifestyle-en-sleep-mind-age.ts", "LIFESTYLE_SLEEP_MIND_AGE"], ["lifestyle-en-age.ts", "LIFESTYLE_AGE"], ["lifestyle-en-special-faqs.ts", "LIFESTYLE_SPECIAL"],
      ]),
      faqs: await list<SeedFaq<string>>([["lifestyle-en-special-faqs.ts", "LIFESTYLE_FAQS"]]),
      translations: [["hi", mergeTr([LIFESTYLE_CATEGORIES_HI])], ["pa", mergeTr([LIFESTYLE_CATEGORIES_PA])]],
    },
    await sexualHealthPack(list),
    {
      // First English drafts (owner instruction 15 Dec 2026): IN_REVIEW in production until a qualified Ayurveda reviewer approves them.
      system: "AYURVEDA", faqKey: "ayurveda-faq", categories: AYURVEDA_CATEGORIES,
      articles: await list<SeedArticle<string>>([["ayurveda-en.ts", "AYURVEDA_ARTICLES"]]), faqs: [],
      translations: [["hi", mergeTr([AYURVEDA_CATEGORIES_HI])], ["pa", mergeTr([AYURVEDA_CATEGORIES_PA])]],
    },
    {
      // P5 Blogs (owner decision 18 Dec 2026): the twelve approved categories only. No posts are ever seeded.
      system: "BLOG", faqKey: "blog-faq", categories: BLOG_CATEGORIES, articles: [], faqs: [],
      translations: [["hi", mergeTr([BLOG_CATEGORIES_HI])], ["pa", mergeTr([BLOG_CATEGORIES_PA])]],
    },
    {
      // Growth Centre phase 7 (owner decision 25 Dec 2026): Health News topic categories only. No news items are ever seeded.
      system: "NEWS", faqKey: "news-faq", categories: NEWS_CATEGORIES, articles: [], faqs: [],
      translations: [["hi", mergeTr([NEWS_CATEGORIES_HI])], ["pa", mergeTr([NEWS_CATEGORIES_PA])]],
    },
  ];
}

/**
 * Sexual Health & Reproductive Wellness (owner SRS v1.0, 20 Dec 2026). The Men's Health pages moved here (same slugs,
 * same FAQ seed keys) and the module's own drafts follow the SRS template. A catalogue page with a new draft uses it;
 * a page that was a Men's Health page and has no new draft yet keeps its older text; other pages wait for their draft.
 * Categories, other categories and alternative names come from the catalogue.
 */
async function sexualHealthPack(list: <X>(parts: [string, string][]) => Promise<X[]>): Promise<Pack> {
  const mens = (await list<SeedArticle<string>>([
    ["mens-en-sexual.ts", "MENS_SEXUAL"], ["mens-en-reproductive.ts", "MENS_REPRODUCTIVE"],
    ["mens-en-genital-a.ts", "MENS_GENITAL_A"], ["mens-en-genital-b.ts", "MENS_GENITAL_B"], ["mens-en-hormones.ts", "MENS_HORMONES"],
    ["mens-en-general-a.ts", "MENS_GENERAL_A"], ["mens-en-general-b.ts", "MENS_GENERAL_B"], ["mens-en-lifestyle.ts", "MENS_LIFESTYLE"],
  ])).filter((a) => !MENS_ARCHIVED.has(a.slug));
  const oldBySlug = new Map(mens.map((a) => [a.slug, a]));
  const drafts = new Map((await loadShContent()).map(({ article }) => [article.slug, article]));
  const articles: SeedArticle<string>[] = [];
  const extras = new Map<string, string[]>();
  const aliases = new Map<string, string>();
  SH_PAGES.forEach((pg, i) => {
    const d = drafts.get(pg.slug);
    const old = oldBySlug.get(pg.slug);
    const base = { slug: pg.slug, category: pg.primary, sort: i + 1, title: pg.title };
    if (d) articles.push({ ...base, summary: d.summary, seoTitle: d.seoTitle, seoDescription: d.seoDescription, body: d.body, references: d.references, related: d.related, facts: d.facts });
    else if (old && pg.existing) articles.push({ ...old, ...base, title: old.title });
    else return;
    extras.set(pg.slug, pg.also);
    aliases.set(pg.slug, pg.aliases.join("\n"));
  });
  const faqs = (await list<SeedFaq<string>>([["mens-en-faqs.ts", "MENS_FAQS"]]))
    .filter((f) => !f.article || !MENS_ARCHIVED.has(f.article))
    .map((f) => ({ ...f, category: "sh-mens-health" }));
  return {
    system: "SEXUAL_HEALTH", faqKey: "mens-faq", categories: SH_CATEGORY_LIST, articles, faqs, extras, aliases,
    translations: [["hi", mergeTr([{ categories: SH_CATEGORIES_HI }])], ["pa", mergeTr([{ categories: SH_CATEGORIES_PA }])]],
  };
}

type AnyTranslation = SeedTranslation<string>;
function mergeTr(parts: (Partial<AnyTranslation> | null)[]): AnyTranslation {
  const out: AnyTranslation = { categories: {}, articles: {}, faqs: {} };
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

  const created = { categories: 0, articles: 0, faqs: 0, translations: 0 };
  for (const pack of await packs()) await seedPack(db, pack, opts, pub, now, created);
  return created;
}

async function seedPack(db: PrismaClient, pack: Pack, opts: { publish: boolean; reviewerId?: string }, pub: Record<string, unknown>, now: Date, created: { categories: number; articles: number; faqs: number; translations: number }) {
  const { system } = pack;
  const catIds = new Map<string, string>();
  for (const c of pack.categories) {
    let row = await db.knowledgeCategory.findUnique({ where: { slug: c.slug } });
    if (!row) { row = await db.knowledgeCategory.create({ data: { slug: c.slug, system, name: c.name, description: c.description, sort: c.sort, section: c.section ?? "", bodyParts: c.bodyParts ?? "", active: c.active ?? true } }); created.categories++; }
    catIds.set(c.slug, row.id);
  }

  const articles = pack.articles;
  const articleRows: { id: string; slug: string; row: Record<string, unknown> }[] = [];
  for (const a of articles) {
    let row = await db.knowledgeArticle.findUnique({ where: { slug: a.slug } });
    if (!row) {
      row = await db.knowledgeArticle.create({
        data: {
          slug: a.slug, system, categoryId: catIds.get(a.category)!, title: a.title, summary: a.summary, body: a.body, seoTitle: a.seoTitle,
          seoDescription: a.seoDescription, references: a.references, related: a.related.join(","), sort: a.sort, facts: a.facts ?? "",
          authorName: SEED_AUTHOR, aliases: pack.aliases?.get(a.slug) ?? "", ...pub, ...(opts.publish ? { reviewDue: nextReviewFrom(now) } : {}),
        },
      });
      created.articles++;
      for (const c of pack.extras?.get(a.slug) ?? []) {
        const categoryId = catIds.get(c);
        if (categoryId) await db.knowledgeArticleCategory.create({ data: { articleId: row.id, categoryId } });
      }
    }
    articleRows.push({ id: row.id, slug: a.slug, row });
  }

  const faqRows: { id: string; sort: number; row: Record<string, unknown> }[] = [];
  for (const f of pack.faqs) {
    const seedKey = `${pack.faqKey}-${f.sort}`;
    let row = await db.knowledgeFaq.findUnique({ where: { seedKey } });
    if (!row) {
      row = await db.knowledgeFaq.create({
        data: { seedKey, system, categoryId: catIds.get(f.category) ?? null, question: f.question, answer: f.answer, references: f.references, articleSlug: f.article ?? "", sort: f.sort, authorName: SEED_AUTHOR, ...pub },
      });
      created.faqs++;
    }
    faqRows.push({ id: row.id, sort: f.sort, row });
  }

  // Draft translations (never overwrite an existing translation, whatever its state).
  const cats = await db.knowledgeCategory.findMany({ where: { slug: { in: pack.categories.map((c) => c.slug) } } });
  for (const [locale, tr] of pack.translations) {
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
    for (const c of cats) await put("kcategory", c.id, c, tr.categories[c.slug]);
    for (const a of articleRows) await put("article", a.id, a.row, tr.articles[a.slug]);
    for (const f of faqRows) await put("faq", f.id, f.row, tr.faqs[f.sort]);
  }
}
