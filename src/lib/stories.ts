import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { db } from "./db";
import { audit } from "./audit";
import { openText, sealText } from "./secure-data";
import { staffAlert } from "./staff-alerts";
import { can } from "./rbac";
import type { Role } from "./session";
import type { Story, StoryConsent, StoryMedia } from "@prisma/client";

/**
 * Patient stories (Privacy release P1: Phase 16 + addendum, Master Development Command of 17 Dec 2026).
 *
 * Five permanent classifications. Genuine stories need the patient's own, separate, signed story consent (never the
 * general Terms, registration or treatment consent) plus privacy (or identity-risk) and clinical review by different
 * people; reconstructed cases need clinical verification and an editorial review; illustrative examples are fictional and
 * labelled so. Every rule here is enforced on the server: the public pages read only `live` stories that pass
 * `publishProblems` at the moment of reading, and `enforceStoryConsents` takes down anything whose consent lapses.
 */
export const CLASSIFICATIONS = ["GENUINE_REAL_NAME", "GENUINE_ANONYMOUS", "GENUINE_FICTIONAL_NAME", "RECONSTRUCTED", "ILLUSTRATIVE"] as const;
export type Classification = (typeof CLASSIFICATIONS)[number];
export const GENUINE: readonly string[] = ["GENUINE_REAL_NAME", "GENUINE_ANONYMOUS", "GENUINE_FICTIONAL_NAME"];
export const isGenuine = (c: string) => GENUINE.includes(c);
/** The attribution a genuine classification needs in the patient's consent. */
export const ATTRIBUTION_FOR: Record<string, string> = { GENUINE_REAL_NAME: "REAL", GENUINE_ANONYMOUS: "ANONYMOUS", GENUINE_FICTIONAL_NAME: "FICTIONAL" };

export const CATEGORIES = ["HEALTH_CONDITIONS", "HERBAL", "HOMOEOPATHY", "AYURVEDA", "TREATMENT", "EXPERIENCE"] as const;
export const CHANNELS = ["WEBSITE", "ARTICLES", "SOCIAL", "MARKETING"] as const;
export const MEDIA_KINDS = ["PHOTO", "VIDEO", "DOCUMENT"] as const;
/** The consent question that covers each channel and each media kind (each is a separate answer on the form). */
const CHANNEL_CONSENT = { WEBSITE: "website", ARTICLES: "articles", SOCIAL: "social", MARKETING: "marketing" } as const;
const MEDIA_CONSENT = { PHOTO: "photos", VIDEO: "videos", DOCUMENT: "documents" } as const;

/** Version of the patient story consent form (text in locales stories.consent.*); a new wording needs a new version. */
export const STORY_CONSENT_VERSION = "2026-12-17";

export const STEPS = ["CONSENT_CHECK", "PRIVACY_REVIEW", "CLINICAL_REVIEW", "EDITORIAL_REVIEW", "FINAL_APPROVAL"] as const;
export type Step = (typeof STEPS)[number];
/** Mandatory reviews per classification, in order (Draft → … → Approved → Scheduled/Published). */
export function requiredSteps(c: string): Step[] {
  if (isGenuine(c)) return ["CONSENT_CHECK", "PRIVACY_REVIEW", "CLINICAL_REVIEW", "EDITORIAL_REVIEW", "FINAL_APPROVAL"];
  if (c === "RECONSTRUCTED") return ["CLINICAL_REVIEW", "EDITORIAL_REVIEW", "FINAL_APPROVAL"];
  return ["EDITORIAL_REVIEW", "FINAL_APPROVAL"];
}
/** Who may sign off each step. */
const STEP_PERMISSION = {
  CONSENT_CHECK: "stories:source", PRIVACY_REVIEW: "stories:privacy", CLINICAL_REVIEW: "stories:clinical",
  EDITORIAL_REVIEW: "stories:publish", FINAL_APPROVAL: "stories:publish",
} as const;
export const canSignStep = (role: Role, step: Step) => can(role, STEP_PERMISSION[step]);

