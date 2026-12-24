// Addendum AD phase 3 (owner decision AD03, 23 Dec 2026): browser push opted in per device, sent through the standard
// Web Push protocol to the local stand-in push service (tests/helpers/fake-resend.mjs), decrypted here to prove the alert
// carries no message text; a device the push service reports as gone is removed. The member's notification centre gains
// an archive and priority marks. The SMS settings page is read-only. Synthetic TEST accounts only.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { staffLogin } from "./staff";

test.describe.configure({ mode: "serial" });
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
const RESEND = "http://127.0.0.1:2632";
const PUSH_DIR = path.resolve("tmp-e2e/push");
const P = { email: "push.patient@example.com", password: "push patient passphrase 7" };
const b64u = (b: Buffer) => b.toString("base64url");

// The browser's own push keys (in a real browser the push service makes these); the private half decrypts here.
const ua = crypto.createECDH("prime256v1");
ua.generateKeys();
const authSecret = crypto.randomBytes(16);
const FAKE_SUB = { endpoint: `${RESEND}/push/device-1`, keys: { p256dh: b64u(ua.getPublicKey()), auth: b64u(authSecret) } };

test.afterAll(async () => {
  await fetch(`${RESEND}/__push`, { method: "POST", body: JSON.stringify({ status: 201, times: 0 }) });
  await db.$disconnect();
});

/** RFC 8291 decryption, as the browser does it. */
function decrypt(body: Buffer) {
  const salt = body.subarray(0, 16), idlen = body[20], asPublic = body.subarray(21, 21 + idlen), ct = body.subarray(21 + idlen);
  const shared = ua.computeSecret(asPublic);
  const ikm = Buffer.from(crypto.hkdfSync("sha256", shared, authSecret, Buffer.concat([Buffer.from("WebPush: info\0"), ua.getPublicKey(), asPublic]), 32));
  const cek = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16));
  const nonce = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, Buffer.from("Content-Encoding: nonce\0"), 12));
  const d = crypto.createDecipheriv("aes-128-gcm", cek, nonce);
  d.setAuthTag(ct.subarray(ct.length - 16));
  const plain = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]);
  expect(plain.at(-1)).toBe(2); // last-record delimiter
  return JSON.parse(plain.subarray(0, plain.length - 1).toString("utf8"));
}

