"use server";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { sendEmail } from "@/lib/email";
import { renderServiceEmail, serviceEmail } from "@/lib/service-emails";
import { serviceEmailMessages } from "@/lib/service-emails-server";
import { isLocale } from "@/i18n/config";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";
import { saveTranslationDraft } from "./translations";

/**
 * Sends the sample of a service email (fictional data, marked TEST) to the signed-in staff member's own address only,
 * as published or with the pending wording, so the wording can be checked in a real mail client before approval.
 */
export async function sendServiceEmailTest(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const def = serviceEmail(str(fd, "id"));
  const lang = str(fd, "lang");
  if (!def || !isLocale(lang)) return { error: t("serviceEmails.msg.notFound") };
  const me = await db.user.findUnique({ where: { id: s.uid }, select: { email: true } });
  if (!me?.email) return { error: t("serviceEmails.msg.noEmail") };
  const { content } = renderServiceEmail(def, await serviceEmailMessages(lang, str(fd, "view") === "pending"), lang);
  const r = await sendEmail(me.email, { ...content, subject: `[TEST] ${content.subject}` }, { tag: "template_test" });
  await audit(s, "SERVICE_EMAIL_TEST_SENT", "ServiceEmail", `${def.id}:${lang}`, { ok: r.ok });
  return r.ok ? { message: t("serviceEmails.msg.sent") } : { error: t("serviceEmails.msg.failed") };
}

/**
 * AD-E4: restore earlier wording. The wording a past approval replaced is proposed again as a draft, so it goes through
 * the same checks and approval as any change (a second person; for security emails, a second administrator).
 */
export async function restoreServiceEmailWording(prev: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const h = await db.translationHistory.findUnique({ where: { id: str(fd, "historyId") } });
  if (!h || h.action !== "APPROVE" || !h.key.startsWith("emails.") || !h.oldValue) return { error: t("serviceEmails.msg.noRestore") };
  const draft = new FormData();
  draft.set("locale", h.locale); draft.set("key", h.key); draft.set("value", h.oldValue);
  const r = await saveTranslationDraft(prev, draft);
  if (!r || ("error" in r && r.error)) return r;
  await audit(s, "SERVICE_EMAIL_RESTORE_PROPOSED", "Translation", `${h.locale}:${h.key}`, { historyId: h.id });
  return { message: t("serviceEmails.msg.restored") };
}
