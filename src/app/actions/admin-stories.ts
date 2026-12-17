"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession, requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { str } from "@/lib/format";
import { storeSealedUpload, storeSealedVideo } from "@/lib/files";
import { staffAlert } from "@/lib/staff-alerts";
import {
  ATTRIBUTION_FOR, CATEGORIES, CHANNELS, CLASSIFICATIONS, RISK_CHECKS, STORY_CONSENT_VERSION, approveStep, isGenuine, newReceiptToken, newRef,
  openJson, publishStory, returnStory, sealJson, startCorrection, submitForReview, suggestFictionalFor, unpublishStory, withdrawConsent,
} from "@/lib/stories";
import { getTFor } from "@/i18n/server";

/**
 * Admin › Patient stories (Master Development Command §6). Every rule is enforced in src/lib/stories.ts; these actions
 * only check the permission, read the form and explain refusals. Staff text is English (admin pages are English).
 */
type State = { error?: string; message?: string } | null;

const ERRORS: Record<string, string> = {
  forbidden: "Your role cannot do this step.",
  state: "The story is not at a stage where this can be done.",
  ownStory: "You cannot approve a story you wrote or submitted yourself. Another reviewer must sign it off.",
  sameReviewer: "Privacy and clinical review must be done by two different people.",
  riskChecklist: "Tick every item on the identity-risk checklist (each must be absent or removed).",
  mediaNotChecked: "Every photo, video and document must be checked for identifying content and metadata first.",
  fictionalIdentity: "A fictional name and a fictional place are both needed.",
  fictionalMatchesReal: "The fictional name or place resembles the real person's name or town. Choose another.",
  anonymousHasName: "An anonymous story must not show a name.",
  clinicalSource: "Describe how the clinical facts were verified (at least 10 characters).",
  incomplete: "Give the story a title and body first.",
  noConsent: "A genuine story must be linked to the patient's story consent.",
  note: "Give a reason.",
  "consent:withdrawn": "The consent has been withdrawn.",
  "consent:expired": "The consent has expired.",
  "consent:notActive": "The consent is not active.",
  "consent:identityNotVerified": "Verify the signer's identity in the consent register first.",
  "consent:authorityNotChecked": "Check the representative's authority in the consent register first.",
  "consent:refusalNotConfirmed": "The consent does not confirm that refusing would not affect treatment.",
  "consent:attributionMismatch": "The classification does not match how the patient chose to be named.",
  "consent:noConsent": "No consent is linked.",
};
const explain = (e: string) => ERRORS[e] ?? (e.startsWith("rule:") ? `Blocked by a publishing rule: ${e.slice(5)}.` : e);

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 80);

/** New story. Genuine stories start from a submission or consent reference and take their classification from the consent. */
export async function createStory(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:edit");
  const title = str(fd, "title").slice(0, 160);
  if (title.length < 3) return { error: "Give the story a working title." };
  let classification = str(fd, "classification");
  const ref = str(fd, "sourceRef").toUpperCase();
  let consentId: string | null = null, submissionId: string | null = null;
  if (ref) {
    const consent = /^CON-/.test(ref) ? await db.storyConsent.findUnique({ where: { ref } })
      : await db.storySubmission.findUnique({ where: { ref }, select: { id: true } }).then((sub) => sub ? db.storyConsent.findFirst({ where: { submissionId: sub.id }, orderBy: { createdAt: "desc" } }) : null);
    if (!consent) return { error: "No story consent found for that reference." };
    if (consent.status !== "ACTIVE") return { error: `That consent is ${consent.status.toLowerCase()}.` };
    consentId = consent.id; submissionId = consent.submissionId;
    classification = Object.entries(ATTRIBUTION_FOR).find(([, a]) => a === consent.attribution)![0];
  } else if (isGenuine(classification)) return { error: "A genuine patient story needs the patient's submission or consent reference." };
  if (!(CLASSIFICATIONS as readonly string[]).includes(classification)) return { error: "Choose a classification." };
  let sref = newRef("STY");
  while (await db.story.findUnique({ where: { ref: sref } })) sref = newRef("STY");
  const story = await db.story.create({ data: {
    ref: sref, slug: `${slugify(title) || "story"}-${sref.slice(4).toLowerCase()}`, classification, title, category: CATEGORIES.includes(str(fd, "category") as never) ? str(fd, "category") : "EXPERIENCE",
    consentId, submissionId, createdById: s.uid, events: { create: { action: "CREATED", toStatus: "DRAFT", userId: s.uid } },
  } });
  if (submissionId) await db.storySubmission.update({ where: { id: submissionId }, data: { status: "CONVERTED", handledById: s.uid } });
  await audit(s, "STORY_CREATED", "Story", story.id, { classification, ref: sref });
  redirect(`/admin/stories/${story.id}`);
}

