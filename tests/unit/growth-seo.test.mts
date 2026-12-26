// Growth Centre phase 2: SEO Centre rules.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const s = await import("../../src/lib/seo-rules.ts");

describe("SEO Centre", () => {
  test("verification codes: bare code or the whole meta tag; nothing that could break the page", () => {
    assert.equal(s.verificationCode('<meta name="google-site-verification" content="abcDEF123_-xyz" />'), "abcDEF123_-xyz");
    assert.equal(s.verificationCode("  ABCDEF0123456789  "), "ABCDEF0123456789");
    assert.equal(s.verificationOk("abcDEF123_-xyz"), true);
    assert.equal(s.verificationOk('abc"><script>'), false);
    assert.equal(s.verificationOk("short"), false);
    assert.deepEqual(s.parseVerification(JSON.stringify({ google: "goodCode1234", bing: "<bad>" })), { google: "goodCode1234", bing: "" });
    assert.deepEqual(s.parseVerification("{oops"), s.EMPTY_VERIFICATION);
  });

  test("page issues: missing and over-long titles and descriptions, and noindex", () => {
    assert.deepEqual(s.seoIssues({ seoTitle: "", seoDescription: "" }), ["noTitle", "noDescription"]);
    assert.deepEqual(s.seoIssues({ seoTitle: "x".repeat(61), seoDescription: "y".repeat(161), noindex: true }), ["titleLong", "descriptionLong", "noindex"]);
    assert.deepEqual(s.seoIssues({ seoTitle: "x".repeat(60), seoDescription: "y".repeat(160) }), []);
    assert.deepEqual(s.seoIssues({ seoTitle: "   ", seoDescription: "ok" }), ["noTitle"]);
  });

  test("internal links: this site only, no fragments, files, admin, mail or phone", () => {
    const html = `<a href="/about">A</a><a href='/hi/contact?x=1#top'>B</a><a href="https://www.parmsukh.com/shop">C</a>
      <a href="https://evil.example/x">D</a><a href="mailto:a@b.c">E</a><a href="tel:123">F</a><a href="#main">G</a>
      <a href="/api/media/abc">H</a><a href="/admin">I</a><a class="x" href="/about">dup</a><a href="javascript:alert(1)">J</a><a href="/q?a=1&amp;b=2">K</a>`;
    assert.deepEqual(s.internalLinks(html, "https://www.parmsukh.com"), ["/about", "/hi/contact?x=1", "/shop", "/q?a=1&b=2"]);
  });

  test("link report: damaged values read as empty; a stale run may be restarted", () => {
    assert.deepEqual(s.parseLinkReport("nope"), s.EMPTY_REPORT);
    const r = s.parseLinkReport(JSON.stringify({ state: "running", startedAt: new Date(0).toISOString(), broken: [{ from: "/a", href: "/b", status: 404 }, null] }));
    assert.equal(r.broken.length, 1);
    assert.equal(s.linkCheckRunning(r, Date.now()), false);
    assert.equal(s.linkCheckRunning({ ...r, startedAt: new Date().toISOString() }, Date.now()), true);
    assert.equal(s.brokenStatus(404), true);
    assert.equal(s.brokenStatus(500), true);
    assert.equal(s.brokenStatus(0), true);
    assert.equal(s.brokenStatus(200), false);
    assert.equal(s.brokenStatus(307), false);
  });
});
