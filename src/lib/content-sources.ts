import "server-only";
import { db } from "./db";
import type { ContentEntity } from "./content-i18n";

/** The English record behind a content translation. */
export async function contentSource(entity: ContentEntity, id: string): Promise<Record<string, unknown> | null> {
  switch (entity) {
    case "condition": return db.healthCondition.findUnique({ where: { id } });
    case "library": return db.libraryEntry.findUnique({ where: { id } });
    case "product": return db.product.findUnique({ where: { id } });
    case "category": return db.category.findUnique({ where: { id } });
    case "article": return db.knowledgeArticle.findUnique({ where: { id } });
    case "faq": return db.knowledgeFaq.findUnique({ where: { id } });
    case "kcategory": return db.knowledgeCategory.findUnique({ where: { id } });
    case "anatomy": return db.anatomyPage.findUnique({ where: { id } });
    case "diagram": return db.anatomyDiagram.findUnique({ where: { id } });
  }
}

/** Every item of a content type that can be translated, with a label for the admin list. */
export async function contentItems(entity: ContentEntity): Promise<{ id: string; slug: string; label: string; status: string; row: Record<string, unknown> }[]> {
  switch (entity) {
    case "condition": return (await db.healthCondition.findMany({ where: { status: { not: "WITHDRAWN" } }, orderBy: { name: "asc" } })).map((r) => ({ id: r.id, slug: r.slug, label: r.name, status: r.status, row: r }));
    case "library": return (await db.libraryEntry.findMany({ where: { status: { not: "WITHDRAWN" } }, orderBy: { title: "asc" } })).map((r) => ({ id: r.id, slug: r.slug, label: r.title, status: r.status, row: r }));
    case "product": return (await db.product.findMany({ where: { status: { not: "RECALLED" } }, orderBy: { name: "asc" } })).map((r) => ({ id: r.id, slug: r.slug, label: `${r.name} (${r.sku})`, status: r.status, row: r }));
    case "category": return (await db.category.findMany({ orderBy: [{ kind: "asc" }, { sort: "asc" }] })).map((r) => ({ id: r.id, slug: r.slug, label: r.name, status: r.kind, row: r }));
    case "article": return (await db.knowledgeArticle.findMany({ where: { status: { not: "ARCHIVED" } }, orderBy: [{ categoryId: "asc" }, { sort: "asc" }] })).map((r) => ({ id: r.id, slug: r.slug, label: r.title, status: r.status, row: r }));
    case "faq": return (await db.knowledgeFaq.findMany({ where: { status: { not: "ARCHIVED" } }, orderBy: { sort: "asc" } })).map((r) => ({ id: r.id, slug: String(r.sort), label: `${r.sort}. ${r.question}`, status: r.status, row: r }));
    case "kcategory": return (await db.knowledgeCategory.findMany({ orderBy: { sort: "asc" } })).map((r) => ({ id: r.id, slug: r.slug, label: r.name, status: r.active ? "ACTIVE" : "OFF", row: r }));
    case "anatomy": return (await db.anatomyPage.findMany({ where: { status: { not: "ARCHIVED" } }, orderBy: [{ system: "asc" }, { sort: "asc" }] })).map((r) => ({ id: r.id, slug: r.slug, label: r.title, status: r.status, row: r }));
    case "diagram": return (await db.anatomyDiagram.findMany({ where: { status: { not: "ARCHIVED" } }, orderBy: [{ pageId: "asc" }, { sort: "asc" }] })).map((r) => ({ id: r.id, slug: r.id, label: r.title, status: r.status, row: r }));
  }
}
