// Privacy release P1 (Phase 16 + addendum; Master Development Command of 17 Dec 2026) in the browser: Health Stories
// hidden until the Super Admin records the owner's legal approval; a guest submits a story with the separate consent;
// staff verify, review (different people), publish; the patient withdraws by link and the story disappears at once;
// Privacy Centre cases, data export, deletion requests, noindex and least privilege. Isolated TEST database only.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => {
  await db.clinicSetting.deleteMany({ where: { key: { startsWith: "stories.public" } } });
  await db.$disconnect();
});

const MAIL_DIR = path.resolve("tmp-e2e/mail");
async function mailTo(to: string, subject: RegExp, since: number) {
  for (let i = 0; i < 100; i++) {
    const files = fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json")).sort().reverse() : [];
    for (const f of files) {
      if (Number(f.split("-")[0]) < since - 1000) break;
      const m = JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8"));
      if (String(m.to).toLowerCase().includes(to) && subject.test(String(m.subject))) return m as { subject: string; text: string; html?: string };
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no "${subject}" email to ${to}`);
}
const GUEST = "story.guest@example.com";
const REAL_NAME = "Gurpreet Testkaur Dhillon";
const CONCERN = "TEST chronic migraine with aura";
let subRef = "", consentLink = "", storyId = "", slug = "";

async function patient(email: string, code: string, mobile: string) {
  const u = await db.user.create({ data: { role: "PATIENT", name: `TEST ${code}`, email, mobile, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("story patient passphrase", 10) } });
  await db.patient.create({ data: { patientCode: code, userId: u.id, firstName: "TEST", lastName: code, mobile, email } });
  return u;
}
async function patientLogin(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", "story patient passphrase");
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}
const forbidden = async (page: Page, url: string) => {
  await page.goto(url);
  await expect(page).not.toHaveURL(new RegExp(`${url.replace(/[?]/g, "\\?")}$`));
};

test("hidden until approved: /health-stories answers 404, consent links still work, private pages are noindex", async ({ page, request }) => {
  await db.clinicSetting.deleteMany({ where: { key: { startsWith: "stories.public" } } });
  for (const u of ["/health-stories", "/health-stories/submit", "/health-stories/privacy", "/hi/health-stories"]) expect((await request.get(u)).status(), u).toBe(404);
  const consent = await request.get("/health-stories/consent");
  expect(consent.status()).toBe(200);
  expect(consent.headers()["x-robots-tag"]).toContain("noindex");
  for (const u of ["/admin", "/account", "/privacy/case?ref=PRV-AAAAAA", "/api/stories/media/x", "/checkout"]) {
    expect((await request.get(u, { maxRedirects: 0 })).headers()["x-robots-tag"], u).toContain("noindex");
  }
  expect((await request.get("/privacy")).headers()["x-robots-tag"]).toBeUndefined();
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /health-stories/consent");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/health-stories");
  // The Privacy Promise on the forms and in the footer, with no absolute claims.
  await page.goto("/register");
  await expect(page.getByTestId("privacy-promise")).toContainText("Your Privacy. Your Identity. Your Trust.");
  await expect(page.getByTestId("privacy-promise-compact")).toBeVisible();
  await expect(page.getByTestId("footer-stories")).toHaveCount(0);
  await page.goto("/privacy");
  await expect(page.getByTestId("policy-version")).toContainText("2026-12-12");
  await expect(page.locator("#promise").getByTestId("privacy-promise")).toBeVisible();
});

test("only the Super Admin can switch stories on, and only with the owner's legal approval recorded", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN");
  await page.goto("/admin/stories");
  await expect(page.getByTestId("stories-switch")).toContainText("Only the Super Admin can change this.");
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/stories");
  const sw = page.getByTestId("stories-switch");
  await expect(sw.getByTestId("stories-public-state")).toHaveText("HIDDEN");
  await sw.getByRole("button", { name: "Make Health Stories public" }).click();
  await expect(sw).toContainText("Confirm the owner's legal approval");
  await sw.locator("input[name=legalApproved]").check();
  await sw.locator("input[name=approval]").fill("TEST approval: owner approved consent form 2026-12-17 and statement (browser test)");
  await sw.getByRole("button", { name: "Make Health Stories public" }).click();
  await expect(sw.getByTestId("stories-public-state")).toHaveText("PUBLIC");
  expect(await db.auditLog.findFirst({ where: { action: "STORIES_PUBLIC_ON" } })).toBeTruthy();
  // Nothing is seeded or invented: the public page shows the real empty state.
  await page.goto("/health-stories");
  await expect(page.getByTestId("stories-empty")).toBeVisible();
  await expect(page.getByTestId("stories-statement")).toContainText("Our Patient Stories");
  await expect(page.getByTestId("footer-stories")).toBeVisible();
});

test("the story consent is separate and complete: the server refuses a submission without it", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/health-stories/submit");
  const form = page.getByTestId("story-form");
  await expect(form.getByTestId("consent-version")).toContainText("2026-12-17");
  await expect(form).toContainText("will not affect my treatment");
  await form.locator("input[name=name]").fill(REAL_NAME);
  await form.locator("input[name=email]").fill(GUEST);
  await form.locator("input[name=concern]").fill(CONCERN);
  // Browser checks removed: the server itself must refuse (no consent answers, no signature).
  await page.evaluate(() => document.querySelectorAll("[required]").forEach((e) => e.removeAttribute("required")));
  await form.getByRole("button", { name: "Send my story" }).click();
  await expect(form).toContainText("agree to the editorial review");
  await form.locator("input[name=editorial]").check();
  await form.getByRole("button", { name: "Send my story" }).click();
  await expect(form).toContainText("answer every question");
  expect(await db.storySubmission.count()).toBe(0);
});

test("a guest submits a genuine story with the separate consent; the email carries no health details", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/health-stories/submit");
  const form = page.getByTestId("story-form");
  await form.locator("input[name=name]").fill(REAL_NAME);
  await form.locator("input[name=email]").fill(GUEST);
  await form.locator("input[name=place]").fill("Moga");
  await form.locator("select[name=category]").selectOption("HERBAL");
  await form.locator("input[name=concern]").fill(CONCERN);
  await form.locator("textarea[name=treatment]").fill("TEST herbal programme over three months");
  await form.locator("textarea[name=outcome]").fill("TEST fewer headaches");
  await form.locator("input[name=editorial]").check();
  for (const k of ["condition", "treatment", "outcomes", "website"]) await form.locator(`input[name=c_${k}][value=yes]`).check();
  for (const k of ["articles", "social", "marketing", "photos", "videos", "documents"]) await form.locator(`input[name=c_${k}][value=no]`).check();
  await form.locator("input[name=attribution][value=FICTIONAL]").check();
  await form.locator("input[name=refusal]").check();
  await form.getByTestId("signature").fill("Someone Else");
  await form.getByRole("button", { name: "Send my story" }).click();
  await expect(form).toContainText("type your full name exactly as the signature");
  const since = Date.now();
  await form.getByTestId("signature").fill(REAL_NAME);
  await form.getByRole("button", { name: "Send my story" }).click();
  await expect(form).toContainText(/Your reference is SUB-[A-Z0-9]{6}/);
  subRef = (await form.textContent())!.match(/SUB-[A-Z0-9]{6}/)![0];
  const mail = await mailTo(GUEST, /We received your story/, since);
  expect(mail.text).toContain(subRef);
  expect(mail.text).not.toContain("migraine");
  expect(mail.text).not.toContain("herbal programme");
  consentLink = mail.text.match(/https?:\/\/\S+\/health-stories\/consent\?r=[a-f0-9]{48}/)![0];
  const sub = await db.storySubmission.findUniqueOrThrow({ where: { ref: subRef } });
  expect(sub.sealed).not.toContain("migraine"); // encrypted at rest
  const c = await db.storyConsent.findFirstOrThrow({ where: { submissionId: sub.id } });
  expect(c).toMatchObject({ identityVerified: false, attribution: "FICTIONAL", marketing: false, photos: false, videos: false, documents: false, website: true, formVersion: "2026-12-17", method: "E_SIGNATURE" });
});

test("the patient's consent receipt: by secret link only; confirming the email is recorded", async ({ page, request }) => {
  const r = new URL(consentLink).searchParams.get("r")!;
  await page.goto(`/health-stories/consent?r=${r}`);
  const receipt = page.getByTestId("consent-receipt");
  await expect(receipt.getByTestId("answer-marketing")).toHaveText("No");
  await expect(receipt.getByTestId("answer-website")).toHaveText("Yes");
  await expect(receipt).not.toContainText("migraine");
  await page.getByTestId("consent-confirm").getByRole("button").click();
  await expect(page.getByTestId("consent-email-confirmed")).toBeVisible();
  await expect(page.getByTestId("consent-confirm")).toHaveCount(0);
  const dl = await request.get(`/api/stories/consent-receipt?r=${r}`);
  expect(dl.status()).toBe(200);
  expect(dl.headers()["content-disposition"]).toContain("attachment");
  const receiptText = await dl.text();
  expect(receiptText).toContain("will not affect my treatment");
  expect(receiptText).not.toContain("migraine");
  expect((await request.get(`/api/stories/consent-receipt?r=${"0".repeat(48)}`)).status()).toBe(404);
  expect((await request.get("/api/stories/consent-receipt?r=abc")).status()).toBe(404);
  await page.goto(`/health-stories/consent?r=${"0".repeat(48)}`);
  await expect(page.getByTestId("consent-bad-link")).toBeVisible();
});

test("marketing, SEO and writer roles never reach stories, sources, cases or the consent register", async ({ page, request }) => {
  for (const [email, role] of [["seo@example.com", "SEO_MANAGER"], ["writer@example.com", "CONTENT_WRITER"], ["store@example.com", "STORE_MANAGER"]] as const) {
    await staffLogin(page, email, role);
    for (const u of ["/admin/stories", "/admin/stories/consents", "/admin/privacy", "/admin/privacy/incidents"]) await forbidden(page, u);
    const sub = await db.storySubmission.findUniqueOrThrow({ where: { ref: subRef } });
    expect((await page.request.get(`/api/admin/stories/file?kind=submission&id=${sub.id}&n=0`)).status()).toBe(404);
  }
  expect((await request.get("/api/admin/stories/consent-receipt?id=x")).status()).toBe(404);
});

test("privacy officer: sees the restricted source, verifies identity; the clinical reviewer cannot open the source", async ({ page }) => {
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
  const sub = await db.storySubmission.findUniqueOrThrow({ where: { ref: subRef } });
  await forbidden(page, `/admin/stories/submissions/${sub.id}`);
  await page.goto("/admin/stories");
  await expect(page.getByTestId("story-tabs")).not.toContainText("Submissions");

  await staffLogin(page, "privacy@example.com", "PRIVACY_OFFICER");
  await page.goto("/admin/stories?tab=submissions");
  await page.getByRole("link", { name: subRef }).click();
  await expect(page.getByTestId("submission")).toContainText(REAL_NAME);
  expect(await db.auditLog.findFirst({ where: { action: "STORY_SOURCE_VIEWED", entityId: sub.id } })).toBeTruthy();
  await page.getByRole("link", { name: /^CON-/ }).click();
  await expect(page.getByTestId("consent-detail")).toContainText("Email confirmed");
  await page.getByTestId("verify-consent").locator("input[name=method]").fill("TEST video call, photo ID sighted");
  await page.getByTestId("verify-consent").getByRole("button").click();
  await expect(page.getByTestId("consent-detail")).toContainText("Verified (TEST video call");
});

test("genuine fictional-name story: author, consent check, identity-risk review, clinical review by another person, editorial, final, publish", async ({ page }) => {
  // Content Administrator drafts it from the submission reference; the classification comes from the patient's choice.
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN");
  await page.goto("/admin/stories");
  const nw = page.getByTestId("new-story");
  await nw.locator("input[name=title]").fill("Living with migraine: a herbal journey");
  await nw.locator("input[name=sourceRef]").fill(subRef);
  await nw.locator("select[name=classification]").selectOption("ILLUSTRATIVE"); // ignored: the consent decides
  await nw.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/stories\/[a-z0-9]+$/);
  storyId = page.url().split("/").pop()!;
  await expect(page.getByTestId("story-admin")).toContainText("Genuine – fictional name and place");
  // The writer sees the de-identified account, never the name.
  await expect(page.getByTestId("story-clinical-source")).toContainText("migraine");
  await expect(page.getByTestId("story-admin")).not.toContainText(REAL_NAME);
  await page.getByTestId("suggest-fictional").getByRole("button").click();
  await expect(page.getByTestId("suggest-fictional")).toContainText("Suggested:");
  const edit = page.getByTestId("story-edit");
  await edit.locator("textarea[name=summary]").fill("How a TEST patient managed migraines.");
  await edit.locator("textarea[name=body]").fill("The patient had frequent migraines.\n\nAfter a TEST herbal programme they had fewer headaches.");
  await edit.getByRole("button", { name: "Save draft" }).click();
  await expect(edit).toContainText("Draft saved.");
  // A photo upload: the consent says no photos, so publication would be blocked until it is removed.
  const png = Buffer.from("89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63F8CFC0F01F0005000201A5F2BD6B0000000049454E44AE426082", "hex");
  const media = page.getByTestId("story-media-admin");
  await media.locator("input[name=file]").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: png });
  await media.getByRole("button", { name: "Upload" }).click();
  await expect(media).toContainText("not checked");
  const mediaId = (await db.storyMedia.findFirstOrThrow({ where: { storyId } })).id;
  expect((await page.request.get(`/api/stories/media/${mediaId}`)).status()).toBe(404); // unapproved media never downloadable
  await expect(page.getByTestId("story-problems")).toContainText("noConsent:media:PHOTO");
  await media.getByRole("button", { name: "Remove" }).click();
  await expect(media).toContainText("removed");
  await page.getByTestId("wf-submit").getByRole("button").click();
  await expect(page.getByTestId("story-admin")).toContainText("Consent verification");
  // The author cannot approve their own story; the Content Administrator holds no privacy permission anyway.
  await expect(page.getByTestId("wf-approve")).toHaveCount(0);

  // Privacy officer: consent check, then the identity-risk checklist (refused until every item is ticked).
  await staffLogin(page, "privacy@example.com", "PRIVACY_OFFICER");
  await page.goto(`/admin/stories/${storyId}`);
  await page.getByTestId("wf-approve").getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByTestId("story-admin")).toContainText("Privacy review");
  const ap = page.getByTestId("wf-approve");
  await ap.getByRole("button", { name: /^Approve/ }).click();
  await expect(ap).toContainText("identity-risk checklist");
  for (const box of await ap.locator("input[name^=risk_]").all()) await box.check();
  await ap.getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByTestId("story-admin")).toContainText("Clinical review");
  await expect(page.getByTestId("wf-approve")).toHaveCount(0); // privacy officers cannot sign the clinical step

  // Clinical reviewer (a different person).
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER");
  await page.goto(`/admin/stories/${storyId}`);
  const cl = page.getByTestId("wf-approve");
  await cl.locator("textarea[name=clinicalSource]").fill("TEST: checked against the restricted case record");
  await cl.getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByTestId("story-admin")).toContainText("Editorial review");
  await expect(page.getByTestId("wf-publish")).toHaveCount(0); // reviewers cannot publish

  // Super Admin: editorial, final approval, publish.
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/stories/${storyId}`);
  await page.getByTestId("wf-approve").getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByTestId("story-admin")).toContainText("Final approval");
  await page.getByTestId("wf-approve").getByRole("button", { name: /^Approve/ }).click();
  await expect(page.getByTestId("wf-publish")).toBeVisible();
  const since = Date.now();
  await page.getByTestId("wf-publish").getByRole("button", { name: "Publish" }).click();
  await expect(page.getByTestId("story-admin")).toContainText("LIVE");
  const st = await db.story.findUniqueOrThrow({ where: { id: storyId } });
  slug = st.slug;
  expect(new Set([st.createdById, st.privacyById, st.clinicalById]).size).toBe(3);
  const mail = await mailTo(GUEST, /now on parmsukh.com/, since);
  expect(mail.text).not.toContain("migraine");
});

