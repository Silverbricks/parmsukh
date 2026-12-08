"use server";
// Admin › Languages & Translations. Edits are drafts; a different person approves and publishes them.
// Every change is kept in TranslationHistory and the audit log. Publishing clears the translation cache.
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { FILE_MESSAGES } from "@/i18n/messages";
import { translationProblem } from "@/i18n/review";
import { TRANSLATIONS_TAG } from "@/i18n/server";
import type { FormState } from "./auth";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const done = () => { revalidateTag(TRANSLATIONS_TAG); revalidatePath("/", "layout"); };
const current = (row: { value: string | null } | null, locale: string, key: string) =>
  row?.value ?? (FILE_MESSAGES as Record<string, Record<string, string>>)[locale]?.[key] ?? null;

export async function saveTranslationDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale"), key = str(fd, "key"), value = str(fd, "value").trim();
  const problem = translationProblem(locale, key, value);
  if (problem) return { error: problem };
  const row = await db.translationEntry.findUnique({ where: { locale_key: { locale, key } } });
  if (value === current(row, locale, key)) return { error: "That is already the published text." };
  await db.translationEntry.upsert({
    where: { locale_key: { locale, key } },
    update: { draft: value, draftById: s.uid, draftAt: new Date() },
    create: { locale, key, draft: value, draftById: s.uid, draftAt: new Date() },
  });
  await db.translationHistory.create({ data: { locale, key, action: "DRAFT", oldValue: current(row, locale, key), newValue: value, userId: s.uid } });
  await audit(s, "TRANSLATION_DRAFT", "Translation", `${locale}:${key}`);
  revalidatePath("/admin/translations");
  return { message: "Draft saved. Another person must approve it before it appears on the site." };
}

/** Approve (publish) or reject a draft. The person who wrote the draft cannot approve it. */
export async function reviewTranslationDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale"), key = str(fd, "key"), decision = str(fd, "decision");
  const row = await db.translationEntry.findUnique({ where: { locale_key: { locale, key } } });
  if (!row?.draft) return { error: "There is no draft to review." };
  if (decision === "REJECT") {
    await db.translationEntry.update({ where: { id: row.id }, data: { draft: null, draftById: null, draftAt: null } });
    await db.translationHistory.create({ data: { locale, key, action: "REJECT", oldValue: row.draft, userId: s.uid } });
    await audit(s, "TRANSLATION_REJECT", "Translation", `${locale}:${key}`);
    revalidatePath("/admin/translations");
    return { message: "Draft rejected." };
  }
  if (row.draftById === s.uid) return { error: "You wrote this draft, so another person must approve it." };
  const problem = translationProblem(locale, key, row.draft);
  if (problem) return { error: problem };
  // Guarded update: only publish the draft we reviewed (another person may have changed it meanwhile).
  const r = await db.translationEntry.updateMany({
    where: { id: row.id, draft: row.draft },
    data: { value: row.draft, draft: null, draftById: null, draftAt: null, reviewedValue: row.draft, reviewedById: s.uid, reviewedAt: new Date() },
  });
  if (!r.count) return { error: "The draft changed while you were reviewing it. Please look again." };
  await db.translationHistory.create({ data: { locale, key, action: "APPROVE", oldValue: current(row, locale, key), newValue: row.draft, userId: s.uid } });
  await audit(s, "TRANSLATION_PUBLISH", "Translation", `${locale}:${key}`);
  done();
  return { message: "Published." };
}

/** A person confirms the current text (from the file or a published edit) is a correct translation. */
export async function markTranslationReviewed(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale"), key = str(fd, "key");
  if (!isLocale(locale) || locale === DEFAULT_LOCALE || !(key in FILE_MESSAGES.en)) return { error: "Unknown translation." };
  const row = await db.translationEntry.findUnique({ where: { locale_key: { locale, key } } });
  const text = current(row, locale, key);
  if (!text) return { error: "There is no translation to review yet." };
  await db.translationEntry.upsert({
    where: { locale_key: { locale, key } },
    update: { reviewedValue: text, reviewedById: s.uid, reviewedAt: new Date() },
    create: { locale, key, reviewedValue: text, reviewedById: s.uid, reviewedAt: new Date() },
  });
  await db.translationHistory.create({ data: { locale, key, action: "MARK_REVIEWED", newValue: text, userId: s.uid } });
  await audit(s, "TRANSLATION_REVIEWED", "Translation", `${locale}:${key}`);
  revalidatePath("/admin/translations");
  return { message: "Marked as reviewed." };
}

/** Import a JSON file of { "key": "text" } for one language. Changed keys become drafts; nothing is published. */
export async function importTranslations(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale");
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) return { error: "Choose Hindi or Punjabi." };
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a JSON file." };
  if (file.size > 2_000_000) return { error: "The file is too large (2 MB at most)." };
  let data: unknown;
  try { data = JSON.parse(await file.text()); } catch { return { error: "The file is not valid JSON." }; }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { error: "Expected an object of \"key\": \"text\" pairs." };
  const rows = await db.translationEntry.findMany({ where: { locale } });
  const byKey = new Map(rows.map((r) => [r.key, r]));
  let drafted = 0; const problems: string[] = [];
  for (const [key, raw] of Object.entries(data as Record<string, unknown>)) {
    if (typeof raw !== "string") { problems.push(`${key}: not text`); continue; }
    const value = raw.trim();
    const p = translationProblem(locale, key, value);
    if (p) { problems.push(`${key}: ${p}`); continue; }
    const row = byKey.get(key) ?? null;
    if (value === current(row, locale, key) || value === row?.draft) continue;
    await db.translationEntry.upsert({
      where: { locale_key: { locale, key } },
      update: { draft: value, draftById: s.uid, draftAt: new Date() },
      create: { locale, key, draft: value, draftById: s.uid, draftAt: new Date() },
    });
    await db.translationHistory.create({ data: { locale, key, action: "IMPORT", oldValue: current(row, locale, key), newValue: value, userId: s.uid } });
    drafted++;
  }
  await audit(s, "TRANSLATION_IMPORT", "Translation", locale, { drafted, rejected: problems.length });
  revalidatePath("/admin/translations");
  const msg = `${drafted} change(s) saved as drafts for approval.`;
  return problems.length ? { error: `${msg} ${problems.length} line(s) were skipped: ${problems.slice(0, 5).join("; ")}${problems.length > 5 ? "…" : ""}` } : { message: msg };
}

/** Switch a language on or off for the public. English cannot be switched off. */
export async function setLanguageActive(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("languages:manage");
  const code = str(fd, "code");
  if (!isLocale(code) || code === DEFAULT_LOCALE) return { error: "English is always on." };
  const active = fd.get("active") === "on";
  await db.language.upsert({ where: { code }, update: { active }, create: { code, active } });
  await audit(s, active ? "LANGUAGE_ON" : "LANGUAGE_OFF", "Language", code);
  done();
  return { message: active ? "Language switched on for the public." : "Language switched off. Visitors who chose it now see English." };
}
