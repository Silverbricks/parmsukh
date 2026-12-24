// Addendum AD phase 5 (owner decision AD01, 23 Dec 2026): support conversations. The member sees the "not an emergency or
// medical service" notice before writing; subjects, messages, attachments and file names are stored encrypted; staff
// openings are audited; internal notes never reach the member; the reply email carries no message text; attachments are
// images or PDF by content; only the member and support staff see a conversation; closed ones are deleted after the
// retention period unless on legal hold, leaving only the reference and dates in the audit log. Synthetic TEST data only.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const DB_URL = `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}`;
const db = new PrismaClient({ datasources: { db: { url: DB_URL } } });
const MAIL = path.resolve("tmp-e2e/mail");
const PASS = "support patient passphrase 7";
const M = { email: "support.member@example.com", mobile: "9855500096" };
const OTHER = { email: "support.other@example.com", mobile: "9855500097" };
const SECRET = "TEST my knee hurts when I climb stairs";
// The smallest valid PNG (1×1), and a text file pretending to be one.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
let ref = "";

test.afterAll(async () => { await db.$disconnect(); });

const runPurge = () => JSON.parse(execFileSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "--conditions=react-server", "tests/e2e/run-support-purge.mts"], {
  env: { ...process.env, DATABASE_URL: DB_URL },
}).toString().trim().split("\n").pop()!) as { deleted: number; retentionDays: number };

async function member(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASS);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

test("a member starts a conversation after the safety notice; everything is stored encrypted", async ({ page }) => {
  for (const p of [M, OTHER]) {
    const u = await db.user.create({ data: { role: "PATIENT", name: "Support Testpatient", email: p.email, mobile: p.mobile, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(PASS, 10) } });
    await db.patient.create({ data: { patientCode: `PAR-SUP${p.mobile.slice(-3)}`, userId: u.id, firstName: "Support", lastName: "Testpatient", mobile: p.mobile, email: p.email } });
  }
  await member(page, M.email);
  await page.goto("/account/support");
  const notice = page.getByTestId("support-notice");
  await expect(notice).toContainText("This is not an emergency or medical service.");
  await expect(notice).toContainText("112");
  // The notice comes before the first message field.
  const [noticeBox, formBox] = await Promise.all([notice.boundingBox(), page.locator("input[name=subject]").boundingBox()]);
  expect(noticeBox!.y).toBeLessThan(formBox!.y);

  // A text file named like a picture is refused by its content.
  await page.fill("input[name=subject]", "TEST knee question");
  await page.fill("textarea[name=body]", SECRET);
  await page.getByTestId("support-files").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("not really a picture") });
  await page.getByRole("button", { name: "Send to support" }).click();
  await expect(page.getByText("Only pictures (JPG, PNG, WEBP) and PDF files can be attached.")).toBeVisible();
  expect(await db.supportConversation.count({ where: { userId: (await db.user.findUniqueOrThrow({ where: { email: M.email } })).id } })).toBe(0);

  await page.getByTestId("support-files").setInputFiles({ name: "knee photo.png", mimeType: "image/png", buffer: PNG });
  await page.getByRole("button", { name: "Send to support" }).click();
  await expect(page).toHaveURL(/\/account\/support\/SUP-[A-Z2-9]{7}\?sent=1/);
  ref = page.url().split("/").pop()!.split("?")[0];
  await expect(page.getByTestId("support-thread")).toContainText(SECRET);
  await expect(page.getByTestId("support-status")).toHaveText("Open");

  const c = await db.supportConversation.findUniqueOrThrow({ where: { ref }, include: { messages: { include: { attachments: true } } } });
  expect(c.subjectEnc).toMatch(/^v1:/);
  expect(c.subjectEnc).not.toContain("knee");
  expect(c.messages[0].bodyEnc).toMatch(/^v1:/);
  expect(c.messages[0].bodyEnc).not.toContain("stairs");
  const a = c.messages[0].attachments[0];
  expect(a.mime).toBe("image/png");
  expect(a.storedName).toMatch(/^[a-f0-9]{32}\.enc$/);
  expect(a.fileNameEnc).not.toContain("knee");
  const onDisk = fs.readFileSync(path.resolve("tmp-e2e/storage", a.storedName)); // the test server's STORAGE_DIR (playwright.config.ts)
  expect(onDisk.subarray(0, 8).equals(PNG.subarray(0, 8))).toBe(false); // not the plain picture
  expect(await db.auditLog.count({ where: { action: "SUPPORT_CONVERSATION_OPENED", entityId: c.id } })).toBe(1);
  const log = await db.auditLog.findFirstOrThrow({ where: { action: "SUPPORT_CONVERSATION_OPENED", entityId: c.id } });
  expect(log.meta ?? "").not.toContain("knee");

  // The member downloads their own attachment.
  const res = await page.request.get(`/api/support/attachments/${a.id}`);
  expect(res.status()).toBe(200);
  expect(Buffer.from(await res.body()).equals(PNG)).toBe(true);
});

