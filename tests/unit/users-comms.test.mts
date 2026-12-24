// Platform enhancement P2/P3 (18 Dec 2026): invitations, user roles and the Communication Centre.
// Throwaway SQLite database and a local stand-in for Resend; every person here is a TEST record.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_KEY, startFakeResend } from "../helpers/fake-resend.mjs";

const PORT = 2657;
const { url } = createTestDb("users-comms");
Object.assign(process.env, {
  DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", APP_URL: "http://localhost:3999",
  RESEND_API_KEY: FAKE_KEY, RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: `http://127.0.0.1:${PORT}`,
  HEALTH_DATA_KEY: "44".repeat(32), COMM_SEND_GAP_MS: "0",
});
const mails: { subject: string; text: string; to: string; html: string }[] = [];
const server = await startFakeResend(PORT, (m: { subject: string; text: string; to: string; html: string }) => mails.push(m));
const { db } = await import("../../src/lib/db.ts");
const rules = await import("../../src/lib/comm-rules.ts");
const inv = await import("../../src/lib/invitations.ts");
const comms = await import("../../src/lib/comms.ts");
const { can, canManageRole, ROLE_PERMISSIONS } = await import("../../src/lib/rbac.ts");
const { centreMessage } = await import("../../src/lib/email-templates.ts");
after(async () => { await db.$disconnect(); server.close(); });

const admin = await db.user.create({ data: { role: "SUPER_ADMIN", name: "TEST Admin", email: "admin@example.com" } });
const tokenFrom = (text: string, path: string) => new RegExp(`${path}/([A-Za-z0-9_-]{43})`).exec(text)?.[1] ?? "";

describe("rules", () => {
  test("merge fields: only listed names, broken braces refused, values filled", () => {
    assert.deepEqual(rules.variableProblems("Hi {{first_name}}, see {{website_url}}"), []);
    assert.deepEqual(rules.variableProblems("Hi {{diagnosis}}"), ["diagnosis"]);
    assert.deepEqual(rules.variableProblems("Hi {{first_name}"), ["{{…}}"]);
    assert.deepEqual(rules.variableProblems("Order {{order_reference}}", ["first_name"]), ["order_reference"]);
    assert.deepEqual(rules.fillVariables("Hi {{ first_name }}!", { first_name: "Asha" }), { text: "Hi Asha!", missing: [] });
    assert.deepEqual(rules.fillVariables("ID {{patient_id}}", {}).missing, ["patient_id"]);
  });
  test("final status from recipients", () => {
    assert.equal(rules.finalStatus([{ status: "SENT" }, { status: "SKIPPED" }]), "SENT");
    assert.equal(rules.finalStatus([{ status: "SENT" }, { status: "FAILED" }]), "PARTIAL");
    assert.equal(rules.finalStatus([{ status: "FAILED" }]), "FAILED");
    assert.equal(rules.finalStatus([{ status: "SKIPPED" }]), "FAILED", "nobody reached is not a success");
  });
  test("invitation state and bulk lines", () => {
    const now = new Date("2026-12-18T00:00:00Z");
    assert.equal(rules.inviteState({ acceptedAt: null, revokedAt: null, expiresAt: new Date("2026-12-19") }, now), "PENDING");
    assert.equal(rules.inviteState({ acceptedAt: null, revokedAt: null, expiresAt: new Date("2026-12-17") }, now), "EXPIRED");
    assert.equal(rules.inviteState({ acceptedAt: null, revokedAt: now, expiresAt: new Date("2026-12-19") }, now), "REVOKED");
    const p = rules.parseInviteLines("Asha Sharma, ASHA@example.com\n\nnot an email\nRavi, ravi@example.com\nDup, asha@example.com");
    assert.deepEqual(p.people, [{ name: "Asha Sharma", email: "asha@example.com" }, { name: "Ravi", email: "ravi@example.com" }]);
    assert.deepEqual(p.bad, [3, 5]);
    assert.equal(rules.parseInviteLines(Array.from({ length: 3 }, (_, i) => `P${i}, p${i}@example.com`).join("\n"), 2).tooMany, true);
  });
  test("message email: staff text is escaped, unsubscribe link only when given", () => {
    const m = centreMessage("Clinic closed", "Hello <b>all</b>\n\nSecond paragraph");
    assert.match(m.html, /Hello &lt;b&gt;all&lt;\/b&gt;/);
    assert.doesNotMatch(m.text, /unsubscribe/i);
    assert.match(centreMessage("News", "Hi", { unsubscribeUrl: "https://x/unsubscribe/abc" }).text, /https:\/\/x\/unsubscribe\/abc/);
  });
});

