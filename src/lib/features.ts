import { db } from "@/lib/db";
import { MODULES, defaultState, featureKey, gate, moduleByKey, moduleForPath, parseState, type FeatureState, type ModuleDef, type Viewer } from "@/lib/modules";

// Feature Control Centre state (Master CMS V2 phase 2): one ClinicSetting row per module ("feature.<key>"), read by the
// middleware on every public request, so it is cached for 10 seconds; saving a change clears the cache in this process.
type Cache = { at: number; states: Map<string, FeatureState> };
const TTL_MS = 10_000;
const g = globalThis as unknown as { __psFeatures?: Cache | null; __psFeaturesLoading?: Promise<Cache> | null; __psFeaturesGen?: number };

async function load(): Promise<Cache> {
  const rows = await db.clinicSetting.findMany({ where: { key: { startsWith: "feature." } }, select: { key: true, value: true } });
  const saved = new Map(rows.map((r) => [r.key, r.value]));
  return { at: Date.now(), states: new Map(MODULES.map((m) => [m.key, saved.has(featureKey(m.key)) ? parseState(saved.get(featureKey(m.key))) : defaultState(m)])) };
}

/** Every module's saved state. A database failure never takes the site down: the last known states (or all Active) are used. */
export async function featureStates(): Promise<Map<string, FeatureState>> {
  const c = g.__psFeatures;
  if (c && Date.now() - c.at < TTL_MS) return c.states;
  const gen = g.__psFeaturesGen ?? 0;
  g.__psFeaturesLoading ??= load().then(
    (st) => { if ((g.__psFeaturesGen ?? 0) === gen) g.__psFeatures = st; return st; },
    () => c ?? { at: Date.now(), states: new Map() },
  ).finally(() => { g.__psFeaturesLoading = null; });
  return (await g.__psFeaturesLoading).states;
}
export const clearFeatureCache = () => { g.__psFeaturesGen = (g.__psFeaturesGen ?? 0) + 1; g.__psFeatures = null; g.__psFeaturesLoading = null; };

export async function featureState(key: string): Promise<FeatureState> {
  return (await featureStates()).get(key) ?? defaultState(moduleByKey(key));
}

/** The module at an address and its state (null when no registered module serves it). */
export async function featureAt(path: string): Promise<{ module: ModuleDef; state: FeatureState } | null> {
  const m = moduleForPath(path);
  return m ? { module: m, state: await featureState(m.key) } : null;
}

/**
 * Is a module open to this visitor now? The middleware already sends visitors of a closed module to its notice page;
 * pages of modules that start switched off (Health News) ask again, so they stay hidden even if that lookup fails.
 */
export async function moduleOpen(key: string, viewer: Viewer): Promise<boolean> {
  const m = moduleByKey(key);
  if (!m) return false;
  const state = await featureStates().then((st) => st.get(key) ?? defaultState(m), () => defaultState(m));
  return !gate(m, state, viewer);
}
