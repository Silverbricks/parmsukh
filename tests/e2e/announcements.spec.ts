// Addendum AD phase 4 (owner decision AD04, 23 Dec 2026): announcements for everyone, signed-in members or a group (by
// language, country, premium library access and role), scheduled, approved by someone other than the author (health
// wording by a clinical reviewer), translations approved one by one, withdrawable, with device and frequency settings.
// Groups show their size only. Synthetic TEST accounts only.
import path from "node:path";
import { execFileSync } from "node:child_process";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const DB_URL = `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}`;
const db = new PrismaClient({ datasources: { db: { url: DB_URL } } });
const PASS = "announce patient passphrase 7";
const A = { email: "announce.a@example.com", mobile: "9855500094" }; // Hindi, New Zealand, premium: in the group
const B = { email: "announce.b@example.com", mobile: "9855500095" }; // Hindi, New Zealand, no premium: not in it
const ids: string[] = [];

test.afterAll(async () => {
  await db.scheduledAnnouncement.deleteMany({ where: { textsJson: { contains: "TEST announcement" } } });
  await db.$disconnect();
});

const runJob = () => JSON.parse(execFileSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "--conditions=react-server", "tests/e2e/run-announcements.mts"], {
  env: { ...process.env, DATABASE_URL: DB_URL },
}).toString().trim().split("\n").pop()!) as { announcements: number; people: number };

async function patientLogin(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASS);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

/** Fills the new-announcement form and creates the draft; returns its id. */
async function create(page: Page, f: { en: string; body?: string; hi?: string; level?: string; language?: string; country?: string; premium?: boolean; inApp?: boolean; frequency?: string; device?: string; startsAt?: string; href?: string; linkLabel?: string }) {
  await page.goto("/admin/announcements");
  const form = page.getByTestId("announcement-new");
  await form.locator("input[name=heading_en]").fill(f.en);
  if (f.body) await form.locator("textarea[name=body_en]").fill(f.body);
  if (f.hi) await form.locator("input[name=heading_hi]").fill(f.hi);
  if (f.level) await form.locator("select[name=level]").selectOption(f.level);
  if (f.language) await form.locator("select[name=language]").selectOption(f.language);
  if (f.country) await form.locator("input[name=country]").fill(f.country);
  if (f.premium) await form.locator("input[name=premium]").check();
  if (f.inApp) await form.locator("input[name=inApp]").check();
  if (f.frequency) await form.locator("select[name=frequency]").selectOption(f.frequency);
  if (f.device) await form.locator("select[name=device]").selectOption(f.device);
  if (f.startsAt) await form.locator("input[name=startsAt]").fill(f.startsAt);
  if (f.href) await form.locator("input[name=href]").fill(f.href);
  if (f.linkLabel) await form.locator("input[name=linkLabel]").fill(f.linkLabel);
  await form.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/announcements\/[a-z0-9]+\?created=1/);
  const id = page.url().split("/").pop()!.split("?")[0];
  ids.push(id);
  return id;
}

async function submit(page: Page, id: string) {
  await page.goto(`/admin/announcements/${id}`);
  await page.getByRole("button", { name: "Send for approval" }).click();
  await expect(page.getByText("Sent for approval.")).toBeVisible();
}

async function approve(page: Page, id: string, langs: string[] = []) {
  await page.goto(`/admin/announcements/${id}`);
  const box = page.getByTestId("announcement-review");
  for (const l of langs) await box.getByTestId(`approve-${l}`).check();
  await box.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Approved. It shows for its dates.")).toBeVisible();
}

