// Platform enhancement P2/P3 (18 Dec 2026) in the browser. Scenario B: staff invite a patient they registered; scenario C:
// the patient activates (no login before that) and signs in; bulk patient invitations; staff invitations with revoke,
// resend and acceptance; the Communication Centre (group and individual messages, drafts, cancelling); and scenario K:
// roles without permission are refused. Isolated TEST database; every person here is fictional.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { staffLogin, submitStaffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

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
const linkIn = (m: Mail, p: string) => new RegExp(`https?://[^\\s"<>]+(${p}/[A-Za-z0-9_-]{43})`).exec(m.text)?.[1] ?? "";
const PASSWORD = "Activated Kestrel 2026!";

async function registered(code: string, email: string, mobile: string, identity = true) {
  return db.patient.create({ data: { patientCode: code, firstName: "Testa", lastName: `Invite${code.slice(-2)}`, mobile, email, registrationMethod: "ADMIN", identityCheckedAt: identity ? new Date() : null } });
}
async function patientLoginFails(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASSWORD);
  await page.click("button:has-text('Log in')");
  await expect(page).not.toHaveURL(/\/account/);
}

test("scenario B + C: a staff-registered patient has no login until they accept the invitation", async ({ page }) => {
  const email = "testa.invite01@example.com";
  const p = await registered("PAR-E20001", email, "+919811100001");
  await patientLoginFails(page, email);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/patients/${p.id}/account`);
  const since = Date.now();
  await page.getByTestId("patient-invite").getByRole("button", { name: "Send invitation" }).click();
  await expect(page.getByText(/Invitation sent/)).toBeVisible();
  const mail = await mailTo(email, /Activate your PARMSUKH online account/, since);
  expect(mail.text).not.toMatch(/password:|diagnos|prescri/i);
  const link = linkIn(mail, "/activate");
  expect(link).toBeTruthy();
  const inv = await db.accountInvite.findFirstOrThrow({ where: { patientId: p.id } });
  expect(inv.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  expect(await db.user.count({ where: { email } })).toBe(0);

  // The invitation history and the Communication Centre both show it, with the address masked.
  await page.reload();
  await expect(page.getByTestId("invite-history")).toContainText("Waiting");
  await expect(page.getByTestId("patient-comms")).toContainText("Invitation");

  await page.context().clearCookies();
  await page.goto(link);
  await expect(page.getByTestId("activate-page")).toContainText("Hello Testa");
  await expect(page.getByTestId("activate-page")).not.toContainText(email);
  await page.fill("input[name=password]", PASSWORD);
  await page.fill("input[name=confirmPassword]", PASSWORD);
  await page.getByRole("button", { name: "Activate my account" }).click();
  // The Terms box is required: the browser stops the form, and nothing is created.
  await expect(page).toHaveURL(/\/activate\//);
  expect(await page.locator("input[name=acceptTerms]").evaluate((e: HTMLInputElement) => e.validity.valueMissing)).toBe(true);
  expect(await db.user.count({ where: { email } })).toBe(0);
  await page.check("input[name=acceptTerms]");
  await expect(page.getByTestId("marketing-optin")).not.toBeChecked();
  await page.getByRole("button", { name: "Activate my account" }).click();
  await expect(page).toHaveURL(/\/login\?activated=1/);
  await expect(page.getByText(/Your account is active/)).toBeVisible();

  const after = await db.patient.findUniqueOrThrow({ where: { id: p.id }, include: { user: true, consents: true } });
  expect(after.user?.email).toBe(email);
  expect(after.user?.emailVerifiedAt).toBeTruthy();
  // Registering is never consent to marketing: the separate box was left empty and that is what is recorded.
  expect(after.consents.find((c) => c.type === "MARKETING")).toMatchObject({ granted: false, source: "INVITATION" });
  expect(after.consents.filter((c) => c.granted).map((c) => c.type).sort()).toEqual(["PRIVACY_POLICY", "TERMS"]);

  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASSWORD);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);

  // The link works once.
  await page.context().clearCookies();
  await page.goto(link);
  await expect(page.getByTestId("invite-error")).toContainText(/already been used/);
});

test("invitation refused without email or identity check; bulk invitation sends one email each", async ({ page }) => {
  const noId = await registered("PAR-E20002", "testa.invite02@example.com", "+919811100002", false);
  const b1 = await registered("PAR-E20003", "testa.invite03@example.com", "+919811100003");
  const b2 = await registered("PAR-E20004", "testa.invite04@example.com", "+919811100004");
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto(`/admin/patients/${noId.id}/account`);
  await expect(page.getByTestId("patient-invite")).toContainText("Record an identity check first");
  await expect(page.getByTestId("patient-invite").getByRole("button", { name: "Send invitation" })).toHaveCount(0);

  await page.goto("/admin/patients?q=Testa");
  await expect(page.getByTestId("select-PAR-E20002")).toHaveCount(0);
  await page.getByTestId("select-PAR-E20003").check();
  await page.getByTestId("select-PAR-E20004").check();
  const since = Date.now();
  await page.getByTestId("bulk-invite-box").getByRole("button", { name: "Send invitations to selected" }).click();
  await expect(page.getByText("Invitations sent: 2. Not sent (email failed): 0. Skipped (not eligible): 0.")).toBeVisible();
  const m3 = await mailTo("testa.invite03@example.com", /Activate your PARMSUKH/, since);
  const m4 = await mailTo("testa.invite04@example.com", /Activate your PARMSUKH/, since);
  expect(String(m3.to)).not.toContain("invite04");
  expect(linkIn(m3, "/activate")).not.toBe(linkIn(m4, "/activate"));
  const invites = await db.accountInvite.findMany({ where: { patientId: { in: [b1.id, b2.id] } } });
  expect(invites).toHaveLength(2);
  expect(invites[0].batchId).toBeTruthy();
  expect(invites[0].batchId).toBe(invites[1].batchId);
  await page.goto("/admin/patients?status=INVITED");
  await expect(page.getByTestId("patient-PAR-E20003")).toBeVisible();
  await expect(page.getByTestId("patient-PAR-E20001")).toHaveCount(0);

  // Revoked from the patient's page: the link stops working.
  await page.goto(`/admin/patients/${b2.id}/account`);
  await page.getByTestId("invite-history").getByRole("button", { name: "Revoke" }).click();
  // The row's status is the lasting confirmation (the button and its message go once it is revoked).
  await expect(page.getByTestId("invite-history")).toContainText("Revoked");
  expect((await db.accountInvite.findFirstOrThrow({ where: { patientId: b2.id } })).revokedAt).toBeTruthy();
  await page.context().clearCookies();
  await page.goto(linkIn(m4, "/activate"));
  await expect(page.getByTestId("invite-error")).toContainText(/cancelled/);
});

test("staff invitation: account off until accepted; revoke and resend; accepted invitee sets up two-step sign-in", async ({ page }) => {
  const email = "new.support@example.com";
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/staff");
  let since = Date.now();
  const form = page.getByTestId("invite-staff");
  await form.getByLabel("Name").fill("Nova Supportwala");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Role").selectOption("CUSTOMER_SUPPORT");
  await form.getByRole("button", { name: "Send invitation" }).click();
  await expect(page.getByText(/Invitation sent to Nova Supportwala/)).toBeVisible();
  const first = linkIn(await mailTo(email, /invited to the PARMSUKH staff portal/, since), "/staff-invite");
  const u = await db.user.findUniqueOrThrow({ where: { email } });
  expect(u.active).toBe(false);
  expect(u.passwordHash).toBe("!INVITED");
  await page.reload();
  await expect(page.getByTestId(`invite-${email}`)).toContainText("Waiting");

  // Resend: a new link; the first stops working.
  since = Date.now();
  await page.getByTestId(`invite-${email}`).getByRole("button", { name: "Resend" }).click();
  await expect(page.getByText(/Invitation sent/).first()).toBeVisible();
  const second = linkIn(await mailTo(email, /invited to the PARMSUKH staff portal/, since), "/staff-invite");
  expect(second).not.toBe(first);
  await page.goto(first);
  await expect(page.getByTestId("invite-error")).toContainText(/cancelled/);

  // Nobody can switch the waiting account on or reset its password from the staff page.
  await page.goto("/admin/staff");
  await expect(page.locator("tr", { hasText: email }).first().getByRole("button", { name: "Reactivate" })).toHaveCount(0);

  await page.context().clearCookies();
  await page.goto(second);
  await expect(page.getByTestId("staff-invite-page")).toContainText("Customer Support");
  await page.fill("input[name=password]", PASSWORD);
  await page.fill("input[name=confirmPassword]", PASSWORD);
  await page.check("input[name=acceptTerms]");
  await page.getByRole("button", { name: "Accept invitation" }).click();
  await expect(page).toHaveURL(/\/staff-login\?invited=1/);
  const active = await db.user.findUniqueOrThrow({ where: { email } });
  expect(active.active).toBe(true);
  expect(active.passwordHash).toMatch(/^\$2/);
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASSWORD);
  await submitStaffLogin(page, email, /\/admin/);
  await page.goto("/admin/staff");
  await expect(page).not.toHaveURL(/\/admin\/staff$/);
});

test("staff detail page: role change is audited and signs the person out; login history listed", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  const u = await db.user.findUniqueOrThrow({ where: { email: "new.support@example.com" } });
  await page.goto(`/admin/staff/${u.id}`);
  await expect(page.getByTestId("login-history")).toContainText(/Signed in|Invitation accepted/);
  await expect(page.getByTestId("staff-permissions")).toContainText("Send messages (Communication Centre)");
  await page.getByTestId("staff-edit").getByLabel("Role").selectOption("RECEPTIONIST");
  await page.getByTestId("staff-edit").getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const after = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  expect(after.role).toBe("RECEPTIONIST");
  expect(after.sessionVersion).toBe(u.sessionVersion + 1);
  expect(await db.auditLog.count({ where: { action: "STAFF_ROLE_CHANGED", entityId: u.id } })).toBe(1);
});

test("Communication Centre: group message to one role, individual message to a patient, draft and cancel", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN");
  await page.goto("/admin/communications");
  let since = Date.now();
  const c = page.getByTestId("compose");
  await c.locator("input[name=to][value=STAFF]").check();
  await c.getByLabel("Staff role").selectOption("SEO_MANAGER");
  await c.getByLabel("Category").selectOption("GENERAL");
  await c.getByLabel("Subject").fill("TEST notice for {{first_name}}");
  await c.locator("textarea[name=body]").fill("Hello {{first_name}}, the clinic closes early on Friday.");
  await page.getByTestId("send-now").check();
  await c.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/communications\/[a-z0-9]+$/);
  const mail = await mailTo("seo@example.com", /TEST notice for SEO/, since);
  expect(mail.text).toContain("Hello SEO, the clinic closes early on Friday.");
  await page.reload();
  await expect(page.getByTestId("message-status")).toContainText("Sent");
  await expect(page.getByTestId("recipients")).toContainText("se***@example.com");
  await expect(page.getByTestId("recipients")).not.toContainText("seo@example.com");

  // A refused merge field never leaves the form.
  await page.goto("/admin/communications");
  await c.locator("input[name=to][value=ONE]").check();
  await c.getByLabel("Patient ID or account email").fill("PAR-E20001");
  await c.getByLabel("Subject").fill("Your test");
  await c.locator("textarea[name=body]").fill("Dear {{first_name}}, your {{diagnosis}}");
  await c.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("These merge fields cannot be used here: diagnosis.")).toBeVisible();

  // Draft first, then send it from its page.
  await c.locator("textarea[name=body]").fill("Dear {{first_name}}, your patient ID is {{patient_id}}. Please sign in to see your appointment.");
  await c.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/communications\/[a-z0-9]+$/);
  await expect(page.getByTestId("message-status")).toContainText("Draft");
  since = Date.now();
  await page.getByTestId("send-draft").getByRole("button", { name: "Send now" }).click();
  const m2 = await mailTo("testa.invite01@example.com", /Your test/, since);
  expect(m2.text).toContain("your patient ID is PAR-E20001");
  // The background sender records "Sent" just after the email leaves, so the fake inbox can have it a moment before the
  // status is written. Wait for the record (failed 31 Dec under three test servers: one reload showed "Sending"), then
  // check the page, which must still show "Sent".
  const draftId = page.url().split("/").pop()!;
  await expect.poll(async () => (await db.commMessage.findUnique({ where: { id: draftId }, select: { status: true } }))?.status, { timeout: 15_000 }).toBe("SENT");
  await page.reload();
  await expect(page.getByTestId("message-status")).toContainText("Sent");
  await expect(page.getByTestId("send-draft")).toHaveCount(0);

  // A cancelled draft is never sent.
  await page.goto("/admin/communications");
  await c.locator("input[name=to][value=STAFF]").check();
  await c.getByLabel("Staff role").selectOption("SEO_MANAGER");
  await c.getByLabel("Subject").fill("TEST to be cancelled");
  await c.locator("textarea[name=body]").fill("This should never arrive.");
  await c.getByRole("button", { name: "Save" }).click();
  await page.getByTestId("cancel-message").getByRole("button", { name: "Cancel message" }).click();
  // The cancel form leaves the page once the message is cancelled, so its notice goes with it: check the lasting state.
  await expect(page.getByTestId("cancel-message")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("message-status")).toContainText("Cancelled");
  await expect(page.getByTestId("send-draft")).toHaveCount(0);
  expect(await db.commRecipient.count({ where: { message: { subject: "TEST to be cancelled" } } })).toBe(0);
});

test("scenario K: roles without permission are refused", async ({ page }) => {
  const forbidden = async (url: string) => {
    await page.goto(url);
    await expect(page).not.toHaveURL(new RegExp(`${url.replace(/[?]/g, "\\?")}$`));
  };
  // Customer Support: registry and messages, no staff accounts, no patient-wide announcements.
  await staffLogin(page, "support@example.com", "CUSTOMER_SUPPORT");
  await page.goto("/admin/communications");
  await expect(page.getByTestId("compose")).toBeVisible();
  await expect(page.locator("input[name=to][value=PATIENTS]")).toHaveCount(0);
  await page.goto("/admin/patients");
  await expect(page.getByTestId("registry-table")).toBeVisible();
  await expect(page.getByTestId("bulk-invite-box")).toHaveCount(0);
  await forbidden("/admin/staff");
  // Marketing: no patient registry, no Communication Centre (marketing goes through campaigns with consent checks).
  await staffLogin(page, "marketing@example.com", "MARKETING_MANAGER");
  await forbidden("/admin/patients");
  await forbidden("/admin/communications");
  await forbidden("/admin/staff");
  // Content writer: none of these.
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER");
  await forbidden("/admin/communications");
  const anyMsg = await db.commMessage.findFirstOrThrow();
  await forbidden(`/admin/communications/${anyMsg.id}`);
  const anyStaff = await db.user.findUniqueOrThrow({ where: { email: "super@example.com" } });
  await forbidden(`/admin/staff/${anyStaff.id}`);
});
