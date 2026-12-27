// Growth Centre phase 4: the Members list (premium library access, expiry, reminders), the health-claim check on
// promotion banners, and the newsletter sign-up box at the end of articles (never on sexual or men's health pages).
// Creates TEST members, grants and banners in the isolated e2e database and removes them afterwards.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const day = 864e5;
const ids: { users: string[]; grants: Record<string, string> } = { users: [], grants: {} };
const HEADING = "TEST promo: cure your sleep";

test.beforeAll(async () => {
  const mk = async (tag: string) => {
    const u = await db.user.create({ data: { role: "PATIENT", name: `TEST Member ${tag}`, email: `test.member.${tag}@example.com`, emailVerifiedAt: new Date() } });
    ids.users.push(u.id);
    return u.id;
  };
  const now = Date.now();
  const g = (userId: string, data: object) => db.libraryAccess.create({ data: { userId, scope: "ALL", source: "ADMIN_GRANT", reason: "TEST member grant", ...data } }).then((x) => x.id);
  ids.grants.active = await g(await mk("active"), { startsAt: new Date(now - 10 * day), expiresAt: new Date(now + 90 * day) });
  ids.grants.expiring = await g(await mk("expiring"), { startsAt: new Date(now - 80 * day), expiresAt: new Date(now + 7 * day) });
  ids.grants.expired = await g(await mk("expired"), { startsAt: new Date(now - 100 * day), expiresAt: new Date(now - 5 * day) });
  ids.grants.revoked = await g(await mk("revoked"), { startsAt: new Date(now - 20 * day), expiresAt: new Date(now + 60 * day), revokedAt: new Date(now - day), revokeReason: "TEST" });
});
test.afterAll(async () => {
  await db.notification.deleteMany({ where: { userId: { in: ids.users } } });
  await db.libraryAccess.deleteMany({ where: { userId: { in: ids.users } } });
  await db.user.deleteMany({ where: { id: { in: ids.users } } });
  await db.banner.deleteMany({ where: { heading: HEADING } });
  await db.clinicSetting.deleteMany({ where: { key: "site.settings" } });
  await db.$disconnect();
});

test("members: by state, searchable, emails masked; one in-app reminder before access ends", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/members");
  // Active (the default) includes members whose access is ending soon; expired and revoked are kept apart.
  await expect(page.getByTestId(`member-${ids.grants.active}`)).toContainText("Active");
  await expect(page.getByTestId(`member-${ids.grants.expiring}`)).toContainText("Expiring");
  await expect(page.getByTestId(`member-${ids.grants.expired}`)).toHaveCount(0);
  await expect(page.getByTestId(`member-${ids.grants.active}`)).toContainText("te***@example.com");
  await expect(page.getByTestId("members-table")).not.toContainText("test.member.active@example.com");

  await page.goto("/admin/members?f=expired");
  await expect(page.getByTestId(`member-${ids.grants.expired}`)).toContainText("Expired");
  await expect(page.getByTestId(`member-${ids.grants.active}`)).toHaveCount(0);
  await page.goto("/admin/members?f=revoked");
  await expect(page.getByTestId(`member-${ids.grants.revoked}`)).toContainText("Revoked");

  // Search uses the full address on the server, but the list still shows it masked.
  await page.goto("/admin/members?f=all");
  await page.getByLabel("Name, email or PAR number").fill("test.member.expiring");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByTestId(`member-${ids.grants.expiring}`)).toBeVisible();
  await expect(page.getByTestId(`member-${ids.grants.active}`)).toHaveCount(0);

  // Reminders: only the member whose access ends within 14 days, once, in-app only, and the action is audited.
  await page.getByTestId("members-remind-now").click();
  await expect(page.getByTestId("members-sent")).toContainText("Reminders sent");
  await expect(page.getByTestId(`member-${ids.grants.expiring}`)).toContainText("Reminder sent");
  const notes = await db.notification.findMany({ where: { userId: { in: ids.users } } });
  expect(notes).toHaveLength(1);
  expect(notes[0].userId).toBe(ids.users[1]);
  expect(notes[0].channel).toBe("IN_APP");
  expect(notes[0].message).toContain("premium health library access ends on");
  expect((await db.libraryAccess.findUniqueOrThrow({ where: { id: ids.grants.expiring } })).reminderSentAt).not.toBeNull();
  expect((await db.libraryAccess.findUniqueOrThrow({ where: { id: ids.grants.active } })).reminderSentAt).toBeNull();
  // A second press sends nothing more to the same grant.
  await page.getByTestId("members-remind-now").click();
  await expect(page.getByTestId("members-sent")).toBeVisible();
  expect(await db.notification.count({ where: { userId: { in: ids.users } } })).toBe(1);
  expect(await db.auditLog.count({ where: { action: "MEMBER_REMINDERS_SENT" } })).toBeGreaterThanOrEqual(2);
});

