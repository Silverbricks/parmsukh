// Growth Centre phase 1 (25 Dec 2026): the main menu, editable from Admin → Menus with a draft, preview,
// publish and rollback (the same pattern as the homepage editor). The menu in lib/navigation.ts stays the base;
// the admin's changes are stored as overrides on top of it, so a code update to the menu is never lost and a
// broken override can never remove the whole menu. Pure rules here; unit-tested.
import { navId, type NavIconName, type NavSection } from "./navigation";
import { pickLang, type Lang3 } from "./site-settings-rules";

export const MENU_LIVE_KEY = "menu.overrides";
export const MENU_DRAFT_KEY = "menu.overrides.draft";
export const MENU_HISTORY_KEY = "menu.overrides.history";
export const MENU_HISTORY_MAX = 10;
export const MENU_LABEL_MAX = 60;
export const MENU_EXTRA_MAX = 30;

/** A link the admin added. It must point at a page on this site that answers (checked when saved). */
export type MenuLink = { id: string; section: string; group: string; label: Lang3; href: string; icon: NavIconName; order: number };
export type MenuOverrides = {
  /** Item ids ("section|item") hidden from the menu. */
  hidden: string[];
  /** New wording for an item, per language; an empty language keeps the existing translation. */
  labels: Record<string, Lang3>;
  /** Position of an item within its group (lower first). Items without one keep their place. */
  order: Record<string, number>;
  /** Top-level sections in the admin's order (Home always stays first). */
  sections: string[];
  extra: MenuLink[];
};
export const EMPTY_MENU: MenuOverrides = { hidden: [], labels: {}, order: {}, sections: [], extra: [] };

export const itemId = (sectionKey: string, label: string) => `${sectionKey}|${navId(label)}`;
export const groupId = (sectionKey: string, title: string) => `${sectionKey}|${navId(title)}`;

/** A safe address on this site: starts with one "/", no scheme, no spaces or quotes. */
export function localHrefOk(href: string): boolean {
  return /^\/(?!\/)[A-Za-z0-9\-._~/?=&%#]*$/.test(href) && !href.includes("\\") && href.length <= 200;
}

const ICONS: readonly NavIconName[] = [
  "house", "heart-pulse", "leaf", "stethoscope", "book-open", "shopping-bag", "info", "mars", "venus", "heart-handshake", "baby", "smile", "brain",
  "activity", "apple", "sparkles", "bone", "dumbbell", "users", "flower", "sprout", "person-standing", "scale", "calendar", "message-circle",
  "badge-check", "search", "file-text", "circle-help", "footprints", "accessibility", "package", "truck", "shield-check", "mail", "lock", "droplets", "wind",
];
export const MENU_ICONS = ICONS;
const iconOk = (v: unknown): v is NavIconName => typeof v === "string" && (ICONS as readonly string[]).includes(v);

const clean = (v: unknown, max = MENU_LABEL_MAX) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max) : "");
const lang3 = (v: unknown): Lang3 => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { en: clean(o.en), hi: clean(o.hi), pa: clean(o.pa) };
};
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(-999, Math.min(999, Math.round(v))) : undefined);

export function parseMenu(json: string | null | undefined): MenuOverrides {
  let o: Record<string, unknown> = {};
  try { const v = JSON.parse(json ?? "{}"); if (v && typeof v === "object") o = v; } catch { /* empty */ }
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 500) : []);
  const labels: Record<string, Lang3> = {};
  for (const [k, v] of Object.entries((o.labels && typeof o.labels === "object" ? o.labels : {}) as Record<string, unknown>)) {
    const l = lang3(v); if (l.en || l.hi || l.pa) labels[k] = l;
  }
  const order: Record<string, number> = {};
  for (const [k, v] of Object.entries((o.order && typeof o.order === "object" ? o.order : {}) as Record<string, unknown>)) { const n = num(v); if (n !== undefined) order[k] = n; }
  const extra: MenuLink[] = (Array.isArray(o.extra) ? o.extra : []).flatMap((x): MenuLink[] => {
    if (!x || typeof x !== "object") return [];
    const e = x as Record<string, unknown>;
    const label = lang3(e.label); const href = typeof e.href === "string" ? e.href : "";
    if (!label.en || !localHrefOk(href) || typeof e.section !== "string" || typeof e.group !== "string" || typeof e.id !== "string") return [];
    return [{ id: e.id.slice(0, 40), section: e.section, group: e.group, label, href, icon: iconOk(e.icon) ? e.icon : "file-text", order: num(e.order) ?? 0 }];
  }).slice(0, MENU_EXTRA_MAX);
  return { hidden: strs(o.hidden), labels, order, sections: strs(o.sections), extra };
}

/**
 * The menu with the admin's changes applied, in `lang`. Takes the menu after country and feature filtering and after
 * translation (items and groups carry their ids). Run the feature filter again afterwards for the added links.
 */
