// Manage Practitioners SRS (2026-12-12): Add practitioner with an invitation (no password), duplicate detection,
// single-use activation link, username login, no clinical access before approval, link copy/revoke, reset-login link,
// Super Admin permissions, and the admin tabs (clinical areas show counts only).
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { submitStaffLogin } from "./staff";

const MAIL_DIR = path.resolve("tmp-e2e/mail");
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(async () => { await db.$disconnect(); });
test.describe.configure({ mode: "serial" });

type Mail = { to: string[]; subject: string; text: string };
const mailsTo = (email: string): Mail[] =>
  fs.readdirSync(MAIL_DIR).sort().map((f) => JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8")) as Mail).filter((m) => m.to.includes(email));
const LINK = /https?:\/\/[^\s"<>]+\/practitioner-invite\/[A-Za-z0-9_-]{43}/g;
async function newestLink(email: string, subject: RegExp, skip: string[] = []) {
  let link = "";
  await expect.poll(() => {
    const all = mailsTo(email).filter((m) => subject.test(m.subject)).flatMap((m) => m.text.match(LINK) ?? []).filter((l) => !skip.includes(l));
    link = all.at(-1) ?? "";
    return link;
  }, { timeout: 15_000 }).not.toBe("");
  return link;
}

async function login(page: Page, id: string, password: string, email: string, landing: RegExp) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", id);
  await page.fill("input[name=password]", password);
  await submitStaffLogin(page, email, landing);
}
const asSuper = (page: Page) => login(page, "super@example.com", "super_admin test passphrase", "super@example.com", /\/admin/);

const EMAIL = "meera.invite@example.com";
const PW = "meera invite passphrase";
const PW2 = "meera second passphrase";

async function fillPractitioner(page: Page, o: { first: string; last: string; email: string; mobile: string; regNo: string; category?: string }) {
  await page.selectOption("select[name=title]", "DR");
  await page.fill("input[name=firstName]", o.first);
  await page.fill("input[name=lastName]", o.last);
  await page.selectOption("select[name=category]", o.category ?? "HOMOEOPATHIC");
  await page.fill("input[name=qualifications]", "BHMS");
  await page.selectOption("select[name=professionalStatus]", "BOTH");
  await page.fill("input[name=experienceYears]", "6");
  await page.fill("input[name=experienceMonths]", "4");
  await page.fill("input[name=registrationNo]", o.regNo);
  await page.fill("input[name=registrationBody]", "Central Council of Homoeopathy");
  await page.fill("input[name=fee]", "700");
  await page.fill("input[name=onlineFee]", "500");
  await page.fill("input[name=email]", o.email);
  await page.fill("input[name=mobile]", o.mobile);
}

test.describe("add and invite a practitioner", () => {
  test("admin adds a practitioner and sends an invitation; no password is created or emailed", async ({ page }) => {
    await asSuper(page);
    await page.goto("/admin/practitioners");
    await expect(page.getByTestId("practitioner-stats")).toBeVisible();
    await page.goto("/admin/practitioners/new?invite=1");
    await expect(page.locator("input[name=password]")).toHaveCount(0);
    await fillPractitioner(page, { first: "Meera", last: "Invite", email: EMAIL, mobile: "+91 98666 00001", regNo: "HOM-E2E-001" });
    await expect(page.locator("input[name=sendInvite]")).toBeChecked();
    await page.getByRole("button", { name: "Create and send invitation" }).click();
    await expect(page).toHaveURL(/\/admin\/practitioners\/[^/?]+\?created=1/);
    await expect(page.getByText(/no clinical access until/)).toBeVisible();

    const d = await db.doctor.findFirstOrThrow({ where: { user: { email: EMAIL } }, include: { user: true } });
    expect(d.practitionerNo).toMatch(/^PAR-PR-\d{5}$/);
    expect(d.username).toBe("dr.meera.invite");
    expect(d.user.passwordHash).toBeNull();
    expect(d.status).toBe("DRAFT");
    expect(d.verified).toBe(false);
    expect(d.category).toBe("HOMOEOPATHIC");
    expect([d.experienceYears, d.experienceMonths, d.onlineFee]).toEqual([6, 4, 500]);
    const inv = await db.practitionerInvite.findFirstOrThrow({ where: { doctorId: d.id } });
    expect(inv.tokenHash).toMatch(/^[0-9a-f]{64}$/);

    const mail = mailsTo(EMAIL).find((m) => /Activate your PARMSUKH practitioner account/.test(m.subject))!;
    expect(mail).toBeTruthy();
    expect(mail.text).not.toMatch(/password:/i);
    expect(mail.text).toContain("/practitioner-invite/");

    await page.goto(`/admin/practitioners/${d.id}?tab=account`);
    await expect(page.getByTestId("account-state")).toHaveText("Invitation pending");
  });

  test("duplicate registration number, email and mobile are refused", async ({ page }) => {
    await asSuper(page);
    await page.goto("/admin/practitioners/new");
    await fillPractitioner(page, { first: "Copy", last: "Cat", email: "copy.cat@example.com", mobile: "+91 98666 00002", regNo: "hom e2e 001" });
    await page.getByRole("button", { name: "Create practitioner" }).click();
    await expect(page.getByText("This registration number is already used by another practitioner.")).toBeVisible();
    await page.fill("input[name=registrationNo]", "HOM-E2E-002");
    await page.fill("input[name=email]", EMAIL.toUpperCase());
    await page.getByRole("button", { name: "Create practitioner" }).click();
    await expect(page.getByText("An account already uses this email.")).toBeVisible();
    await page.fill("input[name=email]", "copy.cat@example.com");
    await page.fill("input[name=mobile]", "+91 98666 00001");
    await page.getByRole("button", { name: "Create practitioner" }).click();
    await expect(page.getByText("An account already uses this mobile number.")).toBeVisible();
    expect(await db.user.count({ where: { email: "copy.cat@example.com" } })).toBe(0);
  });

  test("the practitioner accepts the terms, sets a password, and logs in with the username; no clinical access yet", async ({ page }) => {
    const link = await newestLink(EMAIL, /Activate/);
    await page.context().clearCookies();
    await page.goto(link);
    await expect(page.getByText(/does not give clinical access/)).toBeVisible();
    await expect(page.getByText("dr.meera.invite")).toBeVisible();
    await page.fill("input[name=password]", PW);
    await page.fill("input[name=confirmPassword]", PW);
    await page.check("input[name=acceptTerms]");
    await page.check("input[name=declaration]");
    await page.getByRole("button", { name: "Activate account" }).click();
    await expect(page).toHaveURL(/\/staff-login\?invited=1/);
    await expect(page.getByTestId("link-done")).toBeVisible();

    // The link works once.
    await page.goto(link);
    await expect(page.getByText(/already been used/)).toBeVisible();

    await login(page, "dr.meera.invite", PW, EMAIL, /\/practitioner/);
    const d = await db.doctor.findFirstOrThrow({ where: { user: { email: EMAIL } }, include: { user: true } });
    expect(d.user.passwordHash).not.toBeNull();
    expect(d.user.emailVerifiedAt).not.toBeNull();
    expect(d.status).toBe("DRAFT");
    expect(await db.auditLog.count({ where: { entityId: d.id, action: "PRACTITIONER_INVITE_ACCEPTED" } })).toBe(1);
  });
});

test.describe("links, permissions and admin tabs", () => {
  test("show the link once, then revoke it", async ({ page }) => {
    await asSuper(page);
    await page.goto("/admin/practitioners/new");
    await fillPractitioner(page, { first: "Ravi", last: "Revoke", email: "ravi.revoke@example.com", mobile: "+91 98666 00003", regNo: "AYU-E2E-003", category: "AYURVEDIC" });
    await page.getByRole("button", { name: "Create practitioner" }).click();
    await expect(page).toHaveURL(/\?created=1/);
    const d = await db.doctor.findFirstOrThrow({ where: { user: { email: "ravi.revoke@example.com" } } });
    expect(await db.practitionerInvite.count({ where: { doctorId: d.id } })).toBe(0);

    await page.goto(`/admin/practitioners/${d.id}?tab=account`);
    await expect(page.getByTestId("account-state")).toHaveText("Not invited");
    const send = page.getByTestId("link-invite");
    await send.locator("select[name=inviteDays]").selectOption("3");
    await send.locator("input[name=showLink]").check();
    await send.getByRole("button", { name: "Send invitation" }).click();
    const shown = await page.getByTestId("invite-link").inputValue();
    expect(shown).toMatch(/\/practitioner-invite\/[A-Za-z0-9_-]{43}$/);
    const inv = await db.practitionerInvite.findFirstOrThrow({ where: { doctorId: d.id } });
    expect(inv.expiresAt.getTime() - inv.createdAt.getTime()).toBeGreaterThan(2.9 * 86_400_000);
    expect(JSON.stringify(inv)).not.toContain(shown.split("/").pop()!);

    await page.reload();
    await page.getByTestId("link-revoke").getByRole("button").click();
    await expect(page.getByText("Open links revoked.")).toBeVisible();
    await page.context().clearCookies();
    await page.goto(shown);
    await expect(page.getByText(/has been cancelled/)).toBeVisible();
  });

  test("reset-login link: old password works until the new one is set", async ({ page }) => {
    await asSuper(page);
    const d = await db.doctor.findFirstOrThrow({ where: { user: { email: EMAIL } } });
    await page.goto(`/admin/practitioners/${d.id}?tab=account`);
    await expect(page.getByTestId("account-state")).toHaveText("Active");
    await expect(page.getByTestId("link-invite")).toHaveCount(0);
    const before = await newestLink(EMAIL, /Activate/);
    await page.getByTestId("link-reset").getByRole("button").click();
    await expect(page.getByText(`Reset-login link sent to ${EMAIL}.`)).toBeVisible();
    const link = await newestLink(EMAIL, /Reset your PARMSUKH practitioner login/, [before]);
    await page.context().clearCookies();
    await page.goto(link);
    await expect(page.locator("input[name=acceptTerms]")).toHaveCount(0);
    await page.fill("input[name=password]", PW2);
    await page.fill("input[name=confirmPassword]", PW2);
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page).toHaveURL(/\/staff-login\?reset=1/);
    await login(page, EMAIL, PW2, EMAIL, /\/practitioner/);
  });

  test("Super Admin sets permissions within the category; admin tabs show clinical counts only", async ({ page }) => {
    await asSuper(page);
    const d = await db.doctor.findFirstOrThrow({ where: { user: { email: EMAIL } } });
    await page.goto(`/admin/practitioners/${d.id}?tab=account`);
    const perms = page.getByTestId("permissions");
    await expect(perms).toContainText("In force now:");
    await perms.locator("input[name=useDefaults]").uncheck();
    for (const box of await perms.locator("input[name=perm]:not([disabled])").all()) await box.uncheck();
    await perms.locator("input[name=perm][value=APPOINTMENTS]").check();
    await perms.locator("input[name=perm][value=CASE_HISTORY]").check();
    await perms.locator("input[name=reason]").fill("Front-desk support only for now");
    await perms.getByRole("button", { name: "Save permissions" }).click();
    await expect.poll(async () => (await db.doctor.findUniqueOrThrow({ where: { id: d.id } })).clinicalPermissions).toBe("CASE_HISTORY,APPOINTMENTS");
    const log = await db.auditLog.findFirstOrThrow({ where: { entityId: d.id, action: "PRACTITIONER_PERMISSIONS_UPDATED" }, orderBy: { createdAt: "desc" } });
    expect(JSON.stringify(log)).toContain("Front-desk support only for now");
    // Not approved: the clinical permission is stored but not in force.
    await page.reload();
    await expect(page.getByTestId("permissions")).toContainText("In force now: Appointments");

    // Prescribing needs a verified registration certificate first.
    const grant = async () => {
      const box = page.getByTestId("permissions");
      await box.locator("input[name=useDefaults]").uncheck();
      await box.locator("input[name=perm][value=REMEDY_PRESCRIPTION]").check();
      await box.locator("input[name=reason]").fill("Registration checked with the council");
      await box.getByRole("button", { name: "Save permissions" }).click();
    };
    await expect(page.getByTestId("perm-functions")).toContainText("Remedy prescription (homoeopathic, Ayurvedic, herbal) (can be granted)");
    await grant();
    await expect(page.getByText(/Prescribing can only be granted once a registration certificate is verified/)).toBeVisible();
    expect((await db.doctor.findUniqueOrThrow({ where: { id: d.id } })).clinicalPermissions).not.toContain("REMEDY_PRESCRIPTION");
    await db.practitionerDocument.create({ data: { doctorId: d.id, kind: "REGISTRATION", title: "Registration", fileName: "reg.pdf", storedName: "e2e-none", mimeType: "application/pdf", sizeBytes: 1, status: "VERIFIED" } });
    await page.reload();
    await grant();
    await expect.poll(async () => (await db.doctor.findUniqueOrThrow({ where: { id: d.id } })).clinicalPermissions).toContain("REMEDY_PRESCRIPTION");
    await page.reload();
    await expect(page.getByTestId("permissions")).not.toContainText("In force now: Remedy");

    // A yoga practitioner can never be given prescriptions or diet plans; yoga programmes are on by default.
    const ravi = await db.doctor.findFirstOrThrow({ where: { user: { email: "ravi.revoke@example.com" } } });
    await db.doctor.update({ where: { id: ravi.id }, data: { category: "YOGA" } });
    await page.goto(`/admin/practitioners/${ravi.id}?tab=account`);
    const fn = page.getByTestId("perm-functions");
    await expect(fn.locator("input[name=perm][value=REMEDY_PRESCRIPTION]")).toBeDisabled();
    await expect(fn.locator("input[name=perm][value=DIET_PLAN]")).toBeDisabled();
    await expect(fn.locator("input[name=perm][value=YOGA_PROGRAMME]")).toBeChecked();

    for (const tab of ["overview", "qualifications", "specialisations", "consultation", "documents", "activity"]) {
      await page.goto(`/admin/practitioners/${d.id}?tab=${tab}`);
      await expect(page.getByTestId("practitioner-tabs")).toBeVisible();
    }
    await page.goto(`/admin/practitioners/${d.id}?tab=patients`);
    await expect(page.getByTestId("clinical-counts")).toContainText("Administrators see counts only");
    await page.goto(`/admin/practitioners/${d.id}?tab=activity`);
    await expect(page.getByTestId("activity-table")).toContainText("Invitation accepted");
  });

  test("a receptionist cannot open practitioner management", async ({ page }) => {
    await login(page, "reception@example.com", "reception test passphrase", "reception@example.com", /\/admin/);
    const res = await page.goto("/admin/practitioners/new");
    expect(page.url().includes("/admin/practitioners/new") && res?.status() === 200 && (await page.locator("input[name=registrationNo]").count()) > 0).toBe(false);
  });
});
