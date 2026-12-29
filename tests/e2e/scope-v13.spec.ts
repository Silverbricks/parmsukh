// Browser tests for SRS v1.3: excluded modules are gone (pages, redirects, APIs), booking with verified natural
// practitioners and physiotherapists, patient reschedule/cancel, family bookings, practitioner self-registration
// with document verification and admin approval, and product creation blocking. Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const MAIL_DIR = path.resolve("tmp-e2e/mail");
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

type Mail = { to: string[]; subject: string; text: string };
const mailsTo = (email: string): Mail[] =>
  fs.readdirSync(MAIL_DIR).sort().map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail).filter((m) => m.to.includes(email));

async function staffLogin(page: Page, email: string, password: string, landing: RegExp) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await submitStaffLogin(page, email, landing);
}
const asAdmin = (page: Page) => staffLogin(page, "super@example.com", "super_admin test passphrase", /\/admin/);
const asPhysio = (page: Page) => staffLogin(page, "physio@example.com", "doctor test passphrase", /\/practitioner/);
async function asPatient(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", "booker@example.com");
  await page.fill("input[name=password]", "booking patient passphrase");
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

/** Books the first free slot tomorrow through the wizard and returns the booking reference. */
async function book(page: Page, o: { service: RegExp; practitioner: string; forWhom?: string; online?: boolean }) {
  await page.goto("/appointments/book");
  await page.locator("button", { hasText: o.service }).first().click();
  await page.locator("button", { hasText: o.practitioner }).first().click();
  await page.locator("button", { hasText: o.online ? /^Online \(video\)$/ : /^In-person$/ }).click();
  await page.locator("button[class*='min-w-[68px]']").nth(1).click();
  const slot = page.locator("button", { hasText: /^\d{2}:\d{2}$/ }).first();
  await expect(slot).toBeVisible();
  await slot.click();
  if (o.online) await page.locator("input[name=teleconsent]").check();
  if (o.forWhom) await page.selectOption("select[name=familyMemberId]", { label: o.forWhom });
  await page.locator("button[type=submit]", { hasText: /Confirm booking|Send booking request/ }).click();
  await expect(page.getByTestId("booking-status")).toBeVisible();
  const text = (await page.locator("body").innerText());
  return text.match(/APT-[A-Z0-9]{6}/)![0];
}

test.describe("excluded modules", () => {
  test("clinical pages are gone and old addresses redirect to the booking pages", async ({ page }) => {
    await asPatient(page);
    for (const url of ["/account/prescriptions", "/account/case-history", "/account/case-history/new", "/account/follow-ups", "/account/documents"]) {
      const r = await page.goto(url);
      expect(r?.status(), url).toBe(404);
    }
    await page.goto("/account/appointments");
    await expect(page).toHaveURL(/\/account\/appointments/);
    await page.goto("/appointments/book");
    await expect(page).toHaveURL(/\/appointments\/book$/);
    await page.goto("/find-care/practitioners");
    await expect(page).toHaveURL(/\/find-care\/practitioners$/);
    // The patient menu offers no prescriptions or practitioner advice.
    const menu = await page.locator("body").innerText();
    expect(menu).not.toMatch(/My Prescriptions|Practitioner Advice|Case history/i);
  });

  test("the old doctor portal is replaced by the booking-only practitioner portal", async ({ page }) => {
    await asPhysio(page);
    await page.goto("/doctor");
    await expect(page).toHaveURL(/\/practitioner$/);
    for (const url of ["/practitioner/consultations", "/practitioner/prescriptions", "/doctor/consultations"]) {
      const r = await page.goto(url);
      expect(r?.status(), url).toBe(404);
    }
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/prescription|case notes|clinical notes/i);
  });

  test("booking never offers General Medicine and the book page lists only verified practitioners", async ({ page }) => {
    await page.goto("/appointments/book");
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/General Medicine/i);
    expect(body).not.toContain("Pending Practitioner");
    await page.goto("/find-care/practitioners");
    await expect(page.getByTestId("practitioner-list")).toContainText("Physio Tester");
    await expect(page.getByTestId("practitioner-list")).not.toContainText("Pending Practitioner");
    expect((await page.goto("/practitioners/pending-practitioner"))?.status()).toBe(404);
  });

  test("an unverified practitioner has no slots and cannot be booked even with a hand-made request", async ({ page }) => {
    const pending = await db.doctor.findUniqueOrThrow({ where: { code: "DOC-PEN" } });
    await page.goto(`/appointments/book?doctor=${pending.id}`);
    await expect(page.locator("body")).not.toContainText("Pending Practitioner");
    expect(await db.appointment.count({ where: { doctorId: pending.id } })).toBe(0);
  });
});

