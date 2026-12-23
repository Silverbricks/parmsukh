"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { str } from "@/lib/format";
import { normaliseEmail } from "@/lib/otp";
import { limited } from "@/lib/rate-limit";
import { CAMPAIGN_TYPES, TEMPLATE_KEYS, campaignMove, claimWarnings, readSegment, templateProblems, type CampaignOp } from "@/lib/marketing-rules";
import { fillVariables } from "@/lib/comm-rules";
import { newRef } from "@/lib/stories";
import type { FormState } from "./auth";
import { getLocale, getT } from "@/i18n/server";

/**
 * Marketing Centre (P4, 18 Dec 2026): message templates (versioned, validated, approved by a second person), campaigns
 * (Draft → In review → Approved → Scheduled → Sent; never approved by their author; compliance confirmed), the
 * suppression list, newsletter sign-up (double opt-in) and unsubscribe. Marketing staff see counts, never people.
 */
const m = async (key: string, vars?: Record<string, string | number>) => (await getT())(`marketing.msg.${key}`, vars);

async function problemText(problems: string[]) {
  const t = await getT();
  return problems.map((p) => p.startsWith("variables:") ? t("marketing.msg.variables", { names: p.slice(10) }) : t(`marketing.problem.${p}`)).join(" ");
}

// ───────────── Templates ─────────────

export async function saveTemplate(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("marketing:manage");
  const id = str(fd, "id");
  const data = {
    name: str(fd, "name").slice(0, 120), subject: str(fd, "subject").slice(0, 150), body: String(fd.get("body") ?? "").trim().slice(0, 8000),
    ctaLabel: str(fd, "ctaLabel").slice(0, 60), ctaUrl: str(fd, "ctaUrl").slice(0, 300),
    previewText: str(fd, "previewText").slice(0, 150), plainText: String(fd.get("plainText") ?? "").trim().slice(0, 8000),
  };
  if (data.name.length < 3) return { error: await m("name") };
  const cur = id ? await db.messageTemplate.findUnique({ where: { id } }) : null;
  if (id && !cur) return { error: await m("notFound") };
  const key = cur?.key ?? str(fd, "key");
  const channel = cur?.channel ?? str(fd, "channel");
  const purpose = cur?.purpose ?? (TEMPLATE_KEYS as Record<string, string>)[key] ?? str(fd, "purpose");
  const locale = cur?.locale ?? (["en", "hi", "pa"].includes(str(fd, "locale")) ? str(fd, "locale") : "en");
  if (!/^[a-z0-9_]{3,40}$/.test(key)) return { error: await m("key") };
  const problems = templateProblems({ channel, purpose, ...data });
  if (problems.length) return { error: await problemText(problems) };
  if (cur) {
    if (cur.status === "ARCHIVED") return { error: await m("archived") };
    const changed = (["subject", "body", "ctaLabel", "ctaUrl", "previewText", "plainText"] as const).some((k) => cur[k] !== data[k]);
    if (!changed && cur.name === data.name) return { message: await m("noChanges") };
    await db.$transaction([
      // The wording before this change is kept as a version (a rename alone is not a new version); an edit to approved
      // wording needs approving again.
      ...(changed ? [db.messageTemplateVersion.create({ data: { templateId: cur.id, version: cur.version, subject: cur.subject, body: cur.body, ctaLabel: cur.ctaLabel, ctaUrl: cur.ctaUrl, previewText: cur.previewText, plainText: cur.plainText, savedById: cur.updatedById } })] : []),
      db.messageTemplate.update({ where: { id: cur.id }, data: { ...data, ...(changed ? { version: cur.version + 1, status: "DRAFT", approvedById: null, approvedAt: null, updatedById: s.uid, ...(channel === "WHATSAPP" ? { providerStatus: "NOT_SUBMITTED" } : {}) } : {}) } }),
    ]);
    await audit(s, "TEMPLATE_UPDATED", "MessageTemplate", cur.id, { version: changed ? cur.version + 1 : cur.version });
    revalidatePath(`/admin/marketing/templates/${cur.id}`);
    return { message: await m(changed ? "savedNeedsApproval" : "saved") };
  }
  // Service emails (welcome, verification, orders and the rest) are built in and translated in code: only marketing
  // templates are made here, so nothing in this list pretends to change an email it does not send.
  if (purpose !== "MARKETING") return { error: await m("key") };
  if (await db.messageTemplate.findUnique({ where: { key_channel_locale: { key, channel, locale } } })) return { error: await m("exists") };
  const t = await db.messageTemplate.create({ data: { key, channel, purpose, locale, ...data, updatedById: s.uid, providerName: channel === "WHATSAPP" ? key : "" } });
  await audit(s, "TEMPLATE_CREATED", "MessageTemplate", t.id, { key, channel, purpose });
  redirect(`/admin/marketing/templates/${t.id}`);
}

