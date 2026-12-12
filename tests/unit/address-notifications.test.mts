// Address and notification rules kept after the Emergency Services removal (2026-12-12): phone/postcode checks used by
// registration and the address form, notification preferences, and the address reference data. Throwaway SQLite database.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createTestDb } from "../helpers/db.mjs";

const { url } = createTestDb("address");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef" });

const { db } = await import("../../src/lib/db.ts");
const address = await import("../../src/lib/address-rules.ts");
const notifications = await import("../../src/lib/notification-rules.ts");
const { notify } = await import("../../src/lib/notify.ts");
const { addressCountries, regionsByCountry } = await import("../../src/lib/address-countries.ts");
const { ensureReferenceData } = await import("../../src/lib/reference-data.ts");
const { seedAddressData, ADDRESS_COUNTRIES } = await import("../../prisma/address-seed.ts");

after(async () => { await db.$disconnect(); });

describe("phone and postcode", () => {
  test("E.164 from the country's dial code, with an override", () => {
    assert.equal(address.toE164("91", "98765 43210"), "+919876543210");
    assert.equal(address.toE164("61", "0412 345 678"), "+61412345678", "leading trunk 0 dropped");
    assert.equal(address.toE164("91", "+44 7700 900123"), "+447700900123");
    assert.equal(address.toE164("1", "0044 7700 900123"), "+447700900123");
    assert.equal(address.toE164("91", "12"), null);
  });
  test("postcodes follow the country's pattern", () => {
    assert.ok(address.postcodeValid("^[1-9][0-9]{5}$", "151001"));
    assert.ok(!address.postcodeValid("^[1-9][0-9]{5}$", "15100"));
    assert.ok(address.postcodeValid("", "SW1A 1AA"));
    assert.ok(!address.postcodeValid("", ""));
  });
});

describe("notification preferences", () => {
  test("locked categories and uncategorised messages are always sent; others follow the member's switches", () => {
    const off = [{ category: "GENERAL", channel: "EMAIL", enabled: false }];
    assert.ok(notifications.allowedToSend(undefined, "EMAIL", off));
    assert.ok(notifications.allowedToSend("SECURITY", "EMAIL", [{ category: "SECURITY", channel: "EMAIL", enabled: false }]));
    assert.ok(!notifications.allowedToSend("GENERAL", "EMAIL", off));
    assert.ok(notifications.allowedToSend("GENERAL", "IN_APP", off), "other channels stay on");
  });
  test("there is no emergency notification category any more", () => {
    assert.ok(!("EMERGENCY" in notifications.NOTIFICATION_CATEGORIES));
  });
});

describe("database", () => {
  test("address reference data: launch countries are listed with their regions, idempotently", async () => {
    await ensureReferenceData();
    await seedAddressData(db);
    await seedAddressData(db);
    const listed = await addressCountries();
    const seeded = ADDRESS_COUNTRIES.filter((c) => listed.some((l) => l.code === c.code));
    assert.ok(seeded.length > 0, "at least one launch country is listed");
    const regions = await regionsByCountry();
    assert.ok((regions.IN ?? []).some((r) => r.code === "IN-PB"), "Punjab is offered for India");
    const before = await db.region.count();
    await seedAddressData(db);
    assert.equal(await db.region.count(), before);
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
