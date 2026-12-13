// Find a Practitioner SRS (2026-12-13): category, speciality, service, symptoms with red-flag screening, place,
// availability filters; verified badge with date; next available appointment; expired registrations hidden.
import { expect, test } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });

const SLUG = "find-test-nutritionist";
const NAME = "Dr Findtest Nutri";
let doctorId = "";

test.beforeAll(async () => {
  const user = await db.user.upsert({ where: { email: "find.test@example.com" }, update: {}, create: { role: "DOCTOR", name: NAME, email: "find.test@example.com", mobile: "+91 98666 00901" } });
  const d = await db.doctor.upsert({
    where: { slug: SLUG }, update: { registrationExpiry: "2099-12-31", status: "APPROVED", verified: true, active: true },
    create: {
      userId: user.id, code: "DOC-FIND1", slug: SLUG, qualifications: "MSc Nutrition", registrationNo: "NUT-77", registrationBody: "Nutrition Board",
      specialisations: "", specialtyCodes: "DIGESTIVE,WEIGHT", systems: "WELLNESS", category: "NUTRITIONIST", practiceType: "NATURAL", fee: 600, onlineFee: 400,
      onlineAvailable: true, inPersonAvailable: true, phoneAvailable: false, verified: true, status: "APPROVED", active: true, registrationExpiry: "2099-12-31",
      reviewedAt: new Date("2026-12-01T00:00:00Z"), languages: "English, Punjabi",
      availability: { create: [0, 1, 2, 3, 4, 5, 6].map((w) => ({ weekday: w, startTime: "06:00", endTime: "23:30" })) },
      locations: { create: [{ name: "Find Test Clinic", address: "7 Mall Road, Model Town", city: "Findtown", pinCode: "151009" }] },
    },
  });
  doctorId = d.id;
});
test.afterAll(async () => {
  await db.doctor.update({ where: { id: doctorId }, data: { registrationExpiry: "2099-12-31" } });
  await db.$disconnect();
});

const list = (page: import("@playwright/test").Page) => page.getByTestId("practitioner-list");

test("filters: category, speciality, service, place and consultation type", async ({ page }) => {
  await page.goto("/find-care/practitioners?category=NUTRITIONIST");
  await expect(list(page)).toContainText(NAME);
  await page.goto("/find-care/practitioners?category=HOMOEOPATHIC");
  await expect(list(page)).not.toContainText(NAME);
  await page.goto("/find-care/practitioners?specialty=WEIGHT");
  await expect(list(page)).toContainText(NAME);
  await page.goto("/find-care/practitioners?specialty=SPORTS_REHAB");
  await expect(list(page)).not.toContainText(NAME);
  // A nutritionist offers diet plans, never prescriptions.
  await page.goto("/find-care/practitioners?service=DIET_PLAN");
  await expect(list(page)).toContainText(NAME);
  await page.goto("/find-care/practitioners?service=REMEDY_PRESCRIPTION");
  await expect(list(page)).not.toContainText(NAME);
  for (const place of ["Model Town", "1510", "findtown"]) {
    await page.goto(`/find-care/practitioners?place=${encodeURIComponent(place)}`);
    await expect(list(page)).toContainText(NAME);
  }
  await page.goto("/find-care/practitioners?place=Nowhereville");
  await expect(list(page)).not.toContainText(NAME);
  await page.goto("/find-care/practitioners?mode=phone");
  await expect(list(page)).not.toContainText(NAME);
});

test("card shows verified date, services, fees and the next available appointment", async ({ page }) => {
  await page.goto("/find-care/practitioners?category=NUTRITIONIST");
  const card = page.getByTestId(`practitioner-${SLUG}`);
  await expect(card.getByTestId("verified-badge")).toContainText("Registration verified");
  await expect(card).toContainText("Diet and nutrition plan");
  await expect(card).not.toContainText("prescription");
  await expect(card.getByTestId("next-available")).toContainText("Next available");
  await page.goto("/find-care/practitioners?soon=week");
  await expect(list(page)).toContainText(NAME);
  await page.goto(`/practitioners/${SLUG}`);
  await expect(page.getByTestId("registration-verified")).toContainText("valid until");
  await expect(page.getByTestId("services")).toContainText("Diet and nutrition plan");
  await expect(page.getByTestId("next-available")).toContainText("Next available");
});

test("symptoms: matched by area of interest with a note; red flags show emergency guidance first", async ({ page }) => {
  await page.goto("/find-care/practitioners");
  await page.getByTestId("practitioner-search").locator("input[name=symptoms]").fill("bloating after meals");
  await page.getByTestId("practitioner-search").getByRole("button", { name: "Search" }).click();
  await expect(list(page)).toContainText(NAME);
  await expect(page.getByTestId("symptom-note")).toContainText("not a diagnosis");
  await page.goto("/find-care/practitioners?symptoms=" + encodeURIComponent("sore knee from sports injury"));
  await expect(list(page)).not.toContainText(NAME);
  await page.goto("/find-care/practitioners?symptoms=" + encodeURIComponent("chest pain and bloating"));
  await expect(page.getByTestId("practitioner-safety")).toContainText("emergency");
  await expect(page.getByTestId("practitioner-count")).toContainText("emergency help first");
});

test("an expired registration hides the practitioner from search, the profile and booking", async ({ page }) => {
  await db.doctor.update({ where: { id: doctorId }, data: { registrationExpiry: "2020-01-01" } });
  await page.goto("/find-care/practitioners?category=NUTRITIONIST");
  await expect(list(page)).not.toContainText(NAME);
  const res = await page.goto(`/practitioners/${SLUG}`);
  expect(res?.status()).toBe(404);
  await page.goto("/appointments/book");
  await expect(page.locator("body")).not.toContainText(NAME);
  await db.doctor.update({ where: { id: doctorId }, data: { registrationExpiry: "2099-12-31" } });
  await page.goto("/find-care/practitioners?category=NUTRITIONIST");
  await expect(list(page)).toContainText(NAME);
});
