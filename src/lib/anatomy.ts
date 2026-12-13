import { db } from "./db";
import { contentSelect, localizeRows } from "./content-i18n";
import { anatomyHref, parseHotspots, splitSlugs } from "./anatomy-rules";
import { articleHref, isKnowledgeSystem, type KnowledgeSystem } from "./knowledge-systems";

/**
 * Anatomy SRS: public reads. Only PUBLISHED pages and PUBLISHED diagrams are ever shown; text comes in the reader's
 * language when a reviewed translation exists (English otherwise).
 */
const PUBLISHED = { status: "PUBLISHED" } as const;

export async function publishedSystems() {
  const rows = await db.anatomyPage.findMany({ where: { kind: "SYSTEM", ...PUBLISHED }, orderBy: { sort: "asc" } });
  return localizeRows("anatomy", rows);
}

/** Published diagrams with their hotspots and (translated) text; the image is served by /api/anatomy/diagrams/{id}. */
async function diagramsFor(pageId: string) {
  const rows = await db.anatomyDiagram.findMany({ where: { pageId, ...PUBLISHED, imageFile: { not: "" } }, orderBy: { sort: "asc" } });
  return (await localizeRows("diagram", rows)).map((d) => ({
    id: d.id, title: d.title, altText: d.altText, description: d.description, width: d.width, height: d.height,
    hotspots: parseHotspots(d.hotspots), attribution: d.attribution, sourceUrl: d.sourceUrl, licence: d.licence, licenceUrl: d.licenceUrl,
    adapted: d.adapted, reviewerName: d.reviewerName, reviewedAt: d.reviewedAt,
  }));
}
export type PublicDiagram = Awaited<ReturnType<typeof diagramsFor>>[number];

/** One published page (system or organ) with its diagrams and the published pages and content it links to. */
export async function anatomyPage(kind: "SYSTEM" | "PART", slug: string) {
  const row = await db.anatomyPage.findFirst({ where: { kind, slug, ...PUBLISHED } });
  if (!row) return null;
  const [[page], diagrams, organs, conditions, articles] = await Promise.all([
    localizeRows("anatomy", [row]),
    diagramsFor(row.id),
    kind === "SYSTEM" ? db.anatomyPage.findMany({ where: { kind: "PART", system: row.system, ...PUBLISHED }, orderBy: { sort: "asc" } }).then((r) => localizeRows("anatomy", r)) : Promise.resolve([]),
    db.healthCondition.findMany({ where: { slug: { in: splitSlugs(row.relatedConditions) }, status: "PUBLISHED" }, select: contentSelect("condition", { slug: true }) }).then((r) => localizeRows("condition", r)),
    db.knowledgeArticle.findMany({ where: { slug: { in: splitSlugs(row.relatedArticles) }, status: "PUBLISHED" }, select: { slug: true, title: true, system: true, category: { select: { slug: true, section: true } } } })
      .then((r) => r.filter((a) => isKnowledgeSystem(a.system)).map((a) => ({ title: a.title, href: articleHref(a.system as KnowledgeSystem, a) }))),
  ]);
  const system = kind === "PART" ? await db.anatomyPage.findFirst({ where: { kind: "SYSTEM", slug: row.system, ...PUBLISHED } }) : null;
  return { page, diagrams, organs, conditions, articles, system: system ? (await localizeRows("anatomy", [system]))[0] : null };
}

/** Published pages for the sitemap and live-content checks. */
export const publishedAnatomyHrefs = async () =>
  (await db.anatomyPage.findMany({ where: PUBLISHED, select: { kind: true, slug: true, updatedAt: true } })).map((p) => ({ href: anatomyHref(p), updatedAt: p.updatedAt }));

/**
 * "Relevant anatomy" on a condition page (owner decision 13 Dec 2026): published anatomy pages that list the condition
 * in their related conditions. The link is kept in one place (the anatomy page), so nothing is duplicated.
 */
export async function anatomyForCondition(conditionSlug: string) {
  const rows = await db.anatomyPage.findMany({
    where: { ...PUBLISHED, relatedConditions: { contains: conditionSlug } },
    select: contentSelect("anatomy", { kind: true, slug: true, relatedConditions: true }), orderBy: { sort: "asc" },
  });
  const hits = rows.filter((p) => splitSlugs(p.relatedConditions).includes(conditionSlug));
  return (await localizeRows("anatomy", hits)).map((p) => ({ title: p.title, href: anatomyHref(p) }));
}
