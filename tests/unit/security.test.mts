// Security audit 2026-12-12: per-IP limiter and how it finds the visitor's address, who may create or reset which
// staff role, WEBP metadata removal, and refusal of shortened encryption tags.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, { HEALTH_DATA_KEY: "a".repeat(64), AUTH_SECRET: "test-secret-0123456789abcdef0123456789abcdef" });

const rl = await import("../../src/lib/rate-limit.ts");
const { canManageRole, ROLE_PERMISSIONS } = await import("../../src/lib/rbac.ts");
const { stripImageMetadata } = await import("../../src/lib/files.ts");
const { sealText, openText } = await import("../../src/lib/secure-data.ts");

const headers = (h: Record<string, string>) => ({ get: (n: string) => h[n.toLowerCase()] ?? null });

describe("client IP", () => {
  test("nginx's X-Real-IP wins; a visitor's own X-Forwarded-For first entry is ignored", () => {
    assert.equal(rl.clientIpFrom(headers({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4, 203.0.113.9" })), "203.0.113.9");
    assert.equal(rl.clientIpFrom(headers({ "x-forwarded-for": "6.6.6.6, 198.51.100.7" })), "198.51.100.7", "only nginx's appended last hop is used");
    assert.equal(rl.clientIpFrom(headers({})), "local");
  });
});

describe("rate limiter", () => {
  test("allows up to the limit, then asks to wait, then resets after the window", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 3; i++) assert.equal(rl.hit("t1", "ip-a", 3, 60_000, t0 + i), 0);
    const wait = rl.hit("t1", "ip-a", 3, 60_000, t0 + 10);
    assert.ok(wait > 0 && wait <= 60, `wait ${wait}s`);
    assert.equal(rl.hit("t1", "ip-b", 3, 60_000, t0 + 10), 0, "other visitors are not affected");
    assert.equal(rl.hit("t2", "ip-a", 3, 60_000, t0 + 10), 0, "each form has its own bucket");
    assert.equal(rl.hit("t1", "ip-a", 3, 60_000, t0 + 60_001), 0, "a new window starts");
  });
  test("the test multiplier only ever loosens, within bounds", () => {
    const before = process.env.RATE_LIMIT_MULTIPLIER;
    process.env.RATE_LIMIT_MULTIPLIER = "0.1"; assert.equal(rl.limitMultiplier(), 1);
    process.env.RATE_LIMIT_MULTIPLIER = "abc"; assert.equal(rl.limitMultiplier(), 1);
    process.env.RATE_LIMIT_MULTIPLIER = "99999"; assert.equal(rl.limitMultiplier(), 1000);
    if (before === undefined) delete process.env.RATE_LIMIT_MULTIPLIER; else process.env.RATE_LIMIT_MULTIPLIER = before;
  });
});

describe("who may create or reset which staff role", () => {
  test("a Clinic Admin cannot create roles holding permissions it lacks", () => {
    assert.equal(canManageRole("DOCTOR_ADMIN", "ENQUIRY_COORDINATOR"), false, "private enquiry identities stay out of reach");
    assert.equal(canManageRole("DOCTOR_ADMIN", "SUPER_ADMIN"), false);
    assert.equal(canManageRole("DOCTOR_ADMIN", "RECEPTIONIST"), true);
    assert.equal(canManageRole("DOCTOR_ADMIN", "STORE_MANAGER"), true);
  });
  test("a Super Admin can manage every staff role; nobody manages patients here", () => {
    for (const r of Object.keys(ROLE_PERMISSIONS)) {
      assert.equal(canManageRole("SUPER_ADMIN", r as never), r !== "PATIENT", r);
    }
    assert.equal(canManageRole("RECEPTIONIST", "PATIENT"), false);
    assert.equal(canManageRole(null, "RECEPTIONIST"), false);
  });
});

describe("WEBP metadata", () => {
  const chunk = (type: string, data: Buffer) => {
    const h = Buffer.alloc(8); h.write(type, 0, "latin1"); h.writeUInt32LE(data.length, 4);
    return Buffer.concat([h, data, data.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0)]);
  };
  test("EXIF and XMP chunks are removed, their flags cleared and the RIFF size fixed", () => {
    const vp8x = Buffer.alloc(10); vp8x[0] = 0x08 | 0x04 | 0x10; // EXIF + XMP + alpha flags
    const body = Buffer.concat([chunk("VP8X", vp8x), chunk("VP8L", Buffer.from([1, 2, 3, 4, 5])), chunk("EXIF", Buffer.from("GPS 51.5N 0.1W")), chunk("XMP ", Buffer.from("<x:xmpmeta/>"))]);
    const head = Buffer.alloc(12); head.write("RIFF", 0, "latin1"); head.writeUInt32LE(body.length + 4, 4); head.write("WEBP", 8, "latin1");
    const out = stripImageMetadata(Buffer.concat([head, body]), "image/webp");
    const s = out.toString("latin1");
    assert.ok(!s.includes("EXIF") && !s.includes("GPS") && !s.includes("xmpmeta"), "metadata gone");
    assert.ok(s.includes("VP8L"), "image data kept");
    assert.equal(out.readUInt32LE(4), out.length - 8, "RIFF size matches");
    assert.equal(out[20] & 0x0c, 0, "EXIF/XMP flags cleared");
    assert.equal(out[20] & 0x10, 0x10, "other flags kept");
  });
  test("anything that is not a well-formed WEBP is returned unchanged", () => {
    const junk = Buffer.from("RIFF\x10\x00\x00\x00WEBPVP8 \xff\xff\xff\x7f", "latin1");
    assert.deepEqual(stripImageMetadata(junk, "image/webp"), junk);
  });
});

describe("encrypted health data", () => {
  test("a sealed value opens; a shortened authentication tag is refused", () => {
    const sealed = sealText("42 Example Street");
    assert.equal(openText(sealed), "42 Example Street");
    const [v, iv, tag, data] = sealed.split(":");
    const short = Buffer.from(tag, "base64url").subarray(0, 4).toString("base64url");
    assert.equal(openText([v, iv, short, data].join(":")), null);
  });
});
