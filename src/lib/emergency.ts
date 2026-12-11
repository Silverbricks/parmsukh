import { cookies, headers } from "next/headers";
import type { EmergencyRecord } from "@prisma/client";
import { db } from "./db";
import { forRegion, isPublishable, pickServices, resolveLocation, suggestCountry, todayYmd, travelActive, type ResolvedLocation, type ServiceType } from "./emergency-rules";

/**
 * Emergency Services (SRS v1.1): published emergency information by country and region, and the visitor's current
 * emergency location. Public reads use only publishable records (VERIFIED, approved, unexpired, with a source).
 * The last good answer per country is kept in memory so the numbers still show if the database is briefly
 * unavailable (SRS §14.3).
 */
export const LOCATION_COOKIE = "ps_em_loc";

export type EmergencyCountry = { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean; postcodePattern: string };
export type EmergencyInfo = {
  country: EmergencyCountry;
  region: { code: string; name: string } | null;
  services: Partial<Record<ServiceType, EmergencyRecord>>;
  ambulances: EmergencyRecord[];
  instructions: EmergencyRecord[];
  hospitals: number; // how many verified hospitals there are for the country (the list itself is searched)
  verified: boolean; // at least one publishable number
  lastVerified: string | null; // oldest verification date among the numbers shown
  stale?: boolean; // served from the last good copy because the database could not be read
};

const g = globalThis as unknown as { __emergencyCache?: Map<string, EmergencyInfo> };
const cache = (g.__emergencyCache ??= new Map());

/** Marks VERIFIED records whose review date has passed as EXPIRED (SRS §10.2). Cheap; run on admin and public reads. */
export async function sweepExpired() {
  const today = todayYmd();
  const due = await db.emergencyRecord.findMany({ where: { status: "VERIFIED", OR: [{ nextReview: null }, { nextReview: { lt: today } }] }, select: { id: true } });
  if (!due.length) return 0;
  await db.emergencyRecord.updateMany({ where: { id: { in: due.map((d) => d.id) } }, data: { status: "EXPIRED" } });
  for (const d of due) await db.auditLog.create({ data: { action: "EMERGENCY_RECORD_EXPIRED", entity: "EmergencyRecord", entityId: d.id, meta: JSON.stringify({ reason: "next review date passed" }) } });
  return due.length;
}

export async function emergencyCountries(): Promise<EmergencyCountry[]> {
  const rows = await db.country.findMany({ where: { emergencyActive: true }, orderBy: { name: "asc" } });
  // Country names in the visitor's language (outside a request, e.g. in tests, the stored English name is kept).
  let name = (code: string, fallback: string) => fallback;
  try {
    const [{ getLocale }, { LOCALES }, { regionName }] = await Promise.all([import("@/i18n/server"), import("@/i18n/config"), import("@/i18n/format")]);
    const intl = LOCALES[await getLocale()].intl;
    name = (code, fallback) => regionName(code, intl, fallback);
  } catch { /* no request */ }
  return rows.map((c) => ({ code: c.code, name: name(c.code, c.name), dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern }));
}

export const emergencyRegions = (countryCode: string) =>
  db.region.findMany({ where: { countryCode, active: true }, orderBy: [{ sort: "asc" }, { name: "asc" }], select: { code: true, name: true } });

export async function publishedRecords(countryCode: string, kind: string, extra: Record<string, unknown> = {}) {
  const today = todayYmd();
  const rows = await db.emergencyRecord.findMany({ where: { countryCode, kind, status: "VERIFIED", nextReview: { gte: today }, ...extra }, orderBy: { sort: "asc" } });
  return rows.filter((r) => isPublishable(r, today));
}