test("everyone: the author cannot approve; another administrator does; an unapproved translation is never shown", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  // A link that would leave the site unsafely is refused.
  await page.goto("/admin/announcements");
  const form = page.getByTestId("announcement-new");
  await form.locator("input[name=heading_en]").fill("TEST announcement bad link");
  await form.locator("input[name=href]").fill("javascript:alert(1)");
  await form.getByRole("button", { name: "Create draft" }).click();
  await expect(form.getByText("The link must be a page on this site or an https address.")).toBeVisible();

  const id = await create(page, { en: "TEST announcement for everyone", body: "TEST clinic closed on Friday afternoon.", hi: "परीक्षण घोषणा सभी के लिए", frequency: "ONCE", href: "/contact", linkLabel: "Contact us" });
  await expect(page.getByTestId("announcement-status")).toHaveText("Draft");
  await expect(page.getByTestId("audience-size")).toHaveText("Shown to every visitor of the public pages.");
  await expect(page.getByTestId("preview-hi")).toContainText("not approved yet");
  await submit(page, id);
  await expect(page.getByTestId("announcement-review")).toHaveCount(0);
  await expect(page.getByTestId("review-not-yours")).toHaveText("You wrote this announcement, so someone else must approve it.");
  // Not shown while in review.
  await page.context().clearCookies();
  await page.goto("/contact");
  await expect(page.getByTestId(`announcement-${id}`)).toHaveCount(0);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await approve(page, id); // Hindi left unticked
  await expect(page.getByTestId("announcement-status")).toHaveText("Live");
  const a = await db.scheduledAnnouncement.findUniqueOrThrow({ where: { id } });
  expect(JSON.parse(a.textsJson).hi.approved).toBe(false);
  expect(await db.auditLog.count({ where: { action: "ANNOUNCEMENT_APPROVED", entityId: id } })).toBe(1);

  await page.context().clearCookies();
  await page.goto("/contact");
  const bar = page.getByTestId(`announcement-${id}`);
  await expect(bar).toContainText("TEST announcement for everyone");
  await expect(bar.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact");
  // Hindi visitors see the English wording, because the Hindi translation was not approved.
  await page.goto("/hi/contact");
  await expect(page.getByTestId(`announcement-${id}`)).toContainText("TEST announcement for everyone");
  await expect(page.getByTestId(`announcement-${id}`)).not.toContainText("परीक्षण");
  // "Until closed on that device": closed, it stays closed after a reload.
  await page.getByTestId(`announcement-${id}`).getByTestId("announcement-dismiss").click();
  await expect(page.getByTestId(`announcement-${id}`)).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("announcements-public")).toBeAttached();
  await expect(page.getByTestId(`announcement-${id}`)).toHaveCount(0);
});

