// Patient stories, story consent and privacy cases (Privacy release P1, Master Development Command 17 Dec 2026).
// Throwaway SQLite database; every person and story here is a TEST record; no story content is real.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_KEY, startFakeResend } from "../helpers/fake-resend.mjs";

const PORT = 2655;
const BASE = `http://127.0.0.1:${PORT}`;
const { url } = createTestDb("stories");
Object.assign(process.env, {
  DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", APP_URL: "http://localhost:3999",
  RESEND_API_KEY: FAKE_KEY, RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: BASE, HEALTH_DATA_KEY: "33".repeat(32),
});
const mails: { subject: string; text: string; to: string }[] = [];
const server = await startFakeResend(PORT, (m: { subject: string; text: string; to: string }) => mails.push(m));
const { db } = await import("../../src/lib/db.ts");
const st = await import("../../src/lib/stories.ts");
const pc = await import("../../src/lib/privacy-cases.ts");
const { can } = await import("../../src/lib/rbac.ts");
after(async () => { await db.$disconnect(); server.close(); });

const person = async (role: string, n: string) => {
  const u = await db.user.create({ data: { role, name: `TEST ${n}`, email: `${n}@example.com` } });
  return { uid: u.id, role } as { uid: string; role: "SUPER_ADMIN" };
};
const writer = await person("CONTENT_REVIEWER", "writer"); // story author (Content Writers cannot draft stories)
const privacy = await person("PRIVACY_OFFICER", "privacy");
const privacy2 = await person("PRIVACY_OFFICER", "privacy2");
const clinical = await person("CONTENT_REVIEWER", "clinical");
const editor = await person("CONTENT_ADMIN", "editor");
const superAdmin = await person("SUPER_ADMIN", "super");
const seo = await person("SEO_MANAGER", "seo");
const patient = await person("PATIENT", "patient");
await db.clinicSetting.create({ data: { key: "stories.public", value: "on" } });

const YES = { condition: true, treatment: true, outcomes: true, website: true, articles: false, social: false, marketing: false, photos: false, videos: false, documents: false };
async function consent(attribution: string, over: Record<string, unknown> = {}) {
  const sub = await db.storySubmission.create({ data: {
    ref: st.newRef("SUB"), userId: patient.uid, editorialConsent: true, publishConsent: true, category: "HERBAL",
    sealed: st.sealJson({ name: "Harjit Kaur Sandhu", email: "patient@example.com", place: "Bathinda", concern: "TEST concern", symptoms: "TEST symptoms", treatment: "TEST treatment", outcome: "TEST outcome" }),
  } });
  const c = await db.storyConsent.create({ data: {
    ref: st.newRef("CON"), formVersion: st.STORY_CONSENT_VERSION, submissionId: sub.id, userId: patient.uid, sealedSigner: st.sealJson({ name: "Harjit Kaur Sandhu" }),
    method: "E_SIGNATURE", identityVerified: true, identityMethod: "EMAIL_LINK", refusalUnderstood: true, attribution, receiptToken: st.newReceiptToken(), ...YES, ...over,
  } });
  return { sub, c };
}
let n = 0;
async function story(classification: string, extra: Record<string, unknown> = {}) {
  return db.story.create({ data: { ref: st.newRef("STY"), slug: `test-story-${++n}`, classification, title: `TEST story ${n}`, summary: "TEST", body: "TEST body", category: "HERBAL", createdById: writer.uid, ...extra } });
}
/** Runs a story through every mandatory step with the right people and publishes it. */
async function approveAll(id: string) {
  assert.deepEqual((await st.submitForReview(id, writer)).ok, true);
  const all = Object.fromEntries(st.RISK_CHECKS.map((k) => [k, true]));
  for (let i = 0; i < 6; i++) {
    const s = await db.story.findUniqueOrThrow({ where: { id } });
    if (s.status === "APPROVED") break;
    const who = s.status === "CONSENT_CHECK" || s.status === "PRIVACY_REVIEW" ? privacy : s.status === "CLINICAL_REVIEW" ? clinical : editor;
    const r = await st.approveStep(id, who, { risk: all, clinicalSource: "TEST: checked against the restricted case record" });
    assert.ok(r.ok, `${s.status}: ${!r.ok && r.error}`);
  }
  const p = await st.publishStory(id, editor);
  assert.ok(p.ok, `publish: ${!p.ok && p.error}`);
}
const publicSlugs = async () => (await st.publicStories()).map((s) => s.slug);