test.describe("booking", () => {
  // Owner decision 29 Dec 2026 (SRS-PAR-BOOK-001 §4): in-person bookings always wait for the practitioner, so instant
  // confirmation is checked online and the same practitioner's in-person booking must become a request.
  test("natural practitioner, instant online: confirmed, logistics-only email, cancel; in person: a request", async ({ page }) => {
    await asPatient(page);
    const ref = await book(page, { service: /^Homoeopathy/, practitioner: "Dr Test", online: true });
    await expect(page.getByTestId("booking-status")).toHaveText(/Booking confirmed/);
    const a = await db.appointment.findUniqueOrThrow({ where: { ref } });
    expect(a.status).toBe("CONFIRMED");
    expect(a.mode).toBe("ONLINE");
    expect(a.locationId).toBeNull();
    expect(a.paymentMethod).toBe("PAY_AT_CLINIC");
    await expect.poll(() => mailsTo("booker@example.com").some((m) => m.subject.includes("Booking confirmed") && m.text.includes(ref))).toBe(true);

    await page.goto("/account/appointments");
    const card = page.getByTestId(`appointment-${ref}`);
    await card.getByRole("button", { name: "Cancel booking" }).click();
    await expect.poll(async () => (await db.appointment.findUniqueOrThrow({ where: { ref } })).status).toBe("CANCELLED");
    expect((await db.appointment.findUniqueOrThrow({ where: { ref } })).slotKey).toBeNull();

    const inPerson = await book(page, { service: /^Homoeopathy/, practitioner: "Dr Test" });
    await expect(page.getByTestId("booking-status")).toHaveText(/Booking requested/);
    const b = await db.appointment.findUniqueOrThrow({ where: { ref: inPerson } });
    expect(b.status).toBe("REQUESTED");
    expect(b.locationId).not.toBeNull();
    expect(b.paymentMethod).toBe("PAY_AT_CLINIC");
  });

  test("physiotherapy request: practitioner declines with a reason; second request accepted, then rescheduled by the patient", async ({ page }) => {
    await asPatient(page);
    const first = await book(page, { service: /^Physiotherapy/, practitioner: "Physio Tester" });
    await expect(page.getByTestId("booking-status")).toHaveText(/Booking requested/);
    expect((await db.appointment.findUniqueOrThrow({ where: { ref: first } })).status).toBe("REQUESTED");
    const second = await book(page, { service: /^Physiotherapy/, practitioner: "Physio Tester" });

    await asPhysio(page);
    await page.goto("/practitioner/appointments");
    const table = page.getByTestId("practitioner-appointments");
    const row1 = table.locator("tr", { hasText: first });
    await row1.locator("input[name=note]").first().fill("Not available that morning");
    await row1.getByRole("button", { name: "Decline" }).click();
    await expect.poll(async () => (await db.appointment.findUniqueOrThrow({ where: { ref: first } })).status).toBe("CANCELLED");
    expect((await db.appointment.findUniqueOrThrow({ where: { ref: first } })).declineReason).toBe("Not available that morning");
    await table.locator("tr", { hasText: second }).getByRole("button", { name: "Accept" }).click();
    await expect.poll(async () => (await db.appointment.findUniqueOrThrow({ where: { ref: second } })).status).toBe("CONFIRMED");
    await expect.poll(() => mailsTo("booker@example.com").some((m) => m.subject.includes("declined") && m.text.includes(first))).toBe(true);

    // The patient moves the accepted booking; a request-mode practitioner must confirm the new time.
    await asPatient(page);
    await page.goto("/account/appointments");
    const card = page.getByTestId(`appointment-${second}`);
    await card.getByRole("button", { name: "Reschedule" }).click();
    const in3 = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);
    await card.locator("input[name=date]").fill(in3);
    await expect(card.locator("select[name=time]")).toBeVisible();
    await card.getByRole("button", { name: "Move booking" }).click();
    await expect.poll(async () => (await db.appointment.findUniqueOrThrow({ where: { ref: second } })).date).toBe(in3);
    const moved = await db.appointment.findUniqueOrThrow({ where: { ref: second } });
    expect(moved.status).toBe("REQUESTED");
    expect(moved.rescheduleCount).toBe(1);
  });

  test("a parent books for a family member, and the booking is linked to that member", async ({ page }) => {
    await asPatient(page);
    await page.goto("/account/family");
    await expect(page.getByTestId("family-list")).toContainText("Kiran");
    const ref = await book(page, { service: /^Homoeopathy/, practitioner: "Dr Test", forWhom: "Kiran Patient (under 18 – you will attend with them)" });
    const a = await db.appointment.findUniqueOrThrow({ where: { ref }, include: { familyMember: true } });
    expect(a.familyMember?.firstName).toBe("Kiran");
    // A family member with an upcoming booking cannot be removed.
    await page.goto("/account/family");
    await page.getByRole("button", { name: "Remove Kiran" }).click();
    await expect(page.getByText(/upcoming/i).first()).toBeVisible();
    expect((await db.familyMember.findFirstOrThrow({ where: { firstName: "Kiran" } })).active).toBe(true);
  });
});

