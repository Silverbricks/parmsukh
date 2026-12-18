/**
 * Homepage layout (master command phase 3, website manager, 18 Dec 2026): the order of the homepage sections, which
 * are shown, and an optional hero picture from the media library. Pure, so the rules can be unit-tested. The wording
 * of every section is edited in Languages & translations (home.*), in every language.
 */
export const HOME_SECTIONS = ["hero", "cards", "hub", "what", "daily", "team", "shop"] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];
/** The hero holds the page's main heading and the booking button: it is always shown, first. */
export const FIXED_SECTIONS: readonly HomeSection[] = ["hero"];
export const HOME_LAYOUT_KEY = "homepage.layout";

export type HomeLayout = { order: HomeSection[]; hidden: HomeSection[]; heroImage: string | null };
export const DEFAULT_LAYOUT: HomeLayout = { order: [...HOME_SECTIONS], hidden: [], heroImage: null };

const isSection = (x: unknown): x is HomeSection => typeof x === "string" && (HOME_SECTIONS as readonly string[]).includes(x);

/** Reads a saved layout; anything unknown is dropped, missing sections are added at the end, the hero stays first. */
export function parseLayout(json: string | null | undefined): HomeLayout {
  let raw: { order?: unknown; hidden?: unknown; heroImage?: unknown } = {};
  try { raw = json ? JSON.parse(json) : {}; } catch { raw = {}; }
  const order = [...new Set((Array.isArray(raw.order) ? raw.order : []).filter(isSection))];
  for (const s of HOME_SECTIONS) if (!order.includes(s)) order.push(s);
  const rest = order.filter((s) => !FIXED_SECTIONS.includes(s));
  const hidden = [...new Set((Array.isArray(raw.hidden) ? raw.hidden : []).filter(isSection))].filter((s) => !FIXED_SECTIONS.includes(s));
  const heroImage = typeof raw.heroImage === "string" && /^c[a-z0-9]{20,32}$/.test(raw.heroImage) ? raw.heroImage : null;
  return { order: [...FIXED_SECTIONS, ...rest], hidden, heroImage };
}

/**
 * From the admin form: a position (1..n) and a "show" box per section. A section moved to a position someone else holds
 * goes there and the others shift (a moved section wins a tie); other ties keep the current order.
 */
export function layoutFromForm(get: (name: string) => string | null, current: HomeLayout): HomeLayout {
  const pos = (s: HomeSection) => { const n = Number(get(`pos_${s}`)); return Number.isFinite(n) ? n : 99; };
  const movable = current.order.filter((s) => !FIXED_SECTIONS.includes(s));
  const moved = (s: HomeSection) => (pos(s) !== movable.indexOf(s) + 2 ? 0 : 1);
  const order = [...movable].sort((a, b) => pos(a) - pos(b) || moved(a) - moved(b) || movable.indexOf(a) - movable.indexOf(b));
  const hidden = movable.filter((s) => get(`show_${s}`) !== "on");
  const img = get("heroImage") ?? "";
  return parseLayout(JSON.stringify({ order: [...FIXED_SECTIONS, ...order], hidden, heroImage: img || null }));
}
