import { db } from "./db";

/**
 * Countries and regions offered in registration and address forms. A country is listed when a Super Admin switched
 * it on in Countries → Addresses (stored in the `emergencyActive` column, kept under its original name so existing
 * data needs no migration).
 */
export type AddressCountry = { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean; postcodePattern: string };
export type RegionsByCountry = Record<string, { code: string; name: string }[]>;

export async function addressCountries(): Promise<AddressCountry[]> {
  const rows = await db.country.findMany({ where: { emergencyActive: true }, orderBy: { name: "asc" } });
  // Country names in the visitor's language (outside a request, e.g. in tests, the stored English name is kept).
  let name = (_code: string, fallback: string) => fallback;
  try {
    const [{ getLocale }, { LOCALES }, { regionName }] = await Promise.all([import("@/i18n/server"), import("@/i18n/config"), import("@/i18n/format")]);
    const intl = LOCALES[await getLocale()].intl;
    name = (code, fallback) => regionName(code, intl, fallback);
  } catch { /* no request */ }
  return rows.map((c) => ({ code: c.code, name: name(c.code, c.name), dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern }));
}

export async function regionsByCountry(): Promise<RegionsByCountry> {
  const rows = await db.region.findMany({ where: { active: true, countryCode: { in: (await addressCountries()).map((c) => c.code) } }, orderBy: [{ sort: "asc" }, { name: "asc" }], select: { code: true, name: true, countryCode: true } });
  const out: RegionsByCountry = {};
  for (const r of rows) (out[r.countryCode] ??= []).push({ code: r.code, name: r.name });
  return out;
}
