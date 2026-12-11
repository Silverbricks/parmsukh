// Emergency Services SRS v1.1: publishing rules (only verified, approved, unexpired records with an official source),
// location order, region-over-national numbers, phone/postcode checks, notification preferences, and the database
// paths: drafts are never published, approval publishes, the review date expires a record. Throwaway SQLite database.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";

const { url } = createTestDb("emergency");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef" });

const { db } = await import("../../src/lib/db.ts");
const rules = await import("../../src/lib/emergency-rules.ts");
const emergency = await import("../../src/lib/emergency.ts");
const { notify } = await import("../../src/lib/notify.ts");
const { ensureReferenceData } = await import("../../src/lib/reference-data.ts");
const { seedEmergency, EMERGENCY_DRAFTS } = await import("../../prisma/emergency-seed.ts");

after(async () => { await db.$disconnect(); });

const TODAY = "2026-12-11";
const rec = (o: Record<string, unknown> = {}) => ({
  status: "VERIFIED", approvedById: "admin1", lastVerified: "2026-12-01", nextReview: "2027-06-01", sourceUrl: "https://example.gov/112",
  sourceOrg: "Ministry", kind: "SERVICE", number: "112", body: "", regionCode: "", serviceType: "NATIONAL", sort: 0, ...o,
});

describe("publishing rules", () => {
  test("only verified, approved, sourced and unexpired records are published", () => {
    assert.equal(rules.isPublishable(rec(), TODAY), true);
    assert.equal(rules.isPublishable(rec({ status: "DRAFT" }), TODAY), false);
    assert.equal(rules.isPublishable(rec({ approvedById: null }), TODAY), false);
    assert.equal(rules.isPublishable(rec({ lastVerified: null }), TODAY), false);
    assert.equal(rules.isPublishable(rec({ sourceUrl: "http://example.gov" }), TODAY), false);
    assert.equal(rules.isPublishable(rec({ nextReview: "2026-12-10" }), TODAY), false, "review date passed");
  });
  test("a verified record past its review date counts as expired", () => {
    assert.equal(rules.effectiveStatus(rec({ nextReview: "2026-12-10" }), TODAY), "EXPIRED");
    assert.equal(rules.effectiveStatus(rec(), TODAY), "VERIFIED");
  });
  test("approval needs an https source, organisation, past verification date and future review date", () => {
    assert.equal(rules.approvalProblem(rec(), TODAY), null);
    assert.equal(rules.approvalProblem(rec({ sourceUrl: "" }), TODAY), "sourceUrl");
    assert.equal(rules.approvalProblem(rec({ sourceOrg: " " }), TODAY), "sourceOrg");
    assert.equal(rules.approvalProblem(rec({ lastVerified: "2027-01-01" }), TODAY), "lastVerified");
    assert.equal(rules.approvalProblem(rec({ nextReview: TODAY }), TODAY), "nextReview");
    assert.equal(rules.approvalProblem(rec({ number: "call us" }), TODAY), "number");
    assert.equal(rules.approvalProblem(rec({ kind: "INSTRUCTION", number: "", body: "" }), TODAY), "body");
  });
  test("dialable numbers and tel: links", () => {
    assert.ok(rules.dialable("000") && rules.dialable("1800 022 222") && rules.dialable("+44 20 7946 0000"));
    assert.ok(!rules.dialable("") && !rules.dialable("1") && !rules.dialable("call 112"));
    assert.equal(rules.telHref("1800 022 222"), "tel:1800022222");
  });
});

describe("numbers by region", () => {
  test("a region's own number replaces the national one; other regions never leak in", () => {
    const national = rec({ serviceType: "MEDICAL_ADVICE", number: "1800 022 222" });
    const nsw = rec({ serviceType: "MEDICAL_ADVICE", number: "13 11 26", regionCode: "AU-NSW" });
    const vic = rec({ serviceType: "MEDICAL_ADVICE", number: "1300 60 60 24", regionCode: "AU-VIC" });
    const all = [national, nsw, vic, rec({ number: "000" })];
    assert.equal(rules.pickServices(all, "AU-NSW").MEDICAL_ADVICE?.number, "13 11 26");
    assert.equal(rules.pickServices(all, "AU-QLD").MEDICAL_ADVICE?.number, "1800 022 222");
    assert.equal(rules.pickServices(all, "").NATIONAL?.number, "000");
    assert.deepEqual(rules.forRegion(all, "AU-VIC").map((r) => r.number), ["1300 60 60 24", "1800 022 222", "000"]);
  });
});

describe("location", () => {
  test("order: chosen on this device, confirmed, travel, registered; never a default country", () => {
    const registered = { country: "IN", region: "IN-PB" };
    assert.deepEqual(rules.resolveLocation({ today: TODAY }), { country: null, region: "", source: "NONE" });
    assert.equal(rules.resolveLocation({ registered, today: TODAY }).source, "REGISTERED");
    assert.equal(rules.resolveLocation({ registered, travel: { country: "AU", until: "2026-12-20" }, today: TODAY }).country, "AU");
    assert.equal(rules.resolveLocation({ registered, travel: { country: "AU", until: "2026-12-01" }, today: TODAY }).country, "IN", "travel ended");
    assert.equal(rules.resolveLocation({ registered, confirmed: { country: "GB" }, travel: { country: "AU" }, today: TODAY }).country, "GB");
    assert.equal(rules.resolveLocation({ registered, guest: { country: "CA", region: "CA-ON" }, today: TODAY }).region, "CA-ON");
  });
  test("travel mode is on until its end date", () => {
    assert.ok(rules.travelActive({ travelCountry: "AU", travelUntil: null }, TODAY));
    assert.ok(rules.travelActive({ travelCountry: "AU", travelUntil: TODAY }, TODAY));
    assert.ok(!rules.travelActive({ travelCountry: "AU", travelUntil: "2026-12-10" }, TODAY));
    assert.ok(!rules.travelActive(null, TODAY));
  });
  test("a suggestion comes from the time zone or language, only for covered countries", () => {
    const active = ["IN", "AU", "GB", "US", "CA"];
    assert.equal(rules.suggestCountry({ timeZone: "Australia/Perth" }, active), "AU");
    assert.equal(rules.suggestCountry({ acceptLanguage: "fr-CA,fr;q=0.9" }, active), "CA");
    assert.equal(rules.suggestCountry({ timeZone: "Europe/Paris", acceptLanguage: "fr-FR" }, active), null);
  });
});