/** Identity-risk checklist: the privacy reviewer confirms each is absent or removed (Phase 16 §7). */
export const RISK_CHECKS = ["names", "datesAges", "locations", "occupation", "family", "rareCondition", "rareTreatment", "photosVideos", "documentsMetadata", "otherCircumstances"] as const;

type Actor = { uid: string; role: Role };
export type StoryError = { ok: false; error: string };

// ───────────── references and tokens ─────────────

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newRef(prefix: string) {
  const b = randomBytes(6);
  return `${prefix}-${[...b].map((x) => ALPHA[x % ALPHA.length]).join("")}`;
}
/** A signed token for a privacy case (lets a guest follow their case without an account). */
export function caseToken(ref: string) {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`privacy-case:${ref}`).digest("hex").slice(0, 32);
}
export function caseTokenOk(ref: string, token: string) {
  const a = Buffer.from(caseToken(ref)), b = Buffer.from(String(token));
  return a.length === b.length && timingSafeEqual(a, b);
}
export const newReceiptToken = () => randomBytes(24).toString("hex");

export const sealJson = (o: unknown) => sealText(JSON.stringify(o));
export function openJson<T>(s: string | null | undefined): T | null {
  if (!s) return null;
  const t = openText(s);
  if (t === null) return null;
  try { return JSON.parse(t) as T; } catch { return null; }
}

// ───────────── consent ─────────────

export type ConsentAnswers = Pick<StoryConsent, "condition" | "treatment" | "outcomes" | "website" | "articles" | "social" | "marketing" | "photos" | "videos" | "documents" | "attribution">;

/** Why a consent cannot support publication now (empty = it can). */
export function consentProblems(c: StoryConsent | null, now = new Date()): string[] {
  if (!c) return ["noConsent"];
  const p: string[] = [];
  if (c.status === "WITHDRAWN" || c.withdrawnAt) p.push("withdrawn");
  else if (c.status === "EXPIRED" || (c.expiresAt && c.expiresAt <= now)) p.push("expired");
  else if (c.status !== "ACTIVE") p.push("notActive");
  if (!c.identityVerified) p.push("identityNotVerified");
  if (c.onBehalf !== "SELF" && !c.authorityChecked) p.push("authorityNotChecked");
  if (!c.refusalUnderstood) p.push("refusalNotConfirmed");
  return p;
}

/**
 * Everything that stops a story from being public right now. Used before publishing AND on every public read, so a
 * story whose consent was withdrawn a second ago is not shown even before the take-down job runs.
 */
export function publishProblems(s: Pick<Story, "classification" | "channels" | "mentionsTreatment" | "mentionsOutcomes" | "displayName" | "displayPlace" | "privacyById" | "clinicalById" | "editorialById" | "finalById" | "createdById" | "clinicalSource">,
  consent: StoryConsent | null, media: Pick<StoryMedia, "kind" | "metadataChecked" | "removedAt">[], now = new Date(), channel: (typeof CHANNELS)[number] = "WEBSITE"): string[] {
  const p: string[] = [];
  if (!(CLASSIFICATIONS as readonly string[]).includes(s.classification)) return ["classification"];
  const channels = s.channels.split(",").map((x) => x.trim()).filter(Boolean);
  if (!channels.includes(channel)) p.push(`channelNotRequested:${channel}`);
  const steps = requiredSteps(s.classification);
  if (steps.includes("PRIVACY_REVIEW") && !s.privacyById) p.push("privacyReview");
  if (steps.includes("CLINICAL_REVIEW") && (!s.clinicalById || !s.clinicalSource.trim())) p.push("clinicalReview");
  if (!s.editorialById) p.push("editorialReview");
  if (!s.finalById) p.push("finalApproval");
  if (isGenuine(s.classification)) {
    p.push(...consentProblems(consent, now));
    if (consent) {
      if (consent.attribution !== ATTRIBUTION_FOR[s.classification]) p.push("attributionMismatch");
      if (!consent.condition) p.push("noConsent:condition");
      if (s.mentionsTreatment && !consent.treatment) p.push("noConsent:treatment");
      if (s.mentionsOutcomes && !consent.outcomes) p.push("noConsent:outcomes");
      for (const ch of channels) if (!(consent as Record<string, unknown>)[CHANNEL_CONSENT[ch as keyof typeof CHANNEL_CONSENT]]) p.push(`noConsent:channel:${ch}`);
      for (const m of media.filter((x) => !x.removedAt)) if (!(consent as Record<string, unknown>)[MEDIA_CONSENT[m.kind as keyof typeof MEDIA_CONSENT]]) p.push(`noConsent:media:${m.kind}`);
    }
    if (s.privacyById && s.clinicalById && s.privacyById === s.clinicalById) p.push("sameReviewer");
  }
  if (s.classification === "GENUINE_REAL_NAME" && !s.displayName.trim()) p.push("displayName");
  if (s.classification === "GENUINE_FICTIONAL_NAME" && (!s.displayName.trim() || !s.displayPlace.trim())) p.push("fictionalIdentity");
  if (s.classification === "GENUINE_ANONYMOUS" && s.displayName.trim()) p.push("anonymousHasName");
  for (const m of media.filter((x) => !x.removedAt)) if (!m.metadataChecked) p.push(`mediaNotChecked:${m.kind}`);
  for (const by of [s.privacyById, s.clinicalById, s.editorialById, s.finalById]) if (by && by === s.createdById) p.push("selfApproval");
  return [...new Set(p)];
}

