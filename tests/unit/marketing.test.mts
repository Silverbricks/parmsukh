// Marketing Centre P4 (18 Dec 2026): consent-only audiences, double opt-in, unsubscribe and suppression, campaign sending.
// Throwaway SQLite database and a local stand-in for Resend; every person here is a fictional TEST record.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";
import { FAKE_KEY, startFakeResend } from "../helpers/fake-resend.mjs";

const PORT = 2659;
const { url } = createTestDb("marketing");
Object.assign(process.env, {
  DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef", APP_URL: "http://localhost:3999",
  RESEND_API_KEY: FAKE_KEY, RESEND_FROM_EMAIL: "Parmsukh <noreply@parmsukh.com>", RESEND_API_BASE: `http://127.0.0.1:${PORT}`,
  HEALTH_DATA_KEY: "44".repeat(32), COMM_SEND_GAP_MS: "0",
});
type Mail = { subject: string; text: string; to: string | string[]; html: string; idempotencyKey: string; headers: Record<string, string> };
const mails: Mail[] = [];
let hook: ((m: Mail) => Promise<unknown> | void) | null = null;
const server = await startFakeResend(PORT, (m: Mail) => { mails.push(m); return hook?.(m); });
const { db } = await import("../../src/lib/db.ts");
const mk = await import("../../src/lib/marketing.ts");
const { seedMarketing } = await import("../../src/lib/marketing-seed.ts");
const { emailHash } = await import("../../src/lib/email.ts");
const comms = await import("../../src/lib/comms.ts");
after(async () => { await db.$disconnect(); server.close(); });

const to = (m: Mail) => (Array.isArray(m.to) ? m.to[0] : m.to);
const mailsTo = (email: string) => mails.filter((m) => to(m) === email);
let n = 0;
async function patient(email: string, marketing: boolean | null) {
  n++;
  const u = await db.user.create({ data: { role: "PATIENT", name: `Test Person${n}`, email, emailVerifiedAt: new Date() } });
  const p = await db.patient.create({ data: { patientCode: `PAR-MK${String(n).padStart(4, "0")}`, firstName: "Test", lastName: `Person${n}`, mobile: `+6140000${String(n).padStart(4, "0")}`, email, userId: u.id } });
  if (marketing !== null) await db.consent.create({ data: { patientId: p.id, type: "MARKETING", granted: marketing, source: "REGISTRATION" } });
  return { u, p };
}
const staffA = await db.user.create({ data: { role: "MARKETING_MANAGER", name: "TEST Marketer", email: "mkt@example.com" } });
const staffB = await db.user.create({ data: { role: "SUPER_ADMIN", name: "TEST Approver", email: "approver@example.com" } });

describe("unsubscribe links", () => {
  test("signed: the right link works, a changed one does not", () => {
    const t = mk.unsubscribeToken("a@example.com");
    assert.equal(mk.readUnsubscribeToken(t), emailHash("a@example.com"));
    const [h, s] = t.split(".");
    assert.equal(mk.readUnsubscribeToken(`${emailHash("b@example.com")}.${s}`), null, "another address with this signature");
    assert.equal(mk.readUnsubscribeToken(`${h}.${s.slice(0, -1)}x`), null);
    assert.equal(mk.readUnsubscribeToken("../../etc"), null);
  });
});