describe("roles (least privilege)", () => {
  test("Customer Support: registry details and messages only", () => {
    assert.deepEqual([...ROLE_PERMISSIONS.CUSTOMER_SUPPORT].sort(), ["admin:access", "comms:send", "patients:read", "support:manage"]); // Addendum AD P5: gains support conversations
    for (const p of ["patients:manage", "staff:manage", "marketing:manage", "private:identity", "stories:source", "orders:manage"] as const) assert.equal(can("CUSTOMER_SUPPORT", p), false, p);
  });
  test("Marketing Team: no patient registry, cannot approve their own campaigns", () => {
    assert.equal(can("MARKETING_MANAGER", "marketing:manage"), true);
    for (const p of ["patients:read", "marketing:approve", "comms:send", "stories:edit", "privacy:cases"] as const) assert.equal(can("MARKETING_MANAGER", p), false, p);
  });
  test("who can hand out the new roles", () => {
    assert.equal(canManageRole("SUPER_ADMIN", "MARKETING_MANAGER"), true);
    assert.equal(canManageRole("PLATFORM_ADMIN", "CUSTOMER_SUPPORT"), false, "Platform Admin has no patient registry access");
    assert.equal(canManageRole("CUSTOMER_SUPPORT", "RECEPTIONIST"), false);
  });
});

describe("invitations", () => {
  test("patient invitation: emailed link, hash only stored, works once, a new one revokes the old", async () => {
    const p = await db.patient.create({ data: { patientCode: "PAR-T00001", firstName: "Test", lastName: "Patient", mobile: "+919800000001", email: "test.patient@example.com", identityCheckedAt: new Date() } });
    const r = await inv.issueInvite({ kind: "PATIENT", patientId: p.id, email: p.email!, name: p.firstName, createdById: admin.id });
    assert.equal(r.ok, true);
    const mail = mails.findLast((m) => String(m.to).includes("test.patient@example.com"))!;
    assert.match(mail.subject, /Activate your PARMSUKH online account/);
    assert.doesNotMatch(mail.text, /password:|diagnos|treatment plan/i);
    const token = tokenFrom(mail.text, "/activate");
    assert.ok(token);
    const row = await db.accountInvite.findUniqueOrThrow({ where: { id: r.inviteId } });
    assert.notEqual(row.tokenHash, token);
    assert.equal(row.sendStatus, "SENT");
    const found = await inv.findInvite(token, "PATIENT");
    assert.ok("inv" in found);
    assert.deepEqual(await inv.findInvite(token, "STAFF"), { error: "invalid" }, "a patient link never opens the staff page");
    // A second invitation revokes the first link.
    await inv.issueInvite({ kind: "PATIENT", patientId: p.id, email: p.email!, name: p.firstName, createdById: admin.id });
    assert.deepEqual(await inv.findInvite(token, "PATIENT"), { error: "revoked" });
    const token2 = tokenFrom(mails.findLast((m) => String(m.to).includes("test.patient@example.com"))!.text, "/activate");
    const f2 = await inv.findInvite(token2, "PATIENT");
    assert.ok("inv" in f2);
    assert.equal(await inv.consumeInvite(f2.inv.id), true);
    assert.equal(await inv.consumeInvite(f2.inv.id), false, "single use");
    assert.deepEqual(await inv.findInvite(token2, "PATIENT"), { error: "used" });
    // The send is in the Communication Centre log, with a masked address and no link.
    const logged = await db.commRecipient.findMany({ where: { patientId: p.id }, include: { message: true } });
    assert.equal(logged.length, 2);
    assert.ok(logged.every((l) => l.toMasked.includes("***") && l.message.kind === "INVITATION" && !l.message.body.includes(token)));
  });
  test("expired and malformed links are refused", async () => {
    const u = await db.user.create({ data: { role: "CUSTOMER_SUPPORT", name: "TEST Support", email: "support.invite@example.com", passwordHash: rules.INVITED_PASSWORD, active: false } });
    const r = await inv.issueInvite({ kind: "STAFF", userId: u.id, email: u.email!, role: u.role, name: u.name, createdById: admin.id });
    const token = tokenFrom(mails.findLast((m) => String(m.to).includes("support.invite@example.com"))!.text, "/staff-invite");
    await db.accountInvite.update({ where: { id: r.inviteId }, data: { expiresAt: new Date(Date.now() - 1000) } });
    assert.deepEqual(await inv.findInvite(token, "STAFF"), { error: "expired" });
    assert.equal(await inv.consumeInvite(r.inviteId), false);
    assert.deepEqual(await inv.findInvite("short", "STAFF"), { error: "invalid" });
    assert.equal(await inv.revokeInvite(r.inviteId, admin.id), true);
    assert.equal(await inv.revokeInvite(r.inviteId, admin.id), false);
  });
});