/** Everything the emergency card and pages need for one country and region. Null for an unknown/inactive country. */
export async function emergencyInfo(countryCode: string, regionCode = "", locale = "en"): Promise<EmergencyInfo | null> {
  const key = `${countryCode}|${regionCode}|${locale}`;
  try {
    await sweepExpired();
    const c = await db.country.findFirst({ where: { code: countryCode, emergencyActive: true } });
    if (!c) return null;
    const region = regionCode ? await db.region.findFirst({ where: { code: regionCode, countryCode, active: true }, select: { code: true, name: true } }) : null;
    const reg = region?.code ?? "";
    const [services, ambulances, instructions, hospitals] = await Promise.all([
      publishedRecords(countryCode, "SERVICE"), publishedRecords(countryCode, "AMBULANCE"), publishedRecords(countryCode, "INSTRUCTION"),
      db.emergencyRecord.count({ where: { countryCode, kind: "HOSPITAL", status: "VERIFIED", nextReview: { gte: todayYmd() }, approvedById: { not: null } } }),
    ]);
    const picked = pickServices(services, reg);
    const shown = Object.values(picked);
    const localised = forRegion(instructions, reg);
    const inLocale = localised.filter((i) => i.locale === locale);
    const info: EmergencyInfo = {
      country: { code: c.code, name: c.name, dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern },
      region, services: picked, ambulances: forRegion(ambulances, reg), hospitals,
      instructions: inLocale.length ? inLocale : localised.filter((i) => i.locale === "en"), // English is the fallback (SRS §14.3)
      verified: shown.length > 0,
      lastVerified: shown.map((s) => s.lastVerified!).sort()[0] ?? null,
    };
    cache.set(key, info);
    return info;
  } catch (e) {
    const last = cache.get(key);
    if (last) return { ...last, stale: true };
    throw e;
  }
}

/** The visitor's current emergency location (SRS §2.1) and, for guests, a suggestion to confirm. */
export async function currentLocation(): Promise<ResolvedLocation & { suggestion: string | null; loggedIn: boolean; travel: boolean }> {
  const { getSession } = await import("./auth"); // loaded here so the data functions above work outside a request
  const [s, jar, h] = await Promise.all([getSession(), cookies(), headers()]);
  const [cc, rc] = (jar.get(LOCATION_COOKIE)?.value ?? "").split("|");
  const guest = cc && /^[A-Z]{2}$/.test(cc) ? { country: cc, region: rc && /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(rc) ? rc : "" } : null;
  let confirmed = null, travel = null, registered = null;
  if (s?.role === "PATIENT") {
    const [loc, addr] = await Promise.all([db.userEmergencyLocation.findUnique({ where: { userId: s.uid } }), db.userAddress.findUnique({ where: { userId: s.uid } })]);
    if (loc?.confirmedCountry) confirmed = { country: loc.confirmedCountry, region: loc.confirmedRegion, at: loc.confirmedAt };
    if (loc && travelActive(loc)) travel = { country: loc.travelCountry, region: loc.travelRegion, until: loc.travelUntil };
    if (addr) registered = { country: addr.countryCode, region: addr.regionCode };
  }
  const resolved = resolveLocation({ guest, confirmed, travel, registered });
  const active = resolved.country ? [] : (await db.country.findMany({ where: { emergencyActive: true }, select: { code: true } })).map((c) => c.code);
  const suggestion = resolved.country ? null : suggestCountry({ acceptLanguage: h.get("accept-language") }, active);
  return { ...resolved, suggestion, loggedIn: s?.role === "PATIENT", travel: resolved.source === "TRAVEL" };
}

/**
 * Verified national emergency number per country ("" when none is verified yet). Used where only the number is
 * needed (Health Guidance); nothing unverified is ever returned (SRS §6, §10.2).
 */
export async function verifiedNationalNumbers(): Promise<Record<string, string>> {
  const today = todayYmd();
  const rows = await db.emergencyRecord.findMany({ where: { kind: "SERVICE", serviceType: "NATIONAL", regionCode: "", status: "VERIFIED", nextReview: { gte: today } }, orderBy: { sort: "asc" } });
  const out: Record<string, string> = {};
  for (const r of rows) if (isPublishable(r, today) && !out[r.countryCode]) out[r.countryCode] = r.number;
  return out;
}

/**
 * The verified national emergency number for where the visitor is now (their chosen, confirmed, travel or registered
 * location), or null when the location is unknown or no number has been verified for it yet. Callers then say
 * "your local emergency number" instead: a default country's number is never shown as if it were correct.
 */
export async function localEmergencyNumber(): Promise<string | null> {
  try {
    const [loc, numbers] = await Promise.all([currentLocation(), verifiedNationalNumbers()]);
    return loc.country ? numbers[loc.country] ?? null : null;
  } catch {
    return null;
  }
}
