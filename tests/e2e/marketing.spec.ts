// Marketing Centre P4 (18 Dec 2026) in the browser. Scenario G: a marketing template is written by the Marketing Team,
// approved by a second person with the compliance confirmation; a campaign goes Draft → In review → Approved → Sent and
// reaches only people who said yes. Also: newsletter double opt-in, unsubscribe page and one-click unsubscribe, and the
// rule that nobody approves their own work. Isolated TEST database; every person here is fictional.
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { createHmac } from "node:crypto";
import config from "../../playwright.config";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

const MAIL_DIR = path.resolve("tmp-e2e/mail");
type Mail = { subject: string; text: string; to: string | string[]; headers?: Record<string, string> };
function mailsSince(since: number): Mail[] {
  const files = fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json") && Number(f.split("-")[0]) >= since - 1000) : [];
  return files.map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail);
}
async function mailTo(to: string, subject: RegExp, since: number): Promise<Mail> {
  for (let i = 0; i < 150; i++) {
    const m = mailsSince(since).find((x) => String(x.to).toLowerCase().includes(to) && subject.test(String(x.subject)));
    if (m) return m;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no "${subject}" email to ${to}`);
}
// Same as emailHash in src/lib/email.ts, keyed with the test server's own (test-only) AUTH_SECRET.
const servers = (Array.isArray(config.webServer) ? config.webServer : [config.webServer]) as { env?: Record<string, string> }[];
const SECRET = servers.find((w) => w.env?.AUTH_SECRET)?.env?.AUTH_SECRET ?? "";
const hashOf = (e: string) => createHmac("sha256", SECRET).update(e.trim().toLowerCase()).digest("hex").slice(0, 32);

let templateId = "";
let campaignId = "";
const YES = "testa.yes@example.com", NO = "testa.no@example.com", READER = "testa.reader@example.com";

test("template: written by the Marketing Team, checked, approved only by someone else with compliance confirmed", async ({ page }) => {
  // Two fictional patients: one said yes to marketing, one did not (registering is not a yes).
  for (const [email, yes, code] of [[YES, true, "PAR-M30001"], [NO, false, "PAR-M30002"]] as const) {
    const u = await db.user.create({ data: { role: "PATIENT", name: `Testa ${yes ? "Yes" : "No"}`, email, emailVerifiedAt: new Date() } });
    const p = await db.patient.create({ data: { patientCode: code, firstName: "Testa", lastName: yes ? "Yes" : "No", mobile: yes ? "+61400030001" : "+61400030002", email, userId: u.id } });
    await db.consent.create({ data: { patientId: p.id, type: "MARKETING", granted: yes, source: "REGISTRATION" } });
    if (yes) await db.marketingContact.create({ data: { email, emailHash: hashOf(email), name: u.name, userId: u.id, source: "ACCOUNT", consentAt: new Date(), confirmedAt: new Date() } });
  }
  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER");
  await page.goto("/admin/marketing");
  await expect(page.getByTestId("marketing-stats")).toBeVisible();
  // The 7 starter marketing templates are drafts; nothing is approved for the owner.
  await expect(page.getByTestId("template-monthly_newsletter")).toContainText("Draft");
  await expect(page.getByTestId("service-emails")).toContainText("Password reset");
  await expect(page.getByTestId("new-campaign")).toContainText("approved marketing email template first");
  await page.getByTestId("template-monthly_newsletter").getByRole("link").click();
  await expect(page).toHaveURL(/\/admin\/marketing\/templates\/[a-z0-9]{20,}$/);
  templateId = page.url().split("/").pop()!;
  const edit = page.getByTestId("template-edit");
  // Without the unsubscribe merge field the template is refused.
  await edit.locator("textarea[name=body]").fill("Hello {{first_name}},\n\nOur December news.");
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toContainText("must include {{unsubscribe_url}}");
  // A patient ID is not allowed in marketing.
  await edit.locator("textarea[name=body]").fill("Hello {{first_name}} {{patient_id}}\n\nUnsubscribe: {{unsubscribe_url}}");
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toContainText("not allowed merge fields: patient_id");
  await edit.locator("textarea[name=body]").fill("Hello {{first_name}},\n\nOur December news: new articles and opening hours over the holidays.\n\nUnsubscribe: {{unsubscribe_url}}");
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toContainText("Saved as a new version");
  await page.reload();
  await expect(page.getByTestId("template-versions")).toContainText("v1");
  await expect(page.getByTestId("template-status")).toContainText("v2");
  await expect(page.getByTestId("template-preview").locator("iframe")).toHaveCount(2);
  // The Marketing Team cannot approve.
  await expect(page.getByTestId("template-actions")).toContainText("marketing approval permission");

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/marketing/templates/${templateId}`);
  const actions = page.getByTestId("template-actions");
  await actions.getByRole("button", { name: "Approve" }).click();
  await expect(actions).toContainText("Tick the compliance confirmation");
  await actions.locator("input[name=compliance]").check();
  await actions.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByTestId("template-status")).toContainText("Approved");
  const t = await db.messageTemplate.findUniqueOrThrow({ where: { id: templateId } });
  expect(t.status).toBe("APPROVED");
  expect(t.approvedById).not.toBe(t.updatedById);
});