// ───────────── fictional identity ─────────────

// Invented names and places for "name and place changed" stories. A suggestion is never the patient's own name or town.
const FIRST = ["Aarav", "Ishaan", "Kabir", "Rehan", "Vihaan", "Arjun", "Devansh", "Nikhil", "Anaya", "Myra", "Kiara", "Saanvi", "Tara", "Riya", "Meher", "Naina", "Liam", "Noah", "Ethan", "Olivia", "Ava", "Chloe", "Zara", "Leo"];
const PLACE_A = ["Amber", "Cedar", "Willow", "Silver", "Saffron", "Lotus", "Maple", "River", "Sandal", "Jasmine", "Harbour", "Juniper"];
const PLACE_B = ["field", "vale", "brook", " Nagar", "pur", " Heights", "wood", "ton", " Grove", " Park"];
export function suggestFictional(avoid: { name?: string; place?: string } = {}) {
  const pick = <T,>(a: readonly T[]) => a[randomBytes(1)[0] % a.length];
  const bad = (x: string, real?: string) => !!real && real.toLowerCase().split(/\s+/).some((w) => w.length > 2 && x.toLowerCase().includes(w));
  for (let i = 0; i < 50; i++) {
    const name = pick(FIRST);
    const place = `${pick(PLACE_A)}${pick(PLACE_B)}`.trim();
    if (!bad(name, avoid.name) && !bad(place, avoid.place)) return { name, place };
  }
  return { name: "A.", place: "a town in the region" };
}

// ───────────── workflow ─────────────

async function event(storyId: string, action: string, from: string, to: string, userId: string | null, note = "") {
  await db.storyEvent.create({ data: { storyId, action, fromStatus: from, toStatus: to, userId, note: note.slice(0, 500) } });
}

/** The next mandatory step after `status` for this classification, or APPROVED. */
export function nextStatus(classification: string, status: string): string {
  const steps = requiredSteps(classification);
  if (status === "DRAFT") return steps[0];
  const i = steps.indexOf(status as Step);
  return i >= 0 && i < steps.length - 1 ? steps[i + 1] : "APPROVED";
}

const STEP_FIELD: Record<Step, keyof Story | null> = { CONSENT_CHECK: null, PRIVACY_REVIEW: "privacyById", CLINICAL_REVIEW: "clinicalById", EDITORIAL_REVIEW: "editorialById", FINAL_APPROVAL: "finalById" };
const STEP_AT: Record<Step, string | null> = { CONSENT_CHECK: null, PRIVACY_REVIEW: "privacyAt", CLINICAL_REVIEW: "clinicalAt", EDITORIAL_REVIEW: "editorialAt", FINAL_APPROVAL: "finalAt" };

