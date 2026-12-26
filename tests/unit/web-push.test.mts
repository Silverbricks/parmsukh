// Addendum AD phase 3 (browser push, AD03): the Web Push encryption checked against the published RFC 8291 Appendix A
// test vector, VAPID signatures verified with the public key, and the endpoint allow-list that prevents SSRF.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

const wp = await import("../../src/lib/web-push.ts");
const d = (s: string) => Buffer.from(s, "base64url");

// RFC 8291 Appendix A.
const RFC = {
  plaintext: "V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24",
  asPrivate: "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw",
  uaPublic: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
  salt: "DGv6ra1nlYgDCS1FRnbzlw",
  auth: "BTBZMqHH6r4Tts7J_aSIgg",
  header: "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8",
  ciphertext: "8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ",
};

describe("AD P3 Web Push", () => {
  test("encryption matches the RFC 8291 test vector byte for byte", () => {
    const out = wp.encryptPush(d(RFC.plaintext), { p256dh: RFC.uaPublic, auth: RFC.auth }, { salt: d(RFC.salt), asPrivate: d(RFC.asPrivate) });
    // The body is the 86-octet header followed by the ciphertext (compared as bytes: base64 strings do not simply join).
    assert.deepEqual(out, Buffer.concat([d(RFC.header), d(RFC.ciphertext)]));
  });

  test("random salt and key each time; bad subscription keys are refused", () => {
    const sub = { p256dh: RFC.uaPublic, auth: RFC.auth };
    assert.notEqual(wp.b64u.enc(wp.encryptPush(Buffer.from("x"), sub)), wp.b64u.enc(wp.encryptPush(Buffer.from("x"), sub)));
    assert.throws(() => wp.encryptPush(Buffer.from("x"), { p256dh: "AAAA", auth: RFC.auth }));
    assert.throws(() => wp.encryptPush(Buffer.from("x"), { p256dh: RFC.uaPublic, auth: "AAAA" }));
    assert.throws(() => wp.encryptPush(Buffer.alloc(5000), sub));
  });

  test("generated VAPID keys are always usable, even when the private key starts with zero bytes", () => {
    // Node drops leading zero bytes from the private key about once in 256 keys; the generator pads them back.
    for (let i = 0; i < 3000; i++) assert.ok(wp.validVapidKeys({ ...wp.generateVapidKeys(), subject: "mailto:test@example.com" }));
  });

  test("VAPID: a valid ES256 token for the push service's origin, verifiable with the public key", () => {
    const keys = { ...wp.generateVapidKeys(), subject: "mailto:test@example.com" };
    assert.ok(wp.validVapidKeys(keys));
    const now = Date.UTC(2026, 11, 23);
    const h = wp.vapidAuthorization("https://fcm.googleapis.com/fcm/send/abc", keys, now);
    const m = h.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
    assert.ok(m);
    assert.equal(m![4], keys.publicKey);
    assert.deepEqual(JSON.parse(d(m![2]).toString()), { aud: "https://fcm.googleapis.com", exp: now / 1000 + 43200, sub: "mailto:test@example.com" });
    const pub = d(keys.publicKey);
    const key = crypto.createPublicKey({ key: { kty: "EC", crv: "P-256", x: wp.b64u.enc(pub.subarray(1, 33)), y: wp.b64u.enc(pub.subarray(33)) }, format: "jwk" });
    assert.ok(crypto.verify("sha256", Buffer.from(`${m![1]}.${m![2]}`), { key, dsaEncoding: "ieee-p1363" }, d(m![3])));
  });

  test("key checks: a mismatched pair, short keys or a missing subject are not usable", () => {
    const a = wp.generateVapidKeys(), b = wp.generateVapidKeys();
    assert.ok(!wp.validVapidKeys({ publicKey: a.publicKey, privateKey: b.privateKey, subject: "mailto:x@example.com" }));
    assert.ok(!wp.validVapidKeys({ ...a, subject: "x@example.com" }));
    assert.ok(!wp.validVapidKeys({ publicKey: "AAAA", privateKey: a.privateKey, subject: "mailto:x@example.com" }));
  });

  test("only real push services are accepted as endpoints", () => {
    for (const ok of ["https://fcm.googleapis.com/fcm/send/x", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://wns2-par02p.notify.windows.com/w/?token=x", "https://web.push.apple.com/x"]) assert.ok(wp.allowedEndpoint(ok, ""), ok);
    for (const bad of ["http://fcm.googleapis.com/x", "https://fcm.googleapis.com.evil.example/x", "https://127.0.0.1/x", "https://fcm.googleapis.com:8443/x", "https://user@fcm.googleapis.com/x", "javascript:alert(1)", "not a url"]) assert.ok(!wp.allowedEndpoint(bad, ""), bad);
    assert.ok(wp.allowedEndpoint("http://127.0.0.1:2632/push/1", "http://127.0.0.1:2632/push/"));
  });

  test("urgency and device type", () => {
    assert.equal(wp.urgencyOf("CRITICAL"), "high");
    assert.equal(wp.urgencyOf("LOW"), "low");
    assert.equal(wp.urgencyOf("NORMAL"), "normal");
    assert.equal(wp.deviceType("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"), "MOBILE");
    assert.equal(wp.deviceType("Mozilla/5.0 (iPad; CPU OS 17_0)"), "TABLET");
    assert.equal(wp.deviceType("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "DESKTOP");
  });
});

// 24 Dec 2026 audit: a push can only ever open a page on this site, whatever address it carries.
describe("service worker: push clicks stay on this site", async () => {
  const { readFileSync } = await import("node:fs");
  const vm = await import("node:vm");
  const src = readFileSync("public/sw.js", "utf8").match(/function sameSite[\s\S]*?\n}\n/)![0];
  const box: { self: { location: { origin: string } }; sameSite?: (v: unknown) => string } = { self: { location: { origin: "https://www.parmsukh.com" } } };
  vm.runInNewContext(`${src}; this.sameSite = sameSite;`, Object.assign(box, { URL }));
  const same = box.sameSite!;
  test("pages on this site are kept", () => {
    assert.equal(same("/account/notifications"), "/account/notifications");
    assert.equal(same("/a?b=1#c"), "/a?b=1#c");
  });
  test("anything that would leave the site is refused", () => {
    for (const v of ["//evil.example", "/\\evil.example", "https://evil.example/", "javascript:alert(1)", "", 5, null]) assert.equal(same(v), "", String(v));
  });
});