test("newsletter: double opt-in from the public page", async ({ page }) => {
  await page.context().clearCookies();
  const since = Date.now();
  await page.goto("/newsletter");
  await page.fill("input[name=email]", READER);
  await page.getByRole("button", { name: "Sign up" }).click();
  // The agreement box is required: the browser stops the form.
  expect(await page.locator("input[name=agree]").evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  await page.locator("input[name=agree]").check();
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByTestId("newsletter")).toContainText("emailed a link to confirm");
  const c0 = await db.marketingContact.findUniqueOrThrow({ where: { email: READER } });
  expect(c0.consentAt).toBeNull();
  const m = await mailTo(READER, /newsletter sign-up/, since);
  const link = /https?:\/\/[^\s"<>]+(\/newsletter\/confirm\/[A-Za-z0-9_-]{43})/.exec(m.text)?.[1] ?? "";
  expect(link).not.toBe("");
  await page.goto(link);
  expect((await db.marketingContact.findUniqueOrThrow({ where: { email: READER } })).consentAt, "opening the link alone changes nothing").toBeNull();
  await page.getByRole("button", { name: "Confirm sign-up" }).click();
  await expect(page.getByTestId("newsletter-confirm")).toContainText("Confirmed");
  expect((await db.marketingContact.findUniqueOrThrow({ where: { email: READER } })).consentAt).not.toBeNull();
});

test("scenario G: campaign Draft → In review → Approved → Sent, only to people who said yes", async ({ page }) => {
  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER");
  await page.goto("/admin/marketing");
  const form = page.getByTestId("new-campaign");
  await form.locator("input[name=name]").fill("TEST December newsletter");
  await form.locator("select[name=type]").selectOption("NEWSLETTER");
  await form.locator("select[name=templateId]").selectOption(templateId);
  await form.locator("select[name=source]").selectOption("ALL");
  await form.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/marketing\/campaigns\/[a-z0-9]{20,}$/);
  campaignId = page.url().split("/").pop()!;
  await expect(page.getByTestId("campaign-status")).toContainText("Draft");
  await expect(page.getByTestId("audience-count")).toContainText("reach 2 people");
  await page.getByTestId("campaign-actions").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("campaign-status")).toContainText("In review");
  await expect(page.getByTestId("campaign-actions")).toContainText("marketing approval permission");

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/marketing/campaigns/${campaignId}`);
  const actions = page.getByTestId("campaign-actions");
  await actions.getByRole("button", { name: "Approve campaign" }).click();
  await expect(actions).toContainText("Tick the compliance confirmation");
  await actions.locator("input[name=compliance]").check();
  await actions.getByRole("button", { name: "Approve campaign" }).click();
  await expect(page.getByTestId("campaign-status")).toContainText("Approved");
  const since = Date.now();
  await page.getByTestId("campaign-actions").getByRole("button", { name: "Send now" }).click();
  const yesMail = await mailTo(YES, /December news|newsletter/i, since);
  await mailTo(READER, /December news|newsletter/i, since);
  await expect.poll(async () => (await db.campaign.findUniqueOrThrow({ where: { id: campaignId } })).status).toBe("SENT");
  expect(mailsSince(since).filter((m) => String(m.to).includes(NO)), "no email to the person who did not say yes").toHaveLength(0);
  expect(yesMail.text).toMatch(/\/unsubscribe\/[0-9a-f]{32}\.[A-Za-z0-9_-]{22}/);
  expect(yesMail.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  expect(yesMail.text).not.toContain("PAR-M3");
  await page.reload();
  await expect(page.getByTestId("campaign-status")).toContainText("Sent");
  await expect(page.getByTestId("delivery-report")).toBeVisible();

  // Unsubscribe from the email's link: opening the page changes nothing, the button does.
  const unsub = /https?:\/\/[^\s"<>]+(\/unsubscribe\/[0-9a-f]{32}\.[A-Za-z0-9_-]{22})/.exec(yesMail.text)?.[1] ?? "";
  await page.context().clearCookies();
  await page.goto(unsub);
  expect(await db.marketingSuppression.findUnique({ where: { emailHash: hashOf(YES) } })).toBeNull();
  await page.getByRole("button", { name: "Unsubscribe" }).click();
  await expect(page.getByTestId("unsubscribe-page")).toContainText("Done.");
  expect(await db.marketingSuppression.findUnique({ where: { emailHash: hashOf(YES) } })).not.toBeNull();
  const p = await db.patient.findFirstOrThrow({ where: { email: YES } });
  expect((await db.consent.findFirstOrThrow({ where: { patientId: p.id, type: "MARKETING" }, orderBy: { createdAt: "desc" } })).granted).toBe(false);
  // A changed link is refused.
  await page.goto(unsub.slice(0, -2) + "zz");
  await expect(page.getByTestId("unsubscribe-error")).toBeVisible();

  // One-click (mail client button): POST unsubscribes; GET only shows the page.
  const oneClick = (yesMail.headers?.["List-Unsubscribe"] ?? "").replace(/^<|>$/g, "").replace(/^https?:\/\/[^/]+/, "");
  const readerToken = (await mailTo(READER, /December news|newsletter/i, since)).headers?.["List-Unsubscribe"]?.replace(/^<|>$/g, "").replace(/^https?:\/\/[^/]+/, "") ?? "";
  expect(oneClick).toMatch(/^\/api\/unsubscribe\//);
  const get = await page.request.get(readerToken, { maxRedirects: 0 });
  expect(get.status()).toBe(303);
  expect(await db.marketingSuppression.findUnique({ where: { emailHash: hashOf(READER) } })).toBeNull();
  const post = await page.request.post(readerToken, { form: { "List-Unsubscribe": "One-Click" } });
  expect(post.status()).toBe(200);
  expect(await db.marketingSuppression.findUnique({ where: { emailHash: hashOf(READER) } })).not.toBeNull();
  expect((await page.request.post("/api/unsubscribe/not-a-token", { form: {} })).status()).toBe(400);
});

test("nobody approves their own campaign; Marketing Team cannot reach patient data", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/marketing");
  const form = page.getByTestId("new-campaign");
  await form.locator("input[name=name]").fill("TEST own campaign");
  await form.locator("select[name=templateId]").selectOption(templateId);
  await form.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/marketing\/campaigns\//);
  // After the unsubscribes above, nobody is left who said yes.
  await expect(page.getByTestId("audience-count")).toContainText("reach 0 people");
  await page.getByTestId("campaign-actions").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("campaign-actions")).toContainText("someone else must approve");
  await expect(page.getByTestId("campaign-actions").getByRole("button", { name: "Approve campaign" })).toHaveCount(0);

  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER");
  for (const url of ["/admin/patients", "/admin/communications"]) {
    await page.goto(url);
    await expect(page).not.toHaveURL(new RegExp(`${url}$`));
  }
  await page.goto(`/admin/marketing/campaigns/${campaignId}`);
  // The delivery report shows counts and a link, never addresses.
  await expect(page.getByTestId("delivery-report")).not.toContainText("@");
});
