// Growth Centre phase 7: Health News. Trusted sources only, its own address, built switched off, kept out of the library.
import { test } from "node:test";
import assert from "node:assert/strict";

const k = await import("../../src/lib/knowledge.ts");
const ks = await import("../../src/lib/knowledge-systems.ts");
const mod = await import("../../src/lib/modules.ts");

test("trusted news sources: WHO, NHS, TGA, CDC, NIH, DOIs and journals, over https, subdomains included", () => {
  for (const u of ["https://www.who.int/news/item/x", "https://www.nhs.uk/conditions/flu/", "https://www.tga.gov.au/news/safety-alerts/x", "https://www.cdc.gov/flu/", "https://pubmed.ncbi.nlm.nih.gov/123/", "https://doi.org/10.1000/xyz", "https://www.thelancet.com/journals/x", "https://www.bmj.com/content/1"]) assert.equal(k.newsSourceOk(u), true, u);
  for (const u of ["http://www.who.int/x", "https://who.int.evil.example/x", "https://notwho.int/x", "https://www.facebook.com/who", "https://example.com/press-release", "https://user:pw@www.nhs.uk/", "https://www.nhs.uk:8443/", "not a url"]) assert.equal(k.newsSourceOk(u), false, u);
});

test("a news item cannot be submitted or published unless every reference links to a trusted source", () => {
  const base = { title: "WHO updates guidance", summary: "What changed.", body: "x".repeat(250) };
  assert.deepEqual(k.articleProblems({ ...base, system: "NEWS", references: "WHO news release, 2026. https://www.who.int/news/item/x" }, { forPublish: true }), []);
  assert.ok(k.articleProblems({ ...base, system: "NEWS", references: "WHO, 2026. https://www.who.int/x\nA blog. https://example.com/post" }, { forPublish: true }).includes("newsSource"));
  assert.ok(k.articleProblems({ ...base, system: "NEWS", references: "Reported without a link" }, { forPublish: true }).includes("newsSource"));
  // Other systems keep their own rules.
  assert.ok(!k.articleProblems({ ...base, system: "BLOG", references: "A blog. https://example.com/post" }, { forPublish: true }).includes("newsSource"));
});

test("news has its own address and stays out of the shared library list", () => {
  assert.equal(ks.knowledgeHref("NEWS", "who-update"), "/news/who-update");
  assert.equal(ks.knowledgeHref("NEWS"), "/news");
  assert.equal(ks.knowledgeCategoryHref("NEWS", "news-research"), "/news?category=news-research");
  assert.ok(!ks.LISTED_SYSTEM_KEYS.includes("NEWS"));
  assert.ok(ks.LISTED_SYSTEM_KEYS.includes("BLOG"));
});

test("the news module starts switched off: guests and members get the notice page, staff can check it", () => {
  const m = mod.moduleByKey("news")!;
  assert.equal(mod.moduleForPath("/news/who-update")?.key, "news");
  const s = mod.defaultState(m);
  assert.equal(s.status, "INACTIVE");
  assert.ok(mod.gate(m, s, "GUEST"));
  assert.ok(mod.gate(m, s, "MEMBER"));
  assert.equal(mod.gate(m, s, "STAFF"), null);
  // Switched on by the owner: open to everyone.
  assert.equal(mod.gate(m, { ...s, status: "ACTIVE" }, "GUEST"), null);
  // Modules without their own default keep the old default (Active).
  assert.equal(mod.defaultState(mod.moduleByKey("blog")).status, "ACTIVE");
});

test("every registered module has a translated name in English, Hindi and Punjabi", async () => {
  const { readFileSync } = await import("node:fs");
  for (const l of ["en", "hi", "pa"]) {
    const names = JSON.parse(readFileSync(new URL(`../../src/locales/${l}/home.json`, import.meta.url), "utf8")).modules ?? {};
    for (const m of mod.MODULES) assert.ok(typeof names[m.key] === "string" && names[m.key].trim(), `${l}: home.modules.${m.key}`);
  }
});
