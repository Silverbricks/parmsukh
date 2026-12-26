// Growth Centre phase 1: global site settings and the editable main menu (pure rules).
import { describe, test } from "node:test";
import assert from "node:assert/strict";

const ss = await import("../../src/lib/site-settings-rules.ts");
const mr = await import("../../src/lib/menu-rules.ts");
const nav = await import("../../src/lib/navigation.ts");

const form = (o: Record<string, string>) => (n: string) => (n in o ? o[n] : null);

describe("site settings", () => {
  test("social links must be https on the network's own site", () => {
    assert.equal(ss.socialUrlOk("facebook", "https://www.facebook.com/parmsukh"), true);
    assert.equal(ss.socialUrlOk("facebook", "http://www.facebook.com/parmsukh"), false);
    assert.equal(ss.socialUrlOk("facebook", "https://facebook.com.evil.example/parmsukh"), false);
    assert.equal(ss.socialUrlOk("instagram", "https://www.facebook.com/parmsukh"), false);
    assert.equal(ss.socialUrlOk("x", "https://twitter.com/parmsukh"), true);
    assert.equal(ss.socialUrlOk("whatsapp", "https://wa.me/919800000000"), true);
    assert.equal(ss.socialUrlOk("youtube", "https://user:pw@youtube.com/x"), false);
    assert.equal(ss.socialUrlOk("youtube", "javascript:alert(1)"), false);
  });

  test("the form: problems stop the save; good values are kept", () => {
    const bad = ss.settingsFromForm(form({ social_facebook: "https://evil.example/x", footer_en: "x".repeat(ss.FOOTER_TEXT_MAX + 1) }));
    assert.deepEqual(bad.problems.map((p) => p.code).sort(), ["social", "tooLong"]);
    const good = ss.settingsFromForm(form({ logo: "clabc12345", social_instagram: " https://instagram.com/parmsukh ", footer_en: "Natural care.", seo_hi: "विवरण" }));
    assert.equal(good.problems.length, 0);
    assert.equal(good.settings.logo, "clabc12345");
    assert.equal(good.settings.social.instagram, "https://instagram.com/parmsukh");
    assert.equal(good.settings.social.facebook, "");
    assert.equal(good.settings.footerText.en, "Natural care.");
    assert.equal(good.settings.seoDescription.hi, "विवरण");
    assert.equal(ss.settingsFromForm(form({ logo: "../../etc" })).settings.logo, null);
  });

  test("stored values are re-checked when read; damaged JSON gives the defaults", () => {
    assert.deepEqual(ss.parseSiteSettings("not json"), ss.DEFAULT_SITE_SETTINGS);
    const p = ss.parseSiteSettings(JSON.stringify({ logo: "<script>", social: { facebook: "https://evil.example", linkedin: "https://www.linkedin.com/company/x" }, footerText: { en: "a\u0007b" } }));
    assert.equal(p.logo, null);
    assert.equal(p.social.facebook, "");
    assert.equal(p.social.linkedin, "https://www.linkedin.com/company/x");
    assert.equal(p.footerText.en, "ab");
  });

  test("language fallback and social list order", () => {
    assert.equal(ss.pickLang({ en: "Hello", hi: "", pa: "ਸਤ" }, "hi"), "Hello");
    assert.equal(ss.pickLang({ en: "Hello", hi: "", pa: "ਸਤ" }, "pa"), "ਸਤ");
    assert.equal(ss.pickLang({ en: "Hello", hi: "x", pa: "" }, "fr"), "Hello");
    const s = { ...ss.DEFAULT_SITE_SETTINGS, social: { ...ss.DEFAULT_SITE_SETTINGS.social, youtube: "https://youtube.com/@p", facebook: "https://facebook.com/p" } };
    assert.deepEqual(ss.socialLinks(s).map((x) => x.network), ["facebook", "youtube"]);
  });
});

