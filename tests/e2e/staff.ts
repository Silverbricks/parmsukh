// Staff sign-in for browser tests, including the emailed two-step code (read from the fake mail server's folder).
import { expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { stepAt, totpCode } from "../../src/lib/totp";

// The staging journey (tests/staging) points these at its own folders; browser tests use tmp-e2e.
const MAIL_DIR = path.resolve(process.env.E2E_MAIL_DIR ?? "tmp-e2e/mail");
const STATE_DIR = path.resolve(process.env.E2E_STATE_DIR ?? "tmp-e2e");

/** The newest 6-digit code emailed to `email` after `since` (ms since epoch). */
export async function latestCode(email: string, since: number): Promise<string> {
  for (let i = 0; i < 100; i++) {
    const files = fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json")).sort().reverse() : [];
    for (const f of files) {
      if (Number(f.split("-")[0]) < since - 1000) break;
      const m = JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8"));
      const to = Array.isArray(m.to) ? m.to.join(",") : String(m.to);
      // The code starts the subject of every code email; in the text, digits that are part of an ID (PAR-000001) are not a code.
      const code = (String(m.subject ?? "").match(/^(\d{6})\b/) ?? String(m.text ?? "").match(/(?<![-\w])(\d{6})\b/))?.[1];
      if (to.toLowerCase().includes(email.toLowerCase()) && code) return code;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no sign-in code emailed to ${email}`);
}

// ---- Authenticator app (every staff account must set one up; see src/lib/staff-mfa.ts) ----
// The secret shown at set-up is kept per account in tmp-e2e/totp (cleared with the test database by prepare.mjs),
// with the newest 30-second step used, because the site refuses a step that was already used.
const TOTP_DIR = path.join(STATE_DIR, "totp");
type Saved = { secret: string; last: number };
const savedFile = (email: string) => path.join(TOTP_DIR, `${email.toLowerCase().replace(/[^a-z0-9.@-]/g, "_")}.json`);
export const savedTotp = (email: string): Saved | null => (fs.existsSync(savedFile(email)) ? JSON.parse(fs.readFileSync(savedFile(email), "utf8")) : null);
export function saveTotp(email: string, v: Saved) {
  fs.mkdirSync(TOTP_DIR, { recursive: true });
  fs.writeFileSync(savedFile(email), JSON.stringify(v));
}
/** A fresh code for the account: the current step, or the next one if the current one was already used (waits if needed). */
export async function nextTotp(email: string, secret?: string): Promise<string> {
  const saved = savedTotp(email);
  const sec = secret ?? saved?.secret;
  if (!sec) throw new Error(`no authenticator secret saved for ${email}`);
  const last = secret ? 0 : saved?.last ?? 0;
  let step = Math.max(last + 1, stepAt(Date.now()));
  while (step > stepAt(Date.now()) + 1) await new Promise((r) => setTimeout(r, 500));
  if (step < stepAt(Date.now())) step = stepAt(Date.now());
  saveTotp(email, { secret: sec, last: step });
  return totpCode(sec, step);
}

// A step still on screen with an error means the site refused it (for example the per-address limit on staff sign-ins):
// fail with the site's own words instead of looking for a new code that will never come.
async function refusedBySite(step: ReturnType<Page["getByTestId"]>) {
  await step.waitFor({ state: "hidden", timeout: 15_000 }).catch(() => {});
  const error = step.locator("p.bg-red-50");
  if ((await step.isVisible()) && (await error.isVisible())) throw new Error(`staff sign-in refused: ${await error.innerText()}`);
}
/**
 * Presses "Sign in" on the staff form and completes whichever second steps the site asks for: the emailed code,
 * setting up the authenticator app (first sign-in), the authenticator code, and the one-time recovery-code page.
 * Then checks the landing page.
 */
export async function submitStaffLogin(page: Page, email: string, expectUrl: RegExp = /\/(admin|practitioner)/) {
  let since = Date.now();
  await page.click("button[type=submit]");
  const steps = {
    code: page.getByTestId("staff-code-step"), enrol: page.getByTestId("staff-totp-enrol"),
    totp: page.getByTestId("staff-totp-step"), recovery: page.getByTestId("totp-recovery"),
  };
  for (let round = 0; round < 6; round++) {
    await Promise.race([
      ...Object.values(steps).map((l) => l.waitFor({ state: "visible", timeout: 15_000 })),
      page.waitForURL(expectUrl, { timeout: 15_000 }),
    ]).catch(() => {});
    if (await steps.code.isVisible()) {
      await page.fill("input[name=code]", await latestCode(email, since));
      since = Date.now();
      await steps.code.getByRole("button").click();
      await refusedBySite(steps.code);
    } else if (await steps.enrol.isVisible()) {
      const secret = (await page.getByTestId("totp-secret").innerText()).replace(/\s/g, "");
      await page.fill("input[name=code]", await nextTotp(email, secret));
      await steps.enrol.getByRole("button").click();
      await refusedBySite(steps.enrol);
    } else if (await steps.totp.isVisible()) {
      await page.fill("input[name=code]", await nextTotp(email));
      await steps.totp.getByRole("button").click();
      await refusedBySite(steps.totp);
    } else if (await steps.recovery.isVisible()) {
      await page.getByTestId("totp-continue").click();
      await page.waitForURL(expectUrl, { timeout: 15_000 }).catch(() => {});
    } else break;
  }
  await expect(page).toHaveURL(expectUrl);
}

// ---- Signed-in session reuse (18 Dec 2026) ----
// The site accepts each authenticator step once (replay protection), so a second full sign-in of the same account within
// a 30-second step has to wait for the next step: measured at about 30 s per sign-in after the first two, which pushed a
// test past its 60 s limit in the full run. A test only needs to be signed in, so the helper reuses that account's last
// session when the server still accepts it. The server re-checks every request (account active, same role, same session
// version), so a session ended by a role change, suspension or sign-out is refused and a full two-step sign-in follows.
// Tests of the sign-in itself use submitStaffLogin or their own steps, which never reuse anything.
const SESSION_DIR = path.join(STATE_DIR, "sessions");
type Cookie = Awaited<ReturnType<ReturnType<Page["context"]>["cookies"]>>[number];
const sessionFile = (email: string) => path.join(SESSION_DIR, `${email.toLowerCase().replace(/[^a-z0-9.@-]/g, "_")}.json`);

async function reuseSession(page: Page, email: string, expectUrl: RegExp): Promise<boolean> {
  if (!fs.existsSync(sessionFile(email))) return false;
  await page.context().addCookies(JSON.parse(fs.readFileSync(sessionFile(email), "utf8")) as Cookie[]);
  // A valid session opens the portal; a refused one is sent to the sign-in page (or does not match expectUrl).
  for (const landing of ["/admin", "/practitioner"]) {
    await page.goto(landing);
    if (!/\/staff-login/.test(page.url()) && expectUrl.test(page.url())) return true;
  }
  await page.context().clearCookies();
  fs.rmSync(sessionFile(email), { force: true });
  return false;
}

// The staging journey passes the staging TEST accounts' password; browser tests use the per-role default.
export async function staffLogin(page: Page, email: string, role: string, expectUrl: RegExp = /\/(admin|practitioner)/, password = `${role.toLowerCase()} test passphrase`) {
  await page.context().clearCookies();
  if (await reuseSession(page, email, expectUrl)) return;
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await submitStaffLogin(page, email, expectUrl);
  fs.mkdirSync(SESSION_DIR, { recursive: true });
  fs.writeFileSync(sessionFile(email), JSON.stringify(await page.context().cookies()));
}
