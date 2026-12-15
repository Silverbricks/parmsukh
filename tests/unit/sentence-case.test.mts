import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
// House style: article titles and SEO titles are in sentence case (owner content check, 15 Dec 2026).
const { sentenceCase } = await import("../../ops/content/sentence-case.ts");

test("sentence case keeps names, acronyms and letters that are not the article 'a'", () => {
  const cases: [string, string][] = [
    ["Vitamin A: What It Does and Food Sources", "Vitamin A: what it does and food sources"],
    ["Heart-Healthy Eating: Foods, Fats and Salt", "Heart-healthy eating: foods, fats and salt"],
    ["Reducing Salt: WHO Advice and Practical Tips", "Reducing salt: WHO advice and practical tips"],
    ["What Is Good Health? A Plain-Language Guide", "What is good health? A plain-language guide"],
    ["Low-Sugar Eating: Cutting Down on Added Sugar", "Low-sugar eating: cutting down on added sugar"],
    ["History of Homoeopathy: Hahnemann to Modern India", "History of homoeopathy: Hahnemann to modern India"],
    ["Vitamin B12 and Folate for Vegetarians", "Vitamin B12 and folate for vegetarians"],
  ];
  for (const [a, b] of cases) assert.equal(sentenceCase(a), b);
});

test("every English seed title and SEO title is already in sentence case", () => {
  const dir = new URL("../../prisma/knowledge/", import.meta.url);
  const bad: string[] = [];
  for (const f of readdirSync(dir).filter((f) => /-en(-[a-z0-9-]+)?\.ts$/.test(f))) {
    const src = readFileSync(new URL(f, dir), "utf8");
    for (const m of src.matchAll(/^\s*(?:seoTitle|title): "((?:[^"\\]|\\.)*)"/gm)) {
      if (sentenceCase(m[1]) !== m[1]) bad.push(`${f}: ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});