describe("consent only", () => {
  test("registering is not consent; a recorded yes joins the list; a no from someone never on it changes nothing", async () => {
    const yes = await patient("yes@example.com", true);
    const no = await patient("no@example.com", false);
    await patient("silent@example.com", null);
    const r = await seedMarketing();
    assert.equal(r.templates, 7, "seven marketing templates as drafts");
    assert.equal(r.contacts, 1, "only the patient whose latest MARKETING consent is a yes");
    assert.deepEqual((await mk.audience({ source: "ALL" })).map((c) => c.email), ["yes@example.com"]);
    assert.equal(await db.messageTemplate.count({ where: { status: { not: "DRAFT" } } }), 0, "nothing approved by the seed");
    await mk.setPatientMarketing(no.u.id, false, "ACCOUNT");
    assert.equal(await db.marketingSuppression.count(), 0, "a no from someone who never said yes is not an unsubscribe");
    assert.equal((await seedMarketing()).templates, 0, "seed is create-only");
    assert.ok(yes);
  });
  test("a later no takes the person off; the backfill never puts them back", async () => {
    const p = await patient("changes@example.com", null);
    await mk.setPatientMarketing(p.u.id, true, "ACCOUNT");
    assert.ok((await mk.audience({ source: "PATIENTS" })).some((c) => c.email === "changes@example.com"));
    await mk.setPatientMarketing(p.u.id, false, "ACCOUNT");
    assert.ok(!(await mk.audience({ source: "ALL" })).some((c) => c.email === "changes@example.com"));
    await db.consent.create({ data: { patientId: p.p.id, type: "MARKETING", granted: true, source: "REGISTRATION", createdAt: new Date(Date.now() - 86400_000) } });
    await seedMarketing();
    assert.ok(!(await mk.audience({ source: "ALL" })).some((c) => c.email === "changes@example.com"), "an old yes does not undo the unsubscribe");
  });
  test("newsletter: nothing counts until the emailed link is confirmed", async () => {
    await mk.startNewsletterSignup("reader@example.com", "Reader", "en");
    assert.ok(!(await mk.audience({ source: "NEWSLETTER" })).some((c) => c.email === "reader@example.com"));
    const m = mailsTo("reader@example.com").at(-1)!;
    assert.doesNotMatch(m.text, /unsubscribe/i);
    const token = /newsletter\/confirm\/([A-Za-z0-9_-]{43})/.exec(m.text)?.[1] ?? "";
    assert.equal(await mk.confirmNewsletter("x".repeat(43)), false);
    assert.equal(await mk.confirmNewsletter(token), true);
    assert.equal(await mk.confirmNewsletter(token), false, "single use");
    assert.ok((await mk.audience({ source: "NEWSLETTER" })).some((c) => c.email === "reader@example.com"));
    // Signing up again with a confirmed address sends nothing new.
    const before = mails.length;
    assert.deepEqual(await mk.startNewsletterSignup("reader@example.com", "Reader", "en"), { already: true });
    assert.equal(mails.length, before);
  });
});

