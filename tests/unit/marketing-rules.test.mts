// Marketing Centre rules (P4, 18 Dec 2026): templates, compliance words, campaign workflow, consent.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import * as r from "../../src/lib/marketing-rules.ts";

describe("templates", () => {
  test("15 email templates, 8 transactional and 7 marketing", () => {
    const v = Object.values(r.TEMPLATE_KEYS);
    assert.equal(v.length, 15);
    assert.equal(v.filter((x) => x === "MARKETING").length, 7);
  });
  test("marketing email must offer unsubscribe and may not use patient IDs", () => {
    const base = { channel: "EMAIL", purpose: "MARKETING", subject: "Monthly news", body: "Hello {{first_name}}" };
    assert.deepEqual(r.templateProblems(base), ["unsubscribe"]);
    assert.deepEqual(r.templateProblems({ ...base, body: "Hi {{first_name}} {{patient_id}} {{unsubscribe_url}}" }), ["variables:patient_id"]);
    assert.deepEqual(r.templateProblems({ ...base, body: "Hi {{first_name}}. Stop: {{unsubscribe_url}}" }), []);
    assert.deepEqual(r.templateProblems({ channel: "EMAIL", purpose: "TRANSACTIONAL", subject: "Order {{order_reference}}", body: "Thanks {{first_name}}" }), []);
  });
  test("links must be https or on this site", () => {
    const t = { channel: "EMAIL", purpose: "TRANSACTIONAL", subject: "Hello", body: "Hello" };
    assert.deepEqual(r.templateProblems({ ...t, ctaUrl: "http://evil.example" }), ["ctaUrl"]);
    assert.deepEqual(r.templateProblems({ ...t, ctaUrl: "javascript:alert(1)" }), ["ctaUrl"]);
    assert.deepEqual(r.templateProblems({ ...t, ctaUrl: "{{website_url}}/shop" }), []);
  });
  test("health claims are flagged for compliance review", () => {
    assert.deepEqual(r.claimWarnings("This herbal tea cures diabetes, guaranteed!").sort(), ["cures", "diabetes", "guaranteed"]);
    assert.deepEqual(r.claimWarnings("Our new herbal tea range is in the shop."), []);
  });
});

describe("campaign workflow", () => {
  const who = { actorId: "b", createdById: "a", canApprove: true, complianceConfirmed: true };
  test("draft → review → approve → schedule", () => {
    assert.deepEqual(r.campaignMove("DRAFT", "submit", who), { to: "IN_REVIEW" });
    assert.deepEqual(r.campaignMove("IN_REVIEW", "approve", who), { to: "APPROVED" });
    assert.deepEqual(r.campaignMove("APPROVED", "schedule", who), { to: "SCHEDULED" });
  });
  test("no self-approval, approval needs the permission and the compliance confirmation", () => {
    assert.deepEqual(r.campaignMove("IN_REVIEW", "approve", { ...who, actorId: "a" }), { error: "ownWork" });
    assert.deepEqual(r.campaignMove("IN_REVIEW", "approve", { ...who, canApprove: false }), { error: "notAllowed" });
    assert.deepEqual(r.campaignMove("IN_REVIEW", "approve", { ...who, complianceConfirmed: false }), { error: "compliance" });
    assert.deepEqual(r.campaignMove("DRAFT", "approve", who), { error: "wrongStatus" });
    assert.deepEqual(r.campaignMove("SENT", "cancel", who), { error: "wrongStatus" });
  });
  test("segments are read strictly", () => {
    assert.deepEqual(r.readSegment({ source: "ALL", locale: "hi", country: "India" }), { source: "ALL", locale: "hi", country: "India" });
    assert.deepEqual(r.readSegment({ source: "PATIENTS", locale: "xx" }), { source: "PATIENTS" });
    assert.equal(r.readSegment({ source: "EVERYONE" }), null);
  });
});

describe("consent", () => {
  const d = (s: string) => new Date(s);
  test("only a current yes counts; unsubscribe and suppression always win", () => {
    assert.equal(r.mayMarket({ consentAt: d("2026-12-01"), unsubscribedAt: null }, false), true);
    assert.equal(r.mayMarket({ consentAt: null, unsubscribedAt: null }, false), false, "registering is not consent");
    assert.equal(r.mayMarket({ consentAt: d("2026-12-01"), unsubscribedAt: d("2026-12-05") }, false), false);
    assert.equal(r.mayMarket({ consentAt: d("2026-12-06"), unsubscribedAt: d("2026-12-05") }, false), true, "a new yes after unsubscribing");
    assert.equal(r.mayMarket({ consentAt: d("2026-12-06"), unsubscribedAt: null }, true), false, "suppressed");
    assert.equal(r.mayMarket({ consentAt: d("2026-12-06"), unsubscribedAt: null, needsConfirmation: true, confirmedAt: null }, false), false, "newsletter sign-up not yet confirmed");
  });
});