test("public: the story shows its classification and fictional identity, never the real one; sitemap lists it", async ({ page, request }) => {
  await page.context().clearCookies();
  await page.goto("/health-stories");
  const card = page.getByTestId("story-card").first();
  await expect(card.getByTestId("story-class")).toHaveText("Genuine patient story – name and place changed");
  await card.getByRole("link", { name: "Living with migraine" }).click();
  await expect(page.getByTestId("story-attribution")).toContainText("Name and place changed:");
  await expect(page.getByTestId("story-disclaimer")).toBeVisible();
  const html = await page.content();
  for (const secret of [REAL_NAME, "Gurpreet", GUEST, "Moga", subRef]) expect(html).not.toContain(secret);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`/health-stories/${slug}`);
  // Filters and search.
  await page.goto("/health-stories?cat=AYURVEDA");
  await expect(page.getByTestId("stories-nomatch")).toBeVisible();
  await page.goto("/health-stories?q=migraine");
  await expect(page.getByTestId("story-card")).toHaveCount(1);
});

test("withdrawal by the emailed link: the story disappears at once (page, list, sitemap) and staff keep the history", async ({ page, request }) => {
  const r = new URL(consentLink).searchParams.get("r")!;
  await page.context().clearCookies();
  await page.goto(`/health-stories/consent?r=${r}`);
  const since = Date.now();
  await page.getByTestId("consent-withdraw").locator("input[name=reason]").fill("TEST changed my mind");
  await page.getByTestId("consent-withdraw").getByRole("button").click();
  await expect(page.getByTestId("consent-withdrawn")).toBeVisible();
  expect((await request.get(`/health-stories/${slug}`)).status()).toBe(404);
  await page.goto("/health-stories");
  await expect(page.getByTestId("stories-empty")).toBeVisible();
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(`/health-stories/${slug}`);
  const mail = await mailTo(GUEST, /withdrawn/i, since);
  expect(mail.text).not.toContain("migraine");
  const st = await db.story.findUniqueOrThrow({ where: { id: storyId } });
  expect(st).toMatchObject({ live: false, status: "WITHDRAWN" });
  expect(await db.storyEvent.findFirst({ where: { storyId, action: "CONSENT_WITHDRAWN" } })).toBeTruthy();
  await staffLogin(page, "privacy@example.com", "PRIVACY_OFFICER");
  const c = await db.storyConsent.findUniqueOrThrow({ where: { receiptToken: r } });
  await page.goto(`/admin/stories/consents?id=${c.id}`);
  await expect(page.getByTestId("consent-detail")).toContainText("Withdrawn");
  await expect(page.getByTestId("consent-detail")).toContainText("TEST changed my mind");
});

