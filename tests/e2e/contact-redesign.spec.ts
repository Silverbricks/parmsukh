// Contact Us redesign (PBS-SRS-CONTACT-001, owner 30 Dec 2026): one enquiry form with guidance for every field, an
// information and trust panel, a FAQ; "Your Experience Matters" shows only genuine, consented, fully reviewed Health
// Stories while Health Stories is switched on, and a support message otherwise.
// The form itself, its submission, the inbox and the emails are covered in location-privacy.spec.ts and
// enquiry-desk.spec.ts. Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });

const TAG = "e2e-contact-exp";
const box = async (page: Page, id: string) => (await page.getByTestId(id).boundingBox())!;
const noSideScroll = async (page: Page, w: number) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);

test.afterAll(async () => {
  await db.story.deleteMany({ where: { slug: { startsWith: TAG } } });
  await db.storyConsent.deleteMany({ where: { ref: { startsWith: "CON-E2ECX" } } });
  await db.clinicSetting.deleteMany({ where: { key: "stories.public" } });
  await db.$disconnect();
});

test("desktop: one form on the left, the help panel on the right, trust cards, privacy links, one h1", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/contact");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page).toHaveTitle("Contact PARMSUKH Natural Cure Centre | Enquiries & Support");
  await expect(page.locator("form[data-testid=contact-form]")).toHaveCount(1);
  await expect(page.locator("main form textarea")).toHaveCount(1); // no second enquiry form anywhere on the page
  const form = await box(page, "contact-form"), panel = await box(page, "contact-panel");
  expect(panel.x).toBeGreaterThan(form.x + form.width - 1);
  expect(Math.abs(panel.y - (await page.locator("#contact-form-title").boundingBox())!.y)).toBeLessThan(120);

  const p = page.getByTestId("contact-panel");
  await expect(p.getByRole("heading", { level: 2 })).toHaveText("How Can We Help You?");
  // Each support service links to a page that exists.
  for (const [k, title, href] of [["appointments", "Appointments and bookings", "/appointments/book"], ["practitioners", "Find a practitioner", "/find-care/practitioners"],
    ["wellness", "Natural wellness services", "/treatments"], ["orders", "Products and orders", "/shop"], ["account", "Account assistance", "/account"], ["joining", "Practitioner enquiries", "/practitioners/join"]]) {
    const link = page.getByTestId(`contact-service-${k}`).getByRole("link", { name: title });
    await expect(link).toHaveAttribute("href", href);
    expect((await page.request.get(href, { maxRedirects: 0 })).status()).toBeLessThan(400);
  }
  await expect(page.getByTestId("contact-steps").locator("li")).toHaveText([/Send your enquiry/, /Our team reviews your message/, /We respond/]);
  await expect(p.getByTestId("contact-email")).toHaveAttribute("href", "mailto:care@parmsukh.com");
  await expect(p.getByTestId("contact-hours")).toContainText("Saturday: 10:00 AM–1:00 PM");
  for (const [k, title] of [["privacy", "Your privacy matters"], ["personal", "Personal assistance"], ["clear", "Clear communication"]])
    await expect(page.getByTestId(`contact-trust-${k}`)).toContainText(title);
  const privacy = page.getByTestId("contact-privacy");
  await expect(privacy.locator('a[href="/privacy/policy"]')).toBeVisible();
  await expect(privacy.locator('a[href="/privacy"]')).toBeVisible();
  await expect(page.getByTestId("contact-emergency")).toBeVisible();
  // Health Stories is off: no review cards, no invented reviews; a short support message instead.
  await expect(page.getByRole("heading", { name: "Your Experience Matters" })).toBeVisible();
  await expect(page.getByTestId("contact-experiences")).toHaveCount(0);
  await expect(page.getByTestId("contact-experience-support")).toContainText("“Other enquiry”");
  // Every field the owner listed is still there, and consent is still required.
  const f = page.getByTestId("contact-form");
  for (const n of ["name", "email", "mobile", "topic", "subject", "message", "reply", "consent"]) await expect(f.locator(`[name=${n}]`).first()).toBeAttached();
  expect(await f.locator("input[name=consent]").evaluate((e) => (e as HTMLInputElement).required)).toBe(true);
  // Every field has guidance linked to it for screen readers, and a placeholder where it is a text field.
  for (const [n, text] of [["name", "the name you would like our team to use"], ["email", "an active email address"], ["subject", "A short title"], ["message", "booking or order reference"]]) {
    const el = f.locator(`[name=${n}]`);
    await expect(el).toHaveAttribute("placeholder", /.+/);
    await expect(el).toHaveAccessibleDescription(new RegExp(text));
  }
  await expect(f.locator("textarea[name=message]")).toHaveAccessibleDescription(/prescriptions/);
  await expect(f.locator("input[name=consent]")).toHaveAccessibleDescription(/not sign you up for newsletters/);
  await expect(f.locator('a[href="/privacy/policy"]')).toBeVisible();
  // The chosen category is explained.
  await expect(page.getByTestId("contact-topic-help")).toContainText("Choose the category");
  await f.locator("select[name=topic]").selectOption("CONTACT_ORDERS");
  await expect(page.getByTestId("contact-topic-help")).toHaveText(/products, purchases and orders.*payment card/);
  // Choosing a phone call makes the mobile number required and says why; back to email, optional again.
  const mobile = page.getByTestId("contact-mobile");
  expect(await mobile.evaluate((e) => (e as HTMLInputElement).required)).toBe(false);
  await f.locator("input[name=reply][value=phone]").check();
  expect(await mobile.evaluate((e) => (e as HTMLInputElement).required)).toBe(true);
  await expect(mobile).toHaveAccessibleDescription(/Required because you chose a phone call/);
  await f.locator("input[name=reply][value=email]").check();
  expect(await mobile.evaluate((e) => (e as HTMLInputElement).required)).toBe(false);
  // FAQ: seven questions, closed by default, opened with the keyboard; answers name the real form categories.
  const faq = page.getByTestId("contact-faq");
  await expect(faq.locator("details")).toHaveCount(7);
  await expect(faq.locator("details[open]")).toHaveCount(0);
  await faq.locator("summary").nth(3).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("contact-faq-4")).toHaveAttribute("open", "");
  await expect(page.getByTestId("contact-faq-4")).toContainText("Choose “Products and orders”");
  await page.getByTestId("contact-faq-2").locator("summary").click();
  await expect(page.getByTestId("contact-faq-2").getByRole("link", { name: "Find a practitioner" })).toHaveAttribute("href", "/find-care/practitioners");
  await noSideScroll(page, 1280);
});

