"use server";
// Admin › Languages & translations › Content: Hindi/Punjabi versions of conditions, library entries,
// products and categories. Same rules as interface text: edits are drafts, a different person approves,
// everything is kept in TranslationHistory (key "content:<entity>:<id>") and the audit log.
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { getT } from "@/i18n/server";
import {
  CONTENT_FIELDS, contentTranslationProblems, isContentEntity, parseFields, sourceFields, sourceHash,
  type ContentEntity,
} from "@/lib/content-i18n";
import type { FormState } from "./auth";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const historyKey = (entity: string, id: string) => `content:${entity}:${id}`;

async function source(entity: ContentEntity, id: string): Promise<Record<string, unknown> | null> {
  switch (entity) {
    case "condition": return db.healthCondition.findUnique({ where: { id } });
    case "library": return db.libraryEntry.findUnique({ where: { id } });
    case "product": return db.product.findUnique({ where: { id } });
    case "category": return db.category.findUnique({ where: { id } });
  }
}

type Tr = Awaited<ReturnType<typeof getT>>;
const problemText = (t: Tr, p: string) => {
  const [kind, field] = p.split(":");
  return t(`contentTr.problem.${kind}`, { field: t(`contentTr.field.${field}`) });
};

function readFields(entity: ContentEntity, fd: FormData) {
  const out: Record<string, string> = {};
  for (const f of CONTENT_FIELDS[entity]) out[f] = str(fd, `f_${f}`).replace(/\r\n/g, "\n").trim();
  return out;
}

/** Save a draft translation of one item. */
export async function saveContentTranslation(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const entity = str(fd, "entity"), id = str(fd, "id"), locale = str(fd, "locale");
  if (!isContentEntity(entity) || !isLocale(locale) || locale === DEFAULT_LOCALE) return { error: t("contentTr.msg.unknown") };
  const row = await source(entity, id);
  if (!row) return { error: t("contentTr.msg.unknown") };
  const fields = readFields(entity, fd);
  if (!Object.values(fields).some(Boolean)) return { error: t("contentTr.msg.empty") };
  const problems = contentTranslationProblems(entity, sourceFields(entity, row), fields, { complete: false });
  if (problems.length) return { error: problemText(t, problems[0]) };
  const draft = JSON.stringify(fields);
  const existing = await db.contentTranslation.findUnique({ where: { entity_entityId_locale: { entity, entityId: id, locale } } });
  await db.contentTranslation.upsert({
    where: { entity_entityId_locale: { entity, entityId: id, locale } },
    update: { draft, draftById: s.uid, draftAt: new Date() },
    create: { entity, entityId: id, locale, draft, draftById: s.uid, draftAt: new Date() },
  });
  await db.translationHistory.create({ data: { locale, key: historyKey(entity, id), action: "DRAFT", oldValue: existing?.draft ?? existing?.published ?? null, newValue: draft, userId: s.uid } });
  await audit(s, "CONTENT_TRANSLATION_DRAFT", "ContentTranslation", `${locale}:${entity}:${id}`);
  revalidatePath("/admin/translations/content");
  const missing = contentTranslationProblems(entity, sourceFields(entity, row), fields, { complete: true });
  return { message: missing.length ? t("contentTr.msg.savedIncomplete", { problem: problemText(t, missing[0]) }) : t("contentTr.msg.saved") };
}

