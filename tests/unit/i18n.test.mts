// Language engine: every English key exists in Hindi and Punjabi with the same placeholders and tags, written in
// the right script; address helpers; formatting and English fallback.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const { FILE_MESSAGES } = await import("../../src/i18n/messages.ts");
const cfg = await import("../../src/i18n/config.ts");
const fmt = await import("../../src/i18n/format.ts");

const en = FILE_MESSAGES.en;
const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}|<\/?(\w+)>/g)].map((m) => m[0]).sort();
// Text that is the same in every language (brand names, numbers, symbols) need not contain the script.
const neutral = (s: string) => !/[A-Za-z]{3,}/.test(s.replace(/PARMSUKH|ENQ|PAR|GST|MRP|SKU|OTP|PDF|CSV|JSON|URL|UPI|COD|ID|\{\w+\}|<\/?\w+>/g, ""));
const SCRIPT = { hi: /[\u0900-\u097F]/, pa: /[\u0A00-\u0A7F]/ } as const;

describe("translation files", () => {
  test("English has keys", () => assert.ok(Object.keys(en).length > 100));
  for (const l of ["hi", "pa"] as const) {
    const m = FILE_MESSAGES[l];
    test(`${l}: every English key is translated`, () => {
      const missing = Object.keys(en).filter((k) => !(k in m));
      assert.deepEqual(missing, [], `${missing.length} missing, e.g. ${missing.slice(0, 10).join(", ")}`);
    });
    test(`${l}: no keys that English does not have`, () => {
      const extra = Object.keys(m).filter((k) => !(k in en));
      assert.deepEqual(extra, []);
    });
    test(`${l}: same {placeholders} and <tags> as English`, () => {
      const bad = Object.keys(en).filter((k) => k in m && tokens(en[k]).join() !== tokens(m[k]).join());
      assert.deepEqual(bad, []);
    });
    test(`${l}: written in ${cfg.LOCALES[l].script} script, never empty`, () => {
      const bad = Object.entries(m).filter(([k, v]) => !v.trim() || (!SCRIPT[l].test(v) && !(neutral(v) && en[k] && !SCRIPT[l].test(en[k]))));
      assert.deepEqual(bad.map(([k]) => k), []);
    });
  }
  test("no English text left empty", () => assert.deepEqual(Object.entries(en).filter(([, v]) => !v.trim()).map(([k]) => k), []));
});

describe("addresses", () => {
  test("split", () => {
    assert.deepEqual(cfg.splitLocalePath("/hi/conditions/poor-sleep"), { locale: "hi", path: "/conditions/poor-sleep" });
    assert.deepEqual(cfg.splitLocalePath("/pa"), { locale: "pa", path: "/" });
    assert.deepEqual(cfg.splitLocalePath("/en/about"), { locale: null, path: "/en/about" });
    assert.deepEqual(cfg.splitLocalePath("/history"), { locale: null, path: "/history" });
  });
  test("build", () => {
    assert.equal(cfg.localePath("hi", "/about"), "/hi/about");
    assert.equal(cfg.localePath("pa", "/"), "/pa");
    assert.equal(cfg.localePath("en", "/hi/about"), "/about");
    assert.equal(cfg.localePath("pa", "/hi/about"), "/pa/about");
  });
  test("browser language detection", () => {
    assert.equal(cfg.detectLocale(["pa-IN", "en"]), "pa");
    assert.equal(cfg.detectLocale(["hi"]), "hi");
    assert.equal(cfg.detectLocale(["fr-FR", "de"]), null);
  });
});

describe("formatting", () => {
  const t = fmt.makeT({ "a.hello": "Hello {name}", "a.n": "{count} items" });
  test("placeholders", () => assert.equal(t("a.hello", { name: "Asha" }), "Hello Asha"));
  test("missing keys show the key (English is merged in before this point)", () => assert.equal(t("a.missing"), "a.missing"));
  test("labels fall back", () => assert.equal(t.label("labels.x", "Y", "Fallback"), "Fallback"));
  test("rich text", () => assert.deepEqual(fmt.richParts("Read <link>the policy</link> now.", { link: (s) => `[${s}]` }), ["Read ", "[the policy]", " now."]));
});