test("illustrative stories are labelled as fictional and can never be presented as genuine", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN");
  await page.goto("/admin/stories");
  const nw = page.getByTestId("new-story");
  await nw.locator("input[name=title]").fill("A TEST illustrative example");
  await nw.locator("select[name=classification]").selectOption("GENUINE_REAL_NAME");
  await nw.getByRole("button", { name: "Create draft" }).click();
  await expect(nw).toContainText("needs the patient's submission or consent reference");
  await nw.locator("select[name=classification]").selectOption("ILLUSTRATIVE");
  await nw.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByTestId("story-admin")).toContainText("Illustrative – fictional");
});

test("Privacy Centre: a guest request with an attachment is confidential, followed by signed link only", async ({ page, request }) => {
  await page.context().clearCookies();
  await page.goto("/privacy");
  const f = page.getByTestId("privacy-request");
  await f.locator("select[name=kind]").selectOption("COMPLAINT");
  await f.locator("input[name=name]").fill("TEST Complainant");
  await f.locator("input[name=email]").fill("complaint@example.com");
  await f.locator("textarea[name=details]").fill("TEST confidential complaint about my thyroid results");
  await f.locator("input[name=attachment]").setInputFiles({ name: "note.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%TEST\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF") });
  const since = Date.now();
  await f.getByRole("button", { name: "Send request" }).click();
  await expect(f).toContainText(/PRV-[A-Z0-9]{6}/);
  const mail = await mailTo("complaint@example.com", /Privacy request received/, since);
  expect(mail.text).not.toContain("thyroid");
  const link = mail.text.match(/https?:\/\/\S+\/privacy\/case\?ref=PRV-[A-Z0-9]{6}&t=[a-f0-9]{32}/)![0];
  const u = new URL(link);
  await page.goto(`${u.pathname}${u.search}`);
  await expect(page.getByTestId("privacy-case")).toContainText("A privacy complaint");
  await expect(page.getByTestId("privacy-case")).not.toContainText("thyroid"); // customer page shows status and shared updates only
  const ref = u.searchParams.get("ref")!;
  expect((await request.get(`/privacy/case?ref=${ref}`)).status()).toBe(404);
  expect((await request.get(`/privacy/case?ref=${ref}&t=${"0".repeat(32)}`)).status()).toBe(404);
  const c = await db.privacyCase.findUniqueOrThrow({ where: { ref } });
  expect(c.sealed).not.toContain("thyroid");
  // The attachment: privacy:cases only (content and store staff get 404), viewing audited.
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN");
  expect((await page.request.get(`/api/admin/stories/file?kind=case&id=${c.id}&n=0`)).status()).toBe(404);
  await forbidden(page, `/admin/privacy/${c.id}`);
  await staffLogin(page, "privacy@example.com", "PRIVACY_OFFICER");
  expect((await page.request.get(`/api/admin/stories/file?kind=case&id=${c.id}&n=0`)).status()).toBe(200);
  await page.goto(`/admin/privacy/${c.id}`);
  await expect(page.getByTestId("case-details")).toContainText("thyroid");
  const note = page.locator("textarea[name=text]");
  await note.fill("TEST we are looking into this");
  await page.locator("input[name=visible]").check();
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByTestId("case-notes-admin")).toContainText("sent to customer");
  expect(await db.auditLog.findFirst({ where: { action: "PRIVACY_CASE_FILE_VIEWED", entityId: c.id } })).toBeTruthy();
});