/** Sends a draft (new or a correction) into its first mandatory review. Earlier sign-offs are cleared. */
export async function submitForReview(storyId: string, actor: Actor): Promise<{ ok: true; status: string } | StoryError> {
  if (!can(actor.role, "stories:edit")) return { ok: false, error: "forbidden" };
  const s = await db.story.findUnique({ where: { id: storyId } });
  if (!s || s.status !== "DRAFT") return { ok: false, error: "state" };
  if (!s.title.trim() || !s.body.trim()) return { ok: false, error: "incomplete" };
  if (isGenuine(s.classification) && !s.consentId) return { ok: false, error: "noConsent" };
  const to = nextStatus(s.classification, "DRAFT");
  await db.story.update({ where: { id: s.id }, data: { status: to, privacyById: null, privacyAt: null, clinicalById: null, clinicalAt: null, editorialById: null, editorialAt: null, finalById: null, finalAt: null } });
  await event(s.id, "SUBMITTED", s.status, to, actor.uid);
  await audit(actor, "STORY_SUBMITTED_FOR_REVIEW", "Story", s.id, { classification: s.classification });
  await staffAlert(`Story ${s.ref} needs ${to.replace(/_/g, " ").toLowerCase()}`, `Story ${s.ref} is waiting in Admin › Patient stories.`);
  return { ok: true, status: to };
}

/**
 * Signs off the story's current step. Enforced: the right permission, never your own story (author, or the patient's
 * submission), privacy and clinical by different people, the consent check passes, the identity-risk checklist is
 * complete, and the clinical source is described.
 */
export async function approveStep(storyId: string, actor: Actor, input: { note?: string; risk?: Record<string, boolean>; clinicalSource?: string } = {}): Promise<{ ok: true; status: string } | StoryError> {
  const s = await db.story.findUnique({ where: { id: storyId }, include: { media: true } });
  if (!s || !(STEPS as readonly string[]).includes(s.status)) return { ok: false, error: "state" };
  const step = s.status as Step;
  if (!canSignStep(actor.role, step)) return { ok: false, error: "forbidden" };
  if (s.createdById === actor.uid) return { ok: false, error: "ownStory" };
  if (s.submissionId) {
    const sub = await db.storySubmission.findUnique({ where: { id: s.submissionId }, select: { userId: true } });
    if (sub?.userId && sub.userId === actor.uid) return { ok: false, error: "ownStory" };
  }
  const consent = s.consentId ? await db.storyConsent.findUnique({ where: { id: s.consentId } }) : null;
  const data: Record<string, unknown> = {};
  if (step === "CONSENT_CHECK") {
    const p = consentProblems(consent);
    if (p.length) return { ok: false, error: `consent:${p[0]}` };
    if (consent!.attribution !== ATTRIBUTION_FOR[s.classification]) return { ok: false, error: "consent:attributionMismatch" };
  }
  if (step === "PRIVACY_REVIEW") {
    const risk = input.risk ?? {};
    if (!RISK_CHECKS.every((k) => risk[k] === true)) return { ok: false, error: "riskChecklist" };
    if (s.clinicalById === actor.uid) return { ok: false, error: "sameReviewer" };
    if (s.media.some((m) => !m.removedAt && !m.metadataChecked)) return { ok: false, error: "mediaNotChecked" };
    if (s.classification === "GENUINE_FICTIONAL_NAME") {
      if (!s.displayName.trim() || !s.displayPlace.trim()) return { ok: false, error: "fictionalIdentity" };
      // Compare with every real identity we hold: the submission (story's or consent's) and the person who signed.
      const subId = s.submissionId ?? consent?.submissionId ?? null;
      const src = subId ? await sourceIdentity(subId) : null;
      const signer = openJson<{ name?: string; onBehalfName?: string }>(consent?.sealedSigner);
      const names = [src?.name, signer?.name, signer?.onBehalfName].filter(Boolean) as string[];
      const clash = (shown: string, real?: string) => !!real && real.toLowerCase().split(/\s+/).some((w) => w.length > 2 && shown.toLowerCase().includes(w));
      if (names.some((n) => clash(s.displayName, n) || clash(s.displayPlace, n)) || clash(s.displayPlace, src?.place)) return { ok: false, error: "fictionalMatchesReal" };
    }
    if (s.classification === "GENUINE_ANONYMOUS" && s.displayName.trim()) return { ok: false, error: "anonymousHasName" };
    data.identityRisk = JSON.stringify(risk);
  }
  if (step === "CLINICAL_REVIEW") {
    if (isGenuine(s.classification) && s.privacyById === actor.uid) return { ok: false, error: "sameReviewer" };
    const src = (input.clinicalSource ?? s.clinicalSource).trim();
    if (src.length < 10) return { ok: false, error: "clinicalSource" };
    data.clinicalSource = src.slice(0, 1000);
  }
  const by = STEP_FIELD[step], at = STEP_AT[step];
  if (by && at) { data[by] = actor.uid; data[at] = new Date(); }
  const to = nextStatus(s.classification, step);
  data.status = to;
  await db.story.update({ where: { id: s.id }, data });
  await event(s.id, `APPROVED_${step}`, step, to, actor.uid, input.note ?? "");
  await audit(actor, "STORY_STEP_APPROVED", "Story", s.id, { step });
  if (to !== "APPROVED") await staffAlert(`Story ${s.ref} needs ${to.replace(/_/g, " ").toLowerCase()}`, `Story ${s.ref} is waiting in Admin › Patient stories.`);
  return { ok: true, status: to };
}