test("staff: every opening audited; an internal note stays internal; the reply email has no message text", async ({ page }) => {
  await staffLogin(page, "support@example.com", "CUSTOMER_SUPPORT", /\/admin/);
  await page.goto("/admin/support");
  await expect(page.getByTestId(`admin-support-${ref}`)).toContainText("TEST knee question");
  await page.getByRole("link", { name: ref }).click();
  await expect(page.getByTestId("support-thread")).toContainText(SECRET);
  const c = await db.supportConversation.findUniqueOrThrow({ where: { ref } });
  expect(await db.auditLog.count({ where: { action: "SUPPORT_CONVERSATION_VIEWED", entityId: c.id } })).toBeGreaterThanOrEqual(1);

  const box = page.getByTestId("staff-reply");
  await box.locator("textarea[name=body]").fill("TEST internal: check the order history first");
  await box.locator("input[name=internal]").check();
  await box.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Internal note saved. The member does not see it.")).toBeVisible();

  const since = Date.now();
  await box.locator("textarea[name=body]").fill("TEST reply: please rest and book a consultation if it continues");
  await box.locator("input[name=internal]").uncheck();
  await box.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/^Reply sent\./)).toBeVisible();
  const after = await db.supportConversation.findUniqueOrThrow({ where: { ref } });
  expect(after.status).toBe("PENDING");
  expect(after.assignedToId).not.toBeNull();

  // The email: generic wording and the reference only.
  let mail: { to: string | string[]; subject: string; html: string; text?: string } | null = null;
  for (let i = 0; i < 50 && !mail; i++) {
    const files = fs.readdirSync(MAIL).filter((f) => Number(f.split("-")[0]) >= since - 50).sort();
    for (const f of files) { const m = JSON.parse(fs.readFileSync(path.join(MAIL, f), "utf8")); if (JSON.stringify(m.to).includes(M.email)) mail = m; }
    if (!mail) await new Promise((r) => setTimeout(r, 100));
  }
  expect(mail).not.toBeNull();
  // The notification service puts the brand in front of every subject, so the wording itself does not repeat it.
  expect(mail!.subject).toBe("PARMSUKH: You have a new reply from support");
  for (const part of [mail!.subject, mail!.html, mail!.text ?? ""]) {
    expect(part).not.toContain("rest and book");
    expect(part).not.toContain("knee");
    expect(part).not.toContain("internal");
  }
  expect(mail!.html).toContain(ref);
  const uid = (await db.user.findUniqueOrThrow({ where: { email: M.email } })).id;
  const inApp = await db.notification.findFirstOrThrow({ where: { userId: uid, channel: "IN_APP", category: "ACCOUNT" }, orderBy: { createdAt: "desc" } });
  expect(inApp.message).not.toContain("rest and book");

  // The member: the reply, never the note.
  await member(page, M.email);
  await page.goto("/account/support");
  await expect(page.getByTestId(`support-${ref}`).getByTestId("support-unread")).toHaveText("1 new");
  await page.goto(`/account/support/${ref}`);
  await expect(page.getByTestId("support-thread")).toContainText("TEST reply: please rest");
  await expect(page.getByTestId("support-thread")).not.toContainText("TEST internal");
  await expect(page.getByTestId("support-note")).toHaveCount(0);
  await expect(page.getByTestId("support-status")).toHaveText("Waiting for you");
  // Replying moves it back to Open.
  await page.fill("textarea[name=body]", "TEST thanks, it is better now");
  await page.getByRole("button", { name: "Send reply" }).click();
  await expect(page.getByText("Sent.", { exact: true })).toBeVisible();
  expect((await db.supportConversation.findUniqueOrThrow({ where: { ref } })).status).toBe("OPEN");
});