test("patients: own cases and consents only, export includes privacy records, deletion opens a case with the retention note", async ({ page }) => {
  await patient("story.a@example.com", "PAR-STA001", "9822200101");
  await patient("story.b@example.com", "PAR-STB001", "9822200102");
  await patientLogin(page, "story.a@example.com");
  await page.goto("/account/privacy");
  const corr = page.locator("form").filter({ has: page.locator("textarea[name=details]") });
  await corr.locator("textarea[name=details]").fill("TEST my date of birth is wrong");
  await corr.getByRole("button").click();
  await expect(page.getByTestId("my-privacy-cases")).toContainText(/PRV-/);
  const del = page.getByTestId("delete-account");
  await del.locator("input[name=confirm]").check();
  await del.getByRole("button").click();
  await expect(del).toContainText(/request/i);
  const aCases = await db.privacyCase.findMany({ where: { userId: (await db.user.findUniqueOrThrow({ where: { email: "story.a@example.com" } })).id } });
  expect(aCases.map((c) => c.kind).sort()).toEqual(["CORRECTION", "DELETION"]);
  const exp = await (await page.request.get("/api/me/export")).json();
  expect(exp.privacy.cases.length).toBe(2);
  expect(JSON.stringify(exp.privacy)).toContain("records the law requires");
  // Patient B cannot open patient A's case (no signed token, not the owner).
  await patientLogin(page, "story.b@example.com");
  expect((await page.request.get(`/privacy/case?ref=${aCases[0].ref}`)).status()).toBe(404);
  await page.goto("/account/privacy");
  await expect(page.getByTestId("my-privacy-cases")).not.toContainText(aCases[0].ref);
  expect((await (await page.request.get("/api/me/export")).json()).privacy.cases.length).toBe(0);
  await page.context().clearCookies();
  expect((await page.request.get("/api/me/export")).status()).toBe(401);
});

