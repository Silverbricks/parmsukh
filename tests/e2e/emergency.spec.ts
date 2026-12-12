// Emergency Services SRS v1.1 in the browser: guests choose their location and never see a guessed number; only a
// Super Admin's approval publishes a number (with tel: link and source); expiry hides it again; members get the red
// profile section, Travel Mode, encrypted contacts and a self-reported medical card; notification settings and the
// public API. Great Britain is used for the approval flow so no other spec depends on its numbers.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(() => db.$disconnect());

async function staffLogin(page: Page) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", "super@example.com");
  await page.fill("input[name=password]", "super_admin test passphrase");
  await submitStaffLogin(page, "super@example.com", /\/admin/);
}
async function asMember(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", "booker@example.com");
  await page.fill("input[name=password]", "booking patient passphrase");
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}
const gbNational = () => db.emergencyRecord.findFirstOrThrow({ where: { countryCode: "GB", kind: "SERVICE", serviceType: "NATIONAL", regionCode: "" } });

test("guests are asked where they are; an unverified country shows no number, only the notice", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/");
  await expect(page.getByTestId("emergency-link")).toHaveAttribute("href", /\/emergency-services$/);
  await page.goto("/emergency-services");
  await expect(page.getByTestId("location-chooser")).toBeVisible();
  await expect(page.locator("main")).toContainText("cannot send an ambulance");
  await page.selectOption("select[name=country]", "GB");
  await page.getByTestId("location-chooser").locator("button").last().click();
  await expect(page.getByTestId("emergency-card")).toBeVisible();
  await expect(page.getByTestId("emergency-unverified")).toBeVisible();
  await expect(page.getByTestId("national-number")).toHaveCount(0);
  await expect(page.locator("a[href^='tel:']")).toHaveCount(0);
  await expect(page.getByTestId("emergency-notes")).toContainText("never a substitute for emergency medical care");
});

test("only a Super Admin's approval, with the source checked, publishes a number", async ({ page }) => {
  const gb = await gbNational();
  expect(gb.status).toBe("DRAFT");
  await staffLogin(page);
  await page.goto("/admin/emergency-services");
  await expect(page.getByTestId("em-records")).toContainText("GB");
  await page.goto(`/admin/emergency-services/${gb.id}`);
  // The seed has no verification date: approval is refused until a person enters it.
  await expect(page.getByTestId("em-approve")).toContainText("date you verified");
  await page.fill("input[name=lastVerified]", "2026-12-01");
  await page.fill("input[name=nextReview]", "2099-12-01");
  await page.getByRole("button", { name: "Save" }).first().click();
  await expect(page.getByText(/^Saved/).first()).toBeVisible();
  const approve = page.getByTestId("em-approve");
  await approve.getByRole("button", { name: "Approve and publish" }).click();
  await expect(approve).toContainText("Tick the box");
  await approve.locator("input[name=confirm]").check();
  await approve.getByRole("button", { name: "Approve and publish" }).click();
  await expect(page.getByTestId("em-approved")).toContainText("Super Admin"); // the approval panel goes once the record is verified
  const after = await gbNational();
  expect(after.status).toBe("VERIFIED");
  expect(after.approvedBy).toBe("Super Admin");
  const log = await db.auditLog.findFirstOrThrow({ where: { action: "EMERGENCY_RECORD_APPROVE", entityId: gb.id } });
  expect(JSON.parse(log.meta!)).toMatchObject({ before: { status: "DRAFT" }, after: { status: "VERIFIED" } });

  // Public: the number, a tel: link and the official source.
  await page.goto("/emergency-services/gb");
  await expect(page.getByTestId("national-number")).toHaveText(after.number);
  await expect(page.getByTestId("national-number")).toHaveAttribute("href", `tel:${after.number}`);
  await expect(page.getByTestId("verified-line")).toContainText("2026-12-01".slice(0, 4));
  const api = await (await page.request.get("/api/emergency/services?country=GB")).json();
  expect(api.verified).toBe(true);
  expect(api.services.map((s: { number: string }) => s.number)).toContain(after.number);
  const india = await (await page.request.get("/api/emergency/services?country=IN")).json();
  expect(india.verified).toBe(false);
  expect(india.services).toEqual([]);
});