test("only the member and support staff: others get 'not found'; staff without the permission are refused", async ({ page }) => {
  const c = await db.supportConversation.findUniqueOrThrow({ where: { ref }, include: { messages: { include: { attachments: true } } } });
  const att = c.messages.flatMap((m) => m.attachments)[0];
  await member(page, OTHER.email);
  expect((await page.goto(`/account/support/${ref}`))!.status()).toBe(404);
  expect((await page.request.get(`/api/support/attachments/${att.id}`)).status()).toBe(404);
  await page.goto("/account/support");
  await expect(page.getByTestId(`support-${ref}`)).toHaveCount(0);

  for (const [email, role] of [["platform@example.com", "PLATFORM_ADMIN"], ["marketing@example.com", "MARKETING_MANAGER"], ["privacy@example.com", "PRIVACY_OFFICER"]] as const) {
    await staffLogin(page, email, role, /\/admin/);
    await page.goto(`/admin/support/${ref}`);
    await expect(page).not.toHaveURL(new RegExp(`/admin/support/${ref}$`));
    expect((await page.request.get(`/api/support/attachments/${att.id}`)).status()).toBe(404);
  }
  expect(await db.auditLog.count({ where: { action: "SUPPORT_ATTACHMENT_DENIED", entityId: c.id } })).toBeGreaterThanOrEqual(3);
});

test("retention: closed conversations are deleted after the period, never one on legal hold; only the reference stays", async ({ page }) => {
  const uid = (await db.user.findUniqueOrThrow({ where: { email: OTHER.email } })).id;
  const old = await db.supportConversation.create({ data: { ref: "SUP-TESTOLD", userId: uid, subjectEnc: "v1:test", status: "CLOSED", closedAt: new Date(Date.now() - 40 * 864e5), messages: { create: { author: "MEMBER", authorUserId: uid, bodyEnc: "v1:test" } } } });
  const held = await db.supportConversation.create({ data: { ref: "SUP-TESTHLD", userId: uid, subjectEnc: "v1:test", status: "CLOSED", closedAt: new Date(Date.now() - 40 * 864e5) } });
  const recent = await db.supportConversation.create({ data: { ref: "SUP-TESTNEW", userId: uid, subjectEnc: "v1:test", status: "CLOSED", closedAt: new Date(Date.now() - 10 * 864e5) } });

  await staffLogin(page, "privacy@example.com", "PRIVACY_OFFICER", /\/admin/);
  await page.goto("/admin/support/retention");
  const view = page.getByTestId("support-retention");
  await expect(view).toContainText("90 days after closing");
  await expect(view).not.toContainText("TEST knee question"); // references and dates only
  // Out of range is refused; 30 days is saved and audited.
  // The browser holds the range (min/max on the box); the server checks it again, shown here with the box's limit lifted.
  await expect(page.locator("input[name=days]")).toHaveAttribute("min", "30");
  await page.locator("input[name=days]").evaluate((el) => el.removeAttribute("min"));
  await page.fill("input[name=days]", "7");
  await page.getByRole("button", { name: "Save retention period" }).click();
  await expect(page.getByText("Choose a whole number of days between 30 and 3650.")).toBeVisible();
  await page.fill("input[name=days]", "30");
  await page.getByRole("button", { name: "Save retention period" }).click();
  await expect(page.getByText("Retention period saved.")).toBeVisible();
  expect(await db.auditLog.count({ where: { action: "SUPPORT_RETENTION_CHANGED" } })).toBeGreaterThanOrEqual(1);
  // A legal hold needs a reason.
  await page.reload();
  const row = page.getByTestId(`retention-${held.ref}`);
  await row.locator("input[name=reason]").fill("TEST complaint under review");
  await row.getByRole("button", { name: "Place legal hold" }).click();
  await expect(page.getByText(/^Legal hold placed\./)).toBeVisible();

  expect((await runPurge()).deleted).toBeGreaterThanOrEqual(1);
  expect(await db.supportConversation.findUnique({ where: { id: old.id } })).toBeNull();
  expect(await db.supportMessage.count({ where: { conversationId: old.id } })).toBe(0);
  expect(await db.supportConversation.findUnique({ where: { id: held.id } })).not.toBeNull();
  expect(await db.supportConversation.findUnique({ where: { id: recent.id } })).not.toBeNull();
  const log = await db.auditLog.findFirstOrThrow({ where: { action: "SUPPORT_CONVERSATION_DELETED", entityId: old.id } });
  const meta = JSON.parse(log.meta!);
  expect(Object.keys(meta).sort()).toEqual(["closedAt", "deletedAt", "openedAt", "ref", "retentionDays"]);
  expect(meta.ref).toBe("SUP-TESTOLD");
  // The live conversation (still open) is untouched.
  expect(await db.supportConversation.findUnique({ where: { ref } })).not.toBeNull();

  // Put the default back for other runs, and clear the synthetic rows.
  await page.fill("input[name=days]", "90");
  await page.getByRole("button", { name: "Save retention period" }).click();
  await expect(page.getByText("Retention period saved.")).toBeVisible();
  await db.supportConversation.deleteMany({ where: { id: { in: [held.id, recent.id] } } });
});
