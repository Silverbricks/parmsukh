// Template library, service emails in the browser (master command phase 6, 18 Dec 2026): a wording change is a draft
// with a preview, the person who proposed it cannot approve it, another person approves, emails use it from then on;
// placeholders are protected; the change is put back afterwards the same way. Synthetic staff in the e2e database only.
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const DB_URL = `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}`;
const db = new PrismaClient({ datasources: { db: { url: DB_URL } } });
const lastAudit = (action: string) => db.auditLog.findFirst({ where: { action }, orderBy: { createdAt: "desc" } });
test.afterAll(async () => {
  await db.messageTemplate.deleteMany({ where: { key: "p2_restore_test" } });
  await db.$disconnect();
});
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
  // 14 since the patient sign-in code email (20 Dec 2026). Since Addendum AD P2 the rows sit under category headings.
  await expect(page.getByTestId("service-emails").locator('tr[data-testid^="service-email-"]')).toHaveCount(14);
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

// ───────────── Addendum AD phase 2 (23 Dec 2026): categories, second-administrator approval, history, clinical check ─────────────

const RESET = "emails.reset.heading";
const RESET_ORIGINAL = "Reset your password";
const RESET_CHANGED = "Reset your PARMSUKH password";
const reset = (page: Page) => page.getByTestId(`wording-${RESET}`);

test("AD P2: every email is listed under its category; security and sign-in emails show the stricter approval", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails");
  await expect(page.getByTestId("email-centre-rules")).toContainText("opens are never tracked");
  await expect(page.getByTestId("email-cat-AUTHENTICATION").getByTestId("service-email-reset")).toBeVisible();
  await expect(page.getByTestId("email-cat-SECURITY").getByTestId("service-email-security")).toBeVisible();
  await expect(page.getByTestId("email-cat-ADMINISTRATION").getByTestId("service-email-staffInvite")).toBeVisible();
  for (const id of ["reset", "signin", "code", "verify", "security", "staffInvite"]) await expect(page.getByTestId(`guarded-${id}`)).toBeVisible();
  await expect(page.getByTestId("guarded-welcome")).toHaveCount(0);
  // Content administrators do not manage marketing, so no Marketing Centre templates are listed for them.
  await expect(page.locator('[data-testid^="marketing-template-"]')).toHaveCount(0);
});

test("AD P2: a security email change needs a second administrator; a non-administrator is refused even on the translations page", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails/reset?lang=en");
  await expect(page.getByTestId("guarded-notice")).toBeVisible();
  await expect(reset(page).getByTestId("wording-tokens")).toHaveCount(0); // the heading has no placeholders
  await expect(page.getByTestId("wording-emails.reset.codeSubject").getByTestId("wording-tokens")).toContainText("{code}");
  await reset(page).locator("textarea").fill(RESET_CHANGED);
  await reset(page).getByRole("button", { name: "Propose this wording" }).click();
  await expect(reset(page)).toContainText("a Super Admin or Platform Admin who did not write it must approve it");
  const superId = (await db.user.findUniqueOrThrow({ where: { email: "super@example.com" } })).id;
  expect(await db.translationEntry.findUnique({ where: { locale_key: { locale: "en", key: RESET } } })).toMatchObject({ draft: RESET_CHANGED, draftById: superId });
  // The other administrators are told in the app, without the wording itself.
  const platform = await db.user.findUniqueOrThrow({ where: { email: "platform@example.com" } });
  const told = await db.notification.findFirst({ where: { userId: platform.id, channel: "IN_APP", subject: "An email wording change waits for your approval" }, orderBy: { createdAt: "desc" } });
  expect(told?.message).toContain(RESET);
  expect(told?.message).not.toContain(RESET_CHANGED);
  expect(await db.notification.count({ where: { userId: superId, subject: "An email wording change waits for your approval" } })).toBe(0);

  // A Content Administrator may approve ordinary wording, but not this: no button here, and a refusal on the translations page.
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails/reset?lang=en");
  await expect(reset(page)).toContainText("Waiting for a Super Admin or Platform Admin to approve.");
  await expect(reset(page).getByRole("button", { name: "Approve and publish" })).toHaveCount(0);
  await page.goto(`/admin/translations?locale=en&q=${RESET}&filter=all`);
  const card = page.getByTestId(`tr-${RESET}`);
  await card.getByRole("button", { name: "Approve" }).click();
  await expect(card).toContainText("Only a Super Admin or Platform Admin can approve wording used by security and sign-in emails.");
  expect((await lastAudit("PROTECTED_EMAIL_APPROVAL_REFUSED"))?.entityId).toBe(`en:${RESET}`);
  expect(await db.translationEntry.findUnique({ where: { locale_key: { locale: "en", key: RESET } } })).toMatchObject({ draft: RESET_CHANGED, value: null });

  // The Platform Admin (a second administrator) approves; the preview and the history show it.
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails/reset?lang=en");
  await reset(page).getByRole("button", { name: "Approve and publish" }).click();
  await expect(reset(page).getByTestId("wording-draft")).toHaveCount(0);
  await expect(reset(page).locator("p.text-sm").first()).toHaveText(RESET_CHANGED);
  const published = await lastAudit("TRANSLATION_PUBLISH");
  expect(published?.entityId).toBe(`en:${RESET}`);
  expect(published?.meta).toContain(superId);
  const history = page.getByTestId("service-email-history");
  await expect(history.locator("tbody tr").first()).toContainText(RESET_CHANGED);
  await expect(history.locator("tbody tr").first()).toContainText(RESET_ORIGINAL);
});

