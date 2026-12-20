// Release acceptance on STAGING (owner command 19 Dec 2026), never production. Through the SSH tunnel (see
// playwright.staging.config.ts):
//   1. every public page in the sitemap and every page in the Super Admin menu at phone, tablet and desktop widths;
//   2. a new patient registers, confirms the emailed code, signs in, sees the dashboard and signs out;
//   3. a guest buys a TEST product with cash on delivery (staging TEST stock only, no payment taken); staff cancel the
//      order afterwards, which puts the stock back.
// Emails are read from the staging mail sandbox. Fictional TEST people only.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { audit } from "../e2e/audit";
import { latestCode, nextTotp, staffLogin } from "../e2e/staff";
import { fillAddress, fillRegistryBasics } from "../e2e/address";

const PASSWORD = process.env.STAGING_TEST_PASSWORD ?? "";
// The staging Super Admin comes from the production-style seed and has its own password (SEED_SUPERADMIN_PASSWORD).
const SUPER_PASSWORD = process.env.STAGING_SUPERADMIN_PASSWORD ?? "";
const HOST = process.env.STAGING_SSH_HOST ?? "", KEY = process.env.STAGING_SSH_KEY ?? "";
const MAIL = path.resolve(process.env.E2E_MAIL_DIR ?? "tmp-staging/mail");
const STAMP = Date.now().toString(36);
const PATIENT = `test-patient-${STAMP}@example.com`;
const GUEST = `test-guest-${STAMP}@example.com`;
const PATIENT_PW = `TEST staging ${STAMP} passphrase`;
test.describe.configure({ mode: "serial" });
test.setTimeout(900_000);

// Copies new mails from the staging sandbox under the local time they were first seen (see p5-journey.spec.ts).
const seen = new Set<string>();
let timer: NodeJS.Timeout | undefined;
const PY = "import json,os;d='/var/lib/docker/volumes/parmsukh-staging_staging-sandbox/_data/mail';f=sorted(os.listdir(d))[-15:] if os.path.isdir(d) else [];print(json.dumps([[n,open(os.path.join(d,n)).read()] for n in f]))";
const pull = (cb: (out: string) => void) => execFile("ssh", ["-i", KEY, "-o", "BatchMode=yes", HOST, `python3 -c "${PY}"`], { maxBuffer: 1 << 24 }, (_, out) => cb(out || "[]"));
test.beforeAll(async () => {
  expect(PASSWORD.length, "STAGING_TEST_PASSWORD").toBeGreaterThanOrEqual(12);
  expect(SUPER_PASSWORD.length, "STAGING_SUPERADMIN_PASSWORD").toBeGreaterThanOrEqual(12);
  fs.mkdirSync(MAIL, { recursive: true });
  await new Promise<void>((resolve) => pull((out) => { for (const [n] of JSON.parse(out) as [string, string][]) seen.add(n); resolve(); }));
  timer = setInterval(() => pull((out) => {
    for (const [name, body] of JSON.parse(out) as [string, string][]) {
      if (seen.has(name)) continue;
      seen.add(name);
      fs.writeFileSync(path.join(MAIL, `${Date.now()}-${name.replace(/[^a-z0-9.]/gi, "_")}`), body);
    }
  }), 1500);
});
test.afterAll(() => clearInterval(timer));

test("public pages: every sitemap address opens cleanly on phone, tablet and desktop", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))];
  const all = [...new Set([...paths, "/login", "/staff-login", "/register", "/cart", "/checkout", "/shop"])];
  expect(all.length).toBeGreaterThan(20);
  expect(await audit(page, all), `${all.length} public pages`).toEqual([]);
});

test("admin pages: every page in the Super Admin menu opens cleanly on phone, tablet and desktop", async ({ page }) => {
  await staffLogin(page, "test-super-admin@example.com", "super-admin", /\/admin/, SUPER_PASSWORD);
  await page.goto("/admin");
  const links = await page.locator("a[href^='/admin']").evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  const paths = [...new Set(links)];
  expect(paths.length).toBeGreaterThan(20);
  expect(await audit(page, paths), `${paths.length} admin pages`).toEqual([]);
});

test("patient: registers, confirms the emailed code, signs in, sees the dashboard, signs out", async ({ page }) => {
  await page.goto("/register");
  await page.fill("input[name=firstName]", "TEST");
  await page.fill("input[name=lastName]", "Staging Patient");
  await page.fill("input[name=dob]", "1990-05-20");
  await fillAddress(page);
  await page.fill("input[name=mobile]", `98${String(Date.now()).slice(-8)}`);
  await page.fill("input[name=email]", PATIENT);
  await page.fill("input[name=password]", PATIENT_PW);
  await page.fill("input[name=confirmPassword]", PATIENT_PW);
  await fillRegistryBasics(page);
  const since = Date.now();
  await page.click("button:has-text('Register now')");
  await expect(page.getByText(`We've sent a 6-digit code to ${PATIENT}`)).toBeVisible();
  await page.locator("input[name=code]").first().fill(await latestCode(PATIENT, since));
  await page.click("button:has-text('Confirm my email address')");

  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", PATIENT);
  await page.fill("input[name=password]", PATIENT_PW);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/account/profile");
  await expect(page.getByText(`Login email: ${PATIENT}`)).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/account"));
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
});