describe("Communication Centre", () => {
  test("group message: one email each, inactive and opted-out people skipped, nobody sees others", async () => {
    const mk = (n: string, over: Record<string, unknown> = {}) => db.user.create({ data: { role: "RECEPTIONIST", name: `TEST ${n} Desk`, email: `${n}@example.com`, ...over } });
    const a = await mk("desk1"), b = await mk("desk2");
    await mk("desk3", { active: false });
    const c = await mk("desk4");
    await db.notificationPreference.create({ data: { userId: c.id, category: "GENERAL", channel: "EMAIL", enabled: false } });
    const before = mails.length;
    const m = await db.commMessage.create({ data: { ref: "MSG-TEST01", kind: "BULK", category: "GENERAL", channel: "EMAIL", subject: "Clinic notice for {{first_name}}", body: "Hello {{first_name}}, the clinic opens at 10.", audience: JSON.stringify({ type: "STAFF", role: "RECEPTIONIST" }), createdById: admin.id } });
    const q = await comms.queueMessage(m.id);
    assert.deepEqual(q, { queued: 2, skipped: 1 });
    await comms.processCommQueue();
    const sent = mails.slice(before);
    assert.equal(sent.length, 2);
    for (const s of sent) assert.equal(String(s.to).split(",").length, 1, "one recipient per email");
    assert.match(sent.find((s) => String(s.to).includes("desk1"))!.text, /Hello TEST, the clinic opens/);
    const msg = await db.commMessage.findUniqueOrThrow({ where: { id: m.id }, include: { recipients: true } });
    assert.equal(msg.status, "SENT");
    assert.equal(msg.recipients.find((r) => r.userId === c.id)?.skipReason, "OPTED_OUT");
    assert.ok(msg.recipients.filter((r) => r.status === "SENT").every((r) => r.providerMessageId && r.toMasked.includes("***")));
    assert.equal(await comms.queueMessage(m.id).then((r) => "error" in r), true, "a sent message cannot be queued twice");
    void a; void b;
  });
  test("a cancelled message sends nothing more", async () => {
    const m = await db.commMessage.create({ data: { ref: "MSG-TEST02", kind: "BULK", category: "GENERAL", channel: "EMAIL", subject: "Never sent", body: "x", audience: JSON.stringify({ type: "STAFF", role: "RECEPTIONIST" }), createdById: admin.id } });
    assert.equal(await comms.cancelMessage(m.id, admin.id), true);
    assert.equal("error" in (await comms.queueMessage(m.id)), true);
    assert.equal(await comms.cancelMessage(m.id, admin.id), false);
  });
  test("a missing merge value skips that person instead of sending a broken message", async () => {
    const before = mails.length;
    const m = await db.commMessage.create({ data: { ref: "MSG-TEST03", kind: "INDIVIDUAL", category: "SUPPORT", channel: "EMAIL", subject: "Your ID", body: "Your ID is {{patient_id}}", audience: JSON.stringify({ type: "USER", userId: admin.id }), createdById: admin.id } });
    await comms.queueMessage(m.id);
    await comms.processCommQueue();
    const r = await db.commRecipient.findFirstOrThrow({ where: { messageId: m.id } });
    assert.equal(r.status, "SKIPPED");
    assert.equal(r.skipReason, "MISSING_VALUE");
    assert.equal(mails.length, before);
  });
});