/** Edits the working copy. Only drafts can change, so nothing approved can be altered behind a reviewer's back. */
export async function updateStory(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:edit");
  const st = await db.story.findUnique({ where: { id: str(fd, "id") } });
  if (!st) return { error: "Story not found." };
  if (st.status !== "DRAFT") return { error: "Only a draft can be edited. Return it to draft or start a correction." };
  const channels = (CHANNELS as readonly string[]).filter((c) => fd.get(`ch_${c}`) === "on");
  if (!channels.length) return { error: "Choose at least one channel." };
  const slug = str(fd, "slug");
  const data: Record<string, unknown> = {
    title: str(fd, "title").slice(0, 160), summary: str(fd, "summary").slice(0, 600), body: str(fd, "body").slice(0, 20000),
    category: CATEGORIES.includes(str(fd, "category") as never) ? str(fd, "category") : st.category,
    displayName: st.classification === "GENUINE_ANONYMOUS" ? "" : str(fd, "displayName").slice(0, 80), displayPlace: st.classification === "GENUINE_ANONYMOUS" ? "" : str(fd, "displayPlace").slice(0, 80),
    seoTitle: str(fd, "seoTitle").slice(0, 70), seoDescription: str(fd, "seoDescription").slice(0, 170), channels: channels.join(","),
    mentionsTreatment: fd.get("mentionsTreatment") === "on", mentionsOutcomes: fd.get("mentionsOutcomes") === "on", caseStudyRef: str(fd, "caseStudyRef").slice(0, 60),
  };
  if (!st.publishedAt && slug && slug !== st.slug) {
    const clean = slugify(slug);
    if (clean.length < 3) return { error: "The address must have at least 3 letters or digits." };
    if (await db.story.findFirst({ where: { slug: clean, NOT: { id: st.id } } })) return { error: "Another story already uses that address." };
    data.slug = clean;
  }
  await db.story.update({ where: { id: st.id }, data });
  await db.storyEvent.create({ data: { storyId: st.id, action: "EDITED", fromStatus: "DRAFT", toStatus: "DRAFT", userId: s.uid } });
  await audit(s, "STORY_EDITED", "Story", st.id);
  revalidatePath(`/admin/stories/${st.id}`);
  return { message: "Draft saved." };
}

export async function suggestFictionalAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:edit");
  const st = await db.story.findUnique({ where: { id: str(fd, "id") } });
  if (!st || st.status !== "DRAFT") return { error: "Only a draft can be changed." };
  if (st.classification !== "GENUINE_FICTIONAL_NAME" && st.classification !== "RECONSTRUCTED" && st.classification !== "ILLUSTRATIVE") return { error: "This classification does not use a fictional name." };
  const f = await suggestFictionalFor(st.id);
  await db.story.update({ where: { id: st.id }, data: { displayName: f.name, displayPlace: f.place } });
  await audit(s, "STORY_FICTIONAL_SUGGESTED", "Story", st.id);
  revalidatePath(`/admin/stories/${st.id}`);
  return { message: `Suggested: ${f.name}, ${f.place}. The privacy reviewer still checks it.` };
}