/** approve | archive | provider (record the WhatsApp provider's decision). Approval: someone other than the last editor. */
export async function templateAction(_: FormState, fd: FormData): Promise<FormState> {
  const op = str(fd, "op");
  const s = await requirePermission(op === "approve" ? "marketing:approve" : "marketing:manage");
  const t = await db.messageTemplate.findUnique({ where: { id: str(fd, "id") } });
  if (!t) return { error: await m("notFound") };
  if (op === "approve") {
    if (t.status !== "DRAFT") return { error: await m("wrongStatus") };
    if (t.updatedById === s.uid) return { error: await m("ownWork") };
    const claims = claimWarnings(`${t.subject} ${t.body} ${t.previewText} ${t.plainText}`);
    if (t.purpose === "MARKETING" && fd.get("compliance") !== "on") return { error: await m("compliance") };
    const problems = templateProblems(t);
    if (problems.length) return { error: await problemText(problems) };
    await db.messageTemplate.update({ where: { id: t.id }, data: { status: "APPROVED", approvedById: s.uid, approvedAt: new Date() } });
    await audit(s, "TEMPLATE_APPROVED", "MessageTemplate", t.id, { version: t.version, claims });
  } else if (op === "archive") {
    await db.messageTemplate.update({ where: { id: t.id }, data: { status: "ARCHIVED" } });
    await audit(s, "TEMPLATE_ARCHIVED", "MessageTemplate", t.id);
  } else if (op === "provider") {
    const v = str(fd, "providerStatus");
    if (t.channel !== "WHATSAPP" || !["NOT_SUBMITTED", "PENDING", "APPROVED", "REJECTED"].includes(v)) return { error: await m("wrongStatus") };
    await db.messageTemplate.update({ where: { id: t.id }, data: { providerStatus: v } });
    await audit(s, "TEMPLATE_PROVIDER_STATUS", "MessageTemplate", t.id, { status: v });
  } else return { error: await m("wrongStatus") };
  revalidatePath(`/admin/marketing/templates/${t.id}`);
  return { message: await m(`done.${op}`) };
}

/**
 * AD-E4: restore an earlier version. The current wording is kept as a version first, the chosen wording becomes a new
 * version, and it needs approving again (by someone other than the person who restored it).
 */
export async function restoreTemplateVersion(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("marketing:manage");
  const v = await db.messageTemplateVersion.findUnique({ where: { id: str(fd, "versionId") }, include: { template: true } });
  if (!v || v.templateId !== str(fd, "id")) return { error: await m("notFound") };
  const cur = v.template;
  if (cur.status === "ARCHIVED") return { error: await m("archived") };
  if ((["subject", "body", "ctaLabel", "ctaUrl", "previewText", "plainText"] as const).every((k) => cur[k] === v[k])) return { message: await m("noChanges") };
  const problems = templateProblems({ channel: cur.channel, purpose: cur.purpose, subject: v.subject, body: v.body, ctaUrl: v.ctaUrl, previewText: v.previewText, plainText: v.plainText });
  if (problems.length) return { error: await problemText(problems) };
  await db.$transaction([
    db.messageTemplateVersion.create({ data: { templateId: cur.id, version: cur.version, subject: cur.subject, body: cur.body, ctaLabel: cur.ctaLabel, ctaUrl: cur.ctaUrl, previewText: cur.previewText, plainText: cur.plainText, savedById: cur.updatedById } }),
    db.messageTemplate.update({ where: { id: cur.id }, data: { subject: v.subject, body: v.body, ctaLabel: v.ctaLabel, ctaUrl: v.ctaUrl, previewText: v.previewText, plainText: v.plainText, version: cur.version + 1, status: "DRAFT", approvedById: null, approvedAt: null, updatedById: s.uid, ...(cur.channel === "WHATSAPP" ? { providerStatus: "NOT_SUBMITTED" } : {}) } }),
  ]);
  await audit(s, "TEMPLATE_VERSION_RESTORED", "MessageTemplate", cur.id, { from: v.version, version: cur.version + 1 });
  revalidatePath(`/admin/marketing/templates/${cur.id}`);
  return { message: await m("restored") };
}