test("audit records: no administrator below Super Admin can open or change them; no edit route exists", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN");
  await forbidden(page, "/admin/audit");
  for (const method of ["POST", "PUT", "DELETE"] as const) {
    const r = await page.request.fetch("/api/admin/audit/export", { method });
    expect([401, 403, 404, 405]).toContain(r.status());
  }
});

test("incident centre: NDB assessment required before closure, closure approved by a second person", async ({ page }) => {
  await staffLogin(page, "privacy@example.com", "PRIVACY_OFFICER");
  await page.goto("/admin/privacy/incidents");
  const f = page.getByTestId("new-incident");
  await f.locator("input[name=title]").fill("TEST misdirected email");
  await f.locator("input[name=discoveredAt]").fill(new Date().toISOString().slice(0, 10));
  await f.locator("select[name=category]").selectOption("MISDIRECTED_COMMUNICATION");
  await f.locator("select[name=severity]").selectOption("MEDIUM");
  await f.locator("textarea[name=description]").fill("TEST an email went to the wrong address");
  await f.getByRole("button", { name: "Open incident" }).click();
  await expect(page.getByTestId("incident")).toBeVisible();
  const closeReq = page.locator("form").filter({ has: page.locator("textarea[name=summary]") });
  await closeReq.locator("textarea[name=summary]").fill("TEST closing");
  await closeReq.getByRole("button").click();
  await expect(closeReq).toContainText("assessment");
  const e = page.getByTestId("incident-entry");
  await e.locator("select[name=kind]").selectOption("ASSESSMENT");
  await e.locator("textarea[name=text]").fill("TEST assessed: recipient deleted it");
  await e.locator("select[name=likelyHarm]").selectOption("NO");
  await e.locator("select[name=decision]").selectOption("NOT_REQUIRED");
  await e.getByRole("button").click();
  await expect(page.getByTestId("incident-entries")).toContainText("recipient deleted it");
  await closeReq.locator("textarea[name=summary]").fill("TEST closing after assessment");
  await closeReq.getByRole("button").click();
  await expect(page.getByTestId("approve-closure")).toBeVisible();
  await page.getByTestId("approve-closure").getByRole("button").click();
  await expect(page.getByTestId("approve-closure")).toContainText("different person");
  const url = page.url();
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(url);
  await page.getByTestId("approve-closure").getByRole("button").click();
  await expect(page.getByTestId("incident")).toContainText("Closed");
});