/** Sends the story back to draft (with a reason) or rejects it outright. */
export async function returnStory(storyId: string, actor: Actor, note: string, reject = false): Promise<{ ok: true } | StoryError> {
  const s = await db.story.findUnique({ where: { id: storyId } });
  if (!s || !(STEPS as readonly string[]).includes(s.status) && s.status !== "APPROVED") return { ok: false, error: "state" };
  const step = (s.status === "APPROVED" ? "FINAL_APPROVAL" : s.status) as Step;
  if (!canSignStep(actor.role, step)) return { ok: false, error: "forbidden" };
  if (!note.trim()) return { ok: false, error: "note" };
  const to = reject ? "REJECTED" : "DRAFT";
  await db.story.update({ where: { id: s.id }, data: { status: to } });
  await event(s.id, reject ? "REJECTED" : "RETURNED", s.status, to, actor.uid, note);
  await audit(actor, reject ? "STORY_REJECTED" : "STORY_RETURNED", "Story", s.id, { step });
  return { ok: true };
}

/** The frozen public copy: only the fields a visitor may see. */
export type PublicCopy = { title: string; summary: string; body: string; displayName: string; displayPlace: string; category: string; classification: string; seoTitle: string; seoDescription: string; version: number };
/** The sign-offs and scope the public copy was approved with (checked on every read, independent of later edits). */
type ApprovedScope = Pick<Story, "classification" | "channels" | "mentionsTreatment" | "mentionsOutcomes" | "displayName" | "displayPlace" | "privacyById" | "clinicalById" | "editorialById" | "finalById" | "createdById" | "clinicalSource"> & { mediaIds: string[] };
type Snapshot = PublicCopy & { approved: ApprovedScope };
const snapshotOf = (s: Story) => (s.publishedJson ? (JSON.parse(s.publishedJson) as Snapshot) : null);
/** Problems with the LIVE public copy of a story now (its approved scope, the current consent, its approved media). */
export function liveProblems(s: Story & { media: StoryMedia[] }, consent: StoryConsent | null, now = new Date()) {
  const snap = snapshotOf(s);
  if (!s.live || !snap?.approved) return ["notLive"];
  return publishProblems(snap.approved, consent, s.media.filter((m) => snap.approved.mediaIds.includes(m.id)), now);
}

