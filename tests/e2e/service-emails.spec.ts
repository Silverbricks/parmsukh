// Template library, service emails in the browser (master command phase 6, 18 Dec 2026): a wording change is a draft
// with a preview, the person who proposed it cannot approve it, another person approves, emails use it from then on;
// placeholders are protected; the change is put back afterwards the same way. Synthetic staff in the e2e database only.
import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const MAIL_DIR = path.resolve("tmp-e2e/mail");
type Mail = { subject: string; text: string; to: string | string[] };
async function mailTo(to: string, subject: RegExp, since: number): Promise<Mail> {
  for (let i = 0; i < 150; i++) {
    const files = fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json")).sort().reverse() : [];
    for (const f of files) {
      if (Number(f.split("-")[0]) < since - 1000) break;
      const m = JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail;
      if (String(m.to).toLowerCase().includes(to) && subject.test(String(m.subject))) return m;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no "${subject}" email to ${to}`);
}

const KEY = "emails.welcome.subject";
const ORIGINAL = "Welcome to PARMSUKH";
const CHANGED = "Welcome to PARMSUKH, your account is ready";
const wording = (page: Page) => page.getByTestId(`wording-${KEY}`);

async function propose(page: Page, text: string) {
  await page.goto("/admin/service-emails/welcome?lang=en");
  await wording(page).locator("textarea").fill(text);
  await wording(page).getByRole("button", { name: "Propose this wording" }).click();
  await expect(wording(page).getByTestId("wording-draft")).toContainText(text);
}
async function approve(page: Page, text: string) {
  await page.goto("/admin/service-emails/welcome?lang=en");
  await wording(page).getByRole("button", { name: "Approve and publish" }).click();
  // The approved draft (and its form, with the success message) goes away; the wording is now the published text.
  await expect(wording(page).getByTestId("wording-draft")).toHaveCount(0);
  await expect(wording(page).locator("p.text-sm").first()).toHaveText(text);
}

test("the library lists every service email; staff without translation rights cannot open it", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails");
  await expect(page.getByTestId("service-emails").locator("tbody tr")).toHaveCount(14); // 14 since the patient sign-in code email (20 Dec 2026)
  await expect(page.getByTestId("service-email-welcome")).toContainText(ORIGINAL);
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/service-emails");
  await expect(page).not.toHaveURL(/\/admin\/service-emails$/);
});

test("a proposed wording is previewed but not sent until someone else approves it", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  // Placeholders must stay.
  await page.goto("/admin/service-emails/code?lang=en");
  const code = page.getByTestId("wording-emails.code.subject");
  await code.locator("textarea").fill("Your PARMSUKH verification code");
  await code.getByRole("button", { name: "Propose this wording" }).click();
  await expect(code).toContainText("{code}");
  await expect(code.getByTestId("wording-draft")).toHaveCount(0);

  await propose(page, CHANGED);
  await expect(wording(page)).toContainText("someone else must approve it");
  await expect(wording(page).getByRole("button", { name: "Approve and publish" })).toHaveCount(0);
  await expect(page.getByTestId("service-email-subject")).toHaveText(ORIGINAL);
  await page.getByRole("link", { name: /With pending changes/ }).click();
  await expect(page.getByTestId("service-email-subject")).toHaveText(CHANGED);
});

test("another person approves; test emails and the library use the new wording; it is put back the same way", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await approve(page, CHANGED);
  await expect(page.getByTestId("service-email-subject")).toHaveText(CHANGED);
  const since = Date.now();
  await page.getByRole("button", { name: "Send a test to myself" }).click();
  await expect(page.getByTestId("service-email-preview")).toContainText("Test sent to your email address.");
  const mail = await mailTo("platform@example.com", /^\[TEST\] Welcome to PARMSUKH, your account is ready$/, since);
  expect(mail.text).toContain("TEST Asha Example");

  // Back to the original wording: proposed by one person, approved by another.
  await propose(page, ORIGINAL);
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await approve(page, ORIGINAL);
  await expect(page.getByTestId("service-email-subject")).toHaveText(ORIGINAL);
});