/** Workflow buttons: submit, approve (current step), return, reject, publish/schedule, start a correction, take down. */
export async function storyWorkflow(_: State, fd: FormData): Promise<State> {
  const id = str(fd, "id"), op = str(fd, "op");
  const s = await requirePermission("admin:access");
  let r: { ok: boolean; error?: string } = { ok: false, error: "forbidden" };
  if (op === "submit") r = await submitForReview(id, s);
  else if (op === "approve") r = await approveStep(id, s, { note: str(fd, "note"), clinicalSource: str(fd, "clinicalSource") || undefined,
    risk: Object.fromEntries(RISK_CHECKS.map((k) => [k, fd.get(`risk_${k}`) === "on"])) });
  else if (op === "return" || op === "reject") r = await returnStory(id, s, str(fd, "note"), op === "reject");
  else if (op === "publish") {
    const when = str(fd, "when");
    const at = when ? new Date(when) : undefined;
    if (at && isNaN(at.getTime())) return { error: "That date and time are not valid." };
    r = await publishStory(id, s, at);
    if (r.ok) await tellPatientPublished(id);
  } else if (op === "correction") r = await startCorrection(id, s, str(fd, "note"));
  else if (op === "unpublish") {
    if (!can(s.role, "stories:publish") && !can(s.role, "privacy:cases")) return { error: ERRORS.forbidden };
    if (!str(fd, "note")) return { error: ERRORS.note };
    r = { ok: await unpublishStory(id, str(fd, "note"), s, "UNPUBLISHED_BY_STAFF") };
    if (!r.ok) r.error = "state";
  }
  if (!r.ok) return { error: explain(r.error ?? "state") };
  revalidatePath(`/admin/stories/${id}`);
  revalidatePath("/admin/stories");
  return { message: "Done." };
}

/** The patient is told (no medical details) when their story goes live, with the link to withdraw. */
async function tellPatientPublished(storyId: string) {
  const st = await db.story.findUnique({ where: { id: storyId }, select: { consentId: true, live: true } });
  if (!st?.live || !st.consentId) return;
  const c = await db.storyConsent.findUnique({ where: { id: st.consentId } });
  const signer = openJson<{ email?: string; locale?: string }>(c?.sealedSigner);
  if (!c || !signer?.email) return;
  const tl = await getTFor(signer.locale);
  const { siteUrl } = await import("@/lib/site");
  await notify({ category: "ACCOUNT", channel: "EMAIL", email: signer.email, subject: tl("stories.email.publishedSubject"), message: tl("stories.email.published", { ref: c.ref, link: `${siteUrl()}/health-stories/consent?r=${c.receiptToken}` }), locale: signer.locale });
}

// ───────────── media ─────────────

export async function uploadStoryMedia(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:edit");
  const st = await db.story.findUnique({ where: { id: str(fd, "id") } });
  if (!st || st.status !== "DRAFT") return { error: "Media can be added to a draft only." };
  const kind = str(fd, "kind");
  if (!["PHOTO", "VIDEO", "DOCUMENT"].includes(kind)) return { error: "Choose photo, video or document." };
  const file = fd.get("file") as File | null;
  const up = kind === "VIDEO" ? await storeSealedVideo(file) : await storeSealedUpload(file);
  if ("error" in up) return { error: { chooseFile: "Choose a file.", tooLarge: "The file is too large.", badType: kind === "VIDEO" ? "Videos must be MP4." : "Use JPG, PNG, WebP or PDF." }[up.error as string] ?? "File refused." };
  if (kind === "PHOTO" && !up.mime.startsWith("image/")) return { error: "A photo must be JPG, PNG or WebP." };
  if (kind === "DOCUMENT" && up.mime !== "application/pdf" && !up.mime.startsWith("image/")) return { error: "A document must be a PDF or an image." };
  const m = await db.storyMedia.create({ data: { storyId: st.id, kind, storedName: up.storedName, mime: up.mime, caption: str(fd, "caption").slice(0, 200) } });
  await db.storyEvent.create({ data: { storyId: st.id, action: `MEDIA_ADDED_${kind}`, fromStatus: st.status, toStatus: st.status, userId: s.uid } });
  await audit(s, "STORY_MEDIA_ADDED", "Story", st.id, { media: m.id, kind });
  revalidatePath(`/admin/stories/${st.id}`);
  return { message: "Uploaded. A privacy reviewer must check it before it can be published." };
}