describe("roles: least privilege", () => {
  test("marketing/SEO and writers never reach sources, cases or incidents; privacy and clinical are separate permissions", () => {
    for (const p of ["stories:edit", "stories:source", "privacy:cases", "privacy:incidents", "stories:privacy", "stories:clinical", "stories:publish"] as const) {
      assert.equal(can("SEO_MANAGER", p), false, p);
      assert.equal(can("CONTENT_WRITER", p), false, p);
      assert.equal(can("PLATFORM_ADMIN", p), false, p);
    }
    assert.equal(can("PRIVACY_OFFICER", "stories:clinical"), false);
    assert.equal(can("PRIVACY_OFFICER", "stories:publish"), false);
    assert.equal(can("CONTENT_REVIEWER", "stories:privacy"), false);
    assert.equal(can("CONTENT_REVIEWER", "stories:source"), false);
    assert.equal(can("DOCTOR_ADMIN", "stories:source"), false);
    assert.equal(can("PRIVACY_OFFICER", "patients:read"), false, "no patient registry");
  });
});

describe("classifications and mandatory reviews", () => {
  test("each classification has its own pipeline", () => {
    assert.deepEqual(st.requiredSteps("GENUINE_REAL_NAME"), ["CONSENT_CHECK", "PRIVACY_REVIEW", "CLINICAL_REVIEW", "EDITORIAL_REVIEW", "FINAL_APPROVAL"]);
    assert.deepEqual(st.requiredSteps("RECONSTRUCTED"), ["CLINICAL_REVIEW", "EDITORIAL_REVIEW", "FINAL_APPROVAL"]);
    assert.deepEqual(st.requiredSteps("ILLUSTRATIVE"), ["EDITORIAL_REVIEW", "FINAL_APPROVAL"]);
  });

  test("a genuine story cannot enter review without a story consent (registration or terms never count)", async () => {
    const s = await story("GENUINE_ANONYMOUS");
    assert.deepEqual(await st.submitForReview(s.id, writer), { ok: false, error: "noConsent" });
  });

  test("genuine real-name story: consent check, privacy, clinical (different people), editorial, final; then public", async () => {
    const { c } = await consent("REAL");
    const s = await story("GENUINE_REAL_NAME", { consentId: c.id, displayName: "Harjit" });
    await approveAll(s.id);
    assert.ok((await publicSlugs()).includes(s.slug));
    const pub = (await st.publicStories()).find((x) => x.slug === s.slug)!;
    assert.equal(pub.classification, "GENUINE_REAL_NAME");
    assert.ok(!JSON.stringify(pub).includes("patient@example.com") && !JSON.stringify(pub).includes(c.id) && !("consentId" in pub), "no contact or internal ids in public data");
  });

  test("real-name needs REAL attribution: a consent for anonymous attribution blocks it", async () => {
    const { c } = await consent("ANONYMOUS");
    const s = await story("GENUINE_REAL_NAME", { consentId: c.id, displayName: "Harjit" });
    await st.submitForReview(s.id, writer);
    const r = await st.approveStep(s.id, privacy);
    assert.deepEqual(r, { ok: false, error: "consent:attributionMismatch" });
  });

  test("anonymous story shows no name; a name on it is refused", async () => {
    const { c } = await consent("ANONYMOUS");
    const s = await story("GENUINE_ANONYMOUS", { consentId: c.id, displayName: "Someone" });
    await st.submitForReview(s.id, writer);
    await st.approveStep(s.id, privacy);
    const r = await st.approveStep(s.id, privacy, { risk: Object.fromEntries(st.RISK_CHECKS.map((k) => [k, true])) });
    assert.deepEqual(r, { ok: false, error: "anonymousHasName" });
    await db.story.update({ where: { id: s.id }, data: { displayName: "", status: "DRAFT" } });
    await approveAll(s.id);
    const pub = (await st.publicStories()).find((x) => x.slug === s.slug)!;
    assert.equal(pub.displayName, "");
    assert.equal(pub.displayPlace, "");
  });

  test("fictional-name story needs the identity-risk checklist and a name/place that is not the real one", async () => {
    const { c } = await consent("FICTIONAL");
    const s = await story("GENUINE_FICTIONAL_NAME", { consentId: c.id, displayName: "Harjit", displayPlace: "Amberfield" });
    await st.submitForReview(s.id, writer);
    await st.approveStep(s.id, privacy); // consent check
    assert.deepEqual(await st.approveStep(s.id, privacy, { risk: { names: true } }), { ok: false, error: "riskChecklist" });
    const all = Object.fromEntries(st.RISK_CHECKS.map((k) => [k, true]));
    assert.deepEqual(await st.approveStep(s.id, privacy, { risk: all }), { ok: false, error: "fictionalMatchesReal" }, "the real first name is refused");
    const f = st.suggestFictional({ name: "Harjit Kaur Sandhu", place: "Bathinda" });
    assert.ok(!/harjit|kaur|sandhu/i.test(f.name) && !/bathinda/i.test(f.place));
    await db.story.update({ where: { id: s.id }, data: { displayName: f.name, displayPlace: f.place } });
    assert.ok((await st.approveStep(s.id, privacy, { risk: all })).ok);
    assert.equal(JSON.parse((await db.story.findUniqueOrThrow({ where: { id: s.id } })).identityRisk).names, true);
  });

  test("privacy and clinical approval by the same person is refused; nobody approves their own story", async () => {
    const { c } = await consent("ANONYMOUS");
    const s = await story("GENUINE_ANONYMOUS", { consentId: c.id });
    await st.submitForReview(s.id, writer);
    await st.approveStep(s.id, privacy);
    await st.approveStep(s.id, superAdmin, { risk: Object.fromEntries(st.RISK_CHECKS.map((k) => [k, true])) });
    assert.deepEqual(await st.approveStep(s.id, superAdmin, { clinicalSource: "TEST source described here" }), { ok: false, error: "sameReviewer" });
    const own = await story("ILLUSTRATIVE", { createdById: editor.uid });
    await st.submitForReview(own.id, writer);
    assert.deepEqual(await st.approveStep(own.id, editor), { ok: false, error: "ownStory" });
  });

  test("unauthorised staff cannot sign steps or publish", async () => {
    const s = await story("ILLUSTRATIVE");
    await st.submitForReview(s.id, writer);
    assert.deepEqual(await st.approveStep(s.id, seo), { ok: false, error: "forbidden" });
    assert.deepEqual(await st.approveStep(s.id, privacy), { ok: false, error: "forbidden" });
    assert.deepEqual(await st.publishStory(s.id, clinical), { ok: false, error: "forbidden" });
    assert.deepEqual(await st.publishStory(s.id, editor), { ok: false, error: "state" }, "not approved yet");
  });

  test("reconstructed needs a clinical source; illustrative stays labelled illustrative", async () => {
    const r = await story("RECONSTRUCTED");
    await st.submitForReview(r.id, writer);
    assert.deepEqual(await st.approveStep(r.id, clinical, { clinicalSource: "x" }), { ok: false, error: "clinicalSource" });
    await db.story.update({ where: { id: r.id }, data: { status: "DRAFT" } });
    await approveAll(r.id);
    const i = await story("ILLUSTRATIVE");
    await approveAll(i.id);
    const pub = await st.publicStories();
    assert.equal(pub.find((x) => x.slug === r.slug)!.classification, "RECONSTRUCTED");
    assert.equal(pub.find((x) => x.slug === i.slug)!.classification, "ILLUSTRATIVE");
    assert.deepEqual(st.publishProblems({ ...i, classification: "GENUINE_MADE_UP" }, null, []), ["classification"]);
    assert.ok(st.publishProblems({ ...i, classification: "GENUINE_ANONYMOUS" }, null, []).includes("noConsent"), "an illustrative story relabelled genuine fails without consent");
  });
});

