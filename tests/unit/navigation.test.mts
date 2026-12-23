// Header menu settings: every link points at an existing page, every icon is mapped, country switches hide items,
// and nothing out of scope (prescriptions, general medicine, diagnosis) is linked.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const nav = await import("../../src/lib/navigation.ts");
const iconSrc = fs.readFileSync(path.resolve("src/components/nav-icon.tsx"), "utf8");
const all = nav.NAV_SECTIONS.flatMap((s) => [{ href: s.href, icon: s.icon, label: s.label }, ...s.groups.flatMap((g) => g.items)]);

/** Does a route serve this address? Static folders first, then a dynamic [param] folder at each level. */
function pageExists(href: string) {
  const parts = href.split(/[?#]/)[0].replace(/^\//, "").split("/").filter(Boolean);
  const walk = (dir: string, i: number): boolean => {
    if (i === parts.length) return fs.existsSync(path.join(dir, "page.tsx"));
    if (fs.existsSync(path.join(dir, parts[i])) && walk(path.join(dir, parts[i]), i + 1)) return true;
    const dyn = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => /^\[[^.]+\]$/.test(d)) : [];
    return dyn.some((d) => walk(path.join(dir, d), i + 1));
  };
  return walk(path.resolve("src/app/(public)"), 0) || walk(path.resolve("src/app"), 0);
}

describe("header navigation", () => {
  test("seven top-level sections in the agreed order", () =>
    assert.deepEqual(nav.NAV_SECTIONS.map((s) => s.label), ["Home", "Health Hub", "Treatments", "Find Care", "Knowledge", "Shop", "About"]));
  test("every link opens an existing page", () => { for (const i of all) assert.ok(pageExists(i.href), `${i.label} → ${i.href}`); });
  test("every icon name is mapped to a Lucide icon", () => { for (const i of all) assert.ok(iconSrc.includes(`"${i.icon}":`) || iconSrc.includes(` ${i.icon}:`), i.icon); });
  test("no out-of-scope destinations", () => {
    for (const i of all) assert.ok(!/prescri|pharmacy|general-medicine|diagnos|consult/i.test(i.href + i.label), i.label);
  });
  test("Health Hub covers every condition category", async () => {
    const { CONDITION_CATEGORIES } = await import("../../src/lib/conditions.ts");
    const hub = nav.NAV_SECTIONS.find((s) => s.key === "health-hub")!.groups.flatMap((g) => g.items).map((i) => i.href);
    const { categoryMenuHref, conditionCategoryHref } = await import("../../src/lib/url-map.ts");
    for (const k of Object.keys(CONDITION_CATEGORIES)) assert.ok(hub.includes(categoryMenuHref(k)), k);
    // Men's health is the Sexual Health men's topic (20 Dec 2026); every other category is its health-library page.
    assert.equal(categoryMenuHref("MENS"), "/sexual-health/mens-health");
    for (const k of Object.keys(CONDITION_CATEGORIES).filter((x) => x !== "MENS")) assert.equal(categoryMenuHref(k), conditionCategoryHref(k), k);
    assert.equal(conditionCategoryHref("RESPIRATORY"), "/health-library/respiratory-health");
  });
  test("items behind a country switch are hidden while it is off; empty groups disappear", () => {
    const off = nav.navFor((f) => f !== "storeEnabled" && f !== "equipmentEnabled");
    const shop = off.find((s) => s.key === "shop")!;
    assert.deepEqual(shop.groups.map((g) => g.title), ["Orders"]);
    const on = nav.navFor(() => true);
    assert.equal(on.find((s) => s.key === "shop")!.groups.length, 3);
  });
});
