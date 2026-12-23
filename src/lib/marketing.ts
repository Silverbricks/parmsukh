import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";
import { db } from "./db";
import { appUrl, emailConfigured, emailHash, emailLang, maskEmail, sendEmail } from "./email";
import { centreMessage } from "./email-templates";
import { fillVariables, finalStatus } from "./comm-rules";
import { mayMarket, readSegment, type Segment } from "./marketing-rules";
import { newRef } from "./stories";

/**
 * Marketing Centre (P4, 18 Dec 2026). Consent is the only way onto a marketing list: a patient's recorded yes (account or
 * invitation) or a newsletter sign-up confirmed by email. Every marketing email carries a one-click unsubscribe link
 * (and List-Unsubscribe headers); unsubscribing, a bounce or a complaint puts the address on the suppression list,
 * which every send checks again at the moment of sending. Campaign sends go through the Communication Centre records.
 */

export const CONSENT_TEXT_VERSION = "marketing-2026-12-18";

// ───────────── Unsubscribe links (signed, no expiry, no database lookup needed to verify) ─────────────
const key = () => process.env.AUTH_SECRET || "parmsukh-unsubscribe";
const sig = (h: string) => createHmac("sha256", key()).update(`unsub:${h}`).digest("base64url").slice(0, 22);
export const unsubscribeToken = (email: string) => { const h = emailHash(email); return `${h}.${sig(h)}`; };
export function readUnsubscribeToken(t: string): string | null {
  const m = /^([0-9a-f]{32})\.([A-Za-z0-9_-]{22})$/.exec(t);
  if (!m) return null;
  const a = Buffer.from(sig(m[1])), b = Buffer.from(m[2]);
  return a.length === b.length && timingSafeEqual(a, b) ? m[1] : null;
}
export const unsubscribeUrl = (email: string) => `${appUrl()}/unsubscribe/${unsubscribeToken(email)}`;
/** For the List-Unsubscribe header: a POST here unsubscribes at once (mail clients' one-click button, RFC 8058). */
export const oneClickUrl = (email: string) => `${appUrl()}/api/unsubscribe/${unsubscribeToken(email)}`;

/**
 * Unsubscribes an address (by its hash): suppressed for every future campaign and the contact marked. Unless the caller
 * records the person's choice itself, the account's MARKETING consent is recorded as withdrawn too.
 */
export async function unsubscribe(hash: string, via: string, recordConsent = true) {
  await db.marketingSuppression.upsert({ where: { emailHash: hash }, create: { emailHash: hash, reason: "UNSUBSCRIBED" }, update: {} });
  const c = await db.marketingContact.findUnique({ where: { emailHash: hash } });
  if (c && !c.unsubscribedAt) await db.marketingContact.update({ where: { id: c.id }, data: { unsubscribedAt: new Date(), unsubscribeVia: via } });
  if (c?.userId && recordConsent) {
    const p = await db.patient.findUnique({ where: { userId: c.userId }, select: { id: true, mobile: true } });
    if (p) await db.consent.create({ data: { patientId: p.id, mobile: p.mobile, type: "MARKETING", granted: false, source: "UNSUBSCRIBE" } });
  }
  return !!c;
}

/**
 * Keeps the marketing list in step with a patient's own yes or no (account settings, invitation, registration); the
 * caller records the Consent row. A yes after an unsubscribe lifts that suppression (not a bounce or complaint). A no
 * from someone who never said yes changes nothing: the suppression list is for people who left, not for "not asked".
 */
export async function setPatientMarketing(userId: string, yes: boolean, source: "ACCOUNT" | "INVITATION" | "REGISTRATION") {
  const u = await db.user.findUnique({ where: { id: userId }, select: { email: true, name: true, locale: true, patient: { select: { id: true, mobile: true, country: true } } } });
  if (!u?.email) return;
  const h = emailHash(u.email);
  if (yes) {
    await db.marketingSuppression.deleteMany({ where: { emailHash: h, reason: "UNSUBSCRIBED" } });
    await db.marketingContact.upsert({
      where: { emailHash: h },
      create: { email: u.email, emailHash: h, name: u.name, userId, locale: u.locale ?? "en", country: u.patient?.country ?? "", source, consentAt: new Date(), consentText: CONSENT_TEXT_VERSION, confirmedAt: new Date() },
      update: { userId, consentAt: new Date(), consentText: CONSENT_TEXT_VERSION, confirmedAt: new Date(), unsubscribedAt: null, unsubscribeVia: "" },
    });
  } else {
    const c = await db.marketingContact.findUnique({ where: { emailHash: h }, select: { consentAt: true, unsubscribedAt: true } });
    if (c?.consentAt && !c.unsubscribedAt) await unsubscribe(h, source, false);
  }
}

