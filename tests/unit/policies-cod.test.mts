// Store policies (owner's wording, published from Admin) and cash on delivery per country (17 Dec 2026).
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";

const { url } = createTestDb("policies");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef" });
const { db } = await import("../../src/lib/db.ts");
const pol = await import("../../src/lib/policies.ts");
const pay = await import("../../src/lib/payment-options.ts");
after(() => db.$disconnect());

describe("cash on delivery per country", () => {
  test("rules: off, limit and no limit", () => {
    assert.deepEqual(pay.codAllows({ enabled: false, maxOrder: 0 }, 100), { ok: false, reason: "off" });
    assert.deepEqual(pay.codAllows({ enabled: true, maxOrder: 0 }, 1_000_000), { ok: true });
    assert.deepEqual(pay.codAllows({ enabled: true, maxOrder: 5000 }, 5000), { ok: true });
    assert.deepEqual(pay.codAllows({ enabled: true, maxOrder: 5000 }, 5001), { ok: false, reason: "overLimit", limit: 5000 });
  });

  test("from the database: on by default, follows the country and its switch", async () => {
    await db.country.create({ data: { code: "IN", name: "India", enabled: true, emergencyNumber: "112", currency: "INR" } });
    assert.deepEqual(await pay.codAvailable(999), { ok: true }, "new column defaults keep COD working");
    await db.country.update({ where: { code: "IN" }, data: { codMaxOrder: 500 } });
    assert.deepEqual(await pay.codAvailable(999), { ok: false, reason: "overLimit", limit: 500 });
    await db.country.update({ where: { code: "IN" }, data: { codEnabled: false } });
    assert.deepEqual(await pay.codAvailable(100), { ok: false, reason: "off" });
    await db.country.update({ where: { code: "IN" }, data: { codEnabled: true, enabled: false } });
    assert.deepEqual(await pay.codAvailable(100), { ok: false, reason: "off" }, "a switched-off country has no COD");
    assert.deepEqual(await pay.codAvailable(100, "ZZ"), { ok: false, reason: "off" }, "unknown country");
  });
});

describe("store policies", () => {
  test("nothing is published until the owner publishes text", async () => {
    assert.deepEqual(await pol.publishedPolicies(), []);
    assert.deepEqual(await pol.savePolicyText("refunds", "   ", true, "Owner"), { ok: false, problem: "emptyPublish" });
    assert.deepEqual(await pol.savePolicyText("refunds", "x".repeat(pol.POLICY_MAX + 1), false, "Owner"), { ok: false, problem: "tooLong" });
    assert.deepEqual(await pol.savePolicyText("refunds", "Draft wording", false, "Owner"), { ok: true, changed: true });
    assert.deepEqual(await pol.publishedPolicies(), [], "a saved draft is not public");
  });

  test("publish, keep earlier versions with who saved them, unpublish", async () => {
    await pol.savePolicyText("shipping", "## Delivery\n\nFirst wording", true, "Owner A");
    assert.deepEqual(await pol.publishedPolicies(), ["shipping"]);
    const p = await pol.getPolicy("shipping");
    assert.equal(p.updatedBy, "Owner A");
    assert.deepEqual(await pol.savePolicyText("shipping", "## Delivery\n\nFirst wording", true, "Owner B"), { ok: true, changed: false }, "saving the same text adds no version");
    await pol.savePolicyText("shipping", "## Delivery\r\n\r\nSecond wording", true, "Owner B");
    const h = await pol.policyHistory("shipping");
    assert.equal(h.length, 1);
    assert.equal(h[0].text, "## Delivery\n\nFirst wording");
    assert.equal(h[0].by, "Owner A");
    assert.equal((await pol.getPolicy("shipping")).text, "## Delivery\n\nSecond wording", "Windows line endings are normalised");
    await pol.savePolicyText("shipping", "## Delivery\n\nSecond wording", false, "Owner B");
    assert.deepEqual(await pol.publishedPolicies(), []);
    for (let i = 0; i < 12; i++) await pol.savePolicyText("shipping", `v${i}`, false, "Owner");
    assert.equal((await pol.policyHistory("shipping")).length, 10, "at most 10 earlier versions are kept");
  });

  test("paragraphs and headings", () => {
    assert.deepEqual(pol.policyBlocks("## Returns\n\nWithin 7 days.\nUnopened only.\n\n\n## Refunds\n\nTo the original payment method."), [
      { type: "h", text: "Returns" }, { type: "p", text: "Within 7 days.\nUnopened only." },
      { type: "h", text: "Refunds" }, { type: "p", text: "To the original payment method." },
    ]);
    assert.equal(pol.isPolicySlug("refunds"), true);
    assert.equal(pol.isPolicySlug("../admin"), false);
  });
});
