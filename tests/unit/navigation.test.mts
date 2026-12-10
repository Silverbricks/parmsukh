// Header menu settings: every link points at an existing page, every icon is mapped, country switches hide items,
// and nothing out of scope (prescriptions, general medicine, diagnosis) is linked.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const nav = await import("../../src/lib/navigation.ts");
const { PHYSIO_SECTIONS } = await import("../../src/lib/knowledge-systems.ts");
const iconSrc = fs.readFileSync(path.resolve("src/components/nav-icon.tsx"), "utf8");
const all = nav.NAV_SECTIONS.flatMap((s) => [{ href: s.href, icon: s.icon, label: s.label }, ...s.groups.flatMap((g) => g.items)]);

function pageExists(href: string) {
  const p = href.split(/[?#]/)[0].replace(/^\//, "");
  const candidates = [path.join("src/app/(public)", p, "page.tsx"), path.join("src/app", p, "page.tsx")];
  // Physiotherapy sections are one dynamic route: /physiotherapy/<section>.
  const [root, section, ...rest] = p.split("/");
  if (root === "physiotherapy" && section && !rest.length && (PHYSIO_SECTIONS as readonly string[]).includes(section)) candidates.push(path.join("src/app/(public)/physiotherapy/[section]/page.tsx"));
  return candidates.some((c) => fs.existsSync(path.resolve(c)));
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
    for (const k of Object.keys(CONDITION_CATEGORIES)) assert.ok(hub.includes(`/conditions?category=${k}`), k);
  });
  test("items behind a country switch are hidden while it is off; empty groups disappear", () => {
    const off = nav.navFor((f) => f !== "storeEnabled" && f !== "equipmentEnabled");
    const shop = off.find((s) => s.key === "shop")!;
    assert.deepEqual(shop.groups.map((g) => g.title), ["Orders"]);
    const on = nav.navFor(() => true);
    assert.equal(on.find((s) => s.key === "shop")!.groups.length, 3);
  });
});
