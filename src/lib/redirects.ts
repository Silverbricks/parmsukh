import { db } from "@/lib/db";
import { legacyTarget, type LegacyContext } from "@/lib/url-map";
import { knowledgeHref } from "@/lib/knowledge-systems";

/**
 * Redirects (URL SRS §CMS): the fixed migration map (url-map.ts) plus redirects stored in the CMS — created
 * automatically when a slug changes, or by a Super Admin. Every redirect is a single 301 hop: chains are followed
 * here and flattened in the database, loops are refused.
 */
type State = { at: number; map: Map<string, string>; ctx: LegacyContext };
const TTL_MS = 30_000;
const g = globalThis as unknown as { __psRedirects?: State | null; __psRedirectsLoading?: Promise<State> | null; __psRedirectsGen?: number };

async function load(): Promise<State> {
  const [rows, mens, sexual] = await Promise.all([
    db.urlRedirect.findMany({ where: { active: true }, select: { fromPath: true, toPath: true } }),
    db.knowledgeArticle.findMany({ where: { system: "MENS_HEALTH", category: { slug: "mh-lifestyle" } }, select: { slug: true } }),
    // Sexual Health pages (the Men's Health pages moved there, 20 Dec 2026): their old addresses answer with a 301.
    db.knowledgeArticle.findMany({ where: { system: "SEXUAL_HEALTH" }, select: { slug: true, category: { select: { slug: true } } } }),
  ]);
  const sexualHealth = new Map(sexual.map((a) => [a.slug, knowledgeHref("SEXUAL_HEALTH", a.slug, undefined, a.category.slug)]));
  return { at: Date.now(), map: new Map(rows.map((r) => [r.fromPath, r.toPath])), ctx: { mensLifestyle: new Set(mens.map((m) => m.slug)), sexualHealth } };
}

/** Cached for 30 seconds; a change in the CMS clears it straight away. A database failure never breaks a page. */
export async function redirectState(): Promise<State> {
  const s = g.__psRedirects;
  if (s && Date.now() - s.at < TTL_MS) return s;
  const gen = g.__psRedirectsGen ?? 0;
  // A load that started before a change must not put the old list back in the cache.
  g.__psRedirectsLoading ??= load().then(
    (st) => { if ((g.__psRedirectsGen ?? 0) === gen) g.__psRedirects = st; return st; },
    () => s ?? { at: Date.now(), map: new Map(), ctx: {} },
  ).finally(() => { g.__psRedirectsLoading = null; });
  return g.__psRedirectsLoading;
}
export const clearRedirectCache = () => { g.__psRedirectsGen = (g.__psRedirectsGen ?? 0) + 1; g.__psRedirects = null; g.__psRedirectsLoading = null; };

const splitQuery = (u: string): [string, string] => { const i = u.indexOf("?"); return i < 0 ? [u, ""] : [u.slice(0, i), u.slice(i)]; };
const qs = (search: string) => (!search || search === "?" ? "" : search.startsWith("?") ? search : `?${search}`);

/**
 * Where an address should go, in one hop: the fixed map first, then CMS redirects followed to their end (a loop
 * stops where it is). `used` lists the CMS redirects passed through. Returns null for an address served as it is.
 */
export function resolveWith(state: Pick<State, "map" | "ctx">, path: string, search: string): { to: string; used: string[] } | null {
  const original = path + qs(search);
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  let cur = legacyTarget(path, search, state.ctx) ?? clean + qs(search);
  const used: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const [p, q] = splitQuery(cur);
    if (seen.has(p)) break;
    seen.add(p);
    const next = state.map.get(p);
    if (!next) break;
    used.push(p);
    const n = next + q;
    const [np, nq] = splitQuery(n);
    cur = legacyTarget(np, nq, state.ctx) ?? n;
  }
  return cur !== original ? { to: cur, used } : null;
}

export async function resolveRedirect(path: string, search: string) {
  return resolveWith(await redirectState(), path, search);
}

/** Count a use of a CMS redirect (fire and forget). */
export function countHit(fromPath: string) {
  db.urlRedirect.updateMany({ where: { fromPath, active: true }, data: { hits: { increment: 1 } } }).catch(() => {});
}

type Actor = { uid?: string | null; name?: string | null };

/**
 * A public address changed (slug edit): keep the old one working with a 301, flatten any redirect that pointed at
 * the old address, and switch off a redirect that would now hide the content at the new address. Logged in full.
 */
export async function recordUrlChange(entity: string, entityId: string | null, oldPath: string, newPath: string, by: Actor) {
  if (!oldPath || !newPath || oldPath === newPath) return;
  await db.$transaction(async (tx) => {
    await tx.urlChange.create({ data: { entity, entityId, oldPath, newPath, action: "SLUG_CHANGE", userId: by.uid ?? null, userName: by.name ?? "" } });
    // Content now lives at newPath: a redirect away from it would hide it.
    const blocking = await tx.urlRedirect.findUnique({ where: { fromPath: newPath } });
    if (blocking?.active) {
      await tx.urlRedirect.update({ where: { id: blocking.id }, data: { active: false, note: `Switched off: ${entity} now uses this address` } });
      await tx.urlChange.create({ data: { entity: "UrlRedirect", entityId: blocking.id, oldPath: newPath, newPath: blocking.toPath, action: "REDIRECT_OFF", userId: by.uid ?? null, userName: by.name ?? "" } });
    }
    // No chains: whatever pointed at the old address now points straight at the new one.
    const pointing = await tx.urlRedirect.findMany({ where: { toPath: oldPath } });
    for (const r of pointing) {
      if (r.fromPath === newPath) continue;
      await tx.urlRedirect.update({ where: { id: r.id }, data: { toPath: newPath } });
      await tx.urlChange.create({ data: { entity: "UrlRedirect", entityId: r.id, oldPath: r.fromPath, newPath, action: "REDIRECT_RETARGET", userId: by.uid ?? null, userName: by.name ?? "" } });
    }
    await tx.urlRedirect.upsert({
      where: { fromPath: oldPath },
      update: { toPath: newPath, active: true, source: "AUTO", note: `${entity} address changed` },
      create: { fromPath: oldPath, toPath: newPath, source: "AUTO", note: `${entity} address changed`, createdById: by.uid ?? null },
    });
  });
  clearRedirectCache();
}