export function applyMenu(sections: NavSection[], ov: MenuOverrides, lang: string): NavSection[] {
  const hidden = new Set(ov.hidden);
  const rank = (k: string, i: number) => { const p = ov.sections.indexOf(k); return k === "home" ? -1 : p === -1 ? 1000 + i : p; };
  // A language's own new wording wins; an empty language keeps the existing translation of the item.
  const wording = (current: string, l: Lang3 | undefined) => (l && l[lang as keyof Lang3]) || current;
  return sections
    .map((s, si) => ({ s, si }))
    .sort((a, b) => rank(a.s.key, a.si) - rank(b.s.key, b.si))
    .map(({ s }) => ({
      section: {
        ...s,
        groups: s.groups.map((g) => {
          const gid = g.id ?? groupId(s.key, g.title);
          const base = g.items
            .map((i, n) => ({ item: { ...i, label: wording(i.label, i.id ? ov.labels[i.id] : undefined) }, at: ov.order[i.id ?? ""] ?? n * 10 }))
            .filter(({ item }) => !hidden.has(item.id ?? ""));
          const added = ov.extra.filter((e) => e.section === s.key && e.group === gid)
            .map((e) => ({ item: { id: `extra|${e.id}`, label: pickLang(e.label, lang), href: e.href, icon: e.icon }, at: e.order }));
          return { ...g, items: [...base, ...added].sort((a, b) => a.at - b.at).map((x) => x.item) };
        }).filter((g) => g.items.length > 0),
      },
      // Home (no groups) always stays; a section whose links were all hidden goes.
      keep: s.groups.length === 0,
    }))
    .filter(({ section, keep }) => keep || section.groups.length > 0)
    .map(({ section }) => section);
}

export type MenuVersion = { menu: MenuOverrides; at: string; by: string };
export function parseMenuHistory(json: string | null | undefined): MenuVersion[] {
  try {
    const v = JSON.parse(json ?? "[]");
    return Array.isArray(v) ? v.filter((x) => x && typeof x.at === "string").map((x) => ({ menu: parseMenu(JSON.stringify(x.menu)), at: x.at, by: String(x.by ?? "") })).slice(0, MENU_HISTORY_MAX) : [];
  } catch { return []; }
}
export const pushMenuHistory = (h: MenuVersion[], replaced: MenuOverrides, at: Date, by: string): MenuVersion[] =>
  [{ menu: replaced, at: at.toISOString(), by }, ...h].slice(0, MENU_HISTORY_MAX);
export const sameMenu = (a: MenuOverrides, b: MenuOverrides) => JSON.stringify(a) === JSON.stringify(b);
/** Changes whenever the draft changes, so a stale form cannot overwrite someone else's edit. */
export function menuStamp(m: MenuOverrides | null): string {
  if (!m) return "none";
  let h = 5381; const s = JSON.stringify(m);
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * The overrides from the editor form. Field names: show:<id>, label_<lang>:<id>, order:<id>, sec:<key>,
 * keep:<extraId>, and new_* for one added link. `base` is the full menu (ids), `current` the draft or live overrides.
 */
export function menuFromForm(get: (name: string) => string | null, base: NavSection[], current: MenuOverrides, newId: string): { menu: MenuOverrides; newLink: MenuLink | null; problem: string | null } {
  const hidden: string[] = []; const labels: Record<string, Lang3> = {}; const order: Record<string, number> = {};
  for (const s of base) for (const g of s.groups) g.items.forEach((i, n) => {
    const id = i.id ?? itemId(s.key, i.label);
    if (get(`show:${id}`) === null) hidden.push(id);
    const l = { en: clean(get(`label_en:${id}`)), hi: clean(get(`label_hi:${id}`)), pa: clean(get(`label_pa:${id}`)) };
    if (l.en || l.hi || l.pa) labels[id] = l;
    // Only a position that differs from the item's standard place is a change (the form sends every position).
    const o = get(`order:${id}`);
    if (o !== null && o.trim() !== "" && Number.isFinite(Number(o)) && num(Number(o)) !== n * 10) order[id] = num(Number(o))!;
  });
  const standard = base.filter((s) => s.key !== "home").map((s) => s.key);
  const chosen = standard
    .map((k, i) => { const p = Number(get(`sec:${k}`) ?? NaN); return { k, p: Number.isFinite(p) ? p : i + 1, i }; })
    .sort((a, b) => a.p - b.p || a.i - b.i).map((x) => x.k);
  // The standard order is stored as "no change".
  const sections = chosen.join() === standard.join() ? [] : chosen;
  const extra = current.extra.filter((e) => get(`keep:${e.id}`) !== null).map((e) => {
    const o = get(`xorder:${e.id}`); return o !== null && Number.isFinite(Number(o)) && o.trim() !== "" ? { ...e, order: num(Number(o))! } : e;
  });
  let newLink: MenuLink | null = null; let problem: string | null = null;
  const nl = { en: clean(get("new_label_en")), hi: clean(get("new_label_hi")), pa: clean(get("new_label_pa")) };
  const href = (get("new_href") ?? "").trim(); const where = (get("new_where") ?? "").trim();
  if (nl.en || href) {
    const [sec, ...rest] = where.split("|"); const grp = where;
    const ok = base.some((s) => s.key === sec && s.groups.some((g) => (g.id ?? groupId(s.key, g.title)) === grp)) && rest.length > 0;
    if (!nl.en) problem = "label";
    else if (!localHrefOk(href)) problem = "href";
    else if (!ok) problem = "where";
    else if (extra.length >= MENU_EXTRA_MAX) problem = "tooMany";
    else {
      const icon = get("new_icon"); const o = Number(get("new_order") ?? "");
      newLink = { id: newId, section: sec, group: grp, label: nl, href, icon: iconOk(icon) ? icon : "file-text", order: Number.isFinite(o) ? num(o)! : 999 };
      extra.push(newLink);
    }
  }
  return { menu: { hidden, labels, order, sections, extra }, newLink, problem };
}