describe("campaign sending", () => {
  async function approvedTemplate(key = "monthly_newsletter") {
    const t = await db.messageTemplate.findFirstOrThrow({ where: { key } });
    return db.messageTemplate.update({ where: { id: t.id }, data: { status: "APPROVED", approvedById: staffB.id, approvedAt: new Date(), body: "Hello {{first_name}},\n\nOur December news.\n\nUnsubscribe: {{unsubscribe_url}}" } });
  }
  async function campaign(templateId: string, version: number, segment = { source: "ALL" }) {
    return db.campaign.create({ data: { ref: `CMP-T${Date.now() % 1e6}${n++}`, name: "TEST campaign", type: "NEWSLETTER", templateId, templateVersion: version, segment: JSON.stringify(segment), status: "SCHEDULED", scheduledAt: new Date(Date.now() - 1000), createdById: staffA.id, approvedById: staffB.id } });
  }
  test("only people who said yes; each once; unsubscribe link and one-click header; never sent twice", async () => {
    const tpl = await approvedTemplate();
    const c = await campaign(tpl.id, tpl.version);
    const start = mails.length;
    assert.equal(await mk.runDueCampaigns(), 2, "yes@ and reader@ only");
    const sent = mails.slice(start);
    assert.deepEqual(sent.map(to).sort(), ["reader@example.com", "yes@example.com"]);
    for (const m of sent) {
      assert.match(m.text, /\/unsubscribe\/[0-9a-f]{32}\.[A-Za-z0-9_-]{22}/);
      assert.match(m.headers["List-Unsubscribe"] ?? "", /^<http:\/\/localhost:3999\/api\/unsubscribe\//);
      assert.equal(m.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
      assert.doesNotMatch(m.text, /PAR-MK/, "no patient ID in marketing");
    }
    const after1 = await db.campaign.findUniqueOrThrow({ where: { id: c.id } });
    assert.equal(after1.status, "SENT");
    assert.equal(after1.audienceCount, 2);
    const msg = await db.commMessage.findUniqueOrThrow({ where: { id: after1.messageId! }, include: { recipients: true } });
    assert.equal(msg.kind, "CAMPAIGN");
    assert.ok(msg.recipients.every((r) => !r.toMasked.includes("yes@") && r.toMasked.includes("*")), "addresses masked in records");
    assert.equal(await mk.runDueCampaigns(), 0, "a sent campaign is not picked up again");
  });
  test("unsubscribe link: suppressed for the next campaign, consent recorded as withdrawn", async () => {
    const t = mk.unsubscribeToken("yes@example.com");
    const hash = mk.readUnsubscribeToken(t)!;
    await mk.unsubscribe(hash, "LINK");
    const p = await db.patient.findFirstOrThrow({ where: { email: "yes@example.com" } });
    const last = await db.consent.findFirstOrThrow({ where: { patientId: p.id, type: "MARKETING" }, orderBy: { createdAt: "desc" } });
    assert.equal(last.granted, false);
    assert.equal(last.source, "UNSUBSCRIBE");
    const tpl = await db.messageTemplate.findFirstOrThrow({ where: { key: "monthly_newsletter" } });
    await campaign(tpl.id, tpl.version);
    const start = mails.length;
    await mk.runDueCampaigns();
    assert.deepEqual(mails.slice(start).map(to), ["reader@example.com"]);
  });
  test("suppressed while the campaign is sending: skipped at the moment of sending", async () => {
    const other = await patient("second@example.com", null);
    await mk.setPatientMarketing(other.u.id, true, "ACCOUNT");
    const tpl = await db.messageTemplate.findFirstOrThrow({ where: { key: "monthly_newsletter" } });
    const c = await campaign(tpl.id, tpl.version);
    // While the first email of this campaign is being accepted, the other person's address is suppressed (the fake
    // provider waits for this before replying, so the order is certain).
    const start = mails.length;
    hook = (m) => {
      if (!m.idempotencyKey.startsWith(`cmp-${c.id}`)) return;
      hook = null;
      const otherEmail = to(m) === "reader@example.com" ? "second@example.com" : "reader@example.com";
      return db.marketingSuppression.create({ data: { emailHash: emailHash(otherEmail), reason: "BOUNCED" } });
    };
    await mk.runDueCampaigns();
    assert.equal(mails.length - start, 1, "the second address was suppressed before its turn");
    const msg = await db.commMessage.findFirstOrThrow({ where: { campaignId: c.id }, include: { recipients: true } });
    assert.deepEqual(msg.recipients.map((r) => r.status).sort(), ["SENT", "SKIPPED"]);
    assert.equal(msg.recipients.find((r) => r.status === "SKIPPED")?.skipReason, "SUPPRESSED");
    assert.equal(msg.status, "SENT");
  });
  test("nobody left to send to: cancelled with a reason, not reported as sent", async () => {
    const tpl = await db.messageTemplate.findFirstOrThrow({ where: { key: "monthly_newsletter" } });
    const c = await campaign(tpl.id, tpl.version, { source: "NEWSLETTER", locale: "pa" });
    await mk.runDueCampaigns();
    const after2 = await db.campaign.findUniqueOrThrow({ where: { id: c.id } });
    assert.equal(after2.status, "CANCELLED");
    assert.equal(after2.reviewNote, "auto:noAudience");
    assert.equal(await db.commMessage.count({ where: { campaignId: c.id } }), 0);
  });
  test("the general message queue never sends or cancels a campaign's emails", async () => {
    const m = await db.commMessage.create({ data: { ref: "MSG-CMPTEST", kind: "CAMPAIGN", purpose: "MARKETING", category: "MARKETING", channel: "EMAIL", status: "SENDING", subject: "S", body: "B", createdById: staffA.id, queuedAt: new Date(),
      recipients: { create: [{ toMasked: "t***@example.com", toHash: emailHash("queue@example.com"), status: "QUEUED" }] } } });
    const start = mails.length;
    await comms.processCommQueue();
    assert.equal(mails.length - start, 0);
    assert.equal((await db.commRecipient.findFirstOrThrow({ where: { messageId: m.id } })).status, "QUEUED");
    assert.equal(await comms.cancelMessage(m.id, staffB.id), false, "stopped from the campaign page only");
  });
  test("template changed after approval: the campaign is cancelled, nothing sent", async () => {
    const tpl = await db.messageTemplate.findFirstOrThrow({ where: { key: "monthly_newsletter" } });
    const c = await campaign(tpl.id, tpl.version);
    await db.messageTemplate.update({ where: { id: tpl.id }, data: { version: tpl.version + 1, status: "DRAFT" } });
    const start = mails.length;
    await mk.runDueCampaigns();
    assert.equal(mails.length - start, 0);
    assert.equal((await db.campaign.findUniqueOrThrow({ where: { id: c.id } })).status, "CANCELLED");
  });
});
