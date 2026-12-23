"use server";
// Admin › Languages & Translations. Edits are drafts; a different person approves and publishes them.
// Every change is kept in TranslationHistory and the audit log. Publishing clears the translation cache.
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { FILE_MESSAGES } from "@/i18n/messages";
import { isSafetyKey, translationProblem } from "@/i18n/review";
import { can } from "@/lib/rbac";
import { TRANSLATIONS_TAG, getT } from "@/i18n/server";
import { translateMessage } from "@/lib/messages-i18n";
import { clinicalWords, isProtectedEmailKey, isSecurityEmailApprover, SECURITY_EMAIL_APPROVER_ROLES } from "@/lib/email-centre";
import { notify } from "@/lib/notify";
import type { FormState } from "./auth";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
/** Message in the staff member's language (messages.translationsAdmin.*). */
const say = async (key: string, vars?: Record<string, string | number>) => (await getT())(`messages.translationsAdmin.${key}`, vars);
const problemText = async (p: string) => translateMessage(await getT(), p);
const done = () => { revalidateTag(TRANSLATIONS_TAG); revalidatePath("/", "layout"); };
const current = (row: { value: string | null } | null, locale: string, key: string) =>
  row?.value ?? (FILE_MESSAGES as Record<string, Record<string, string>>)[locale]?.[key] ?? null;

export async function saveTranslationDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale"), key = str(fd, "key"), value = str(fd, "value").trim();
  const problem = translationProblem(locale, key, value);
  if (problem) return { error: await problemText(problem) };
  // AD-E6: no email may carry condition names, remedies or clinical details.
  const clinical = key.startsWith("emails.") ? clinicalWords(value) : [];
  if (clinical.length) return { error: await say("emailClinical", { words: clinical.join(", ") }) };
  const row = await db.translationEntry.findUnique({ where: { locale_key: { locale, key } } });
  if (value === current(row, locale, key)) return { error: await say("alreadyPublished") };
  await db.translationEntry.upsert({
    where: { locale_key: { locale, key } },
    update: { draft: value, draftById: s.uid, draftAt: new Date() },
    create: { locale, key, draft: value, draftById: s.uid, draftAt: new Date() },
  });
  await db.translationHistory.create({ data: { locale, key, action: "DRAFT", oldValue: current(row, locale, key), newValue: value, userId: s.uid } });
  await audit(s, "TRANSLATION_DRAFT", "Translation", `${locale}:${key}`, isProtectedEmailKey(key) ? { protectedEmail: true } : undefined);
  if (isProtectedEmailKey(key)) await tellApprovers(s.uid, locale, key);
  revalidatePath("/admin/translations");
  revalidatePath("/admin/service-emails", "layout");
  return { message: await say(isProtectedEmailKey(key) ? "draftSavedProtected" : "draftSaved") };
}

/** Approve (publish) or reject a draft. The person who wrote the draft cannot approve it. */
export async function reviewTranslationDraft(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale"), key = str(fd, "key"), decision = str(fd, "decision");
  const row = await db.translationEntry.findUnique({ where: { locale_key: { locale, key } } });
  if (!row?.draft) return { error: await say("noDraft") };
  if (decision === "REJECT") {
    await db.translationEntry.update({ where: { id: row.id }, data: { draft: null, draftById: null, draftAt: null } });
    await db.translationHistory.create({ data: { locale, key, action: "REJECT", oldValue: row.draft, userId: s.uid } });
    await audit(s, "TRANSLATION_REJECT", "Translation", `${locale}:${key}`);
    revalidatePath("/admin/translations");
    revalidatePath("/admin/service-emails", "layout");
    return { message: await say("rejected") };
  }
  if (row.draftById === s.uid) return { error: await say("ownDraft") };
  // AD02: wording used by security and sign-in emails is approved only by a second authorised administrator.
  if (isProtectedEmailKey(key) && !isSecurityEmailApprover(s.role)) {
    await audit(s, "PROTECTED_EMAIL_APPROVAL_REFUSED", "Translation", `${locale}:${key}`);
    return { error: await say("protectedEmailApprover") };
  }
  // English safety wording (emergency, medical, consent, privacy, legal) is approved only by someone who signs off clinical content.
  if (locale === DEFAULT_LOCALE && isSafetyKey(key) && !can(s.role, "content:review")) return { error: await say("safetyEnglish") };
  const problem = translationProblem(locale, key, row.draft);
  if (problem) return { error: await problemText(problem) };
  // Guarded update: only publish the draft we reviewed (another person may have changed it meanwhile).
  const r = await db.translationEntry.updateMany({
    where: { id: row.id, draft: row.draft },
    data: { value: row.draft, draft: null, draftById: null, draftAt: null, reviewedValue: row.draft, reviewedById: s.uid, reviewedAt: new Date() },
  });
  if (!r.count) return { error: await say("draftChanged") };
  await db.translationHistory.create({ data: { locale, key, action: "APPROVE", oldValue: current(row, locale, key), newValue: row.draft, userId: s.uid } });
  await audit(s, "TRANSLATION_PUBLISH", "Translation", `${locale}:${key}`, isProtectedEmailKey(key) ? { protectedEmail: true, author: row.draftById } : undefined);
  done();
  return { message: await say("published") };
}

