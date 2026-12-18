// Homepage layout (website manager, 18 Dec 2026): saved layouts are read defensively; the hero is always first and shown.
import { test } from "node:test";
import assert from "node:assert/strict";
const { DEFAULT_LAYOUT, HOME_SECTIONS, layoutFromForm, parseLayout } = await import("../../src/lib/homepage-rules.ts");

test("nothing saved, or something broken, gives the standard homepage", () => {
  for (const v of [null, "", "{not json", "[]", '{"order":"x","hidden":5}']) assert.deepEqual(parseLayout(v), DEFAULT_LAYOUT, String(v));
});

test("unknown sections are dropped, missing ones added at the end, the hero kept first and never hidden", () => {
  const l = parseLayout(JSON.stringify({ order: ["shop", "evil", "team", "hero", "shop"], hidden: ["hero", "daily", "nope"], heroImage: "../x" }));
  assert.equal(l.order[0], "hero");
  assert.deepEqual(l.order.slice(1, 3), ["shop", "team"]);
  assert.deepEqual([...l.order].sort(), [...HOME_SECTIONS].sort());
  assert.deepEqual(l.hidden, ["daily"]);
  assert.equal(l.heroImage, null);
});

test("moving one section to a taken position puts it there and shifts the others", () => {
  const std: Record<string, string> = { pos_cards: "2", pos_hub: "3", pos_what: "4", pos_daily: "5", pos_team: "6", pos_shop: "2" };
  for (const s of ["cards", "hub", "what", "daily", "team", "shop"]) std[`show_${s}`] = "on";
  assert.deepEqual(layoutFromForm((n) => std[n] ?? null, DEFAULT_LAYOUT).order, ["hero", "shop", "cards", "hub", "what", "daily", "team"]);
});

test("the admin form sets positions and shown sections; ties keep the current order", () => {
  const form: Record<string, string> = { pos_shop: "2", pos_cards: "3", pos_hub: "3", pos_what: "5", pos_daily: "6", pos_team: "7", show_shop: "on", show_cards: "on", show_hub: "on", show_what: "on", show_team: "on", heroImage: "cm4x1y2z3a4b5c6d7e8f9g0h1" };
  const l = layoutFromForm((n) => form[n] ?? null, DEFAULT_LAYOUT);
  assert.deepEqual(l.order, ["hero", "shop", "cards", "hub", "what", "daily", "team"]);
  assert.deepEqual(l.hidden, ["daily"]);
  assert.equal(l.heroImage, "cm4x1y2z3a4b5c6d7e8f9g0h1");
  // A changed form cannot hide or move the hero.
  const tampered = layoutFromForm((n) => ({ pos_hero: "9", show_hero: null } as Record<string, string | null>)[n] ?? (n.startsWith("show_") ? "on" : null), DEFAULT_LAYOUT);
  assert.equal(tampered.order[0], "hero");
  assert.ok(!tampered.hidden.includes("hero"));
});

const H = await import("../../src/lib/homepage-rules.ts");
test("homepage history: newest first, at most ten, damaged entries dropped, each layout cleaned", () => {
  let h = H.parseHistory(null);
  assert.deepEqual(h, []);
  for (let i = 0; i < 12; i++) h = H.pushHistory(h, H.DEFAULT_LAYOUT, new Date(Date.UTC(2026, 11, 1, 0, i)), `Admin ${i}`);
  assert.equal(h.length, H.HOME_HISTORY_MAX);
  assert.equal(h[0].by, "Admin 11");
  const parsed = H.parseHistory(JSON.stringify([...h, { at: "not a date" }, null, 5, { at: "2026-12-01T00:00:00Z", layout: { order: ["shop", "zzz"], hidden: ["hero"] } }]));
  assert.equal(parsed.length, H.HOME_HISTORY_MAX);
  const odd = H.parseHistory(JSON.stringify([{ at: "2026-12-01T00:00:00Z", layout: { order: ["shop", "zzz"], hidden: ["hero"] } }]));
  assert.equal(odd[0].layout.order[0], "hero");
  assert.deepEqual(odd[0].layout.hidden, []);
  assert.equal(H.parseHistory("{broken").length, 0);
  assert.ok(H.sameLayout(H.parseLayout(null), H.DEFAULT_LAYOUT));
});

test("layout fingerprint: changes when the draft changes, so a stale save or publish is refused", () => {
  const a = H.parseLayout(null), b = { ...a, hidden: ["shop" as const] };
  assert.equal(H.layoutStamp(a), H.layoutStamp(H.parseLayout(JSON.stringify(a))));
  assert.notEqual(H.layoutStamp(a), H.layoutStamp(b));
  assert.notEqual(H.layoutStamp(null), H.layoutStamp(a));
  assert.match(H.layoutStamp(a), /^[0-9a-f]{8}$/);
});