export async function storyMediaAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("admin:access");
  const m = await db.storyMedia.findUnique({ where: { id: str(fd, "mediaId") }, include: { story: true } });
  if (!m || m.removedAt) return { error: "Media not found." };
  const op = str(fd, "op");
  if (op === "check") {
    if (!can(s.role, "stories:privacy")) return { error: ERRORS.forbidden };
    if (m.story.createdById === s.uid) return { error: ERRORS.ownStory };
    if (!["DRAFT", "PRIVACY_REVIEW"].includes(m.story.status)) return { error: ERRORS.state };
    await db.storyMedia.update({ where: { id: m.id }, data: { metadataChecked: true } });
  } else if (op === "remove") {
    if (!can(s.role, "stories:edit") && !can(s.role, "stories:privacy")) return { error: ERRORS.forbidden };
    await db.storyMedia.update({ where: { id: m.id }, data: { removedAt: new Date() } });
  } else return { error: "Unknown action." };
  await db.storyEvent.create({ data: { storyId: m.storyId, action: op === "check" ? `MEDIA_CHECKED_${m.kind}` : `MEDIA_REMOVED_${m.kind}`, fromStatus: m.story.status, toStatus: m.story.status, userId: s.uid } });
  await audit(s, op === "check" ? "STORY_MEDIA_CHECKED" : "STORY_MEDIA_REMOVED", "Story", m.storyId, { media: m.id });
  revalidatePath(`/admin/stories/${m.storyId}`);
  return { message: "Saved." };
}

// ───────────── consent register ─────────────

const yes = (fd: FormData, k: string) => fd.get(k) === "on";

/** A signed paper consent form, scanned and recorded by staff (the scan is encrypted; recorder and time are kept). */
export async function recordPaperConsent(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:source");
  const name = str(fd, "name").slice(0, 120);
  if (name.length < 2) return { error: "Give the signer's full name." };
  const attribution = str(fd, "attribution");
  if (!["REAL", "ANONYMOUS", "FICTIONAL"].includes(attribution)) return { error: "Choose how the patient wants to be named." };
  const onBehalf = ["SELF", "PARENT_GUARDIAN", "AUTHORISED_REPRESENTATIVE"].includes(str(fd, "onBehalf")) ? str(fd, "onBehalf") : "SELF";
  if (onBehalf !== "SELF" && (!str(fd, "behalfName") || !str(fd, "relationship"))) return { error: "Give the patient's name and the signer's relationship to them." };
  if (!yes(fd, "refusal")) return { error: "The form must confirm that refusing does not affect treatment." };
  if (str(fd, "formVersion") !== STORY_CONSENT_VERSION) return { error: `Only the current form version (${STORY_CONSENT_VERSION}) can be recorded. Ask the patient to sign the current form.` };
  const up = await storeSealedUpload(fd.get("paper") as File | null);
  if ("error" in up) return { error: "Attach the scan of the signed form (PDF or image)." };
  const subRef = str(fd, "submissionRef").toUpperCase();
  const sub = subRef ? await db.storySubmission.findUnique({ where: { ref: subRef }, select: { id: true } }) : null;
  if (subRef && !sub) return { error: "No submission with that reference." };
  const years = Number(str(fd, "years")) || 0;
  let ref = newRef("CON");
  while (await db.storyConsent.findUnique({ where: { ref } })) ref = newRef("CON");
  const c = await db.storyConsent.create({ data: {
    ref, formVersion: STORY_CONSENT_VERSION, submissionId: sub?.id ?? null, method: "PAPER", paperDoc: up.storedName, onBehalf, recordedById: s.uid,
    sealedSigner: sealJson({ name, email: str(fd, "email").slice(0, 200), mobile: str(fd, "mobile").slice(0, 30), typedSignature: "(signed on paper)", onBehalfName: str(fd, "behalfName").slice(0, 120), relationship: str(fd, "relationship").slice(0, 80), signedAt: str(fd, "signedOn") }),
    condition: yes(fd, "condition"), treatment: yes(fd, "treatment"), outcomes: yes(fd, "outcomes"), website: yes(fd, "website"), articles: yes(fd, "articles"),
    social: yes(fd, "social"), marketing: yes(fd, "marketing"), photos: yes(fd, "photos"), videos: yes(fd, "videos"), documents: yes(fd, "documents"),
    attribution, refusalUnderstood: true, receiptToken: newReceiptToken(), expiresAt: years > 0 ? new Date(Date.now() + years * 365.25 * 86_400_000) : null,
  } });
  await audit(s, "STORY_CONSENT_RECORDED", "StoryConsent", c.id, { method: "PAPER" });
  revalidatePath("/admin/stories/consents");
  return { message: `Recorded as ${ref}. Verify the signer's identity next (a different person may do it).` };
}

