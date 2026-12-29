// SRS-PAR-BOOK-001 L2: the Enquiries inbox upgrade. Priority and assignment (only staff holding appointments:manage,
// checked on the server too), emailed replies with templates and their history, replies recorded from the person,
// filters and search, per-enquiry audit history, the report and the CSV export. Isolated e2e database only.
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

const PERSON = "desk.person@example.com";
const STORE = { email: "desk.store@example.com", password: "store_manager desk passphrase 3" };
let contactId = "", contactRef = "", askRef = "";

async function staffLogin(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await submitStaffLogin(page, email, /\/admin/);
}
const asSuper = (page: Page) => staffLogin(page, "super@example.com", "super_admin test passphrase");

test.beforeAll(async () => {
  const c = await db.enquiry.create({ data: { ref: "ENQ-DESK01", name: "Meera Desk Tester", email: PERSON, topic: "CONTACT_ORDERS", subject: "Order not arrived", message: "My order has not arrived yet, can you check?", source: "contact" } });
  const a = await db.enquiry.create({ data: { ref: "ENQ-DESK02", name: "Other Person", email: "desk.other@example.com", topic: "OTHER", message: "A general question about opening times.", source: "ask" } });
  contactId = c.id; contactRef = c.ref; askRef = a.ref;
  await db.user.create({ data: { role: "STORE_MANAGER", name: "Desk Store Manager", email: STORE.email, passwordHash: await bcrypt.hash(STORE.password, 10) } });
});

test("assignment lists only staff who may handle enquiries; a forged assignee is refused on the server", async ({ page }) => {
  await asSuper(page);
  await page.goto(`/admin/enquiries/${contactId}`);
  const handling = page.getByTestId("enquiry-handling");
  const options = await handling.locator("select[name=assignedToId] option").allInnerTexts();
  expect(options).toContain("Front Desk");
  expect(options).toContain("Super Admin");
  expect(options).not.toContain("Desk Store Manager");
  expect(options.join(" ")).not.toMatch(/Dr Test|Patient/);

  // Someone rewrites the page to assign a store manager: the server refuses and nothing changes.
  const store = await db.user.findUniqueOrThrow({ where: { email: STORE.email } });
  await handling.locator("select[name=assignedToId]").evaluate((el, id) => {
    const o = document.createElement("option"); o.value = id; o.text = "forged"; el.appendChild(o); (el as HTMLSelectElement).value = id;
  }, store.id);
  await handling.getByRole("button", { name: "Save" }).click();
  await expect(handling.getByText(/That person cannot handle enquiries/)).toBeVisible();
  expect((await db.enquiry.findUniqueOrThrow({ where: { id: contactId } })).assignedToId).toBeNull();

  // A real assignment and priority: saved, audited, the assignee told in the app without the message.
  await page.reload();
  const reception = await db.user.findUniqueOrThrow({ where: { email: "reception@example.com" } });
  await handling.locator("select[name=priority]").selectOption("URGENT");
  await handling.locator("select[name=assignedToId]").selectOption(reception.id);
  await handling.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await db.enquiry.findUniqueOrThrow({ where: { id: contactId } })).assignedToId).toBe(reception.id);
  const e = await db.enquiry.findUniqueOrThrow({ where: { id: contactId } });
  expect(e).toMatchObject({ priority: "URGENT", status: "IN_PROGRESS" });
  expect(await db.auditLog.count({ where: { entityId: contactId, action: { in: ["ENQUIRY_ASSIGNED", "ENQUIRY_PRIORITY"] } } })).toBe(2);
  const told = await db.notification.findFirstOrThrow({ where: { userId: reception.id, channel: "IN_APP", subject: { contains: contactRef } } });
  expect(told.message).not.toContain("has not arrived");
});

