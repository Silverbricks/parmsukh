// Sexual Health & Reproductive Wellness (owner SRS v1.0, 20 Dec 2026): the condition catalogue and the page template.
import { test } from "node:test";
import assert from "node:assert/strict";
const { SH_PAGES, SH_CATEGORIES, SRS_CONDITION_NAMES, pageForName } = await import("../../prisma/knowledge/sexual-catalogue.ts");
const { SH_HEADINGS, shTemplateProblems } = await import("../../src/lib/sexual-health.ts");

test("every condition the SRS names leads to exactly one page (one master record per condition)", () => {
  assert.equal(SRS_CONDITION_NAMES.length, 171);
  const wrong = SRS_CONDITION_NAMES.map((n) => [n, pageForName(n).map((x) => x.slug)] as const).filter(([, s]) => s.length !== 1);
  assert.deepEqual(wrong, []);
});

test("no page is listed twice, categories are known and a page never lists its own primary category again", () => {
  const slugs = SH_PAGES.map((x) => x.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const pg of SH_PAGES) {
    assert.ok((SH_CATEGORIES as readonly string[]).includes(pg.primary), pg.slug);
    for (const c of pg.also) assert.ok((SH_CATEGORIES as readonly string[]).includes(c) && c !== pg.primary, `${pg.slug}: ${c}`);
  }
  // Every category has pages, and all twelve STIs of SRS §6 are infection pages.
  for (const c of SH_CATEGORIES) assert.ok(SH_PAGES.some((x) => x.primary === c || x.also.includes(c)), c);
  assert.equal(SH_PAGES.filter((x) => x.sti && x.slug !== "sexually-transmitted-infections").length, 13);
});

test("emergency conditions of SRS 11.3 are flagged", () => {
  for (const s of ["testicular-torsion", "priapism", "paraphimosis", "pelvic-inflammatory-disease", "testicular-pain"]) {
    assert.ok(SH_PAGES.find((x) => x.slug === s)?.emergency, s);
  }
});

const faq = Array.from({ length: 8 }, (_, i) => `### Question ${i + 1}?\n\nAnswer.`).join("\n\n");
const box = "!> This is traditional use; the evidence is limited and it does not replace medical treatment.";
const good = {
  slug: "x", title: "X", summary: "S", seoTitle: "X: symptoms and care", seoDescription: "About X.",
  body: SH_HEADINGS.map((h) => `## ${h}\n\n${h.includes(":") ? box : "Text."}${h === "Frequently asked questions" ? `\n\n${faq}` : ""}`).join("\n\n"),
  references: ["A – WHO, 2024. https://www.who.int/a", "B – NHS, 2023. https://www.nhs.uk/b", "C – CDC, 2022. https://www.cdc.gov/c", "D – NICE, 2021. https://www.nice.org.uk/d"].join("\n"),
};

test("template: a page with the thirteen sections, 8–12 FAQs and four dated https references passes", () => {
  assert.deepEqual(shTemplateProblems(good), []);
});

test("template: missing sections, doses, cure claims, too few references and missing emergency boxes are refused", () => {
  assert.match(shTemplateProblems({ ...good, body: good.body.replace("## Diagnosis", "## Tests") }).join(), /missing sections: Diagnosis/);
  assert.match(shTemplateProblems({ ...good, body: good.body + "\nTake 50 mg daily." }).join(), /dose written out/);
  assert.match(shTemplateProblems({ ...good, body: good.body + "\nHomoeopathy cures this condition." }).join(), /presented as a cure/);
  assert.match(shTemplateProblems({ ...good, references: "A – WHO, 2024. https://www.who.int/a" }).join(), /references: 1/);
  assert.match(shTemplateProblems({ ...good, references: good.references.replace("https://www.nhs.uk/b", "http://www.nhs.uk/b") }).join(), /https link/);
  assert.match(shTemplateProblems(good, { emergency: true }).join(), /E> emergency box/);
  assert.match(shTemplateProblems(good, { sti: true }).join(), /### How it spreads/);
});

test("all 125 catalogue pages are drafted, and every draft meets the template (sections, FAQs, references, safety boxes)", async () => {
  const { loadShContent, shContentProblems } = await import("../../prisma/knowledge/sexual-content.ts");
  const items = await loadShContent();
  const drafted = new Set(items.map((x) => x.article.slug));
  assert.deepEqual(SH_PAGES.map((x) => x.slug).filter((s) => !drafted.has(s)), [], "pages without a draft");
  assert.equal(items.length, SH_PAGES.length);
  assert.deepEqual(shContentProblems(items), {});
});