/** Sends the template, filled with sample values and marked TEST, to the signed-in staff member only. */
export async function testTemplate(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("marketing:manage");
  const t = await db.messageTemplate.findUnique({ where: { id: str(fd, "id") } });
  if (!t) return { error: await m("notFound") };
  if (t.channel !== "EMAIL") return { error: await m("whatsappTest") };
  const me = await db.user.findUnique({ where: { id: s.uid }, select: { email: true, locale: true } });
  const { appUrl, emailConfigured, emailLang, sendEmail } = await import("@/lib/email");
  const { centreMessage } = await import("@/lib/email-templates");
  if (!emailConfigured() || !me?.email) return { error: await m("emailOff") };
  const sample = { first_name: "Asha", last_name: "Test", patient_id: "PAR-000000", website_url: appUrl(), order_reference: "ORD-TEST", appointment_date: "1 January 2027", support_email: "support@example.com", blog_title: "Sample article", unsubscribe_url: `${appUrl()}/unsubscribe/test` };
  const button = t.ctaUrl && t.ctaLabel ? { label: t.ctaLabel, url: fillVariables(t.ctaUrl, sample).text } : undefined;
  const r = await sendEmail(me.email, centreMessage(`[TEST] ${fillVariables(t.subject, sample).text}`, fillVariables(t.body, sample).text, { button, preheader: fillVariables(t.previewText, sample).text, plainText: fillVariables(t.plainText, sample).text }, await emailLang(me.locale)), { tag: "template_test" });
  await audit(s, "TEMPLATE_TEST_SENT", "MessageTemplate", t.id, { ok: r.ok });
  return r.ok ? { message: await m("testSent", { email: me.email }) } : { error: r.error };
}

// ───────────── Campaigns ─────────────

export async function saveCampaign(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("marketing:manage");
  const id = str(fd, "id");
  const name = str(fd, "name").slice(0, 120), type = str(fd, "type");
  if (name.length < 3) return { error: await m("name") };
  if (!(CAMPAIGN_TYPES as readonly string[]).includes(type) || type === "WHATSAPP") return { error: await m("type") };
  const tpl = await db.messageTemplate.findUnique({ where: { id: str(fd, "templateId") } });
  if (!tpl || tpl.purpose !== "MARKETING" || tpl.status !== "APPROVED" || tpl.channel !== "EMAIL") return { error: await m("templateApproved") };
  const seg = readSegment({ source: str(fd, "source"), locale: str(fd, "segLocale") || undefined, country: str(fd, "segCountry") || undefined });
  if (!seg) return { error: await m("segment") };
  const at = str(fd, "scheduledAt");
  // The form's date-time field has no time zone: it is read as UTC, as the field's hint says.
  const scheduledAt = at ? new Date(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at) ? `${at}:00Z` : at) : null;
  if (scheduledAt && (Number.isNaN(scheduledAt.getTime()) || scheduledAt < new Date(Date.now() - 60_000))) return { error: await m("when") };
  const data = { name, type, channel: "EMAIL", templateId: tpl.id, templateVersion: tpl.version, segment: JSON.stringify(seg), scheduledAt, claims: claimWarnings(`${tpl.subject} ${tpl.body} ${tpl.previewText} ${tpl.plainText}`).join(", ") };
  if (id) {
    const cur = await db.campaign.findUnique({ where: { id } });
    if (!cur || !["DRAFT", "REJECTED"].includes(cur.status)) return { error: await m("wrongStatus") };
    await db.campaign.update({ where: { id }, data: { ...data, status: "DRAFT" } });
    await audit(s, "CAMPAIGN_UPDATED", "Campaign", id);
    revalidatePath(`/admin/marketing/campaigns/${id}`);
    return { message: await m("saved") };
  }
  const c = await db.campaign.create({ data: { ...data, ref: newRef("CMP"), createdById: s.uid } });
  await audit(s, "CAMPAIGN_CREATED", "Campaign", c.id, { type });
  redirect(`/admin/marketing/campaigns/${c.id}`);
}