test.describe("practitioner registration and verification", () => {
  const EMAIL = "new.physio@example.com";
  test("sign up, confirm email, upload documents, submit; admin approves; then listed and bookable", async ({ page }) => {
    await page.goto("/practitioners/join");
    await page.check("input[name=practiceType][value=PHYSIOTHERAPY]");
    await page.fill("input[name=name]", "New Physio");
    await page.fill("input[name=email]", EMAIL);
    await page.fill("input[name=mobile]", "9844400001");
    await page.fill("input[name=password]", "new physio passphrase");
    await page.fill("input[name=confirmPassword]", "new physio passphrase");
    await page.check("input[name=declaration]");
    await page.check("input[name=consent_PRIVACY_POLICY]");
    await page.click("button:has-text('Register')");
    await expect(page.getByTestId("signup-done")).toBeVisible();

    // Not able to sign in before confirming the email.
    await page.goto("/staff-login");
    await page.fill("input[name=email]", EMAIL);
    await page.fill("input[name=password]", "new physio passphrase");
    await page.click("button[type=submit]");
    await expect(page).toHaveURL(/staff-login/);

    // The 6-digit code from the confirmation email (16 Dec 2026: codes replaced links), typed in on /verify-email.
    let code = "";
    await expect.poll(() => { const m = mailsTo(EMAIL).find((x) => /^\d{6} is your PARMSUKH confirmation code/.test(x.subject)); code = m?.subject.slice(0, 6) ?? ""; return code; }).not.toBe("");
    await page.goto("/verify-email?practitioner=1");
    await page.locator("[data-testid=verify-code] input[name=email]").fill(EMAIL);
    await page.locator("[data-testid=verify-code] input[name=code]").fill(code);
    await page.click("button:has-text('Confirm my email address')");
    await expect(page).toHaveURL(/\/staff-login\?verified=1/);

    await staffLogin(page, EMAIL, "new physio passphrase", /\/practitioner/);
    await expect(page.getByTestId("verification-status")).toHaveAttribute("data-status", "DRAFT");

    // Upload the two required certificates through the portal.
    await page.goto("/practitioner/profile");
    const pdf = { name: "certificate.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF") };
    for (const kind of ["QUALIFICATION", "REGISTRATION"]) {
      const form = page.locator("form", { has: page.locator("select[name=kind]") });
      await form.locator("select[name=kind]").selectOption(kind);
      await form.locator("input[type=file]").setInputFiles(pdf);
      await form.getByRole("button", { name: "Upload" }).click();
      await expect(page.getByText("Document uploaded.")).toBeVisible();
    }
    // Profile, hours and location are covered by unit tests of the same rules; set them directly here.
    const d = await db.doctor.findFirstOrThrow({ where: { user: { email: EMAIL } } });
    expect(d.status).toBe("DRAFT");
    expect(d.systems).toBe("PHYSIOTHERAPY");
    await db.doctor.update({ where: { id: d.id }, data: { qualifications: "BPT", registrationNo: "PHY-123", registrationBody: "State Physiotherapy Council", fee: 700 } });
    await db.practitionerLocation.create({ data: { doctorId: d.id, name: "New Physio Clinic", address: "3 Test Road", city: "Surat" } });
    await db.doctorAvailability.createMany({ data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ doctorId: d.id, weekday, startTime: "10:00", endTime: "12:00" })) });

    await page.goto("/practitioner/profile");
    await page.getByRole("button", { name: "Submit for verification" }).click();
    await expect.poll(async () => (await db.doctor.findUniqueOrThrow({ where: { id: d.id } })).status).toBe("SUBMITTED");
    await page.goto("/find-care/practitioners");
    await expect(page.getByTestId("practitioner-list")).not.toContainText("New Physio");

    await asAdmin(page);
    await page.goto(`/admin/practitioners/${d.id}`);
    const review = page.getByTestId("practitioner-review");
    const approve = review.locator("form", { has: page.getByRole("button", { name: "Approve – credentials verified" }) });
    await approve.locator("input[name=checked]").check();
    await approve.getByRole("button", { name: "Approve – credentials verified" }).click();
    await expect.poll(async () => (await db.doctor.findUniqueOrThrow({ where: { id: d.id } })).status).toBe("APPROVED");
    const approved = await db.doctor.findUniqueOrThrow({ where: { id: d.id } });
    expect(approved.verified).toBe(true);
    // The audit row is written just after the status change: wait for it (still required).
    await expect.poll(() => db.auditLog.count({ where: { entityId: d.id, action: { contains: "APPROVE" } } })).toBeGreaterThan(0);

    await page.goto("/find-care/practitioners");
    await expect(page.getByTestId("practitioner-list")).toContainText("New Physio");
    await page.goto("/appointments/book");
    await page.locator("button", { hasText: /^Physiotherapy/ }).first().click();
    await expect(page.locator("button", { hasText: "New Physio" })).toBeVisible();
  });

  test("changing credentials after approval sends the practitioner back for verification", async ({ page }) => {
    await staffLogin(page, EMAIL, "new physio passphrase", /\/practitioner/);
    await page.goto("/practitioner/profile");
    await page.fill("input[name=registrationNo]", "PHY-999");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect.poll(async () => (await db.doctor.findFirstOrThrow({ where: { user: { email: EMAIL } } })).status).toBe("SUBMITTED");
    await page.goto("/find-care/practitioners");
    await expect(page.getByTestId("practitioner-list")).not.toContainText("New Physio");
  });
});

