// Staff sign-in for browser tests, including the emailed two-step code (read from the fake mail server's folder).
import { expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const MAIL_DIR = path.resolve("tmp-e2e/mail");

/** The newest 6-digit code emailed to `email` after `since` (ms since epoch). */
export async function latestCode(email: string, since: number): Promise<string> {
  for (let i = 0; i < 100; i++) {
    const files = fs.existsSync(MAIL_DIR) ? fs.readdirSync(MAIL_DIR).filter((f) => f.endsWith(".json")).sort().reverse() : [];
    for (const f of files) {
      if (Number(f.split("-")[0]) < since - 1000) break;
      const m = JSON.parse(fs.readFileSync(path.join(MAIL_DIR, f), "utf8"));
      const to = Array.isArray(m.to) ? m.to.join(",") : String(m.to);
      const code = String(m.text ?? "").match(/\b(\d{6})\b/)?.[1];
      if (to.toLowerCase().includes(email.toLowerCase()) && code) return code;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no sign-in code emailed to ${email}`);
}

/** Presses "Sign in" on the staff form, enters the emailed code when two-step sign-in asks for it, and checks the landing page. */
export async function submitStaffLogin(page: Page, email: string, expectUrl: RegExp = /\/(admin|practitioner)/) {
  const since = Date.now();
  await page.click("button[type=submit]");
  const step = page.getByTestId("staff-code-step");
  await Promise.race([
    step.waitFor({ state: "visible", timeout: 15_000 }),
    page.waitForURL(expectUrl, { timeout: 15_000 }),
  ]).catch(() => {});
  if (await step.isVisible()) {
    await page.fill("input[name=code]", await latestCode(email, since));
    await step.getByRole("button").click();
  }
  await expect(page).toHaveURL(expectUrl);
}

export async function staffLogin(page: Page, email: string, role: string, expectUrl: RegExp = /\/(admin|practitioner)/) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await submitStaffLogin(page, email, expectUrl);
}