describe("menu overrides", () => {
  const base = nav.navFor(() => true);

  test("every menu item and group has a unique id", () => {
    const items = base.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => i.id)));
    assert.equal(new Set(items).size, items.length);
    assert.ok(items.every((i) => typeof i === "string" && i.includes("|")));
    const groups = base.flatMap((s) => s.groups.map((g) => g.id));
    assert.equal(new Set(groups).size, groups.length);
  });

  test("no overrides leaves the menu exactly as it is", () => {
    assert.deepEqual(mr.applyMenu(base, mr.EMPTY_MENU, "en"), base);
  });

  test("hide, rename per language, reorder, and section order (Home stays first)", () => {
    const about = base.find((s) => s.key === "about")!;
    const contact = about.groups[0].items.find((i) => i.href === "/contact")!;
    const approach = about.groups[0].items.find((i) => i.href === "/about/our-approach")!;
    const ov = { ...mr.EMPTY_MENU, hidden: [approach.id!], labels: { [contact.id!]: { en: "Get in touch", hi: "", pa: "ਸੰਪਰਕ" } }, order: { [contact.id!]: -5 }, sections: ["about", "shop"] };
    const en = mr.applyMenu(base, ov, "en");
    assert.deepEqual(en.slice(0, 3).map((s) => s.key), ["home", "about", "shop"]);
    const g = en.find((s) => s.key === "about")!.groups[0];
    assert.equal(g.items[0].label, "Get in touch");
    assert.ok(!g.items.some((i) => i.href === "/about/our-approach"));
    // Hindi has no new wording: the existing (here English base) label stays.
    assert.equal(mr.applyMenu(base, ov, "hi").find((s) => s.key === "about")!.groups[0].items[0].label, "Contact us");
    assert.equal(mr.applyMenu(base, ov, "pa").find((s) => s.key === "about")!.groups[0].items[0].label, "ਸੰਪਰਕ");
  });

  test("added links appear in their group; a section with every link hidden disappears", () => {
    const about = base.find((s) => s.key === "about")!;
    const ov = { ...mr.EMPTY_MENU, extra: [{ id: "a1", section: "about", group: about.groups[0].id!, label: { en: "Our team", hi: "", pa: "" }, href: "/about", icon: "users" as const, order: 1 }] };
    const g = mr.applyMenu(base, ov, "hi").find((s) => s.key === "about")!.groups[0];
    assert.equal(g.items[1].label, "Our team");
    assert.equal(g.items[1].id, "extra|a1");
    const allAbout = about.groups.flatMap((x) => x.items.map((i) => i.id!));
    const gone = mr.applyMenu(base, { ...mr.EMPTY_MENU, hidden: allAbout }, "en");
    assert.ok(!gone.some((s) => s.key === "about"));
    assert.ok(gone.some((s) => s.key === "home"));
  });

  test("only safe addresses on this site", () => {
    for (const ok of ["/about", "/knowledge/articles?x=1", "/a-b_c.d#top"]) assert.equal(mr.localHrefOk(ok), true, ok);
    for (const bad of ["//evil.example", "https://evil.example", "javascript:alert(1)", "about", "/a b", "/a\"b", "/a\\b", "/<x>"]) assert.equal(mr.localHrefOk(bad), false, bad);
  });

  test("stored overrides are cleaned when read", () => {
    const p = mr.parseMenu(JSON.stringify({ hidden: ["a", 3], labels: { x: { en: "<b>Hi</b>" } }, order: { y: 99999, z: "1" }, extra: [{ id: "e", section: "about", group: "about|x", label: { en: "L" }, href: "//evil", icon: "house" }, { id: "f", section: "about", group: "about|x", label: { en: "M" }, href: "/m", icon: "nope" }] }));
    assert.deepEqual(p.hidden, ["a"]);
    assert.equal(p.labels.x.en, "bHi/b");
    assert.deepEqual(p.order, { y: 999 });
    assert.equal(p.extra.length, 1);
    assert.equal(p.extra[0].icon, "file-text");
    assert.deepEqual(mr.parseMenu("{oops"), mr.EMPTY_MENU);
  });

  test("the editor form: unchecked boxes hide, new link is validated", () => {
    const shown: Record<string, string> = {};
    for (const s of base) for (const g of s.groups) for (const i of g.items) shown[`show:${i.id}`] = "on";
    const about = base.find((s) => s.key === "about")!;
    const faq = about.groups[1].items.find((i) => i.href === "/help/faqs")!;
    delete shown[`show:${faq.id}`];
    const r = mr.menuFromForm(form({ ...shown, new_where: about.groups[0].id!, new_href: "/about", new_label_en: "Team", new_icon: "users" }), base, mr.EMPTY_MENU, "n1");
    assert.equal(r.problem, null);
    assert.deepEqual(r.menu.hidden, [faq.id]);
    assert.equal(r.newLink?.href, "/about");
    assert.equal(r.menu.extra.length, 1);
    assert.equal(mr.menuFromForm(form({ ...shown, new_where: about.groups[0].id!, new_href: "https://x.example", new_label_en: "X" }), base, mr.EMPTY_MENU, "n2").problem, "href");
    assert.equal(mr.menuFromForm(form({ ...shown, new_where: "nowhere|x", new_href: "/about", new_label_en: "X" }), base, mr.EMPTY_MENU, "n3").problem, "where");
    assert.equal(mr.menuFromForm(form({ ...shown, new_href: "/about" }), base, mr.EMPTY_MENU, "n4").problem, "label");
    // An added link not ticked "keep" is removed.
    const withExtra = { ...mr.EMPTY_MENU, extra: [{ id: "k1", section: "about", group: about.groups[0].id!, label: { en: "K", hi: "", pa: "" }, href: "/about", icon: "info" as const, order: 0 }] };
    assert.equal(mr.menuFromForm(form(shown), base, withExtra, "n5").menu.extra.length, 0);
    assert.equal(mr.menuFromForm(form({ ...shown, "keep:k1": "on" }), base, withExtra, "n6").menu.extra.length, 1);
  });

  test("the form exactly as the editor first shows it stores no change at all", () => {
    // What the page sends untouched: every box ticked, every standard position, the standard section order.
    const f: Record<string, string> = {};
    base.filter((s) => s.key !== "home").forEach((s, i) => { f[`sec:${s.key}`] = String(i + 1); });
    for (const s of base) for (const g of s.groups) g.items.forEach((i, n) => { f[`show:${i.id}`] = "on"; f[`order:${i.id}`] = String(n * 10); f[`label_en:${i.id}`] = ""; });
    const r = mr.menuFromForm(form(f), base, mr.EMPTY_MENU, "n0");
    assert.deepEqual(r.menu, mr.EMPTY_MENU);
    // Moving one section changes only the section order.
    const moved = mr.menuFromForm(form({ ...f, "sec:about": "0" }), base, mr.EMPTY_MENU, "n1").menu;
    assert.equal(moved.sections[0], "about");
    assert.deepEqual(moved.order, {});
  });

  test("history keeps the newest ten; the stamp changes with the draft", () => {
    let h: ReturnType<typeof mr.parseMenuHistory> = [];
    for (let i = 0; i < 12; i++) h = mr.pushMenuHistory(h, { ...mr.EMPTY_MENU, hidden: [String(i)] }, new Date(2026, 11, 25, 0, i), "Admin");
    assert.equal(h.length, mr.MENU_HISTORY_MAX);
    assert.deepEqual(h[0].menu.hidden, ["11"]);
    assert.deepEqual(mr.parseMenuHistory(JSON.stringify(h)).length, 10);
    assert.notEqual(mr.menuStamp(mr.EMPTY_MENU), mr.menuStamp({ ...mr.EMPTY_MENU, hidden: ["x"] }));
    assert.equal(mr.menuStamp(null), "none");
  });
});