/** Identity verification and representative authority. The person who recorded a paper form cannot also verify it. */
export async function verifyConsent(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:source");
  const c = await db.storyConsent.findUnique({ where: { id: str(fd, "id") } });
  if (!c || c.status !== "ACTIVE") return { error: "Only an active consent can be verified." };
  if (c.recordedById === s.uid) return { error: "Someone other than the person who recorded this form must verify it." };
  const method = str(fd, "method").slice(0, 200);
  if (method.length < 5) return { error: "Describe how the identity was verified (for example: video call, photo ID sighted, matched patient record)." };
  const authority = yes(fd, "authority");
  if (c.onBehalf !== "SELF" && !authority) return { error: "Confirm that you checked the representative's authority (for example parental responsibility or a power of attorney)." };
  await db.storyConsent.update({ where: { id: c.id }, data: { identityVerified: true, identityMethod: method, verifiedById: s.uid, authorityChecked: c.onBehalf !== "SELF" ? true : c.authorityChecked } });
  await audit(s, "STORY_CONSENT_VERIFIED", "StoryConsent", c.id, { authority: c.onBehalf !== "SELF" });
  revalidatePath(`/admin/stories/consents`);
  return { message: "Identity verified." };
}

/** Staff withdraw a consent on the patient's documented request (phone, letter, email). */
export async function staffWithdrawConsent(_: State, fd: FormData): Promise<State> {
  const s = await getSession();
  if (!s || (!can(s.role, "stories:source") && !can(s.role, "privacy:cases"))) return { error: ERRORS.forbidden };
  const reason = str(fd, "reason");
  if (reason.length < 5) return { error: "Record how the patient asked (for example: email of 17 Dec, privacy case PRV-…)." };
  const r = await withdrawConsent(str(fd, "id"), reason, { uid: s.uid, role: s.role, source: "STAFF" });
  if (!r.ok) return { error: "Already withdrawn or not found." };
  revalidatePath("/admin/stories/consents");
  return { message: `Withdrawn. ${r.removed} published stor${r.removed === 1 ? "y was" : "ies were"} taken down.` };
}

export async function declineSubmission(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("stories:source");
  const sub = await db.storySubmission.findUnique({ where: { id: str(fd, "id") } });
  if (!sub || sub.status === "CONVERTED") return { error: "This submission cannot be declined." };
  await db.storySubmission.update({ where: { id: sub.id }, data: { status: "DECLINED", handledById: s.uid } });
  await audit(s, "STORY_SUBMISSION_DECLINED", "StorySubmission", sub.id);
  revalidatePath("/admin/stories");
  return { message: "Declined. The submission and its consent are kept as records." };
}

// ───────────── public switch ─────────────

/**
 * Super Admin only. Health Stories stay hidden until the owner approves the legal wording (consent form, statement,
 * Privacy Policy) after the Australian legal review; switching on records who, when and the approval reference.
 */
export async function setStoriesPublic(_: State, fd: FormData): Promise<State> {
  const s = await getSession();
  if (s?.role !== "SUPER_ADMIN") return { error: "Only the Super Admin can change this." };
  const on = str(fd, "value") === "on";
  const approval = str(fd, "approval").slice(0, 300);
  if (on && (fd.get("legalApproved") !== "on" || approval.length < 10)) return { error: "Confirm the owner's legal approval and record its reference (who approved which wording, and when)." };
  await db.clinicSetting.upsert({ where: { key: "stories.public" }, create: { key: "stories.public", value: on ? "on" : "off" }, update: { value: on ? "on" : "off" } });
  if (on) await db.clinicSetting.upsert({ where: { key: "stories.public.approval" }, create: { key: "stories.public.approval", value: `${new Date().toISOString()} ${s.uid}: ${approval}` }, update: { value: `${new Date().toISOString()} ${s.uid}: ${approval}` } });
  await audit(s, on ? "STORIES_PUBLIC_ON" : "STORIES_PUBLIC_OFF", "ClinicSetting", "stories.public", on ? { approval } : {});
  await staffAlert(`Health Stories ${on ? "switched ON" : "switched OFF"}`, `The Super Admin switched the public Health Stories section ${on ? "on" : "off"}.`);
  revalidatePath("/admin/stories");
  return { message: on ? "Health Stories are now public (only approved, published stories are shown)." : "Health Stories are hidden from the public." };
}
