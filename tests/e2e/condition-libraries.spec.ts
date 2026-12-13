// Browser tests for the condition libraries (General, Digestive, Bones/Joints/Muscles): groups within a category,
// the extra page sections (risk factors, assessment, conventional care, prevention, FAQs) and the clinical reviewer
// shown on the published page. Synthetic test content in the isolated e2e database only.
import { expect, test } from "@playwright/test";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

test("a grouped condition page with the new sections is reviewed by a second person and shows its reviewer", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/conditions/new");
  await page.fill("input[name=name]", "E2E muscle strain test page");
  await page.selectOption("select[name=category]", "JOINTS");
  await page.selectOption("select[name=subgroup]", "stomach"); // wrong group for the category: refused
  await page.fill("textarea[name=summary]", "A synthetic test page describing a muscle strain, used only by the automated browser tests.");
  await page.fill("textarea[name=symptoms]", "Pain and stiffness in a muscle after use.");
  await page.fill("textarea[name=seekHelp]", "See a doctor if the pain does not improve after a few days.");
  await page.fill("textarea[name=emergencySigns]", "numbness, weakness or loss of bladder control.");
  await page.fill("textarea[name=sources]", "Test source");
  await page.click("button:has-text('Create draft')");
  await expect(page.getByText("Choose a group that belongs to the category.")).toBeVisible();

  await page.selectOption("select[name=subgroup]", "muscles");
  await page.fill("textarea[name=riskFactors]", "Sudden effort without warming up.");
  await page.fill("textarea[name=diagnosis]", "A professional asks how it happened and examines the area.");
  await page.fill("textarea[name=conventionalCare]", "Relative rest, then gradual return to activity.");
  await page.fill("textarea[name=prevention]", "Warming up before exercise.");
  await page.fill("textarea[name=faqs]", "Q: How long does it last?\nA: Often a few weeks, depending on the strain.");
  await page.click("button:has-text('Create draft')");
  await expect(page).toHaveURL(/\/admin\/conditions\/c/);
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("condition-workflow")).toContainText("Under review");
  const c = await db.healthCondition.findFirstOrThrow({ where: { name: "E2E muscle strain test page" } });
  expect(c.subgroup).toBe("muscles");

  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto(`/admin/conditions/${c.id}`);
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByTestId("condition-workflow")).toContainText("Approved");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByTestId("condition-workflow")).toContainText("Published");
  const reviewer = await db.user.findUniqueOrThrow({ where: { email: "reviewer@example.com" } });

  await page.goto(`/conditions/${c.slug}`);
  await expect(page.getByTestId("condition-subgroup")).toContainText("Muscles");
  for (const h of ["Who is more likely to be affected", "How it is usually assessed", "How it is usually treated", "Prevention", "Frequently asked questions"]) {
    await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
  }
  await page.getByTestId("condition-faqs").getByText("How long does it last?").click();
  await expect(page.getByTestId("condition-faqs")).toContainText("Often a few weeks");
  await expect(page.getByTestId("condition-reviewer")).toContainText(`Clinically reviewed by ${reviewer.name}`);
});

test("category pages offer their groups and narrow the list to one group", async ({ page }) => {
  await page.goto("/conditions/category/bones-joints-muscles");
  const groups = page.getByTestId("condition-groups");
  await expect(groups.getByRole("link")).toHaveCount(7); // All groups + six groups
  await groups.getByRole("link", { name: "Muscles" }).click();
  await expect(page).toHaveURL(/\?group=muscles$/);
  await expect(page.getByTestId("condition-list")).toContainText("E2E muscle strain test page");
  await page.goto("/conditions/category/bones-joints-muscles?group=bones");
  await expect(page.getByTestId("condition-list")).not.toContainText("E2E muscle strain test page");
  await page.goto("/conditions/category/digestive-health");
  await expect(page.getByTestId("condition-groups")).toContainText("Liver and gallbladder");
  await page.goto("/conditions/category/skin-hair");
  await expect(page.getByTestId("condition-groups")).toHaveCount(0);
});