/** Publishes (or schedules) an approved story; re-checks every rule first. Corrections replace the public copy here. */
export async function publishStory(storyId: string, actor: Actor, when?: Date): Promise<{ ok: true; scheduled: boolean } | StoryError> {
  if (!can(actor.role, "stories:publish")) return { ok: false, error: "forbidden" };
  const s = await db.story.findUnique({ where: { id: storyId }, include: { media: true } });
  if (!s || (s.status !== "APPROVED" && s.status !== "SCHEDULED")) return { ok: false, error: "state" };
  const consent = s.consentId ? await db.storyConsent.findUnique({ where: { id: s.consentId } }) : null;
  const p = publishProblems(s, consent, s.media);
  if (p.length) return { ok: false, error: `rule:${p[0]}` };
  if (when && when.getTime() > Date.now() + 60_000) {
    await db.story.update({ where: { id: s.id }, data: { status: "SCHEDULED", scheduledAt: when } });
    await event(s.id, "SCHEDULED", s.status, "SCHEDULED", actor.uid, when.toISOString());
    await audit(actor, "STORY_SCHEDULED", "Story", s.id);
    return { ok: true, scheduled: true };
  }
  await goLive(s, actor.uid, "PUBLISHED");
  await audit(actor, "STORY_PUBLISHED", "Story", s.id, { version: s.version });
  return { ok: true, scheduled: false };
}

async function goLive(s: Story & { media: StoryMedia[] }, userId: string | null, action: string) {
  const approved: ApprovedScope = { classification: s.classification, channels: s.channels, mentionsTreatment: s.mentionsTreatment, mentionsOutcomes: s.mentionsOutcomes,
    displayName: s.displayName, displayPlace: s.displayPlace, privacyById: s.privacyById, clinicalById: s.clinicalById, editorialById: s.editorialById, finalById: s.finalById,
    createdById: s.createdById, clinicalSource: s.clinicalSource, mediaIds: s.media.filter((m) => !m.removedAt).map((m) => m.id) };
  const copy: Snapshot = { approved, title: s.title, summary: s.summary, body: s.body, displayName: s.classification === "GENUINE_ANONYMOUS" ? "" : s.displayName, displayPlace: s.classification === "GENUINE_ANONYMOUS" ? "" : s.displayPlace, category: s.category, classification: s.classification, seoTitle: s.seoTitle, seoDescription: s.seoDescription, version: s.version };
  const correction = s.live;
  await db.story.update({ where: { id: s.id }, data: { status: "PUBLISHED", live: true, publishedJson: JSON.stringify(copy), publishedAt: correction ? s.publishedAt : new Date(), scheduledAt: null, unpublishedAt: null, unpublishReason: "", version: s.version + 1 } });
  await event(s.id, correction ? "CORRECTION_PUBLISHED" : action, s.status, "PUBLISHED", userId, `version ${s.version}`);
  await staffAlert(`Story ${s.ref} published`, `Story ${s.ref} is now public (version ${s.version}).`);
}

/** Starts a correction: the working copy goes back to draft; the public keeps the last approved copy meanwhile. */
export async function startCorrection(storyId: string, actor: Actor, note: string): Promise<{ ok: true } | StoryError> {
  if (!can(actor.role, "stories:edit")) return { ok: false, error: "forbidden" };
  const s = await db.story.findUnique({ where: { id: storyId } });
  if (!s || s.status !== "PUBLISHED") return { ok: false, error: "state" };
  await db.story.update({ where: { id: s.id }, data: { status: "DRAFT" } });
  await event(s.id, "CORRECTION_STARTED", "PUBLISHED", "DRAFT", actor.uid, note);
  await audit(actor, "STORY_CORRECTION_STARTED", "Story", s.id);
  return { ok: true };
}

/**
 * Takes a story off the site at once (withdrawn or expired consent, a removal request, staff decision). The public copy
 * and media stop being served immediately (pages and media are rendered per request; the sitemap is built per request).
 */
export async function unpublishStory(storyId: string, reason: string, actor: Actor | null, action = "UNPUBLISHED") {
  const userId = actor?.uid ?? null;
  const s = await db.story.findUnique({ where: { id: storyId } });
  if (!s || (!s.live && s.status !== "SCHEDULED")) return false;
  await db.story.update({ where: { id: s.id }, data: { live: false, status: "WITHDRAWN", unpublishedAt: new Date(), unpublishReason: reason.slice(0, 300), scheduledAt: null } });
  await db.storyMedia.updateMany({ where: { storyId: s.id, removedAt: null }, data: { removedAt: new Date() } });
  await event(s.id, action, s.status, "WITHDRAWN", userId, reason);
  await audit(actor, "STORY_UNPUBLISHED", "Story", s.id, { reason: action });
  await staffAlert(`Story ${s.ref} taken down`, `Story ${s.ref} was removed from the website (${action.toLowerCase().replace(/_/g, " ")}). Follow the removal process for any copies shared elsewhere.`);
  return true;
}