// ───────────── Newsletter sign-up (double opt-in) ─────────────
const tokenHash = (t: string) => createHash("sha256").update(t).digest("hex");

/** Starts a newsletter sign-up: the yes counts only after the emailed link is opened and confirmed. Same answer whether or not the address is known. */
export async function startNewsletterSignup(email: string, name: string, locale: string) {
  const h = emailHash(email);
  const existing = await db.marketingContact.findUnique({ where: { emailHash: h } });
  if (existing && existing.consentAt && !existing.unsubscribedAt && existing.confirmedAt) return { already: true };
  const token = randomBytes(32).toString("base64url");
  await db.marketingContact.upsert({
    where: { emailHash: h },
    create: { email, emailHash: h, name: name.slice(0, 80), locale, source: "NEWSLETTER", confirmToken: tokenHash(token) },
    update: { confirmToken: tokenHash(token), name: existing?.name || name.slice(0, 80) },
  });
  if (!emailConfigured()) return { sent: false };
  const { t } = await emailLang(locale);
  const link = `${appUrl()}/newsletter/confirm/${token}`;
  const r = await sendEmail(email, centreMessage(t("emails.newsletter.subject"), t("emails.newsletter.body"), { button: { label: t("emails.newsletter.button"), url: link } }, await emailLang(locale)), { idempotencyKey: `nl-${h}-${token.slice(0, 8)}`, tag: "newsletter_confirm" });
  return { sent: r.ok };
}

export async function confirmNewsletter(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const c = await db.marketingContact.findUnique({ where: { confirmToken: tokenHash(token) } });
  if (!c) return false;
  await db.$transaction([
    db.marketingContact.update({ where: { id: c.id }, data: { confirmToken: null, confirmedAt: new Date(), consentAt: new Date(), consentText: CONSENT_TEXT_VERSION, unsubscribedAt: null, unsubscribeVia: "" } }),
    db.marketingSuppression.deleteMany({ where: { emailHash: c.emailHash, reason: "UNSUBSCRIBED" } }),
  ]);
  return true;
}

// ───────────── Audience ─────────────

/** Everyone a segment reaches now: consenting, confirmed, not unsubscribed or suppressed, one row per address. */
export async function audience(seg: Segment) {
  const contacts = await db.marketingContact.findMany({
    where: {
      consentAt: { not: null },
      ...(seg.source === "PATIENTS" ? { userId: { not: null } } : seg.source === "NEWSLETTER" ? { source: "NEWSLETTER" } : {}),
      ...(seg.locale ? { locale: seg.locale } : {}),
      ...(seg.country ? { country: seg.country } : {}),
    },
  });
  const suppressed = new Set((await db.marketingSuppression.findMany({ where: { emailHash: { in: contacts.map((c) => c.emailHash) } }, select: { emailHash: true } })).map((s) => s.emailHash));
  // Accounts that were switched off are not marketed to.
  const inactive = new Set((await db.user.findMany({ where: { id: { in: contacts.map((c) => c.userId).filter((x): x is string => !!x) }, active: false }, select: { id: true } })).map((u) => u.id));
  return contacts.filter((c) => mayMarket({ consentAt: c.consentAt, unsubscribedAt: c.unsubscribedAt, confirmedAt: c.confirmedAt, needsConfirmation: c.source === "NEWSLETTER" }, suppressed.has(c.emailHash)) && !(c.userId && inactive.has(c.userId)));
}

/** Aggregate numbers for the Marketing Centre (never a list of people). */
export async function marketingStats() {
  const [subscribed, unsubscribed, suppressed, pending] = await Promise.all([
    db.marketingContact.count({ where: { consentAt: { not: null }, unsubscribedAt: null } }),
    db.marketingContact.count({ where: { unsubscribedAt: { not: null } } }),
    db.marketingSuppression.count(),
    db.marketingContact.count({ where: { consentAt: null, confirmToken: { not: null } } }),
  ]);
  return { subscribed, unsubscribed, suppressed, pending };
}

// ───────────── Sending a campaign ─────────────

/**
 * Sends a scheduled campaign whose time has come: the audience is worked out now (consent re-checked), each address once;
 * nobody who already received this campaign gets it again. Runs from the background job and from "Send now".
 */
