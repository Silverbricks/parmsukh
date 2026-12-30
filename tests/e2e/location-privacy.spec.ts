// SRS-PAR-BOOK-001 phase L (owner update 29 Dec 2026): no street address on public pages, the English Contact Us
// page and form, and the in-person rule: the address is shown to the patient only after the practitioner approves,
// once, with an audit entry. Isolated e2e database only.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const MAIL_DIR = path.resolve("tmp-e2e/mail");
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

type Mail = { to: string[]; subject: string; text: string; html?: string };
const mailsTo = (email: string): Mail[] =>
  fs.readdirSync(MAIL_DIR).sort().map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail).filter((m) => m.to.includes(email));

const STREET = /Bhatti|भट्टी|ਭੱਟੀ|Test Road|38000[12]/;
const P = { email: "location.patient@example.com", password: "location patient passphrase 7", mobile: "9855500061" };

async function staffLogin(page: Page, email: string, password: string, landing: RegExp) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await submitStaffLogin(page, email, landing);
}
async function asPatient(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", P.email);
  await page.fill("input[name=password]", P.password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

test("no street address on public pages, the footer, the sitemap or structured data", async ({ page }) => {
  for (const url of ["/", "/about", "/contact", "/practitioners/physio-tester", "/practitioners/dr-test", "/find-care/practitioners", "/appointments/book"]) {
    const r = await page.goto(url);
    expect(r?.status(), url).toBeLessThan(400);
    expect(await page.content(), url).not.toMatch(STREET);
  }
  await page.goto("/");
  const footer = page.getByTestId("footer-contact");
  await expect(footer).toContainText("care@parmsukh.com");
  await expect(footer).toContainText("Office Hours:");
  await page.goto("/practitioners/physio-tester");
  await expect(page.getByTestId("practitioner-locations")).toContainText("Ahmedabad");
  await expect(page.getByText(/address is shared with you after your in-person appointment is approved/)).toBeVisible();
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(STREET);
});

test("Contact Us: details, privacy wording, validation, a too-fast send is dropped, a real one reaches the inbox", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contact PARMSUKH");
  await expect(page.getByTestId("contact-email")).toContainText("care@parmsukh.com");
  await expect(page.getByTestId("contact-hours")).toContainText("Sunday: Closed");
  await expect(page.getByRole("heading", { name: "Your Privacy. Your Identity. Your Trust." })).toBeVisible();
  await expect(page.getByTestId("contact-emergency")).toBeVisible();
  await expect(page.getByTestId("contact-emergency")).toContainText(/not an emergency medical service/);
  const form = page.getByTestId("contact-form");
  for (const k of ["CONTACT_APPOINTMENT", "CONTACT_PRACTITIONER", "CONTACT_TRADITIONAL", "CONTACT_PHYSIO", "CONTACT_ORDERS", "CONTACT_ACCOUNT", "CONTACT_BUSINESS", "CONTACT_OTHER"])
    await expect(form.locator(`select[name=topic] option[value=${k}]`)).toHaveCount(1);

  const before = await db.enquiry.count({ where: { source: "contact" } });

  const fill = async (o: { subject: string; reply: "email" | "phone"; mobile?: string }) => {
    await form.locator("input[name=name]").fill("Contact Tester");
    await form.locator("input[name=email]").fill("contact.tester@example.com");
    await form.locator("input[name=mobile]").fill(o.mobile ?? "");
    await form.locator("select[name=topic]").selectOption("CONTACT_ORDERS");
    await form.locator("input[name=subject]").fill(o.subject);
    await form.locator("textarea[name=message]").fill("Where can I see the status of my order, please?");
    await form.locator(`input[name=reply][value=${o.reply}]`).check();
    await form.locator("input[name=consent]").check();
  };
  await page.waitForTimeout(3500);
  await fill({ subject: "Order status", reply: "phone" });
  // The browser asks for the mobile number first (PBS-SRS-CONTACT-001: phone call → mobile required)…
  await form.locator("button[type=submit]").click();
  expect(await form.locator("input[name=mobile]").evaluate((e) => (e as HTMLInputElement).validity.valueMissing)).toBe(true);
  expect(await db.enquiry.count({ where: { source: "contact" } })).toBe(before);
  // …and the server refuses it too when the browser check is bypassed.
  await form.evaluate((f) => { (f as HTMLFormElement).noValidate = true; });
  await form.locator("button[type=submit]").click();
  await expect(page.getByText("Add a mobile number so we can call you, or choose a reply by email.")).toBeVisible();
  await form.evaluate((f) => { (f as HTMLFormElement).noValidate = false; });
  expect(await db.enquiry.count({ where: { source: "contact" } })).toBe(before);
  // A refused form keeps what the person typed.
  await expect(form.locator("input[name=subject]")).toHaveValue("Order status");
  await expect(form.locator("select[name=topic]")).toHaveValue("CONTACT_ORDERS");

  await form.locator("input[name=mobile]").fill("+447700900123");
  // Corrected and sent again straight away: still accepted (the opening time is kept across sends).
  await form.locator("button[type=submit]").click();
  await expect(page.getByTestId("contact-done")).toBeVisible();
  const ref = (await page.getByTestId("contact-ref").innerText()).trim();
  const e = await db.enquiry.findFirstOrThrow({ where: { ref } });
  expect(e).toMatchObject({ source: "contact", topic: "CONTACT_ORDERS", subject: "Order status", callBack: true, mobile: "+447700900123" });

  // Sent immediately after opening the page: dropped quietly.
  await page.goto("/contact");
  await fill({ subject: "Too fast", reply: "email" });
  await page.evaluate(() => { (document.querySelector("input[name=startedAt]") as HTMLInputElement).value = String(Date.now()); });
  await form.locator("button[type=submit]").click();
  await expect(page.getByTestId("contact-done")).toBeVisible();
  expect(await db.enquiry.count({ where: { subject: "Too fast" } })).toBe(0);

  await staffLogin(page, "super@example.com", "super_admin test passphrase", /\/admin/);
  await page.goto("/admin/enquiries?source=contact");
  await expect(page.locator("body")).toContainText(ref);
  await expect(page.getByTestId("enquiry-subject").first()).toHaveText("Order status");
  await expect(page.locator("body")).toContainText("Contact Us");
});

test("contact form on a phone: no sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/contact");
  await expect(page.getByTestId("contact-form")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("in person: the address stays hidden until the practitioner accepts, then is shown once and audited", async ({ page }) => {
  const u = await db.user.create({ data: { role: "PATIENT", name: "Location Testpatient", email: P.email, mobile: P.mobile, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(P.password, 10) } });
  await db.patient.create({ data: { patientCode: "PAR-LOC001", userId: u.id, firstName: "Location", lastName: "Testpatient", mobile: P.mobile, email: P.email, dob: "1990-01-01" } });

  await asPatient(page);
  await page.goto("/appointments/book");
  await page.locator("button", { hasText: /^Physiotherapy/ }).first().click();
  await page.locator("button", { hasText: "Physio Tester" }).first().click();
  await page.locator("button", { hasText: /^In-person$/ }).click();
  await expect(page.getByTestId("in-person-approval")).toBeVisible();
  await expect(page.locator("main")).not.toContainText("2 Test Road");
  await page.locator("button[class*='min-w-[68px]']").nth(2).click();
  const slot = page.locator("button", { hasText: /^\d{2}:\d{2}$/ }).first();
  await expect(slot).toBeVisible();
  await slot.click();
  await page.locator("button[type=submit]", { hasText: "Send booking request" }).click();
  await expect(page.getByTestId("booking-status")).toHaveText(/Booking requested/);
  expect(await page.locator("main").innerText()).not.toMatch(STREET);
  const ref = (await page.locator("body").innerText()).match(/APT-[A-Z0-9]{6}/)![0];
  const a = await db.appointment.findUniqueOrThrow({ where: { ref } });
  expect(a.status).toBe("REQUESTED");

  await page.goto("/account/appointments");
  const card = page.getByTestId(`appointment-${ref}`);
  await expect(card.getByTestId("appointment-place")).toHaveText("Physio Tester Clinic, Ahmedabad");
  await expect(card.getByTestId("address-after-approval")).toBeVisible();
  await expect.poll(() => mailsTo(P.email).some((m) => m.text.includes(ref))).toBe(true);
  for (const m of mailsTo(P.email)) expect(m.text + (m.html ?? "")).not.toMatch(STREET);
  expect((await db.appointment.findUniqueOrThrow({ where: { ref } })).locationDisclosedAt).toBeNull();

  await staffLogin(page, "physio@example.com", "doctor test passphrase", /\/practitioner/);
  await page.goto("/practitioner/appointments");
  await page.getByTestId("practitioner-appointments").locator("tr", { hasText: ref }).getByRole("button", { name: "Accept" }).click();
  await expect.poll(async () => (await db.appointment.findUniqueOrThrow({ where: { ref } })).status).toBe("CONFIRMED");
  await expect.poll(() => mailsTo(P.email).some((m) => m.text.includes(ref) && m.text.includes("2 Test Road"))).toBe(true);

  await asPatient(page);
  await page.goto("/account/appointments");
  await expect(card.getByTestId("appointment-place")).toHaveText("Physio Tester Clinic, 2 Test Road, Ahmedabad, 380002");
  await expect(card.getByTestId("address-after-approval")).toHaveCount(0);
  await page.reload();
  const shown = await db.appointment.findUniqueOrThrow({ where: { ref } });
  expect(shown.locationDisclosedAt).not.toBeNull();
  expect(await db.auditLog.count({ where: { action: "LOCATION_DISCLOSED", entityId: shown.id } })).toBe(1);

  // Still nowhere public.
  await page.context().clearCookies();
  await page.goto("/practitioners/physio-tester");
  expect(await page.content()).not.toMatch(STREET);
});