test("templates: managed by the Super Admin; a reply uses one, is emailed, kept in the conversation and marks it Replied", async ({ page }) => {
  await asSuper(page);
  await page.goto("/admin/enquiries/templates");
  const add = page.getByTestId("template-new");
  await add.locator("input[name=name]").fill("Order check");
  await add.locator("textarea[name=body]").fill("Dear {name},\n\nWe are checking your order and will update you within one working day (reference {ref}).");
  await add.getByRole("button", { name: "Add template" }).click();
  await expect(page.getByTestId("template-Order check")).toBeVisible();
  const tpl = await db.enquiryTemplate.findFirstOrThrow({ where: { name: "Order check" } });

  await page.goto(`/admin/enquiries/${contactId}`);
  await page.getByTestId("template-picker").locator("select[name=template]").selectOption(tpl.id);
  await page.getByTestId("template-picker").getByRole("button", { name: "Use template" }).click();
  const reply = page.getByTestId("enquiry-reply").locator("textarea[name=body]").first(); // the reply box (the second is "What they said")
  await expect(reply).toHaveValue(/^Dear Meera,\n\nWe are checking your order .*\(reference ENQ-DESK01\)\.$/);
  await page.getByTestId("enquiry-reply").getByRole("button", { name: "Send reply" }).click();
  await expect(page.getByText("Reply sent.")).toBeVisible();

  const e = await db.enquiry.findUniqueOrThrow({ where: { id: contactId }, include: { messages: true } });
  expect(e.status).toBe("REPLIED");
  expect(e.firstRepliedAt).not.toBeNull();
  expect(e.messages).toHaveLength(1);
  expect(e.messages[0]).toMatchObject({ direction: "OUT", templateId: tpl.id });
  await expect.poll(() => mailsTo(PERSON).some((m) => m.subject.includes(contactRef) && m.text.includes("We are checking your order"))).toBe(true);
  // The audit entry names the reply, never its text.
  const logged = await db.auditLog.findFirstOrThrow({ where: { entityId: contactId, action: "ENQUIRY_REPLIED" } });
  expect(logged.meta ?? "").not.toContain("checking your order");

  await page.reload();
  const out = page.getByTestId("enquiry-message-OUT");
  await expect(out).toContainText("Reply by Super Admin");
  await expect(out).toContainText(/Email sent|Email waiting to send/);

  // The person rings back: recorded, and the enquiry is open again.
  await page.getByText("Record a reply the person sent back").click();
  const inbound = page.locator("form").filter({ has: page.locator("select[name=channel]") });
  await inbound.locator("select[name=channel]").selectOption("PHONE");
  await inbound.locator("textarea[name=body]").fill("Called to say the parcel arrived this morning.");
  await inbound.getByRole("button", { name: "Save to the conversation" }).click();
  await expect(page.getByTestId("enquiry-message-IN")).toContainText("parcel arrived");
  expect((await db.enquiry.findUniqueOrThrow({ where: { id: contactId } })).status).toBe("IN_PROGRESS");

  const history = page.getByTestId("enquiry-history");
  await page.reload();
  for (const label of ["Reply emailed", "Reply from the person recorded", "Assignment changed", "Priority changed", "Opened"]) await expect(history).toContainText(label);
});

test("filters, search, closing, the report and the export", async ({ page }) => {
  await asSuper(page);
  await page.goto("/admin/enquiries?priority=URGENT");
  await expect(page.getByTestId(`enquiry-${contactRef}`)).toBeVisible();
  await expect(page.getByTestId(`enquiry-${askRef}`)).toHaveCount(0);
  await expect(page.getByTestId(`enquiry-${contactRef}`).getByTestId("enquiry-priority")).toHaveText("Urgent");
  await page.goto("/admin/enquiries?assignee=none");
  await expect(page.getByTestId(`enquiry-${askRef}`)).toBeVisible();
  await expect(page.getByTestId(`enquiry-${contactRef}`)).toHaveCount(0);
  await page.goto("/admin/enquiries?q=desk01");
  await expect(page.getByTestId(`enquiry-${contactRef}`)).toBeVisible();
  await expect(page.getByTestId(`enquiry-${askRef}`)).toHaveCount(0);
  await page.goto(`/admin/enquiries?q=${encodeURIComponent("Order not arrived")}`);
  await expect(page.getByTestId(`enquiry-${contactRef}`)).toBeVisible();

  const csv = await (await page.request.get("/api/admin/enquiries/export?source=contact")).text();
  expect(csv.split("\r\n")[0]).toContain("Priority,Assigned to,First reply");
  expect(csv).toContain(contactRef);
  expect(csv).not.toContain(askRef);

  await page.goto("/admin/enquiries/report?days=30");
  expect(Number(await page.getByTestId("report-total").innerText())).toBeGreaterThanOrEqual(2);
  expect(Number(await page.getByTestId("report-replied").innerText())).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId("report-median")).toContainText("hours");
  await expect(page.getByTestId("report-staff")).toContainText("Super Admin");
  expect(await page.locator("main").innerText()).not.toMatch(/Meera|desk\.person@|has not arrived/);

  // Closed: no reply form until it is opened again.
  await page.goto(`/admin/enquiries/${contactId}`);
  const status = page.locator("form").filter({ has: page.locator("select[name=status]") });
  await status.locator("select[name=status]").selectOption("CLOSED");
  await status.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("enquiry-closed-note")).toBeVisible();
  await expect(page.getByTestId("enquiry-reply")).toHaveCount(0);
});

test("access: staff without appointments:manage are refused every page and the export; the receptionist cannot manage templates", async ({ page }) => {
  await staffLogin(page, STORE.email, STORE.password);
  for (const url of ["/admin/enquiries", `/admin/enquiries/${contactId}`, "/admin/enquiries/report", "/admin/enquiries/templates"]) {
    await page.goto(url);
    await expect(page, url).not.toHaveURL(/\/admin\/enquiries/);
    expect(await page.content(), url).not.toContain(contactRef);
  }
  expect((await page.request.get("/api/admin/enquiries/export")).status()).toBe(403);

  await staffLogin(page, "reception@example.com", "reception test passphrase");
  await page.goto("/admin/enquiries");
  await expect(page.getByTestId("enquiry-report-link")).toBeVisible();
  await expect(page.getByTestId("enquiry-templates-link")).toHaveCount(0);
  await page.goto("/admin/enquiries/templates");
  await expect(page).not.toHaveURL(/\/admin\/enquiries\/templates/);
  await page.goto(`/admin/enquiries/${contactId}`);
  await expect(page.getByTestId("enquiry-conversation")).toContainText("parcel arrived");
});

test("inbox on a phone: no sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await asSuper(page);
  await page.goto(`/admin/enquiries/${contactId}`);
  await expect(page.getByTestId("enquiry-conversation")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