test("staff without premium access cannot open the Members list", async ({ page }) => {
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/members");
  await expect(page).not.toHaveURL(/\/admin\/members/);
});

test("promotion banners: health-claim wording needs the clinical check box, and the check is audited", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/banners");
  const form = page.getByTestId("banner-new");
  await form.locator("input[name=heading]").fill(HEADING);
  await form.getByRole("button", { name: "Add banner" }).click();
  await expect(page.getByText("This wording may be a health claim (cure)")).toBeVisible();
  expect(await db.banner.count({ where: { heading: HEADING } })).toBe(0);
  await form.getByTestId("banner-claims-checked").locator("input").check();
  await form.getByRole("button", { name: "Add banner" }).click();
  await expect(page.getByText("Banner saved.")).toBeVisible();
  const b = await db.banner.findFirstOrThrow({ where: { heading: HEADING } });
  const a = await db.auditLog.findFirstOrThrow({ where: { action: "BANNER_CREATED", entityId: b.id } });
  expect(JSON.parse(a.meta ?? "{}").claimsChecked).toEqual(["cure"]);
});

test("newsletter box: off by default, on articles when switched on, never on sexual health pages", async ({ page }) => {
  const { articleHref } = await import("../../src/lib/knowledge-systems");
  const live = { status: "PUBLISHED", category: { active: true }, OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] };
  const sel = { slug: true, system: true, category: { select: { slug: true, section: true } } } as const;
  const wellness = await db.knowledgeArticle.findFirst({ where: { ...live, system: { notIn: ["BLOG", "SEXUAL_HEALTH", "MENS_HEALTH"] } }, select: sel });
  const sexual = await db.knowledgeArticle.findFirst({ where: { ...live, system: "SEXUAL_HEALTH" }, select: sel });
  test.skip(!wellness, "needs a published wellness article");
  await page.goto(articleHref(wellness!.system, wellness!));
  await expect(page.getByTestId("reading-time")).toBeVisible();
  await expect(page.getByTestId("article-newsletter")).toHaveCount(0);

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/site-settings");
  await page.getByTestId("site-newsletter-settings").locator("input[name=newsletter_articles]").check();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Site settings saved.")).toBeVisible();
  await page.context().clearCookies();

  await page.goto(articleHref(wellness!.system, wellness!));
  const box = page.getByTestId("article-newsletter");
  await expect(box).toContainText("PARMSUKH newsletter");
  // The same double opt-in fields as the newsletter page: consent is required.
  await expect(box.locator("input[name=agree]")).toHaveAttribute("required", "");
  if (sexual) {
    await page.goto(articleHref(sexual.system, sexual));
    await expect(page.getByTestId("article-newsletter")).toHaveCount(0);
  }
});

test("share links (phase 5): plain links on wellness articles, none on sexual health pages", async ({ page }) => {
  const { articleHref } = await import("../../src/lib/knowledge-systems");
  const live = { status: "PUBLISHED", category: { active: true }, OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] };
  const sel = { slug: true, system: true, category: { select: { slug: true, section: true } } } as const;
  const wellness = await db.knowledgeArticle.findFirst({ where: { ...live, system: { notIn: ["BLOG", "SEXUAL_HEALTH", "MENS_HEALTH"] } }, select: sel });
  test.skip(!wellness, "needs a published wellness article");
  await page.goto(articleHref(wellness!.system, wellness!));
  const share = page.getByTestId("article-share");
  await expect(share).toContainText("Share this page");
  await expect(share.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);
  await expect(share.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("rel", "noopener noreferrer");
  // No outside share scripts or trackers are loaded.
  expect(await page.locator("script[src*='facebook'], script[src*='twitter'], script[src*='linkedin'], script[src*='addthis'], script[src*='sharethis']").count()).toBe(0);
  for (const system of ["SEXUAL_HEALTH", "MENS_HEALTH"]) {
    const s = await db.knowledgeArticle.findFirst({ where: { ...live, system }, select: sel });
    if (!s) continue;
    await page.goto(articleHref(s.system, s));
    await expect(page.getByTestId("article-share")).toHaveCount(0);
    await expect(page.getByTestId("blog-share")).toHaveCount(0);
  }
});