/** Approve (publish) or reject the draft. The person who wrote the draft cannot approve it. */
export async function reviewContentTranslation(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const entity = str(fd, "entity"), id = str(fd, "id"), locale = str(fd, "locale"), decision = str(fd, "decision");
  if (!isContentEntity(entity) || !isLocale(locale) || locale === DEFAULT_LOCALE) return { error: t("contentTr.msg.unknown") };
  const tr = await db.contentTranslation.findUnique({ where: { entity_entityId_locale: { entity, entityId: id, locale } } });
  if (!tr?.draft) return { error: t("contentTr.msg.noDraft") };
  const key = historyKey(entity, id);
  if (decision === "REJECT") {
    await db.contentTranslation.update({ where: { id: tr.id }, data: { draft: null, draftById: null, draftAt: null } });
    await db.translationHistory.create({ data: { locale, key, action: "REJECT", oldValue: tr.draft, userId: s.uid } });
    await audit(s, "CONTENT_TRANSLATION_REJECT", "ContentTranslation", `${locale}:${entity}:${id}`);
    revalidatePath("/admin/translations/content");
    return { message: t("contentTr.msg.rejected") };
  }
  if (tr.draftById === s.uid) return { error: t("contentTr.msg.ownDraft") };
  const row = await source(entity, id);
  if (!row) return { error: t("contentTr.msg.unknown") };
  const problems = contentTranslationProblems(entity, sourceFields(entity, row), parseFields(tr.draft), { complete: true });
  if (problems.length) return { error: problemText(t, problems[0]) };
  // Guarded: publish only the draft that was reviewed.
  const r = await db.contentTranslation.updateMany({
    where: { id: tr.id, draft: tr.draft },
    data: { published: tr.draft, draft: null, draftById: null, draftAt: null, reviewedById: s.uid, reviewedAt: new Date(), sourceHash: sourceHash(entity, row) },
  });
  if (!r.count) return { error: t("contentTr.msg.changed") };
  await db.translationHistory.create({ data: { locale, key, action: "APPROVE", oldValue: tr.published, newValue: tr.draft, userId: s.uid } });
  await audit(s, "CONTENT_TRANSLATION_PUBLISH", "ContentTranslation", `${locale}:${entity}:${id}`);
  revalidatePath("/admin/translations/content");
  revalidatePath("/", "layout");
  return { message: t("contentTr.msg.published") };
}

/**
 * Bulk import from a translator's file (the export format): every item becomes a draft for review.
 * [{ "entity": "condition", "id": "...", "locale": "hi", "fields": { "name": "...", ... } }]
 */
export async function importContentTranslations(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: t("contentTr.msg.chooseFile") };
  if (file.size > 5_000_000) return { error: t("contentTr.msg.fileTooBig") };
  let items: unknown;
  try { items = JSON.parse(await file.text()); } catch { return { error: t("contentTr.msg.badFile") }; }
  if (!Array.isArray(items)) return { error: t("contentTr.msg.badFile") };
  let saved = 0, skipped = 0;
  for (const it of items.slice(0, 2000)) {
    const o = it as { entity?: unknown; id?: unknown; locale?: unknown; fields?: unknown };
    if (!isContentEntity(o.entity) || typeof o.id !== "string" || !isLocale(o.locale) || o.locale === DEFAULT_LOCALE || !o.fields || typeof o.fields !== "object") { skipped++; continue; }
    const entity = o.entity, id = o.id, locale = o.locale;
    const row = await source(entity, id);
    if (!row) { skipped++; continue; }
    const fields: Record<string, string> = {};
    for (const f of CONTENT_FIELDS[entity]) { const v = (o.fields as Record<string, unknown>)[f]; if (typeof v === "string") fields[f] = v.trim(); }
    if (!Object.values(fields).some(Boolean) || contentTranslationProblems(entity, sourceFields(entity, row), fields, { complete: false }).length) { skipped++; continue; }
    const draft = JSON.stringify(fields);
    await db.contentTranslation.upsert({
      where: { entity_entityId_locale: { entity, entityId: id, locale } },
      update: { draft, draftById: s.uid, draftAt: new Date() },
      create: { entity, entityId: id, locale, draft, draftById: s.uid, draftAt: new Date() },
    });
    await db.translationHistory.create({ data: { locale, key: historyKey(entity, id), action: "IMPORT", newValue: draft, userId: s.uid } });
    saved++;
  }
  await audit(s, "CONTENT_TRANSLATION_IMPORT", "ContentTranslation", `${saved}`);
  revalidatePath("/admin/translations/content");
  return { message: t("contentTr.msg.imported", { saved, skipped }) };
}