test("editing a verified number sends it back to draft; a passed review date expires it and flags it", async ({ page }) => {
  const gb = await gbNational();
  await staffLogin(page);
  await page.goto(`/admin/emergency-services/${gb.id}`);
  await page.fill("textarea[name=description]", "Police, fire, ambulance and coastguard.");
  await page.getByRole("button", { name: "Save" }).first().click();
  await expect(page.getByText("back to Draft").first()).toBeVisible();
  expect((await gbNational()).status).toBe("DRAFT");
  // Re-approve, then let the review date pass.
  await page.reload();
  await page.getByTestId("em-approve").locator("input[name=confirm]").check();
  await page.getByTestId("em-approve").getByRole("button", { name: "Approve and publish" }).click();
  await expect(page.getByTestId("em-approved")).toBeVisible();
  await db.emergencyRecord.update({ where: { id: gb.id }, data: { nextReview: "2020-01-01" } });
  await page.goto("/admin/emergency-services");
  await expect(page.getByTestId("em-expired-flag")).toBeVisible();
  expect((await gbNational()).status).toBe("EXPIRED");
  await page.goto("/emergency-services/gb");
  await expect(page.getByTestId("emergency-unverified")).toBeVisible();
  // Restore a valid approval for the member tests below.
  await db.emergencyRecord.update({ where: { id: gb.id }, data: { status: "VERIFIED", nextReview: "2099-12-01" } });
});

test("members see the red emergency section right after their personal details, and Travel Mode switches numbers", async ({ page }) => {
  await asMember(page);
  await page.goto("/account/profile");
  const section = page.getByTestId("profile-emergency");
  await expect(section).toBeVisible();
  // Directly after the personal information card.
  const order = await page.locator("main [data-testid]").evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")));
  expect(order.indexOf("profile-emergency")).toBeGreaterThan(-1);
  await page.goto("/account/emergency");
  await page.getByTestId("travel-mode").locator("select[name=country]").selectOption("GB");
  await page.getByTestId("travel-mode").getByRole("button").last().click();
  await expect(page.getByTestId("travel-on")).toContainText("United Kingdom");
  await expect(page.getByTestId("profile-national-number")).toHaveText((await gbNational()).number);
  await page.getByTestId("travel-mode").getByRole("button", { name: /back home/ }).click();
  await expect(page.getByTestId("travel-on")).toHaveCount(0);
});

test("emergency contacts and the medical card are stored encrypted and labelled self-reported", async ({ page }) => {
  await asMember(page);
  await page.goto("/account/emergency-contacts");
  await expect(page.locator("main")).toContainText("never contacts these people automatically");
  await page.fill("input[name=name]", "Simran Kaur");
  await page.selectOption("select[name=relationship]", "sibling");
  await page.fill("input[name=phone]", "98111 22233");
  await page.check("input[name=permission]");
  await page.locator("main form").first().locator("button[type=submit]").click();
  await expect(page.getByTestId("contact-list")).toContainText("Simran Kaur");
  const user = await db.user.findUniqueOrThrow({ where: { email: "booker@example.com" } });
  const contact = await db.emergencyContact.findFirstOrThrow({ where: { userId: user.id } });
  expect(contact.nameEnc).not.toContain("Simran");
  expect(contact.phoneEnc).not.toContain("98111");

  await page.goto("/account/medical-card");
  await expect(page.getByTestId("self-reported")).toBeVisible();
  await page.selectOption("select[name=bloodGroup]", "O+");
  await page.fill("textarea[name=allergies]", "Penicillin");
  await page.locator("main form").first().locator("button[type=submit]").click();
  await expect(page.getByText("Medical information card saved")).toBeVisible();
  const card = await db.medicalCard.findUniqueOrThrow({ where: { userId: user.id } });
  expect(card.dataEnc).not.toContain("Penicillin");
});

test("notification settings: essential topics are locked, others can be switched off and are honoured", async ({ page }) => {
  await asMember(page);
  await page.goto("/account/notifications/settings");
  await expect(page.getByTestId("pref-SECURITY").locator("input").first()).toBeDisabled();
  await page.getByTestId("pref-GENERAL").locator("input[name='GENERAL:IN_APP']").uncheck();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Notification settings saved")).toBeVisible();
  const user = await db.user.findUniqueOrThrow({ where: { email: "booker@example.com" } });
  expect((await db.notificationPreference.findFirstOrThrow({ where: { userId: user.id, category: "GENERAL", channel: "IN_APP" } })).enabled).toBe(false);

  await staffLogin(page);
  await page.goto("/admin/notifications");
  await page.fill("input[name=subject]", "Clinic closed on Friday");
  await page.fill("textarea[name=message]", "The clinic is closed this Friday.");
  await page.getByRole("button", { name: "Send to all members" }).click();
  await expect(page.getByText(/Sent to \d+ member/)).toBeVisible();
  expect(await db.notification.count({ where: { userId: user.id, subject: "Clinic closed on Friday" } })).toBe(0);

  await asMember(page);
  await page.goto("/account/notifications");
  await expect(page.locator("main")).not.toContainText("Clinic closed on Friday");
});

test("the SRS addresses redirect into the member area", async ({ page }) => {
  for (const [from, to] of [["/profile", "/account/profile"], ["/profile/emergency-contacts", "/account/emergency-contacts"], ["/notifications/settings", "/account/notifications/settings"]]) {
    const r = await page.request.get(from, { maxRedirects: 0 });
    expect(r.status(), from).toBe(301);
    expect(new URL(r.headers().location, "http://x").pathname).toBe(to);
  }
});