/** A person confirms the current text (from the file or a published edit) is a correct translation. */
export async function markTranslationReviewed(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale"), key = str(fd, "key");
  if (!isLocale(locale) || locale === DEFAULT_LOCALE || !(key in FILE_MESSAGES.en)) return { error: await say("unknownTranslation") };
  const row = await db.translationEntry.findUnique({ where: { locale_key: { locale, key } } });
  const text = current(row, locale, key);
  if (!text) return { error: await say("nothingToReview") };
  await db.translationEntry.upsert({
    where: { locale_key: { locale, key } },
    update: { reviewedValue: text, reviewedById: s.uid, reviewedAt: new Date() },
    create: { locale, key, reviewedValue: text, reviewedById: s.uid, reviewedAt: new Date() },
  });
  await db.translationHistory.create({ data: { locale, key, action: "MARK_REVIEWED", newValue: text, userId: s.uid } });
  await audit(s, "TRANSLATION_REVIEWED", "Translation", `${locale}:${key}`);
  revalidatePath("/admin/translations");
  return { message: await say("markedReviewed") };
}

/** Import a JSON file of { "key": "text" } for one language. Changed keys become drafts; nothing is published. */
export async function importTranslations(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const locale = str(fd, "locale");
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) return { error: await say("chooseLanguage") };
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: await say("chooseFile") };
  if (file.size > 2_000_000) return { error: await say("fileTooLarge") };
  let data: unknown;
  try { data = JSON.parse(await file.text()); } catch { return { error: await say("invalidJson") }; }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { error: await say("expectedObject") };
  const rows = await db.translationEntry.findMany({ where: { locale } });
  const byKey = new Map(rows.map((r) => [r.key, r]));
  let drafted = 0; const problems: string[] = [];
  for (const [key, raw] of Object.entries(data as Record<string, unknown>)) {
    if (typeof raw !== "string") { problems.push(`${key}: ${await say("notText")}`); continue; }
    const value = raw.trim();
    const p = translationProblem(locale, key, value);
    if (p) { problems.push(`${key}: ${await problemText(p)}`); continue; }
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
  const msg = await say("imported", { count: drafted });
  return problems.length ? { error: `${msg} ${await say("skipped", { count: problems.length, lines: problems.slice(0, 5).join("; ") + (problems.length > 5 ? "…" : "") })}` } : { message: msg };
}

/** Switch a language on or off for the public. English cannot be switched off. */
export async function setLanguageActive(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("languages:manage");
  const code = str(fd, "code");
  if (!isLocale(code) || code === DEFAULT_LOCALE) return { error: await say("englishAlwaysOn") };
  const active = fd.get("active") === "on";
  await db.language.upsert({ where: { code }, update: { active }, create: { code, active } });
  await audit(s, active ? "LANGUAGE_ON" : "LANGUAGE_OFF", "Language", code);
  done();
  return { message: await say(active ? "switchedOn" : "switchedOff") };
}

/**
 * AD02: tells the authorised administrators (other than the author) in the app that a security or sign-in email change
 * waits for them. In-app only, and only the wording's key and language: never the wording itself.
 */
async function tellApprovers(authorId: string, locale: string, key: string) {
  const t = await getT();
  const admins = await db.user.findMany({ where: { role: { in: [...SECURITY_EMAIL_APPROVER_ROLES] }, active: true, id: { not: authorId } }, select: { id: true } });
  for (const a of admins) {
    await notify({ userId: a.id, channel: "IN_APP", category: "SECURITY", subject: t("messages.translationsAdmin.approvalNeededTitle"), message: t("messages.translationsAdmin.approvalNeededBody", { key, lang: locale.toUpperCase() }) });
  }
}
