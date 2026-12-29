// Email health (owner, 29 Dec 2026): "Email should never remain silently broken while patients are attempting to register
// or sign in." /api/health reports "mail" (read by the server monitor and an uptime keyword check), and every staff member
// sees a red banner in the admin area while it is failing. The delivery log rows below are added to the isolated e2e
// database for this test only and removed afterwards. Rules in detail: tests/unit/email-health.test.mts.
import { expect, test } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
const TAG = "e2e_email_health";
test.afterAll(async () => { await db.emailDelivery.deleteMany({ where: { tag: TAG } }); await db.$disconnect(); });

const mailStatus = async (request: import("@playwright/test").APIRequestContext) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200); // a mail problem never makes the site itself "down"
  return (await res.json()).mail as string;
};
// 15 minutes ahead, so these rows are the newest and come after any key check the server makes during the test (the
// check repeats every 10 minutes; a check after a 401 would rightly clear it).
const soon = (s: number) => new Date(Date.now() + 15 * 60_000 + s * 1000);
const row = (status: string, error: string, s: number) =>
  db.emailDelivery.create({ data: { tag: TAG, toMasked: "pa***@example.com", toHash: "e2e", status, error, attempts: 1, createdAt: soon(s), sentAt: status === "SENT" ? soon(s) : null } });

test("a refused key shows as failing in the health check and as a banner for staff, and clears when email works again", async ({ page, request }) => {
  expect(await mailStatus(request)).toBe("ok");
  await row("FAILED", "Resend 401 validation_error: API key is invalid", 1);
  expect(await mailStatus(request)).toBe("failing");
  const body = JSON.stringify(await (await request.get("/api/health")).json());
  expect(body).not.toContain("401"); // the state only: no reason, error text or address
  expect(body).not.toContain("@");

  // A receptionist (not only the Super Admin) is told, in plain words.
  await staffLogin(page, "reception@example.com", "RECEPTIONIST", /\/admin/, "reception test passphrase");
  await page.goto("/admin");
  await expect(page.getByTestId("email-down")).toContainText("Patients cannot receive sign-in or registration codes");
  await expect(page.getByTestId("email-down-reason")).toHaveCount(0); // the likely cause is for those who manage email
  // The Super Admin also sees the likely cause (the key), never the provider's error text.
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/, "super_admin test passphrase");
  await page.goto("/admin");
  await expect(page.getByTestId("email-down-reason")).toContainText("Resend does not accept the API key");
  await expect(page.getByTestId("email-down")).not.toContainText("validation_error");

  // The next email that is accepted clears it.
  await row("SENT", "", 2);
  expect(await mailStatus(request)).toBe("ok");
  await page.goto("/admin");
  await expect(page.getByTestId("email-down")).toHaveCount(0);
});

test("a sender refusal and a provider outage are told apart for the Super Admin; the health answer stays one word", async ({ page, request }) => {
  await row("FAILED", "Resend 403 validation_error: The parmsukh.com domain is not verified.", 3);
  expect(await mailStatus(request)).toBe("failing");
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/, "super_admin test passphrase");
  await page.goto("/admin");
  await expect(page.getByTestId("email-down-reason")).toContainText("refuses the sender address or its domain");
  for (const s of [4, 5, 6]) await row("FAILED", "Resend 500 internal_server_error: Unexpected error", s);
  expect(await mailStatus(request)).toBe("failing");
  await page.goto("/admin");
  await expect(page.getByTestId("email-down-reason")).toContainText("Resend is unreachable or having problems");
  await row("SENT", "", 7);
  expect(await mailStatus(request)).toBe("ok");
});

test("three failed emails in a row are failing even when the reason is not the key", async ({ request }) => {
  for (const s of [8, 9, 10]) await row("FAILED", "Resend unreachable: timed out", s);
  expect(await mailStatus(request)).toBe("failing");
  await row("SENT", "", 11);
  expect(await mailStatus(request)).toBe("ok");
});