test("AD P2: restoring earlier wording proposes it again, and it still needs the second administrator", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails/reset?lang=en");
  const history = page.getByTestId("service-email-history");
  await history.locator("tbody tr").first().getByRole("button", { name: "Restore earlier wording" }).click();
  await expect(history).toContainText("The earlier wording is proposed again and waits for approval.");
  const platformId = (await db.user.findUniqueOrThrow({ where: { email: "platform@example.com" } })).id;
  expect(await db.translationEntry.findUnique({ where: { locale_key: { locale: "en", key: RESET } } })).toMatchObject({ draft: RESET_ORIGINAL, draftById: platformId, value: RESET_CHANGED });
  expect((await lastAudit("SERVICE_EMAIL_RESTORE_PROPOSED"))?.entityId).toBe(`en:${RESET}`);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails/reset?lang=en");
  await reset(page).getByRole("button", { name: "Approve and publish" }).click();
  await expect(reset(page).getByTestId("wording-draft")).toHaveCount(0);
  await expect(reset(page).locator("p.text-sm").first()).toHaveText(RESET_ORIGINAL);
  await expect(page.getByTestId("service-email-history").locator("tbody tr")).toHaveCount(2);
});

test("AD P2: wording with health or clinical details is refused; the preview has a mobile size", async ({ page }) => {
  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails/welcome?lang=en");
  await wording(page).locator("textarea").fill("Welcome to PARMSUKH, your remedy plan is ready");
  await wording(page).getByRole("button", { name: "Propose this wording" }).click();
  await expect(wording(page)).toContainText("Emails cannot carry health or clinical details. Remove: remedy");
  await expect(wording(page).getByTestId("wording-draft")).toHaveCount(0);

  await expect(page.getByTestId("preview-desktop")).toBeVisible();
  await page.getByTestId("preview-devices").getByRole("link", { name: "Mobile" }).click();
  await expect(page).toHaveURL(/device=mobile/);
  await expect(page.getByTestId("preview-mobile")).toHaveCSS("max-width", "375px");
});

test("AD P2: a Marketing Centre template restores an earlier version as a new draft that needs approving again", async ({ page }) => {
  const superId = (await db.user.findUniqueOrThrow({ where: { email: "super@example.com" } })).id;
  await db.messageTemplate.deleteMany({ where: { key: "p2_restore_test" } });
  const body1 = "TEST first wording.\n\nUnsubscribe: {{unsubscribe_url}}";
  const tpl = await db.messageTemplate.create({ data: {
    key: "p2_restore_test", channel: "EMAIL", purpose: "MARKETING", locale: "en", name: "TEST P2 restore", subject: "TEST second subject",
    body: "TEST second wording.\n\nUnsubscribe: {{unsubscribe_url}}", status: "APPROVED", version: 2, updatedById: superId, approvedById: superId, approvedAt: new Date(),
    versions: { create: { version: 1, subject: "TEST first subject", body: body1, ctaLabel: "", ctaUrl: "", savedById: superId } },
  } });
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/service-emails");
  await expect(page.getByTestId("email-cat-MARKETING").getByTestId(`marketing-template-${tpl.id}`)).toContainText("TEST P2 restore");
  await page.goto(`/admin/marketing/templates/${tpl.id}`);
  await page.getByTestId("template-versions").getByRole("button", { name: "Restore this version" }).click();
  await expect(page.getByTestId("template-versions")).toContainText("This version is restored as a new draft.");
  const after = await db.messageTemplate.findUniqueOrThrow({ where: { id: tpl.id }, include: { versions: true } });
  expect(after).toMatchObject({ version: 3, status: "DRAFT", subject: "TEST first subject", body: body1, approvedById: null });
  expect(after.versions.map((v) => v.version).sort()).toEqual([1, 2]);
  expect((await lastAudit("TEMPLATE_VERSION_RESTORED"))?.entityId).toBe(tpl.id);
});