describe("phone and postcode", () => {
  test("E.164 from the country's dial code, with an override", () => {
    assert.equal(rules.toE164("91", "98765 43210"), "+919876543210");
    assert.equal(rules.toE164("61", "0412 345 678"), "+61412345678", "leading trunk 0 dropped");
    assert.equal(rules.toE164("91", "+44 7700 900123"), "+447700900123");
    assert.equal(rules.toE164("1", "0044 7700 900123"), "+447700900123");
    assert.equal(rules.toE164("91", "12"), null);
  });
  test("postcodes follow the country's pattern", () => {
    assert.ok(rules.postcodeValid("^[1-9][0-9]{5}$", "151001"));
    assert.ok(!rules.postcodeValid("^[1-9][0-9]{5}$", "15100"));
    assert.ok(rules.postcodeValid("", "SW1A 1AA"));
    assert.ok(!rules.postcodeValid("", ""));
  });
  test("distance is computed in km", () => {
    const km = rules.distanceKm({ lat: 30.21, lng: 74.95 }, { lat: 30.9, lng: 75.85 }); // Bathinda → Ludhiana
    assert.ok(km > 100 && km < 130, String(km));
  });
});

describe("notification preferences", () => {
  test("locked categories and uncategorised messages are always sent; others follow the member's switches", () => {
    const off = [{ category: "GENERAL", channel: "EMAIL", enabled: false }];
    assert.ok(rules.allowedToSend(undefined, "EMAIL", off));
    assert.ok(rules.allowedToSend("SECURITY", "EMAIL", [{ category: "SECURITY", channel: "EMAIL", enabled: false }]));
    assert.ok(!rules.allowedToSend("GENERAL", "EMAIL", off));
    assert.ok(rules.allowedToSend("GENERAL", "IN_APP", off), "other channels stay on");
  });
});

describe("database", () => {
  test("seeded numbers are drafts with official sources, and nothing is published until a Super Admin approves", async () => {
    await ensureReferenceData();
    await seedEmergency(db);
    await seedEmergency(db); // idempotent
    const rows = await db.emergencyRecord.findMany();
    assert.equal(rows.length, EMERGENCY_DRAFTS.length);
    assert.ok(rows.every((r) => r.status === "DRAFT" && !r.approvedById && r.sourceUrl.startsWith("https://")));
    const info = await emergency.emergencyInfo("AU", "AU-NSW");
    assert.ok(info, "Australia is covered");
    assert.equal(info!.verified, false);
    assert.deepEqual(Object.keys(info!.services), []);
    assert.deepEqual(await emergency.verifiedNationalNumbers(), {});
  });

  test("approval publishes; the review date passing expires the record and logs it", async () => {
    const au = await db.emergencyRecord.findFirstOrThrow({ where: { countryCode: "AU", kind: "SERVICE", serviceType: "NATIONAL" } });
    await db.emergencyRecord.update({ where: { id: au.id }, data: { status: "VERIFIED", approvedById: "admin1", approvedBy: "Super Admin", approvedAt: new Date(), lastVerified: "2026-12-01", nextReview: "2099-01-01" } });
    const info = await emergency.emergencyInfo("AU", "");
    assert.equal(info!.verified, true);
    assert.equal(info!.services.NATIONAL?.number, au.number);
    assert.equal((await emergency.verifiedNationalNumbers()).AU, au.number);
    assert.equal((await emergency.verifiedNationalNumbers()).IN, undefined, "India is still a draft: never borrowed");

    await db.emergencyRecord.update({ where: { id: au.id }, data: { nextReview: "2020-01-01" } });
    assert.equal(await emergency.sweepExpired(), 1);
    assert.equal((await db.emergencyRecord.findUniqueOrThrow({ where: { id: au.id } })).status, "EXPIRED");
    assert.equal(await db.auditLog.count({ where: { action: "EMERGENCY_RECORD_EXPIRED", entityId: au.id } }), 1);
    assert.equal((await emergency.emergencyInfo("AU", ""))!.verified, false);
  });

  test("notify() honours the member's switches through the one outbox", async () => {
    const u = await db.user.create({ data: { name: "Pref Test", email: "pref@example.com", role: "PATIENT", passwordHash: "x" } });
    await db.notificationPreference.create({ data: { userId: u.id, category: "GENERAL", channel: "IN_APP", enabled: false } });
    await notify({ channel: "IN_APP", userId: u.id, subject: "News", message: "Hello", category: "GENERAL" });
    await notify({ channel: "IN_APP", userId: u.id, subject: "Account", message: "Changed", category: "ACCOUNT" });
    await notify({ channel: "IN_APP", userId: u.id, subject: "Appointment", message: "Booked", category: "APPOINTMENTS" });
    const rows = await db.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: "asc" } });
    assert.deepEqual(rows.map((r) => [r.subject, r.category]), [["Account", "ACCOUNT"], ["Appointment", "APPOINTMENTS"]]);
  });
});