export async function runDueCampaigns(now = new Date()) {
  const due = await db.campaign.findMany({ where: { status: "SCHEDULED", scheduledAt: { lte: now } }, orderBy: { scheduledAt: "asc" } });
  let sent = 0;
  for (const c of due) {
    const claim = await db.campaign.updateMany({ where: { id: c.id, status: "SCHEDULED" }, data: { status: "SENDING" } });
    if (claim.count !== 1) continue;
    sent += await sendCampaign(c.id);
  }
  return sent;
}

async function sendCampaign(id: string) {
  const c = await db.campaign.findUniqueOrThrow({ where: { id } });
  const tpl = await db.messageTemplate.findUnique({ where: { id: c.templateId } });
  const seg = readSegment(JSON.parse(c.segment || "null"));
  // The template must still be the approved version the campaign was approved with.
  if (!tpl || tpl.status !== "APPROVED" || tpl.version !== c.templateVersion || !seg || c.channel !== "EMAIL") {
    await db.campaign.update({ where: { id }, data: { status: "CANCELLED", reviewNote: "auto:templateChanged" } });
    return 0;
  }
  const people = await audience(seg);
  // Nobody to send to at the moment of sending (everyone unsubscribed, for example): not reported as sent.
  if (!people.length) {
    await db.campaign.update({ where: { id }, data: { status: "CANCELLED", reviewNote: "auto:noAudience", audienceCount: 0 } });
    return 0;
  }
  const msg = await db.commMessage.create({
    data: {
      ref: newRef("MSG"), kind: "CAMPAIGN", purpose: "MARKETING", category: "MARKETING", channel: "EMAIL", status: "SENDING", subject: tpl.subject, body: tpl.body,
      templateKey: tpl.key, campaignId: c.id, audience: JSON.stringify({ type: "CAMPAIGN", segment: seg }), createdById: c.createdById, queuedAt: new Date(),
      recipients: { create: people.map((p) => ({ userId: p.userId, toMasked: maskEmail(p.email), toHash: p.emailHash, status: "QUEUED" })) },
    },
  });
  await db.campaign.update({ where: { id }, data: { messageId: msg.id, audienceCount: people.length } });
  const byHash = new Map(people.map((p) => [p.emailHash, p]));
  let n = 0;
  for (const r of await db.commRecipient.findMany({ where: { messageId: msg.id, status: "QUEUED" } })) {
    const cur = await db.campaign.findUnique({ where: { id }, select: { status: true } });
    if (cur?.status !== "SENDING") break; // cancelled while sending
    const p = byHash.get(r.toHash)!;
    // Checked again at the moment of sending: an unsubscribe a second ago still counts.
    if (await db.marketingSuppression.findUnique({ where: { emailHash: r.toHash } })) { await db.commRecipient.update({ where: { id: r.id }, data: { status: "SKIPPED", skipReason: "SUPPRESSED" } }); continue; }
    const first = p.name.split(/\s+/)[0] ?? "";
    const vars = { first_name: first, last_name: p.name.split(/\s+/).slice(1).join(" "), website_url: appUrl(), unsubscribe_url: unsubscribeUrl(p.email), support_email: "" };
    const subject = fillVariables(tpl.subject, vars), body = fillVariables(tpl.body, { ...vars, first_name: first || "there" });
    const button = tpl.ctaUrl && tpl.ctaLabel ? { label: tpl.ctaLabel, url: fillVariables(tpl.ctaUrl, vars).text } : undefined;
    const res = await sendEmail(p.email, centreMessage(subject.text, body.text, { button, unsubscribeUrl: vars.unsubscribe_url, preheader: fillVariables(tpl.previewText, vars).text, plainText: fillVariables(tpl.plainText, { ...vars, first_name: first || "there" }).text }, await emailLang(p.locale)), {
      idempotencyKey: `cmp-${c.id}-${r.toHash}`, tag: "campaign", listUnsubscribe: oneClickUrl(p.email),
    });
    await db.commRecipient.update({ where: { id: r.id }, data: res.ok ? { status: "SENT", providerMessageId: res.id, sentAt: new Date() } : { status: "FAILED", error: res.error.slice(0, 300) } });
    n++;
    const gap = Number(process.env.COMM_SEND_GAP_MS ?? "550");
    if (gap > 0) await new Promise((x) => setTimeout(x, gap));
  }
  const rec = await db.commRecipient.findMany({ where: { messageId: msg.id }, select: { status: true } });
  const fin = finalStatus(rec);
  await db.commMessage.update({ where: { id: msg.id }, data: { status: fin, sentAt: new Date() } });
  await db.campaign.updateMany({ where: { id, status: "SENDING" }, data: { status: "SENT" } });
  return n;
}
