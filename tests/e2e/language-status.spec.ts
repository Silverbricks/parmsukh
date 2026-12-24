// Addendum AD phase 7: one side-by-side view of every language. Each section shows only to people who manage that
// kind of text; an unapproved translation is reported as Draft (the English is shown); an approved translation whose
// English changed is reported as English changed. Synthetic TEST data in the isolated e2e database only.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
let restore: (() => Promise<unknown>) | null = null;
test.afterAll(async () => {
  // Put back what was there: the TEST Contact page is removed and the translation row restored or removed.
  await db.managedPage.deleteMany({ where: { key: "CONTACT", textsJson: { contains: "TEST Contact" } } });
  if (restore) await restore();
  await db.$disconnect();
});

test("Content Admin: pages, announcements, content and wording side by side; templates hidden", async ({ page }) => {
  const texts = { en: { title: "TEST Contact", body: "TEST contact text for the language status test." }, hi: { title: "TEST संपर्क", body: "TEST हिंदी", approved: false } };
  await db.managedPage.upsert({
    where: { key: "CONTACT" },
    create: { key: "CONTACT", status: "PUBLISHED", textsJson: JSON.stringify(texts), publishedJson: JSON.stringify({ en: { ...texts.en, approved: true } }), publishedAt: new Date() },
    update: { status: "PUBLISHED", textsJson: JSON.stringify(texts), publishedJson: JSON.stringify({ en: { ...texts.en, approved: true } }), publishAt: null, publishedAt: new Date() },
  });
  const cond = await db.healthCondition.findFirstOrThrow({ where: { status: { not: "WITHDRAWN" } } });
  const where = { entity_entityId_locale: { entity: "condition", entityId: cond.id, locale: "pa" } };
  const before = await db.contentTranslation.findUnique({ where });
  const stale = { published: JSON.stringify({ name: "TEST" }), draft: null, sourceHash: "TEST-stale-fingerprint" };
  const row = await db.contentTranslation.upsert({ where, create: { entity: "condition", entityId: cond.id, locale: "pa", ...stale }, update: stale });
  restore = () => before
    ? db.contentTranslation.update({ where: { id: row.id }, data: { published: before.published, draft: before.draft, sourceHash: before.sourceHash } })
    : db.contentTranslation.delete({ where: { id: row.id } });

  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await page.goto("/admin/cms/languages");
  await expect(page.getByTestId("lang-legend")).toContainText("never shown until it is approved");
  await expect(page.getByTestId("lang-page-CONTACT-en")).toHaveAttribute("data-state", "live");
  await expect(page.getByTestId("lang-page-CONTACT-hi")).toHaveAttribute("data-state", "draft");
  await expect(page.getByTestId("lang-page-CONTACT-pa")).toHaveAttribute("data-state", "missing");
  await expect(page.getByTestId("lang-content-condition-pa")).toContainText(/\d+ English changed/);
  expect(await db.contentTranslation.count({ where: { entity: "condition", locale: "pa", sourceHash: "TEST-stale-fingerprint" } })).toBe(1);
  await expect(page.getByTestId("lang-announcements")).toBeVisible();
  // Email and notification wording comes first.
  await expect(page.getByTestId("lang-text").locator("tbody tr").first()).toContainText("serviceEmails");
  await expect(page.getByTestId("lang-text-serviceEmails-hi")).toContainText(/\d+ of \d+ checked/);
  // No marketing permission: the template section is not there.
  await expect(page.getByTestId("lang-templates")).toHaveCount(0);
  // The Contact page shows the English to Hindi visitors.
  await page.context().clearCookies();
  await page.context().addCookies([{ name: "ps_lang", value: "hi", url: new URL("/", page.url()).toString() }]);
  await page.goto("/contact");
  await expect(page.getByTestId("managed-page-CONTACT")).toHaveAttribute("lang", "en");
});

test("Content Writer sees managed pages only; Marketing sees templates only", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/cms/languages");
  await expect(page.getByTestId("lang-pages")).toBeVisible();
  for (const s of ["lang-announcements", "lang-templates", "lang-content", "lang-text"]) await expect(page.getByTestId(s)).toHaveCount(0);

  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER", /\/admin/);
  await page.goto("/admin/cms/languages");
  await expect(page.getByTestId("lang-templates")).toBeVisible();
  for (const s of ["lang-pages", "lang-announcements", "lang-content", "lang-text"]) await expect(page.getByTestId(s)).toHaveCount(0);
});
