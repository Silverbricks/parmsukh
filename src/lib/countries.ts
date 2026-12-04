import { db } from "./db";

export { COUNTRY_PACKS, DEFAULT_COUNTRY, COUNTRY_FEATURES, FEATURE_LABELS, PAYMENT_PROVIDERS, type CountryFeature } from "./country-packs";
import { COUNTRY_PACKS, type CountryFeature } from "./country-packs";

export async function listCountries() {
  return db.country.findMany({ orderBy: [{ enabled: "desc" }, { name: "asc" }] });
}

/** A feature is live in a country only when the country itself is enabled and the feature switch is on. */
export async function featureLive(code: string, feature: CountryFeature) {
  const c = await db.country.findUnique({ where: { code } });
  return !!c && c.enabled && c[feature];
}

/** Product kinds that can be shown, priced or sold in a country: NATURAL needs storeEnabled, EQUIPMENT needs equipmentEnabled. */
export async function liveProductKinds(code: string) {
  const c = await db.country.findUnique({ where: { code } });
  if (!c || !c.enabled) return [] as string[];
  return [...(c.storeEnabled ? ["NATURAL"] : []), ...(c.equipmentEnabled ? ["EQUIPMENT"] : [])];
}

/** Creates any launch country that does not exist yet. Never changes a country an admin has edited. */
export async function ensureCountries() {
  for (const c of COUNTRY_PACKS) await db.country.upsert({ where: { code: c.code }, update: {}, create: { ...c } });
}