// Easy Login (owner decision 20 Dec 2026): a patient registers WITHOUT a password and signs in with an emailed code.
test("patient without a password: registers, then signs in with an emailed code, signs out", async ({ page }) => {
  const email = `test-codeonly-${STAMP}@example.com`;
  await page.goto("/register");
  await page.fill("input[name=firstName]", "TEST");
  await page.fill("input[name=lastName]", "Staging Codeonly");
  await fillAddress(page);
  await page.fill("input[name=mobile]", `97${String(Date.now()).slice(-8)}`);
  await page.fill("input[name=email]", email);
  await fillRegistryBasics(page);
  let since = Date.now();
  await page.click("button:has-text('Register now')");
  await expect(page.getByText(`We've sent a 6-digit code to ${email}`)).toBeVisible();
  await page.locator("input[name=code]").first().fill(await latestCode(email, since));
  await page.click("button:has-text('Confirm my email address')");
  await expect(page).toHaveURL(/\/login\?verified=1/);

  await page.getByTestId("login-tab-code").click();
  await page.locator("[data-testid=login-code-request] input[name=email]").fill(email);
  since = Date.now();
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page.getByTestId("login-code-step")).toBeVisible();
  await page.locator("[data-testid=login-code-form] input[name=code]").fill(await latestCode(email, since));
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/account/profile");
  await expect(page.getByTestId("create-password")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/account"));
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
});

// Staging runs with STAFF_2FA=email: a fresh staff sign-in asks for the emailed code (then the authenticator, which
// the TEST account already has), and the password alone opens nothing.
test("staff (email mode): password, then the emailed code; the password alone opens nothing", async ({ page }) => {
  const email = "test-content-reviewer@example.com";
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", PASSWORD);
  const since = Date.now();
  await page.click("button[type=submit]");
  const step = page.getByTestId("staff-code-step");
  await expect(step).toBeVisible();
  await expect(page.getByTestId("code-recovery-help")).toBeVisible();
  const other = await page.context().newPage();
  await other.goto("/admin");
  await expect(other).toHaveURL(/\/staff-login/);
  await other.close();
  await page.fill("input[name=code]", await latestCode(email, since));
  await step.getByRole("button", { name: "Verify and sign in" }).click();
  // The TEST account has an authenticator, so it is asked for as well.
  await expect(page.getByTestId("staff-totp-step")).toBeVisible();
  await page.fill("input[name=code]", await nextTotp(email));
  await page.getByTestId("staff-totp-step").getByRole("button").click();
  await expect(page).toHaveURL(/\/admin/);
});

test("shop: a guest buys a TEST product with cash on delivery; staff see the order and cancel it", async ({ page }) => {
  // The shop lists categories; products sit one level down. Take the first category that has a product.
  await page.goto("/shop");
  const categories = await page.locator("main a[href^='/shop/']").evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).pathname))]);
  let productHref: string | null = null;
  for (const c of categories.filter((p) => !p.startsWith("/shop/products/"))) {
    await page.goto(c);
    productHref = await page.locator("a[href^='/shop/products/']").first().getAttribute("href").catch(() => null);
    if (productHref) break;
  }
  expect(productHref, "a published TEST product on staging").toBeTruthy();
  await page.goto(productHref!);
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await page.goto("/checkout");
  // Staging also offers online TEST methods; this journey pays nothing online.
  await page.getByLabel("Cash on delivery").check();
  await expect(page.getByLabel("Cash on delivery")).toBeChecked();
  await page.fill("input[name=name]", "TEST Staging Guest");
  await page.fill("input[name=mobile]", "9811100077");
  await page.fill("input[name=line1]", "1 Test Road");
  await page.fill("input[name=city]", "Bathinda");
  await page.fill("input[name=state]", "Punjab");
  await page.fill("input[name=pinCode]", "151001");
  const since = Date.now();
  await page.fill("input[name=email]", GUEST);
  await page.getByRole("button", { name: "Send code" }).click();
  await page.fill("input[name=otp]", await latestCode(GUEST, since));
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Order confirmed", { exact: false }).first()).toBeVisible();
  const orderNo = (await page.locator("body").innerText()).match(/ORD-\d+/)?.[0];
  expect(orderNo, "order number shown").toBeTruthy();

  await staffLogin(page, "test-super-admin@example.com", "super-admin", /\/admin/, SUPER_PASSWORD);
  await page.goto("/admin/orders");
  await page.locator("tr", { hasText: orderNo! }).getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: `Order ${orderNo}` })).toBeVisible();
  await page.selectOption("select[name=status]", "CANCELLED");
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByText("Cancelled").first()).toBeVisible();
});
