"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { normaliseEmail } from "@/lib/otp";
import { str } from "@/lib/format";
import { limited } from "@/lib/rate-limit";
import { healthDataReady } from "@/lib/secure-data";
import { siteUrl } from "@/lib/site";
import { storeSealedUpload } from "@/lib/files";
import { staffAlert } from "@/lib/staff-alerts";
import { CATEGORIES, STORY_CONSENT_VERSION, newReceiptToken, newRef, sealJson, storiesPublic, withdrawConsent, openJson } from "@/lib/stories";
import { getLocale, getT, getTFor } from "@/i18n/server";

type State = { error?: string; message?: string } | null;
// Consent answers are posted as c_<question> so they never clash with story fields (e.g. "treatment").
const yes = (fd: FormData, k: string) => fd.get(`c_${k}`) === "yes";
const answered = (fd: FormData, k: string) => fd.get(`c_${k}`) === "yes" || fd.get(`c_${k}`) === "no";
const consentLink = (token: string) => `${siteUrl()}/health-stories/consent?r=${token}`;

const REQUIRED_QUESTIONS = ["condition", "treatment", "outcomes", "website", "articles"] as const;
const OPTIONAL_QUESTIONS = ["social", "marketing", "photos", "videos", "documents"] as const;
const BEHALF = ["SELF", "PARENT_GUARDIAN", "AUTHORISED_REPRESENTATIVE"];
const EXPIRY_YEARS: Record<string, number | null> = { NONE: null, "1": 1, "2": 2, "5": 5 };

/**
 * A patient shares their story (guest or signed in) and signs the separate story consent (Phase 16 addendum; Master
 * Development Command §4). Everything is sealed; nothing is published from here. The consent starts ACTIVE but
 * identity-unverified: staff must verify identity (and authority for a representative) before any review can pass.
 */
export async function submitStory(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  if (str(fd, "website_url")) return { message: t("stories.submit.sent", { ref: "SUB-0000000" }) }; // honeypot
  if (!(await storiesPublic()) || !healthDataReady()) return { error: t("stories.submit.notReady") };
  const wait = await limited("story");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const s = await getSession();
  if (s && s.role !== "PATIENT") return { error: t("stories.submit.notReady") };

  const name = str(fd, "name").slice(0, 120), email = normaliseEmail(str(fd, "email")) ?? "";
  if (name.length < 2) return { error: t("stories.submit.err.name") };
  if (!email) return { error: t("stories.submit.err.email") };
  const concern = str(fd, "concern").slice(0, 3000);
  if (concern.length < 3) return { error: t("stories.submit.err.concern") };
  if (fd.get("editorial") !== "on") return { error: t("stories.submit.err.editorial") };
  if (![...REQUIRED_QUESTIONS, ...OPTIONAL_QUESTIONS].every((k) => answered(fd, k))) return { error: t("stories.submit.err.answer") };
  const attribution = str(fd, "attribution");
  if (!["REAL", "ANONYMOUS", "FICTIONAL"].includes(attribution)) return { error: t("stories.submit.err.answer") };
  const onBehalf = BEHALF.includes(str(fd, "onBehalf")) ? str(fd, "onBehalf") : "";
  if (!onBehalf) return { error: t("stories.submit.err.answer") };
  const onBehalfName = str(fd, "behalfName").slice(0, 120), relationship = str(fd, "relationship").slice(0, 80);
  if (onBehalf !== "SELF" && (onBehalfName.length < 2 || relationship.length < 2)) return { error: t("stories.submit.err.representative") };
  if (fd.get("refusal") !== "on") return { error: t("stories.submit.err.refusal") };
  const expiry = str(fd, "expiry");
  if (!(expiry in EXPIRY_YEARS)) return { error: t("stories.submit.err.answer") };
  const signature = str(fd, "signature");
  if (!signature || signature.toLowerCase().replace(/\s+/g, " ") !== name.toLowerCase().replace(/\s+/g, " ")) return { error: t("stories.submit.err.signature") };

  const file = fd.get("attachment");
  const attachments: { storedName: string; mime: string }[] = [];
  if (file instanceof File && file.size > 0) {
    const up = await storeSealedUpload(file);
    if ("error" in up) return { error: t("stories.submit.err.file") };
    attachments.push({ storedName: up.storedName, mime: up.mime });
  }
  const category = (CATEGORIES as readonly string[]).includes(str(fd, "category")) ? str(fd, "category") : "EXPERIENCE";
  const locale = await getLocale();

  let ref = newRef("SUB");
  while (await db.storySubmission.findUnique({ where: { ref } })) ref = newRef("SUB");
  let cref = newRef("CON");
  while (await db.storyConsent.findUnique({ where: { ref: cref } })) cref = newRef("CON");
  const receiptToken = newReceiptToken();
  const years = EXPIRY_YEARS[expiry];

  const sub = await db.storySubmission.create({ data: {
    ref, userId: s?.uid ?? null, category, attachments: JSON.stringify(attachments), editorialConsent: true, publishConsent: yes(fd, "website") || yes(fd, "articles"),
    sealed: sealJson({ name, email, mobile: str(fd, "mobile").slice(0, 30), place: str(fd, "place").slice(0, 120), concern,
      symptoms: str(fd, "symptoms").slice(0, 5000), treatment: str(fd, "treatment").slice(0, 5000), outcome: str(fd, "outcome").slice(0, 5000), attribution, locale }),
  } });
  const consent = await db.storyConsent.create({ data: {
    ref: cref, formVersion: STORY_CONSENT_VERSION, submissionId: sub.id, userId: s?.uid ?? null, method: "E_SIGNATURE", onBehalf,
    sealedSigner: sealJson({ name, email, mobile: str(fd, "mobile").slice(0, 30), typedSignature: signature, onBehalfName, relationship, signedAt: new Date().toISOString(), locale }),
    condition: yes(fd, "condition"), treatment: yes(fd, "treatment"), outcomes: yes(fd, "outcomes"), website: yes(fd, "website"), articles: yes(fd, "articles"),
    social: yes(fd, "social"), marketing: yes(fd, "marketing"), photos: yes(fd, "photos"), videos: yes(fd, "videos"), documents: yes(fd, "documents"),
    attribution, refusalUnderstood: true, receiptToken, expiresAt: years ? new Date(Date.now() + years * 365.25 * 86_400_000) : null,
  } });
  await audit(s, "STORY_SUBMITTED", "StorySubmission", sub.id, { ref, consent: cref });
  await staffAlert(`New patient story ${ref}`, `A patient story ${ref} with consent ${cref} is waiting in Admin › Patient stories › Submissions. Verify the person's identity before any review.`);
  const tl = await getTFor(locale);
  await notify({ category: "ACCOUNT", channel: "EMAIL", email, subject: tl("stories.email.receivedSubject", { ref }), message: tl("stories.email.received", { ref, link: consentLink(receiptToken) }), locale });
  return { message: t("stories.submit.sent", { ref }) };
}

