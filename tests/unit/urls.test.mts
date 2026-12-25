// URL standardisation (URL SRS): every row of the approved migration sheet, the 27 indexed articles, language
// prefixes, single-hop redirects (no chains, no loops), one canonical address per page, sitemap and robots rules.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const U = await import("../../src/lib/url-map.ts");
const R = await import("../../src/lib/url-migration-rows.ts");
const S = await import("../../src/lib/knowledge-systems.ts");
const RD = await import("../../src/lib/redirects.ts");
const I18N = await import("../../src/i18n/config.ts");
// Sexual Health pages are looked up in the database at run time; one moved page stands in for them here.
const ctx = { mensLifestyle: new Set([R.MENS_LIFESTYLE_EXAMPLE]), sexualHealth: new Map([["erectile-dysfunction", "/sexual-health/mens-health/erectile-dysfunction"]]) };
const target = (url: string) => { const [p, q] = url.split("?"); return U.legacyTarget(p, q ? `?${q}` : "", ctx); };

/** Does a route serve this path? Static folders first, then a dynamic [param] folder at each level. */
function routeExists(href: string) {
  const parts = href.split(/[?#]/)[0].replace(/^\//, "").split("/").filter(Boolean);
  const walk = (dir: string, i: number): boolean => {
    if (i === parts.length) return fs.existsSync(path.join(dir, "page.tsx"));
    if (fs.existsSync(path.join(dir, parts[i])) && walk(path.join(dir, parts[i]), i + 1)) return true;
    const dyn = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => /^\[[^.]+\]$/.test(d)) : [];
    return dyn.some((d) => walk(path.join(dir, d), i + 1));
  };
  // Route groups such as (public) and (auth) do not appear in the address, so each one is a place a route can live.
  const groups = fs.readdirSync(path.resolve("src/app")).filter((d) => /^\(.+\)$/.test(d)).map((d) => path.resolve("src/app", d));
  return groups.some((g) => walk(g, 0)) || walk(path.resolve("src/app"), 0);
}

describe("approved migration sheet", () => {
  test("every row 1–89 has at least one checked example (row 87 is checked as language prefixes)", () => {
    const rows = new Set(R.MIGRATION_ROWS.map((r) => r.row));
    for (let n = 1; n <= 89; n++) if (n !== 87) assert.ok(rows.has(n), `row ${n}`);
  });
  for (const r of R.MIGRATION_ROWS) {
    test(`row ${r.row}: ${r.from} → ${r.to ?? "(kept)"}`, () => assert.equal(target(r.from), r.to));
  }
  test("every new address is served by a route, and is itself final (one hop)", () => {
    for (const r of R.MIGRATION_ROWS) {
      const to = r.to ?? r.from;
      if (to.startsWith("/practitioner") && !to.startsWith("/practitioners")) continue; // portal, behind sign-in
      if (r.area === "Anatomy" && !r.to) continue; // reserved for the Anatomy module (next)
      assert.ok(routeExists(to), `no page for ${to}`);
      if (r.to) assert.equal(target(r.to), null, `${r.to} redirects again`);
    }
  });
  test("the anatomy addresses are left free for the Anatomy module", () => {
    for (const p of ["/anatomy", "/anatomy/skeletal-system", "/anatomy/organs/heart"]) assert.equal(target(p), null);
  });
});

describe("the 27 indexed articles", () => {
  test("there are 27, 15 Homoeopathy and 12 Natural Wellness", () => {
    assert.equal(R.INDEXED_ARTICLES.length, 27);
    assert.equal(R.INDEXED_ARTICLES.filter((a) => a.from.startsWith("/knowledge-centre/")).length, 15);
  });
  for (const a of R.INDEXED_ARTICLES) test(`${a.from} → ${a.to}`, () => {
    assert.equal(target(a.from), a.to);
    assert.equal(target(a.to), null);
    assert.ok(routeExists(a.to));
  });
  test("each keeps its slug, so links and search entries map one to one", () => {
    for (const a of R.INDEXED_ARTICLES) assert.equal(a.from.split("/").pop(), a.to.split("/").pop());
  });
});

describe("language versions (row 87)", () => {
  for (const ex of R.LANGUAGE_EXAMPLES) test(`${ex.from} → ${ex.to}`, () => {
    const [full, q] = ex.from.split("?");
    const { locale, path: p } = I18N.splitLocalePath(full);
    assert.ok(locale);
    const to = U.legacyTarget(p, q ? `?${q}` : "", ctx)!;
    const [tp, tq] = to.split("?");
    assert.equal(I18N.localePath(locale!, tp) + (tq ? `?${tq}` : ""), ex.to);
  });
});

describe("redirects stored in the CMS", () => {
  const state = (pairs: [string, string][]) => ({ map: new Map(pairs), ctx });
  test("an old fixed address followed by a CMS redirect is still one hop", () => {
    const r = RD.resolveWith(state([["/knowledge/potencies-explained", "/knowledge/homoeopathic-potencies"]]), "/knowledge-centre/potencies-explained", "");
    assert.deepEqual(r, { to: "/knowledge/homoeopathic-potencies", used: ["/knowledge/potencies-explained"] });
  });
  test("chains are followed to the end", () => {
    const r = RD.resolveWith(state([["/a", "/b"], ["/b", "/c"], ["/c", "/d"]]), "/a", "?x=1");
    assert.equal(r?.to, "/d?x=1");
  });
  test("a loop stops instead of spinning", () => {
    const r = RD.resolveWith(state([["/a", "/b"], ["/b", "/a"]]), "/a", "");
    assert.ok(r === null || r.to === "/b"); // ends without spinning; admins cannot save a loop (see saveRedirect)
  });
  test("an address with no redirect is served as it is", () => {
    assert.equal(RD.resolveWith(state([]), "/knowledge/potencies-explained", ""), null);
    assert.equal(RD.resolveWith(state([]), "/", ""), null);
  });
  test("redirect paths an admin may type", () => {
    for (const ok of ["/old-page", "/knowledge/x-y", "/a/b/c"]) assert.ok(U.validRedirectPath(ok), ok);
    for (const bad of ["old", "https://evil.example/x", "//evil.example", "/a?b=1", "/a#b", "/a/../b", "/a b"]) assert.ok(!U.validRedirectPath(bad), bad);
  });
});

describe("one canonical address per page", () => {
  test("article addresses never collide across systems or with fixed pages", () => {
    const fixed = new Set(["homoeopathy", "medicine-label-guide", "evidence-guide", "health-library", "articles", "physiotherapy-conditions", "exercise-library", "exercises"]);
    for (const f of fixed) assert.ok(S.RESERVED_SLUGS.has(f), f);
    // Each system's article goes to exactly one place.
    assert.equal(S.knowledgeHref("HOMOEOPATHY", "x"), "/knowledge/x");
    assert.equal(S.knowledgeHref("WELLNESS", "x"), "/knowledge/x");
    assert.equal(S.knowledgeHref("LIFESTYLE", "x", "sleep"), "/knowledge/x");
    assert.equal(S.knowledgeHref("PHYSIOTHERAPY", "x", "posture"), "/knowledge/x");
    assert.equal(S.knowledgeHref("PHYSIOTHERAPY", "x", "exercises"), "/knowledge/exercises/x");
    assert.equal(S.knowledgeHref("MENS_HEALTH", "x", "", "mh-sexual"), "/health-library/x");
    assert.equal(S.knowledgeHref("MENS_HEALTH", "x", "", "mh-lifestyle"), "/knowledge/x");
    assert.equal(S.knowledgeHref("SEXUAL_HEALTH", "x", "", "sh-womens-health"), "/sexual-health/womens-health/x");
  });
  test("no canonical address is also an old address", async () => {
    const pub = (await import("../../src/lib/public-pages.ts")).PUBLIC_FIXED_PATHS;
    for (const p of pub) assert.equal(target(p), null, p);
  });
  test("internal links written in CMS content are shown at their canonical address", () => {
    assert.equal(U.canonicalLink("/knowledge-centre/potencies-explained#dose"), "/knowledge/potencies-explained#dose");
    assert.equal(U.canonicalLink("/knowledge/potencies-explained"), "/knowledge/potencies-explained");
    assert.equal(U.canonicalLink("https://www.who.int/x"), "https://www.who.int/x");
  });
});

describe("sitemap and robots", async () => {
  const { PUBLIC_FIXED_PATHS } = await import("../../src/lib/public-pages.ts");
  test("every fixed sitemap page exists, appears once and is not an old address", () => {
    assert.equal(new Set(PUBLIC_FIXED_PATHS).size, PUBLIC_FIXED_PATHS.length);
    for (const p of PUBLIC_FIXED_PATHS) { assert.ok(routeExists(p), p); assert.equal(target(p), null, p); }
  });
  test("private, search and old addresses are never listed", () => {
    for (const p of PUBLIC_FIXED_PATHS) assert.ok(!/^\/(account|admin|practitioner\/|cart|checkout|search|orders\/track|login|register)/.test(p), p);
  });
  test("robots.txt blocks the account area at its new address and points at the sitemap", () => {
    const src = fs.readFileSync(path.resolve("src/app/robots.ts"), "utf8");
    for (const p of ["/admin", "/account", "/practitioner/", "/api/", "/cart", "/checkout", "/orders/track", "/search"]) assert.ok(src.includes(`"${p}"`), p);
    assert.ok(!src.includes('"/dashboard"'));
    assert.ok(src.includes("sitemap.xml"));
  });
  test("middleware answers old addresses with a 301 and runs on Node.js (CMS redirects)", () => {
    const src = fs.readFileSync(path.resolve("src/middleware.ts"), "utf8");
    assert.ok(src.includes("NextResponse.redirect(to, 301)"));
    assert.ok(src.includes('runtime: "nodejs"'));
    assert.ok(!src.includes("308"));
  });
});

describe("old route folders are gone (no duplicate pages)", () => {
  for (const old of ["knowledge-centre", "library", "lifestyle-guidance", "physiotherapy", "mens-health", "homoeopathy", "ayurveda", "store", "equipment", "book", "ask", "guidance", "faqs", "track-order", "practitioner-signup", "privacy-centre"]) {
    test(old, () => assert.ok(!fs.existsSync(path.resolve(`src/app/(public)/${old}`)), old));
  }
  test("dashboard", () => assert.ok(!fs.existsSync(path.resolve("src/app/dashboard"))));
});

test("old Men's Health lifestyle addresses still go to /knowledge; /conditions pages move to the health library (owner, 23 Dec 2026)", () => {
  assert.equal(target(`/mens-health/${R.MENS_LIFESTYLE_EXAMPLE}`), `/knowledge/${R.MENS_LIFESTYLE_EXAMPLE}`);
  assert.equal(target("/mens-health/erectile-dysfunction"), "/sexual-health/mens-health/erectile-dysfunction");
  assert.equal(target("/conditions/erectile-dysfunction"), "/sexual-health/mens-health/erectile-dysfunction");
  // Owner decision 23 Dec 2026: the condition library now lives at /health-library; every /conditions address answers with a 301.
  assert.equal(target("/conditions/back-pain"), "/health-library/back-pain");
  assert.equal(target("/conditions"), "/health-library");
  assert.equal(target("/conditions/category/digestive-health"), "/health-library/digestive-health");
  assert.equal(target("/conditions/category/mens-health"), "/sexual-health/mens-health");
  // The new addresses are canonical: they are never redirected again.
  for (const p of ["/health-library", "/health-library/back-pain", "/health-library/digestive-health"]) assert.equal(target(p), null, p);
});
