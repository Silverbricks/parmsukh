// English website wording (18 Dec 2026): the built-in English text can be changed in Languages & translations, as a
// draft approved by a second person; English safety wording needs a clinical reviewer. Put back the same way.
// Synthetic staff in the e2e database only.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });

const KEY = "knowledge.disclaimer.title";
const ORIGINAL = "Medical disclaimer";
const CHANGED = "Medical disclaimer (please read)";
const card = (page: Page) => page.getByTestId(`tr-${KEY}`);
const open = (page: Page) => page.goto(`/admin/translations?locale=en&filter=all&q=${encodeURIComponent(KEY)}`);

async function propose(page: Page, text: string) {
  await open(page);
  await card(page).getByText("Suggest a change").click();
  await card(page).locator("textarea").fill(text);
  await card(page).getByRole("button", { name: "Save draft" }).click();
  await expect(card(page).getByTestId("draft")).toContainText(text);
}

test("English text is offered for editing, with the built-in original beside it", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await open(page);
  await expect(page.getByText("English wording: changes to the website's own English text.")).toBeVisible();
  await expect(card(page)).toContainText("Original (built in)");
  await expect(card(page).getByTestId("current")).toHaveText(ORIGINAL);
});

test("English safety wording: an editor without clinical sign-off cannot approve it; a clinical reviewer can", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await propose(page, CHANGED);

  await staffLogin(page, "contentadmin@example.com", "CONTENT_ADMIN", /\/admin/);
  await open(page);
  await card(page).getByRole("button", { name: "Approve and publish" }).click();
  await expect(card(page)).toContainText("must be approved by a clinical reviewer");
  expect((await db.translationEntry.findUniqueOrThrow({ where: { locale_key: { locale: "en", key: KEY } } })).value).toBeNull();

  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await open(page);
  await card(page).getByRole("button", { name: "Approve and publish" }).click();
  await expect(card(page).getByTestId("draft")).toHaveCount(0);
  await expect(card(page).getByTestId("current")).toHaveText(CHANGED);

  // Back to the original: proposed by one person, approved by the clinical reviewer.
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await propose(page, ORIGINAL);
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await open(page);
  await card(page).getByRole("button", { name: "Approve and publish" }).click();
  await expect(card(page).getByTestId("current")).toHaveText(ORIGINAL);
  const history = await db.translationHistory.findMany({ where: { locale: "en", key: KEY }, orderBy: { createdAt: "asc" } });
  expect(history.map((h) => h.action)).toEqual(["DRAFT", "APPROVE", "DRAFT", "APPROVE"]);
});