/**
 * Hourly (and after every withdrawal): expires lapsed consents, takes down live or scheduled stories that may no longer
 * be shown, and publishes scheduled stories whose time has come (after re-checking every rule).
 */
export async function enforceStoryConsents(now = new Date()) {
  const expired = await db.storyConsent.updateMany({ where: { status: "ACTIVE", expiresAt: { lte: now } }, data: { status: "EXPIRED" } });
  let removed = 0, published = 0;
  const live = await db.story.findMany({ where: { OR: [{ live: true }, { status: "SCHEDULED" }] }, include: { media: true } });
  for (const s of live) {
    const consent = s.consentId ? await db.storyConsent.findUnique({ where: { id: s.consentId } }) : null;
    // Live stories are checked as approved (a correction in progress does not take them down); scheduled ones as they stand.
    const p = s.live ? liveProblems(s, consent, now) : publishProblems(s, consent, s.media, now);
    if (p.length) {
      const why = p.includes("withdrawn") ? "CONSENT_WITHDRAWN" : p.includes("expired") ? "CONSENT_EXPIRED" : "RULE_FAILED";
      if (await unpublishStory(s.id, `Automatic: ${p.join(", ")}`, null, why)) removed++;
      continue;
    }
    if (s.status === "SCHEDULED" && s.scheduledAt && s.scheduledAt <= now) { await goLive(s, null, "PUBLISHED_ON_SCHEDULE"); published++; }
  }
  return { expired: expired.count, removed, published };
}

/** Withdraws a story consent (patient's link, patient dashboard, or staff on the patient's written request). */
export async function withdrawConsent(consentId: string, reason: string, by: { uid?: string; role?: Role; source: "PATIENT_LINK" | "PATIENT_ACCOUNT" | "STAFF" }) {
  const c = await db.storyConsent.findUnique({ where: { id: consentId } });
  if (!c || c.status === "WITHDRAWN") return { ok: false as const };
  await db.storyConsent.update({ where: { id: c.id }, data: { status: "WITHDRAWN", withdrawnAt: new Date(), withdrawReason: `${by.source}: ${reason}`.slice(0, 300) } });
  await audit(by.uid && by.role ? { uid: by.uid, role: by.role } : null, "STORY_CONSENT_WITHDRAWN", "StoryConsent", c.id, { source: by.source });
  const stories = await db.story.findMany({ where: { consentId: c.id }, select: { id: true } });
  let removed = 0;
  for (const s of stories) {
    if (await unpublishStory(s.id, "Patient withdrew consent", by.uid && by.role ? { uid: by.uid, role: by.role } : null, "CONSENT_WITHDRAWN")) removed++;
    else await db.story.updateMany({ where: { id: s.id, status: { notIn: ["WITHDRAWN", "REJECTED", "ARCHIVED"] } }, data: { status: "WITHDRAWN", unpublishReason: "Consent withdrawn before publication" } });
  }
  await staffAlert(`Story consent ${c.ref} withdrawn`, `Consent ${c.ref} was withdrawn; ${removed} published stor${removed === 1 ? "y was" : "ies were"} taken down. Check copies shared elsewhere (removal process).`);
  return { ok: true as const, removed };
}

// ───────────── reading ─────────────

type Source = { name?: string; email?: string; mobile?: string; place?: string; concern?: string; symptoms?: string; treatment?: string; outcome?: string; attribution?: string };
/** Identity part of a submission: only for the consent and privacy checks (stories:source). */
async function sourceIdentity(submissionId: string) {
  const sub = await db.storySubmission.findUnique({ where: { id: submissionId } });
  const o = openJson<Source>(sub?.sealed);
  return o ? { name: o.name, place: o.place } : null;
}
/**
 * A fictional name and place for a story that never resembles the real identity behind it (submission and signer).
 * Only the suggestion leaves this function, so writers without stories:source can use it.
 */