export async function campaignAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("marketing:manage");
  const op = str(fd, "op") as CampaignOp | "sendNow";
  const c = await db.campaign.findUnique({ where: { id: str(fd, "id") } });
  if (!c) return { error: await m("notFound") };
  const tpl = await db.messageTemplate.findUnique({ where: { id: c.templateId } });
  if (op === "sendNow") {
    if (c.status !== "APPROVED") return { error: await m("wrongStatus") };
    // "Send now" is scheduling for this minute; the same checks run at sending.
    await db.campaign.update({ where: { id: c.id }, data: { status: "SCHEDULED", scheduledAt: new Date() } });
    await audit(s, "CAMPAIGN_SEND_NOW", "Campaign", c.id);
    const { runDueCampaigns } = await import("@/lib/marketing");
    void runDueCampaigns().catch((e) => console.error(`[MARKETING] send: ${(e as Error).name}`));
    revalidatePath(`/admin/marketing/campaigns/${c.id}`);
    return { message: await m("sending") };
  }
  const move = campaignMove(c.status, op, {
    actorId: s.uid, createdById: c.createdById, canApprove: can(s.role, "marketing:approve"), complianceConfirmed: fd.get("compliance") === "on",
  });
  if ("error" in move) return { error: await m(move.error) };
  if (op === "approve" && (!tpl || tpl.status !== "APPROVED" || tpl.version !== c.templateVersion)) return { error: await m("templateChanged") };
  if (op === "schedule" && (!c.scheduledAt || c.scheduledAt < new Date())) return { error: await m("when") };
  const note = str(fd, "note").slice(0, 500);
  if ((op === "reject" || op === "return") && note.length < 3) return { error: await m("note") };
  await db.campaign.update({
    where: { id: c.id },
    data: {
      status: move.to,
      ...(op === "submit" ? { submittedAt: new Date() } : {}),
      ...(op === "approve" ? { approvedById: s.uid, approvedAt: new Date(), reviewedById: s.uid, complianceNote: note } : {}),
      ...(op === "reject" || op === "return" ? { reviewedById: s.uid, reviewNote: note } : {}),
    },
  });
  await audit(s, `CAMPAIGN_${op.toUpperCase()}`, "Campaign", c.id, op === "approve" ? { claims: c.claims } : undefined);
  revalidatePath(`/admin/marketing/campaigns/${c.id}`);
  return { message: await m(`done.${op}`) };
}

/** Staff add an address to the suppression list (for example a written request); only its hash is kept. */
export async function suppressAddress(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("marketing:manage");
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: await m("email") };
  const { unsubscribe } = await import("@/lib/marketing");
  const { emailHash } = await import("@/lib/email");
  await unsubscribe(emailHash(email), "STAFF");
  await db.marketingSuppression.update({ where: { emailHash: emailHash(email) }, data: { reason: "MANUAL" } }).catch(() => null);
  await audit(s, "MARKETING_SUPPRESSED", "MarketingSuppression", undefined);
  revalidatePath("/admin/marketing");
  return { message: await m("suppressed") };
}

// ───────────── Public: newsletter and unsubscribe (a patient's own choice is the Account › Privacy consent form) ─────────────

export async function newsletterSignup(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const email = normaliseEmail(str(fd, "email"));
  if (!email) return { error: t("marketing.public.email") };
  if (fd.get("agree") !== "on") return { error: t("marketing.public.agree") };
  const { startNewsletterSignup } = await import("@/lib/marketing");
  await startNewsletterSignup(email, str(fd, "name"), await getLocale());
  // Same answer whether or not the address is already on the list.
  return { message: t("marketing.public.checkEmail") };
}

export async function unsubscribeAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const { readUnsubscribeToken, unsubscribe } = await import("@/lib/marketing");
  const hash = readUnsubscribeToken(str(fd, "token"));
  if (!hash) return { error: t("marketing.public.badLink") };
  await unsubscribe(hash, "LINK");
  await audit(null, "MARKETING_UNSUBSCRIBED", "MarketingSuppression", undefined, { via: "link" });
  return { message: t("marketing.public.unsubscribed") };
}

/** The newsletter's emailed link opens a page; only this button confirms (mail scanners open links, they do not press buttons). */
export async function confirmNewsletterAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const wait = await limited("passwordReset");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const { confirmNewsletter } = await import("@/lib/marketing");
  if (!(await confirmNewsletter(str(fd, "token")))) return { error: t("marketing.public.badLink") };
  await audit(null, "NEWSLETTER_CONFIRMED", "MarketingContact", undefined);
  return { message: t("marketing.public.confirmed") };
}