test("health wording: only a clinical reviewer approves; translations ticked are shown in that language", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  const id = await create(page, { en: "TEST announcement diabetes talk", body: "TEST free talk about diabetes and diet.", hi: "परीक्षण घोषणा मधुमेह वार्ता" });
  await expect(page.getByTestId("health-badge")).toBeVisible();
  await submit(page, id);

  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto(`/admin/announcements/${id}`);
  await expect(page.getByTestId("review-not-yours")).toHaveText("This announcement has health wording: only a clinical reviewer can approve it.");

  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  // Sending back needs a reason; the author sees it and sends it again.
  await page.goto(`/admin/announcements/${id}`);
  const box = page.getByTestId("announcement-review");
  await box.locator("input[name=reason]").fill("TEST add the talk time");
  await box.getByRole("button", { name: "Send back to the author" }).click();
  await expect(page.getByText("Sent back to the author.")).toBeVisible();
  await expect(page.getByTestId("announcement-status")).toHaveText("Draft");
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/announcements/${id}`);
  await expect(page.getByTestId("rejected-reason")).toContainText("TEST add the talk time");
  await submit(page, id);
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await approve(page, id, ["hi"]);
  await page.context().clearCookies();
  await page.goto("/hi/contact");
  await expect(page.getByTestId(`announcement-${id}`)).toContainText("परीक्षण घोषणा मधुमेह वार्ता");
  await expect(page.getByTestId(`announcement-${id}`)).toHaveAttribute("lang", "hi");
});

test("group: language, country and premium; size only; in-app notification sent once; never shown to others", async ({ page }) => {
  const now = new Date();
  for (const [p, premium] of [[A, true], [B, false]] as const) {
    const u = await db.user.create({ data: { role: "PATIENT", name: "Announce Testpatient", email: p.email, mobile: p.mobile, locale: "hi", emailVerifiedAt: now, passwordHash: await bcrypt.hash(PASS, 10) } });
    await db.patient.create({ data: { patientCode: `PAR-ANN${p.mobile.slice(-3)}`, userId: u.id, firstName: "Announce", lastName: "Testpatient", mobile: p.mobile, email: p.email } });
    await db.userAddress.create({ data: { userId: u.id, countryCode: "NZ", cityEnc: "v1:test", streetEnc: "v1:test" } });
    if (premium) await db.libraryAccess.create({ data: { userId: u.id, scope: "ALL", source: "ADMIN_GRANT", reason: "TEST premium for the announcement group" } });
  }
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  // A group with no rule is refused; in-app notifications are never for everyone.
  await page.goto("/admin/announcements");
  const form = page.getByTestId("announcement-new");
  await form.locator("input[name=heading_en]").fill("TEST announcement no rule");
  await form.locator("select[name=level]").selectOption("GROUP");
  await form.locator("input[name=inApp]").check();
  await form.getByRole("button", { name: "Create draft" }).click();
  await expect(form.getByText("A group needs at least one rule.")).toBeVisible();

  const id = await create(page, { en: "TEST announcement premium New Zealand", hi: "परीक्षण घोषणा प्रीमियम", level: "GROUP", language: "hi", country: "nz", premium: true, inApp: true });
  await expect(page.getByTestId("audience-size")).toHaveText("Reaches 1 member(s) now (count only).");
  await expect(page.getByTestId("admin-announcement")).not.toContainText("announce.a@example.com");
  await expect(page.getByTestId("in-app-delivery")).toHaveText("The in-app notification is sent when the announcement goes live.");
  await submit(page, id);
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await approve(page, id, ["hi"]);

  expect(await runJob()).toMatchObject({ announcements: 1, people: 1 });
  expect(await runJob()).toEqual({ announcements: 0, people: 0 }); // never twice
  const ua = await db.user.findUniqueOrThrow({ where: { email: A.email } }), ub = await db.user.findUniqueOrThrow({ where: { email: B.email } });
  expect(await db.notification.count({ where: { userId: ua.id, channel: "IN_APP", subject: "परीक्षण घोषणा प्रीमियम" } })).toBe(1);
  expect(await db.notification.count({ where: { userId: ub.id, channel: "IN_APP" } })).toBe(0);
  expect((await db.scheduledAnnouncement.findUniqueOrThrow({ where: { id } })).deliveredCount).toBe(1);

  await patientLogin(page, A.email);
  await expect(page.getByTestId(`announcement-${id}`)).toContainText("परीक्षण घोषणा प्रीमियम");
  await page.goto("/contact");
  await expect(page.getByTestId(`announcement-${id}`)).toHaveCount(0); // not on public pages
  await patientLogin(page, B.email);
  await expect(page.getByTestId(`announcement-${id}`)).toHaveCount(0);
});

test("scheduling, editing back to draft, withdrawal, and device settings", async ({ page }) => {
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  const later = await create(page, { en: "TEST announcement next year", startsAt: `${new Date().getFullYear() + 1}-01-01T09:00` });
  await submit(page, later);
  const live = await create(page, { en: "TEST announcement mobile only", device: "MOBILE" });
  await submit(page, live);
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await approve(page, later);
  await expect(page.getByTestId("announcement-status")).toHaveText("Scheduled");
  await approve(page, live);

  await page.context().clearCookies();
  await page.goto("/contact");
  await expect(page.getByTestId(`announcement-${later}`)).toHaveCount(0);
  await expect(page.getByTestId(`announcement-${live}`)).toHaveAttribute("data-device", "MOBILE");
  await expect(page.getByTestId(`announcement-${live}`)).toBeHidden(); // desktop-sized test browser
  await page.setViewportSize({ width: 390, height: 800 });
  await page.reload();
  await expect(page.getByTestId(`announcement-${live}`)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });

  // Editing an approved announcement sends it back to Draft: it stops showing.
  await staffLogin(page, "platform@example.com", "PLATFORM_ADMIN", /\/admin/);
  await page.goto(`/admin/announcements/${live}`);
  await page.getByTestId("announcement-edit").locator("input[name=heading_en]").fill("TEST announcement mobile only, changed");
  await page.getByTestId("announcement-edit").getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved. It is back in Draft and needs approval again.")).toBeVisible();
  await expect(page.getByTestId("announcement-status")).toHaveText("Draft");

  // Withdrawal needs a reason and takes effect at once.
  await page.goto(`/admin/announcements/${later}`);
  const w = page.getByTestId("announcement-withdraw");
  await w.locator("input[name=reason]").fill("TEST date moved");
  await w.getByRole("button", { name: "Withdraw now" }).click();
  await expect(page.getByText("Withdrawn. It no longer shows anywhere.")).toBeVisible();
  await expect(page.getByTestId("announcement-status")).toHaveText("Withdrawn");
  await expect(page.getByTestId("withdrawn-reason")).toContainText("TEST date moved");
  await expect(page.getByTestId("announcement-history")).toContainText("Withdrawn");

  // Banners gain the same device choice.
  await page.goto("/admin/banners");
  await expect(page.getByTestId("admin-banners").locator("select[name=device]").first()).toBeVisible();
});

test("permissions: a writer cannot open announcements; a reviewer sees only the review", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/announcements");
  await expect(page).not.toHaveURL(/\/admin\/announcements$/);
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto("/admin/announcements");
  await expect(page.getByTestId("admin-announcements")).toBeVisible();
  await expect(page.getByTestId("announcement-new")).toHaveCount(0);
});