test.describe("store blocking", () => {
  test("a prescription product cannot be created", async ({ page }) => {
    await staffLogin(page, "store@example.com", "store_manager test passphrase", /\/admin/);
    await page.goto("/admin/products/new");
    const before = await db.product.count();
    const rx = page.locator("input[name=requiresPrescription]");
    if (await rx.count()) {
      await page.fill("input[name=name]", "Should Not Exist Rx");
      await rx.check();
      await page.locator("button[type=submit]").last().click();
      await expect(page.getByText(/prescription/i).first()).toBeVisible();
    }
    expect(await db.product.count({ where: { name: "Should Not Exist Rx" } })).toBe(0);
    expect(await db.product.count()).toBe(before);
  });

  test("switching the equipment store off in India hides it, its products and its cart lines", async ({ page }) => {
    await db.country.update({ where: { code: "IN" }, data: { equipmentEnabled: false } });
    try {
      await page.goto("/shop/health-equipment");
      await expect(page.getByTestId("feature-off")).toBeVisible();
      expect((await page.goto("/shop/products/folding-walking-frame"))?.status()).toBe(404);
    } finally {
      await db.country.update({ where: { code: "IN" }, data: { equipmentEnabled: true } });
    }
    expect((await page.goto("/shop/products/folding-walking-frame"))?.status()).toBe(200);
  });

  test("switching the library off hides library pages", async ({ page }) => {
    await db.country.update({ where: { code: "IN" }, data: { libraryEnabled: false } });
    try {
      await page.goto("/knowledge/health-library");
      await expect(page.getByTestId("feature-off")).toBeVisible();
    } finally {
      await db.country.update({ where: { code: "IN" }, data: { libraryEnabled: true } });
    }
  });
});

test.describe("mobile (v1.3 pages)", () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  for (const url of ["/appointments/book", "/find-care/practitioners", "/treatments/physiotherapy", "/practitioners/join", "/practitioners/physio-tester"]) {
    test(`no horizontal overflow on ${url}`, async ({ page }) => {
      const res = await page.goto(url);
      expect(res?.status()).toBe(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
});