async function consentByToken(token: string) {
  if (!/^[a-f0-9]{48}$/.test(token)) return null;
  return db.storyConsent.findUnique({ where: { receiptToken: token } });
}

/** The signer opened the emailed link and confirms their email address (recorded as evidence for identity checks). */
export async function confirmConsentEmail(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  const c = await consentByToken(str(fd, "r"));
  if (!c) return { error: t("stories.consent.badLink") };
  if (!c.emailConfirmedAt) {
    await db.storyConsent.update({ where: { id: c.id }, data: { emailConfirmedAt: new Date() } });
    await audit(null, "STORY_CONSENT_EMAIL_CONFIRMED", "StoryConsent", c.id);
  }
  revalidatePath("/health-stories/consent");
  return { message: t("stories.consent.confirmed") };
}

/** Withdrawal by the emailed link: never needs an account, never blocked by the public switch. */
export async function withdrawByLink(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  const wait = await limited("privacyRequest");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const c = await consentByToken(str(fd, "r"));
  if (!c) return { error: t("stories.consent.badLink") };
  if (c.status !== "WITHDRAWN") {
    await withdrawConsent(c.id, str(fd, "reason").slice(0, 200) || "No reason given", { source: "PATIENT_LINK" });
    await withdrawnEmail(c.sealedSigner, c.ref);
  }
  revalidatePath("/health-stories/consent");
  return { message: t("stories.consent.withdrawn") };
}

async function withdrawnEmail(sealedSigner: string, ref: string) {
  const signer = openJson<{ email?: string; locale?: string }>(sealedSigner);
  if (!signer?.email) return;
  const tl = await getTFor(signer.locale);
  await notify({ category: "ACCOUNT", channel: "EMAIL", email: signer.email, subject: tl("stories.email.withdrawnSubject"), message: tl("stories.email.withdrawn", { ref }), locale: signer.locale });
}

/** Lost link: emails it again when the reference AND email match. The answer is the same either way (no account probing). */
export async function resendConsentLink(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  const wait = await limited("privacyRequest");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const ref = str(fd, "ref").toUpperCase(), email = normaliseEmail(str(fd, "email")) ?? "";
  let c = /^CON-[A-Z0-9]{6}$/.test(ref) ? await db.storyConsent.findUnique({ where: { ref } }) : null;
  if (!c && /^SUB-[A-Z0-9]{6}$/.test(ref)) {
    const sub = await db.storySubmission.findUnique({ where: { ref }, select: { id: true } });
    c = sub ? await db.storyConsent.findFirst({ where: { submissionId: sub.id }, orderBy: { createdAt: "desc" } }) : null;
  }
  const signer = openJson<{ email?: string; locale?: string }>(c?.sealedSigner);
  if (c && email && signer?.email === email) {
    const tl = await getTFor(signer.locale);
    await notify({ category: "ACCOUNT", channel: "EMAIL", email, subject: tl("stories.email.linkSubject"), message: tl("stories.email.link", { ref: c.ref, link: consentLink(c.receiptToken) }), locale: signer.locale });
    await audit(null, "STORY_CONSENT_LINK_RESENT", "StoryConsent", c.id);
  }
  return { message: t("stories.consent.lostSent") };
}

/** A signed-in patient withdraws one of their own story consents (ownership checked here, not by the page). */
export async function withdrawMyConsent(_: State, fd: FormData): Promise<State> {
  const { session } = await requirePatient();
  const t = await getT();
  const c = await db.storyConsent.findFirst({ where: { id: str(fd, "id"), userId: session.uid } });
  if (!c) return { error: t("stories.consent.badLink") };
  if (c.status !== "WITHDRAWN") {
    await withdrawConsent(c.id, str(fd, "reason").slice(0, 200) || "No reason given", { uid: session.uid, role: session.role, source: "PATIENT_ACCOUNT" });
    await withdrawnEmail(c.sealedSigner, c.ref);
  }
  revalidatePath("/account/privacy");
  return { message: t("stories.consent.withdrawn") };
}