export async function suggestFictionalFor(storyId: string) {
  const s = await db.story.findUnique({ where: { id: storyId }, select: { submissionId: true, consentId: true } });
  const consent = s?.consentId ? await db.storyConsent.findUnique({ where: { id: s.consentId } }) : null;
  const subId = s?.submissionId ?? consent?.submissionId ?? null;
  const src = subId ? await sourceIdentity(subId) : null;
  const signer = openJson<{ name?: string; onBehalfName?: string }>(consent?.sealedSigner);
  const real = [src?.name, signer?.name, signer?.onBehalfName].filter(Boolean).join(" ");
  return suggestFictional({ name: real, place: [src?.place, real].filter(Boolean).join(" ") });
}

/** The de-identified clinical part of a submission (writers and clinical reviewers; never name or contact details). */
export async function clinicalSourceFor(submissionId: string) {
  const sub = await db.storySubmission.findUnique({ where: { id: submissionId } });
  const o = openJson<Source>(sub?.sealed);
  return o ? { concern: o.concern ?? "", symptoms: o.symptoms ?? "", treatment: o.treatment ?? "", outcome: o.outcome ?? "" } : null;
}
export async function fullSourceFor(submissionId: string, actor: Actor) {
  if (!can(actor.role, "stories:source")) return null;
  const sub = await db.storySubmission.findUnique({ where: { id: submissionId } });
  if (!sub) return null;
  await audit(actor, "STORY_SOURCE_VIEWED", "StorySubmission", sub.id);
  return { ...sub, source: openJson<Source>(sub.sealed) };
}

export const storiesPublic = async () => (await db.clinicSetting.findUnique({ where: { key: "stories.public" } }))?.value === "on";

/** Live stories a visitor may see now: the public copy only, after the rules are checked again on read. */
export async function publicStories(filter: { category?: string; classification?: string; q?: string } = {}) {
  if (!(await storiesPublic())) return [];
  const rows = await db.story.findMany({ where: { live: true }, include: { media: true }, orderBy: { publishedAt: "desc" }, take: 500 });
  const consents = new Map((await db.storyConsent.findMany({ where: { id: { in: rows.map((r) => r.consentId).filter(Boolean) as string[] } } })).map((c) => [c.id, c]));
  const now = new Date();
  const q = filter.q?.trim().toLowerCase();
  return rows.flatMap((r) => {
    if (liveProblems(r, r.consentId ? consents.get(r.consentId) ?? null : null, now).length) return [];
    const { approved, ...copy } = JSON.parse(r.publishedJson) as Snapshot;
    if (filter.category && copy.category !== filter.category) return [];
    if (filter.classification && copy.classification !== filter.classification) return [];
    if (q && !`${copy.title} ${copy.summary} ${copy.body}`.toLowerCase().includes(q)) return [];
    return [{ slug: r.slug, publishedAt: r.publishedAt, updatedAt: r.updatedAt, ...copy,
      media: r.media.filter((m) => !m.removedAt && approved.mediaIds.includes(m.id)).map((m) => ({ id: m.id, kind: m.kind, caption: m.caption, mime: m.mime })) }];
  });
}
export async function publicStory(slug: string) {
  return (await publicStories()).find((s) => s.slug === slug) ?? null;
}

/** May this media file be served to the public right now? */
export async function publicMediaOk(mediaId: string) {
  const m = await db.storyMedia.findUnique({ where: { id: mediaId }, include: { story: { include: { media: true } } } });
  if (!m || m.removedAt || !m.metadataChecked || !m.story.live || !(await storiesPublic())) return null;
  if (!snapshotOf(m.story)?.approved.mediaIds.includes(m.id)) return null;
  const consent = m.story.consentId ? await db.storyConsent.findUnique({ where: { id: m.story.consentId } }) : null;
  if (liveProblems(m.story, consent).length) return null;
  return m;
}
