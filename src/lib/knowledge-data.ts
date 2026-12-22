import { db } from "./db";
import { localizeRows } from "./content-i18n";
import { plainText } from "./knowledge-markup";
import { articleHref, isKnowledgeSystem, type KnowledgeSystem } from "./knowledge-systems";

/**
 * Public reads for the Knowledge Centre. Only PUBLISHED items whose publishAt has passed are shown, and text is
 * replaced by an approved, up-to-date translation when the visitor chose Hindi or Punjabi (otherwise English).
 */
const visibleWhere = () => ({ status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] });

const ARTICLE_LIST = {
  id: true, slug: true, title: true, summary: true, body: true, seoTitle: true, seoDescription: true, imageAlt: true,
  imageName: true, sort: true, related: true, updatedAt: true, publishedAt: true, facts: true, tags: true, featured: true, modifiedAt: true, correctionNote: true, aliases: true,
  category: { select: { id: true, slug: true, name: true, description: true, sort: true, section: true, bodyParts: true } },
  extraCategories: { select: { category: { select: { slug: true } } } },
} as const;

export async function listKnowledgeCategories(system: KnowledgeSystem = "HOMOEOPATHY") {
  const cats = await db.knowledgeCategory.findMany({
    where: { active: true, system }, orderBy: { sort: "asc" },
    select: { id: true, slug: true, name: true, description: true, sort: true, section: true, bodyParts: true, _count: { select: { articles: { where: visibleWhere() } } } },
  });
  return localizeRows("kcategory", cats);
}

export async function listKnowledgeArticles(opts: { system?: KnowledgeSystem; categorySlug?: string } = {}) {
  const system = opts.system ?? "HOMOEOPATHY";
  const rows = await db.knowledgeArticle.findMany({
    // A category lists its own articles and those filed in it as an extra category (Sexual Health: one master record).
    where: {
      ...visibleWhere(), system, category: { active: true, system },
      ...(opts.categorySlug ? { OR: [{ category: { slug: opts.categorySlug } }, { extraCategories: { some: { category: { slug: opts.categorySlug, active: true } } } }] } : {}),
    },
    orderBy: [{ category: { sort: "asc" } }, { sort: "asc" }, { title: "asc" }],
    select: ARTICLE_LIST,
  });
  const loc = await localizeRows("article", rows);
  const cats = new Map((await localizeRows("kcategory", [...new Map(rows.map((r) => [r.category.id, r.category])).values()])).map((c) => [c.id, c]));
  return loc.map((a) => ({ ...a, category: cats.get(a.category.id) ?? a.category }));
}

export async function getKnowledgeArticle(slug: string, system: KnowledgeSystem = "HOMOEOPATHY") {
  const row = await db.knowledgeArticle.findFirst({
    where: { slug, system, ...visibleWhere(), category: { active: true, system } },
    select: { ...ARTICLE_LIST, references: true, facts: true, authorName: true, reviewerName: true, reviewedAt: true, reviewDue: true, createdAt: true, ogTitle: true, ogDescription: true, noindex: true, focusKeyword: true, keywords: true },
  });
  if (!row) return null;
  const [a] = await localizeRows("article", [row]);
  const [category] = await localizeRows("kcategory", [row.category]);
  return { ...a, category };
}

export async function listKnowledgeFaqs(system: KnowledgeSystem = "HOMOEOPATHY") {
  const rows = await db.knowledgeFaq.findMany({
    where: { status: "PUBLISHED", system }, orderBy: { sort: "asc" },
    select: { id: true, question: true, answer: true, references: true, articleSlug: true, sort: true, category: { select: { slug: true } } },
  });
  return localizeRows("faq", rows);
}

/** Simple in-memory search over the (localised) visible articles and FAQs. The centre is small, so this is fast. */
export async function searchKnowledge(q: string, system: KnowledgeSystem = "HOMOEOPATHY") {
  const words = q.toLocaleLowerCase().split(/\s+/).map((w) => w.trim()).filter((w) => w.length >= 2).slice(0, 8);
  if (!words.length) return { articles: [], faqs: [] };
  const [articles, faqs] = await Promise.all([listKnowledgeArticles({ system }), listKnowledgeFaqs(system)]);
  const score = (title: string, rest: string) => {
    const tl = title.toLocaleLowerCase(), rl = rest.toLocaleLowerCase();
    let s = 0;
    for (const w of words) { if (tl.includes(w)) s += 5; else if (rl.includes(w)) s += 1; else return 0; }
    return s;
  };
  return {
    // Alternative names (Sexual Health: synonyms, medical and common terms) count like the title.
    articles: articles.map((a) => ({ a, s: score(`${a.title} ${a.aliases ?? ""}`, `${a.summary} ${plainText(a.body)}`) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.a),
    faqs: faqs.map((f) => ({ f, s: score(f.question, plainText(f.answer)) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.f),
  };
}

/**
 * Which system a visible article belongs to, with its canonical address (URL SRS: one address per page). Article
 * slugs are unique across systems, so the slug alone finds it.
 */
export async function locateKnowledgeArticle(slug: string) {
  const row = await db.knowledgeArticle.findFirst({ where: { slug, ...visibleWhere(), category: { active: true } }, select: { system: true, slug: true, category: { select: { slug: true, section: true } } } });
  if (!row || !isKnowledgeSystem(row.system)) return null;
  return { system: row.system, href: articleHref(row.system, row) };
}

/**
 * A blog post that was withdrawn (P5 correction and withdrawal process): its title, the reason and the date, so readers
 * who follow an old link learn that it was withdrawn and why. The text itself is never shown again.
 */
export async function getWithdrawnBlogPost(slug: string) {
  return db.knowledgeArticle.findFirst({ where: { slug, system: "BLOG", status: { not: "PUBLISHED" }, withdrawnAt: { not: null } }, select: { title: true, withdrawnNote: true, withdrawnAt: true } });
}

/** Countries for the Find Medical Help panel, with names in the reader's language. */
export async function helpCountries(intl: string) {
  const { regionName } = await import("@/i18n/format");
  const rows = await db.country.findMany({ orderBy: [{ enabled: "desc" }, { name: "asc" }], select: { code: true, name: true, crisisLine: true, enabled: true } });
  // PARMSUKH is not an emergency directory: readers are told to call their local emergency number.
  return rows.map((c) => ({ code: c.code, name: regionName(c.code, intl, c.name), crisis: c.crisisLine, enabled: c.enabled }));
}

/** Body explorer index: for each body region, the visible pages of the categories that cover it. */
export async function bodyPartIndex(system: KnowledgeSystem) {
  const { knowledgeHref, splitBodyParts } = await import("./knowledge-systems");
  const articles = await listKnowledgeArticles({ system });
  const out: Record<string, { title: string; href: string; kind: "condition" | "exercise" | "other" }[]> = {};
  for (const a of articles) {
    const kind = a.category.section === "conditions" ? "condition" : a.category.section === "exercises" ? "exercise" : "other";
    for (const p of splitBodyParts(a.category.bodyParts)) (out[p] ??= []).push({ title: a.title, href: knowledgeHref(system, a.slug, a.category.section), kind });
  }
  return out;
}