describe("consent: separate answers, channels and media", () => {
  test("marketing, social, photo, video and document permissions are each independent", async () => {
    const { c } = await consent("ANONYMOUS", { photos: true });
    const base = { ...(await story("GENUINE_ANONYMOUS", { consentId: c.id })), privacyById: privacy.uid, clinicalById: clinical.uid, editorialById: editor.uid, finalById: editor.uid, clinicalSource: "TEST source" };
    const fresh = await db.storyConsent.findUniqueOrThrow({ where: { id: c.id } });
    assert.deepEqual(st.publishProblems(base, fresh, []), []);
    assert.ok(st.publishProblems({ ...base, channels: "WEBSITE,MARKETING" }, fresh, []).includes("noConsent:channel:MARKETING"));
    assert.ok(st.publishProblems({ ...base, channels: "WEBSITE,SOCIAL" }, fresh, []).includes("noConsent:channel:SOCIAL"));
    assert.deepEqual(st.publishProblems(base, fresh, [{ kind: "PHOTO", metadataChecked: true, removedAt: null }]), [], "photos consented");
    assert.ok(st.publishProblems(base, fresh, [{ kind: "VIDEO", metadataChecked: true, removedAt: null }]).includes("noConsent:media:VIDEO"));
    assert.ok(st.publishProblems(base, fresh, [{ kind: "DOCUMENT", metadataChecked: true, removedAt: null }]).includes("noConsent:media:DOCUMENT"));
    assert.ok(st.publishProblems(base, fresh, [{ kind: "PHOTO", metadataChecked: false, removedAt: null }]).includes("mediaNotChecked:PHOTO"));
    assert.ok(st.publishProblems(base, { ...fresh, outcomes: false }, []).includes("noConsent:outcomes"));
    assert.deepEqual(st.publishProblems({ ...base, mentionsOutcomes: false }, { ...fresh, outcomes: false }, []), [], "a story without outcomes needs no outcomes consent");
    assert.ok(st.publishProblems(base, { ...fresh, identityVerified: false }, []).includes("identityNotVerified"));
    assert.ok(st.publishProblems(base, { ...fresh, onBehalf: "PARENT_GUARDIAN" }, []).includes("authorityNotChecked"), "a guardian's authority must be checked");
  });

  test("withdrawn consent takes the story down at once, removes its media and records why", async () => {
    const { c } = await consent("ANONYMOUS");
    const s = await story("GENUINE_ANONYMOUS", { consentId: c.id });
    await approveAll(s.id);
    assert.ok((await publicSlugs()).includes(s.slug));
    const r = await st.withdrawConsent(c.id, "TEST: changed my mind", { uid: patient.uid, role: "PATIENT", source: "PATIENT_LINK" });
    assert.deepEqual(r, { ok: true, removed: 1 });
    assert.ok(!(await publicSlugs()).includes(s.slug));
    const after = await db.story.findUniqueOrThrow({ where: { id: s.id } });
    assert.equal(after.live, false);
    assert.equal(after.status, "WITHDRAWN");
    assert.ok(await db.storyEvent.findFirst({ where: { storyId: s.id, action: "CONSENT_WITHDRAWN" } }), "removal history");
    assert.equal((await db.storyConsent.findUniqueOrThrow({ where: { id: c.id } })).withdrawReason.startsWith("PATIENT_LINK"), true, "withdrawal history kept");
    assert.ok(await db.notification.findFirst({ where: { category: "STAFF", subject: { contains: c.ref } } }), "administrators told");
    assert.deepEqual(await st.publishStory(s.id, editor), { ok: false, error: "state" }, "cannot be republished");
  });

  test("expired consent: hidden on read immediately, taken down by the hourly check", async () => {
    const { c } = await consent("ANONYMOUS", { expiresAt: new Date(Date.now() + 60 * 60_000) });
    const s = await story("GENUINE_ANONYMOUS", { consentId: c.id });
    await approveAll(s.id);
    assert.ok((await publicSlugs()).includes(s.slug));
    await db.storyConsent.update({ where: { id: c.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    assert.ok(!(await publicSlugs()).includes(s.slug), "not shown even before the job runs");
    const r = await st.enforceStoryConsents();
    assert.ok(r.expired >= 1 && r.removed >= 1);
    assert.equal((await db.story.findUniqueOrThrow({ where: { id: s.id } })).status, "WITHDRAWN");
    assert.ok(await db.storyEvent.findFirst({ where: { storyId: s.id, action: "CONSENT_EXPIRED" } }));
  });

  test("a correction keeps the approved version public until the correction itself is approved", async () => {
    const s = await story("ILLUSTRATIVE");
    await approveAll(s.id);
    assert.ok((await st.startCorrection(s.id, writer, "TEST typo")).ok);
    await db.story.update({ where: { id: s.id }, data: { body: "TEST corrected body" } });
    assert.equal((await st.publicStory(s.slug))!.body, "TEST body", "public copy unchanged during review");
    assert.equal((await st.enforceStoryConsents()).removed, 0, "a correction in progress is not a take-down");
    await approveAll(s.id);
    assert.equal((await st.publicStory(s.slug))!.body, "TEST corrected body");
    assert.ok(await db.storyEvent.findFirst({ where: { storyId: s.id, action: "CORRECTION_PUBLISHED" } }));
  });

  test("scheduled stories go live on time, after the rules are checked again", async () => {
    const s = await story("ILLUSTRATIVE");
    await st.submitForReview(s.id, writer);
    await st.approveStep(s.id, editor).then(() => st.approveStep(s.id, superAdmin));
    const r = await st.publishStory(s.id, editor, new Date(Date.now() + 2 * 3600_000));
    assert.deepEqual(r, { ok: true, scheduled: true });
    assert.ok(!(await publicSlugs()).includes(s.slug));
    await st.enforceStoryConsents(new Date(Date.now() + 3 * 3600_000));
    assert.ok((await publicSlugs()).includes(s.slug));
  });

  test("the public switch hides every story; unapproved stories never appear", async () => {
    const draft = await story("ILLUSTRATIVE");
    assert.ok(!(await publicSlugs()).includes(draft.slug));
    await db.clinicSetting.update({ where: { key: "stories.public" }, data: { value: "off" } });
    assert.deepEqual(await st.publicStories(), []);
    await db.clinicSetting.update({ where: { key: "stories.public" }, data: { value: "on" } });
  });

  test("story media: served only for a live story whose consent covers the kind and whose metadata was checked", async () => {
    const { c } = await consent("ANONYMOUS", { photos: true });
    const s = await story("GENUINE_ANONYMOUS", { consentId: c.id });
    const photo = await db.storyMedia.create({ data: { storyId: s.id, kind: "PHOTO", storedName: "a".repeat(32) + ".enc", mime: "image/png", metadataChecked: true } });
    assert.equal(await st.publicMediaOk(photo.id), null, "not live yet");
    await approveAll(s.id);
    assert.ok(await st.publicMediaOk(photo.id));
    const later = await db.storyMedia.create({ data: { storyId: s.id, kind: "PHOTO", storedName: "b".repeat(32) + ".enc", mime: "image/png", metadataChecked: true } });
    assert.equal(await st.publicMediaOk(later.id), null, "media added after approval is not public");
    await st.withdrawConsent(c.id, "TEST", { source: "STAFF", uid: privacy.uid, role: "PRIVACY_OFFICER" });
    assert.equal(await st.publicMediaOk(photo.id), null);
  });

  test("the identity behind a story is only opened with stories:source, and the opening is audited", async () => {
    const { sub } = await consent("ANONYMOUS");
    assert.equal(await st.fullSourceFor(sub.id, clinical), null);
    assert.equal(await st.fullSourceFor(sub.id, seo), null);
    const src = await st.fullSourceFor(sub.id, privacy);
    assert.equal(src?.source?.name, "Harjit Kaur Sandhu");
    assert.equal(await db.auditLog.count({ where: { action: "STORY_SOURCE_VIEWED", entityId: sub.id } }), 1);
    const clin = await st.clinicalSourceFor(sub.id);
    assert.ok(clin && !JSON.stringify(clin).includes("Harjit") && !JSON.stringify(clin).includes("@"), "clinical view has no identity");
    assert.ok(!sub.sealed.includes("Harjit"), "stored encrypted");
  });
});

describe("privacy cases and incidents", () => {
  const notice = { subject: (ref: string) => `TEST update ${ref}`, message: (ref: string, link: string) => `Case ${ref}: ${link}` };
  test("cases are sealed, referenced, followed by signed link; emails carry no details", async () => {
    const r = await pc.createCase({ kind: "COMPLAINT", name: "TEST Person", email: "case@example.com", details: "TEST confidential detail about my health", subject: (ref) => `TEST received ${ref}`, message: (ref, link) => `Ref ${ref} ${link}` });
    assert.match(r.ref, /^PRV-[A-Z2-9]{6}$/);
    const row = await db.privacyCase.findUniqueOrThrow({ where: { id: r.id } });
    assert.ok(!row.sealed.includes("confidential"));
    const sent = await db.notification.findMany({ where: { email: "case@example.com" } });
    assert.ok(sent.length >= 1 && sent.every((x) => !x.message.includes("confidential")));
    assert.ok(st.caseTokenOk(r.ref, st.caseToken(r.ref)) && !st.caseTokenOk(r.ref, st.caseToken("PRV-OTHER1")));
    const staffAlerts = await db.notification.findMany({ where: { category: "STAFF", subject: { contains: r.ref } } });
    assert.ok(staffAlerts.length && staffAlerts.every((x) => !x.message.includes("confidential")));

    assert.equal(await pc.openCase(r.id, editor), null, "content staff cannot open privacy cases");
    const open = await pc.openCase(r.id, privacy);
    assert.equal(open?.body?.details, "TEST confidential detail about my health");
    assert.equal(await db.auditLog.count({ where: { action: "PRIVACY_CASE_VIEWED", entityId: r.id } }), 1);

    assert.ok((await pc.addCaseNote(r.id, privacy, "TEST internal", false, "IN_PROGRESS", notice)).ok);
    assert.ok((await pc.addCaseNote(r.id, privacy, "TEST we have resolved this", true, "RESOLVED", notice)).ok);
    const cust = await pc.caseForCustomer(r.ref);
    assert.equal(cust?.status, "RESOLVED");
    assert.deepEqual(cust?.notes.map((x) => x.text), ["TEST we have resolved this"], "internal notes never shown to the customer");
  });

  test("incidents: NDB assessment, notification before closure, closure by a second person, append-only history", async () => {
    assert.equal((await pc.createIncident(seo, { title: "x", category: "LOSS", severity: "LOW", discoveredAt: new Date(), description: "", affected: "" })).ok, false);
    const i = await pc.createIncident(privacy, { title: "TEST misdirected email", category: "MISDIRECTED_COMMUNICATION", severity: "HIGH", discoveredAt: new Date(Date.now() - 86_400_000), description: "TEST", affected: "TEST 1 record" });
    assert.ok(i.ok);
    if (!i.ok) return;
    const row = await db.privacyIncident.findUniqueOrThrow({ where: { id: i.id } });
    assert.equal(Math.round((row.assessDueAt.getTime() - row.discoveredAt.getTime()) / 86_400_000), 30);
    assert.deepEqual(await pc.requestIncidentClosure(i.id, privacy, "TEST"), { ok: false, error: "noAssessment" });
    assert.deepEqual(await pc.addIncidentEntry(i.id, privacy, "ASSESSMENT", "TEST", { likelyHarm: "YES", decision: "NOT_REQUIRED" }), { ok: false, error: "mustNotify" });
    assert.ok((await pc.addIncidentEntry(i.id, privacy, "CONTAINMENT", "TEST recalled the email")).ok);
    assert.ok((await pc.addIncidentEntry(i.id, privacy, "ASSESSMENT", "TEST", { likelyHarm: "YES", decision: "NOTIFY" })).ok);
    assert.deepEqual(await pc.requestIncidentClosure(i.id, privacy, "TEST"), { ok: false, error: "notNotified" });
    const d = new Date().toISOString().slice(0, 10);
    assert.ok((await pc.addIncidentEntry(i.id, privacy, "NOTIFICATION", "TEST notified", { oaicOn: d, individualsOn: d })).ok);
    assert.ok((await pc.requestIncidentClosure(i.id, privacy, "TEST done")).ok);
    assert.deepEqual(await pc.approveIncidentClosure(i.id, privacy), { ok: false, error: "secondPerson" });
    assert.ok((await pc.approveIncidentClosure(i.id, privacy2)).ok);
    assert.deepEqual(await pc.addIncidentEntry(i.id, privacy, "NOTE", "TEST later"), { ok: false, error: "closed" });
    assert.equal(await db.privacyIncidentEntry.count({ where: { incidentId: i.id } }), 6);
    assert.ok(await db.notification.findFirst({ where: { category: "STAFF", subject: { contains: i.ref } } }), "HIGH severity alerts staff");
  });
});