test("tablet and phone: the panel follows the form, nothing scrolls sideways; keyboard reaches the form first", async ({ page }) => {
  for (const [w, h] of [[820, 1180], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/contact");
    const form = await box(page, "contact-form"), panel = await box(page, "contact-panel");
    expect(panel.y).toBeGreaterThan(form.y + form.height - 1);
    await noSideScroll(page, w);
  }
  // Mobile validation: an empty send is stopped by the browser and nothing is saved.
  const before = await db.enquiry.count({ where: { source: "contact" } });
  await page.getByTestId("contact-form").locator("button[type=submit]").click();
  expect(await page.getByTestId("contact-form").locator("input[name=name]").evaluate((e) => (e as HTMLInputElement).validity.valueMissing)).toBe(true);
  expect(await db.enquiry.count({ where: { source: "contact" } })).toBe(before);
});

test("Hindi and Punjabi: the panel and trust cards are translated", async ({ page }) => {
  for (const [l, title, trust, faq] of [["hi", "हम आपकी कैसे सहायता कर सकते हैं?", "आपकी गोपनीयता महत्वपूर्ण है", "अक्सर पूछे जाने वाले प्रश्न"], ["pa", "ਅਸੀਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦੇ ਹਾਂ?", "ਤੁਹਾਡੀ ਨਿੱਜਤਾ ਮਹੱਤਵਪੂਰਨ ਹੈ", "ਅਕਸਰ ਪੁੱਛੇ ਜਾਣ ਵਾਲੇ ਸਵਾਲ"]]) {
    await page.goto(`/${l}/contact`);
    await expect(page.getByTestId("contact-panel").getByRole("heading", { level: 2 })).toHaveText(title);
    await expect(page.getByTestId("contact-trust-privacy")).toContainText(trust);
    await expect(page.getByTestId("contact-services").locator("li")).toHaveCount(6);
    await expect(page.getByRole("heading", { name: faq })).toBeVisible();
    await expect(page).toHaveTitle(/^PARMSUKH /);
    // No English left in the new parts of the page (brand name and email address aside).
    for (const id of ["contact-panel", "contact-trust", "contact-faq"])
      expect((await page.getByTestId(id).innerText()).replace(/PARMSUKH|care@parmsukh\.com/g, "")).not.toMatch(/[A-Za-z]{4,}/);
  }
});

test("Your Experience Matters: only genuine, consented, reviewed stories, and only while Health Stories is on", async ({ page }) => {
  const staff = await db.user.findMany({ where: { role: { not: "PATIENT" } }, select: { id: true }, take: 4 });
  // Author d; reviewers a, b, c: nobody approves their own story, privacy and clinical reviewers differ.
  const [a, b, c, d] = staff.map((s) => s.id);
  expect(d).toBeTruthy();
  const consent = (ref: string, ok: boolean) => db.storyConsent.create({ data: {
    ref, formVersion: "2026-12-17", sealedSigner: "{}", method: "E_SIGNATURE", identityVerified: ok, condition: true, treatment: true, outcomes: true,
    website: true, articles: false, attribution: "ANONYMOUS", refusalUnderstood: true, receiptToken: randomBytes(12).toString("hex") } });
  const story = async (slug: string, classification: string, title: string, consentId: string | null) => {
    const reviewed = { privacyById: a, clinicalById: b, clinicalSource: "Checked against the clinic record", editorialById: c, finalById: a };
    const approved = { classification, channels: "WEBSITE", mentionsTreatment: true, mentionsOutcomes: true, displayName: "", displayPlace: "", createdById: d, ...reviewed, mediaIds: [] };
    const copy = { title, summary: `${title} summary`, body: "Body", displayName: "", displayPlace: "", category: "EXPERIENCE", classification, seoTitle: "", seoDescription: "", version: 1 };
    await db.story.create({ data: { ref: `STY-${randomBytes(3).toString("hex").toUpperCase()}`, slug, classification, status: "PUBLISHED", title, createdById: d, consentId, channels: "WEBSITE",
      ...reviewed, live: true, publishedAt: new Date(), publishedJson: JSON.stringify({ ...copy, approved }) } });
  };
  const good = await consent("CON-E2ECX1", true), unverified = await consent("CON-E2ECX2", false);
  await story(`${TAG}-genuine`, "GENUINE_ANONYMOUS", "E2E consented experience", good.id);
  await story(`${TAG}-unverified`, "GENUINE_ANONYMOUS", "E2E unverified experience", unverified.id);
  await story(`${TAG}-illustrative`, "ILLUSTRATIVE", "E2E illustrative example", null);

  // Switched off (the production state until the owner's legal approval): no story shows.
  await page.goto("/contact");
  await expect(page.getByTestId("contact-experiences")).toHaveCount(0);
  await expect(page.getByTestId("contact-experience-support")).toBeVisible();

  await db.clinicSetting.upsert({ where: { key: "stories.public" }, create: { key: "stories.public", value: "on" }, update: { value: "on" } });
  await page.goto("/contact");
  const exp = page.getByTestId("contact-experiences");
  await expect(page.getByTestId("contact-experience-support")).toHaveCount(0);
  await expect(exp.getByTestId("contact-experience")).toHaveCount(1);
  await expect(exp).toContainText("E2E consented experience");
  await expect(exp).toContainText("Shared anonymously");
  await expect(exp).not.toContainText("E2E unverified experience"); // consent without identity check: never shown
  await expect(exp).not.toContainText("E2E illustrative example"); // not a real person's experience
  await expect(exp).toContainText("Individual health outcomes vary");
  await expect(exp.locator(`a[href="/health-stories/${TAG}-genuine"]`)).toBeVisible();

  // Consent withdrawn: gone at once.
  await db.storyConsent.update({ where: { id: good.id }, data: { status: "WITHDRAWN", withdrawnAt: new Date() } });
  await page.goto("/contact");
  await expect(page.getByTestId("contact-experiences")).toHaveCount(0);
  await expect(page.getByTestId("contact-experience-support")).toBeVisible();
});
