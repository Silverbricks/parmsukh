import { test } from "node:test";
import assert from "node:assert/strict";
// Email health (owner, 29 Dec 2026): email must never stay silently broken while patients try to register or sign in.
const { classifyEmailHealth } = await import("../../src/lib/email-health-rules.ts");

const t0 = new Date("2026-12-29T05:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);
const sent = (min: number) => ({ status: "SENT", error: "", createdAt: at(min) });
const failed = (min: number, error: string) => ({ status: "FAILED", error, createdAt: at(min) });
const KEY_401 = "Resend 401 validation_error: API key is invalid";

test("not configured is its own state, whatever the log says", () => {
  assert.deepEqual(classifyEmailHealth(false, [sent(0)], null), { health: "not_configured", reason: "not_configured" });
});

test("a key Resend refuses is failing even before any email was sent (the production case of 29 Dec)", () => {
  assert.equal(classifyEmailHealth(true, [], { at: at(0), rejected: true }).health, "failing");
  assert.equal(classifyEmailHealth(true, [sent(5)], { at: at(0), rejected: true }).reason, "auth");
});

test("one email refused for its key or sender is enough; one refused for another reason is not", () => {
  assert.deepEqual(classifyEmailHealth(true, [failed(0, KEY_401)], null), { health: "failing", reason: "auth" });
  assert.deepEqual(classifyEmailHealth(true, [failed(0, "Resend 403 validation_error: The parmsukh.com domain is not verified.")], null), { health: "failing", reason: "sender" });
  assert.deepEqual(classifyEmailHealth(true, [failed(0, "Resend not configured")], null), { health: "failing", reason: "not_configured" });
  assert.equal(classifyEmailHealth(true, [failed(1, "Resend 422 validation_error: Invalid `to` field."), sent(0)], null).health, "ok");
  assert.equal(classifyEmailHealth(true, [failed(1, "Resend unreachable: timed out"), sent(0)], null).health, "ok");
});

test("three failures in a row are failing, whatever the reason; a success in between is not", () => {
  const u = "Resend 500 internal_server_error: Unexpected error";
  // Resend down, busy or erroring: a provider outage (usually temporary), told apart from other repeated failures.
  assert.deepEqual(classifyEmailHealth(true, [failed(3, u), failed(2, u), failed(1, u)], null), { health: "failing", reason: "provider_outage" });
  const busy = [failed(3, "Resend unreachable: timed out"), failed(2, "Resend 429 rate_limit_exceeded: Too many requests"), failed(1, u)];
  assert.deepEqual(classifyEmailHealth(true, busy, null), { health: "failing", reason: "provider_outage" });
  const bad = "Resend 422 validation_error: Invalid `to` field.";
  assert.deepEqual(classifyEmailHealth(true, [failed(3, bad), failed(2, u), failed(1, bad)], null), { health: "failing", reason: "repeated_failures" });
  assert.equal(classifyEmailHealth(true, [failed(3, u), sent(2), failed(1, u)], null).health, "ok");
  assert.equal(classifyEmailHealth(true, [failed(3, u), failed(2, u)], null).health, "ok");
});

test("the newest success clears earlier failures", () => {
  assert.equal(classifyEmailHealth(true, [sent(5), failed(4, KEY_401), failed(3, KEY_401)], { at: at(0), rejected: false }).health, "ok");
  assert.equal(classifyEmailHealth(true, [{ status: "DELIVERED", error: "", createdAt: at(5) }, failed(4, KEY_401)], null).health, "ok");
});

test("a repaired key reads ok after the next key check, without waiting for a patient email; a sender refusal does not", () => {
  const rows = [failed(2, KEY_401), failed(1, KEY_401), failed(0, KEY_401)];
  assert.equal(classifyEmailHealth(true, rows, { at: at(1), rejected: false }).health, "failing"); // checked before the newest failure
  assert.equal(classifyEmailHealth(true, rows, { at: at(10), rejected: false }).health, "ok");
  const sender = [failed(2, "Resend 403 validation_error: The parmsukh.com domain is not verified.")];
  assert.equal(classifyEmailHealth(true, sender, { at: at(10), rejected: false }).health, "failing"); // a sending-only key cannot see domains
});