type Push = { id: string; headers: Record<string, string>; body: string };
async function pushAfter(since: number): Promise<Push> {
  for (let i = 0; i < 100; i++) {
    const files = fs.existsSync(PUSH_DIR) ? fs.readdirSync(PUSH_DIR).filter((f) => Number(f.split("-")[0]) >= since - 50).sort() : [];
    if (files.length) return JSON.parse(fs.readFileSync(path.join(PUSH_DIR, files.at(-1)!), "utf8"));
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("no push received");
}

/** Stands in for the browser's push service connection: subscribe returns this test's keys (kept across reloads). */
async function fakePushManager(page: Page) {
  await page.context().grantPermissions(["notifications"]);
  await page.addInitScript((sub) => {
    const make = () => ({ endpoint: sub.endpoint, toJSON: () => sub, unsubscribe: async () => { localStorage.removeItem("fakePush"); return true; } });
    PushManager.prototype.subscribe = async function () { localStorage.setItem("fakePush", "1"); return make() as unknown as PushSubscription; };
    PushManager.prototype.getSubscription = async function () { return (localStorage.getItem("fakePush") ? make() : null) as unknown as PushSubscription; };
  }, FAKE_SUB);
}

async function patientLogin(page: Page) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", P.email);
  await page.fill("input[name=password]", P.password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

async function announce(page: Page, subject: string, message: string) {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/notifications");
  await page.fill("input[name=subject]", subject);
  await page.fill("textarea[name=message]", message);
  await page.getByRole("button", { name: "Send to all members" }).click();
  await expect(page.getByText(/Sent to \d+ member\(s\)\./)).toBeVisible();
}

let userId = "";

test("push: a member turns it on for this device; the subscription is stored encrypted", async ({ page }) => {
  const u = await db.user.create({ data: { role: "PATIENT", name: "Push Testpatient", email: P.email, mobile: "9855500093", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(P.password, 10) } });
  await db.patient.create({ data: { patientCode: "PAR-PSH001", userId: u.id, firstName: "Push", lastName: "Testpatient", mobile: "9855500093", email: P.email } });
  userId = u.id;
  await fakePushManager(page);
  await patientLogin(page);
  await page.goto("/account/notifications/settings");
  const box = page.getByTestId("push-opt-in");
  await expect(box.getByTestId("push-state")).toHaveText("Off on this device.");
  await box.getByRole("button", { name: "Turn on for this device" }).click();
  await expect(box.getByRole("status")).toHaveText("Browser notifications are on for this device.");
  await expect(box.getByTestId("push-state")).toHaveText("On for this device.");
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  expect(subs).toHaveLength(1);
  expect(subs[0].deviceType).toBe("DESKTOP");
  for (const v of [subs[0].endpointEnc, subs[0].p256dhEnc, subs[0].authEnc]) { expect(v).toMatch(/^v1:/); expect(v).not.toContain("127.0.0.1"); }
  expect(await db.auditLog.count({ where: { action: "PUSH_DEVICE_ADDED", entityId: userId } })).toBe(1);
  await page.reload();
  await expect(page.getByTestId("push-devices").locator("li")).toHaveCount(1);
  await expect(page.getByTestId("push-devices")).toContainText("Computer");
});

test("push: an announcement reaches the device as a signed, encrypted alert that never contains the message", async ({ page }) => {
  const since = Date.now();
  await announce(page, "TEST push announcement", "TEST secret body text that must not appear in a push");
  const push = await pushAfter(since);
  expect(push.id).toBe("device-1");
  expect(push.headers["content-encoding"]).toBe("aes128gcm");
  expect(push.headers.urgency).toBe("normal");
  expect(push.headers.ttl).toBe("86400");
  // VAPID: an ES256 token for this push service, signed by the site's key that the header names.
  const m = push.headers.authorization.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/)!;
  expect(m).toBeTruthy();
  expect(JSON.parse(Buffer.from(m[2], "base64url").toString())).toMatchObject({ aud: RESEND, sub: "mailto:push-test@example.com" });
  const k = Buffer.from(m[4], "base64url");
  const key = crypto.createPublicKey({ key: { kty: "EC", crv: "P-256", x: b64u(k.subarray(1, 33)), y: b64u(k.subarray(33)) }, format: "jwk" });
  expect(crypto.verify("sha256", Buffer.from(`${m[1]}.${m[2]}`), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(m[3], "base64url"))).toBe(true);
  const payload = decrypt(Buffer.from(push.body, "base64"));
  expect(payload).toEqual({ title: "PARMSUKH", body: "You have a new notification. Open PARMSUKH to read it.", url: "/account/notifications", tag: "parmsukh" });
  // A delivery record per device (AD-N7).
  await expect.poll(() => db.notification.count({ where: { userId, channel: "PUSH", device: "DESKTOP", status: "SENT" } })).toBe(1);
});

test("push: turning it off on the device removes the subscription; a device the push service reports gone is removed", async ({ page }) => {
  await fakePushManager(page);
  await patientLogin(page);
  await page.goto("/account/notifications/settings");
  const box = page.getByTestId("push-opt-in");
  // A fresh browser profile has no subscription of its own yet: it shows Off even though another session is subscribed.
  await expect(box.getByTestId("push-state")).toHaveText("Off on this device.");
  // Subscribing again from the same push address keeps one subscription, not two.
  await box.getByRole("button", { name: "Turn on for this device" }).click();
  await expect(box.getByTestId("push-state")).toHaveText("On for this device.");
  expect(await db.pushSubscription.count({ where: { userId } })).toBe(1);
  await box.getByRole("button", { name: "Turn off for this device" }).click();
  await expect(box.getByRole("status")).toHaveText("Browser notifications are off for this device.");
  expect(await db.pushSubscription.count({ where: { userId } })).toBe(0);
  await box.getByRole("button", { name: "Turn on for this device" }).click();
  await expect(box.getByTestId("push-state")).toHaveText("On for this device.");
  expect(await db.pushSubscription.count({ where: { userId } })).toBe(1);

  await fetch(`${RESEND}/__push`, { method: "POST", body: JSON.stringify({ status: 410, times: 1 }) });
  await announce(page, "TEST second announcement", "TEST second body");
  await expect.poll(() => db.pushSubscription.count({ where: { userId } })).toBe(0);
  expect(await db.notification.findFirst({ where: { userId, channel: "PUSH", status: "FAILED" } })).toMatchObject({ failureReason: "Device unsubscribed" });
});

test("notification centre: urgent and important marks, archive and back", async ({ page }) => {
  await db.notification.create({ data: { userId, channel: "IN_APP", subject: "TEST security notice", message: "TEST message", category: "SECURITY", priority: "CRITICAL" } });
  await patientLogin(page);
  await page.goto("/account/notifications");
  const list = page.getByTestId("notification-list");
  const urgent = list.getByTestId("notification").filter({ hasText: "TEST security notice" });
  await expect(urgent.getByTestId("priority-badge")).toHaveText("Urgent");
  await expect(list.getByTestId("notification").filter({ hasText: "TEST push announcement" }).getByTestId("priority-badge")).toHaveCount(0);

  await urgent.getByTestId("archive").click();
  await expect(list.getByTestId("notification").filter({ hasText: "TEST security notice" })).toHaveCount(0);
  const row = await db.notification.findFirstOrThrow({ where: { userId, subject: "TEST security notice" } });
  expect(row.archivedAt).not.toBeNull();
  expect(row.readAt).not.toBeNull();
  await page.getByTestId("notification-views").getByRole("link", { name: /Archived \(1\)/ }).click();
  const archived = page.getByTestId("notification-list").getByTestId("notification").filter({ hasText: "TEST security notice" });
  await archived.getByTestId("unarchive").click();
  await expect(page.getByTestId("notification-list")).toHaveCount(0);
  await page.goto("/account/notifications");
  await expect(page.getByTestId("notification-list")).toContainText("TEST security notice");

  // Archiving someone else's notification does nothing (the action checks the owner).
  const other = await db.notification.create({ data: { userId: (await db.user.findFirstOrThrow({ where: { email: "super@example.com" } })).id, channel: "IN_APP", subject: "TEST not yours", message: "x" } });
  await page.evaluate(async (id) => {
    const f = document.querySelector<HTMLFormElement>("[data-testid=archive]")!.form!;
    (f.querySelector("input[name=id]") as HTMLInputElement).value = id;
    f.requestSubmit();
  }, other.id);
  await page.waitForLoadState("networkidle");
  expect((await db.notification.findUniqueOrThrow({ where: { id: other.id } })).archivedAt).toBeNull();
});

test("SMS settings: provider status only, no switch; closed to staff without notification rights", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/notifications/sms");
  await expect(page.getByTestId("sms-provider")).toHaveText("Twilio");
  await expect(page.getByTestId("sms-on")).toHaveText("On"); // the test servers set SMS_SENDING=on for the local stand-in
  await expect(page.getByTestId("sms-approval-note")).toContainText("cannot be switched on from this screen");
  await expect(page.getByTestId("sms-status").locator("form, button, input, select")).toHaveCount(0);
  await staffLogin(page, "writer@example.com", "CONTENT_WRITER", /\/admin/);
  await page.goto("/admin/notifications/sms");
  await expect(page).not.toHaveURL(/\/admin\/notifications\/sms$/);
});
