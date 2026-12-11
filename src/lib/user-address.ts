import { db } from "./db";
import { healthDataReady, openText, sealText } from "./secure-data";
import { postcodeValid, toE164 } from "./emergency-rules";
import { normaliseMobile } from "./otp";

/**
 * Residential address (Emergency Services SRS §3): validated against the chosen country, stored with street, city and
 * postcode encrypted at rest. Country and region stay readable because they select the emergency numbers.
 */
export type AddressValue = { country: string; region: string; city: string; street: string; postcode: string };
type Problem = "country" | "region" | "city" | "street" | "postcode" | "notReady";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function readAddressForm(fd: FormData): Promise<{ value: AddressValue } | { problem: Problem }> {
  if (!healthDataReady()) return { problem: "notReady" };
  const country = s(fd, "country").toUpperCase();
  const c = /^[A-Z]{2}$/.test(country) ? await db.country.findFirst({ where: { code: country, emergencyActive: true } }) : null;
  if (!c) return { problem: "country" };
  const region = s(fd, "region").toUpperCase();
  const regions = await db.region.count({ where: { countryCode: country, active: true } });
  if (c.hasRegions && regions > 0) {
    if (!region || !(await db.region.findFirst({ where: { code: region, countryCode: country, active: true } }))) return { problem: "region" };
  } else if (region && !(await db.region.findFirst({ where: { code: region, countryCode: country } }))) return { problem: "region" };
  const city = s(fd, "city").slice(0, 80), street = s(fd, "street").slice(0, 160), postcode = s(fd, "postcode").toUpperCase().slice(0, 12);
  if (city.length < 2) return { problem: "city" };
  if (street.length < 3) return { problem: "street" };
  if ((c.postcodeRequired || postcode) && !postcodeValid(c.postcodePattern, postcode)) return { problem: "postcode" };
  return { value: { country, region, city, street, postcode } };
}

export const sealAddress = (a: AddressValue) => sealText(JSON.stringify(a));
export function openAddress(sealed: string): AddressValue | null {
  const raw = openText(sealed);
  try { return raw ? (JSON.parse(raw) as AddressValue) : null; } catch { return null; }
}

/** Saves the address. Returns whether the country changed (the member is then asked to confirm their location). */
export async function storeAddress(userId: string, a: AddressValue) {
  const before = await db.userAddress.findUnique({ where: { userId } });
  const data = { countryCode: a.country, regionCode: a.region, cityEnc: sealText(a.city), streetEnc: sealText(a.street), postcodeEnc: sealText(a.postcode) };
  await db.userAddress.upsert({ where: { userId }, update: data, create: { userId, ...data } });
  const changed = !!before && before.countryCode !== a.country;
  if (changed) {
    await db.userEmergencyLocation.upsert({ where: { userId }, update: { needsConfirm: true, confirmedCountry: null, confirmedRegion: "", confirmedAt: null }, create: { userId, needsConfirm: true } });
  }
  return { changed };
}

/** The address for the member's own eyes only (never shown to anyone else, never sent in messages). */
export async function loadAddress(userId: string) {
  const a = await db.userAddress.findUnique({ where: { userId } });
  if (!a) return null;
  const [country, region] = await Promise.all([
    db.country.findUnique({ where: { code: a.countryCode }, select: { name: true } }),
    a.regionCode ? db.region.findUnique({ where: { code: a.regionCode }, select: { name: true } }) : null,
  ]);
  return {
    country: a.countryCode, countryName: country?.name ?? a.countryCode, region: a.regionCode, regionName: region?.name ?? "",
    city: openText(a.cityEnc) ?? "", street: openText(a.streetEnc) ?? "", postcode: openText(a.postcodeEnc) ?? "",
  };
}

/**
 * Mobile number from a dial code and what was typed, as E.164 (SRS §3.1). The account key keeps the existing format for
 * Indian numbers (10 digits, used by SMS and clinic records); other countries use the E.164 value itself.
 */
export function readMobile(dialCode: string, input: string): { e164: string; key: string } | null {
  const e164 = toE164(dialCode.replace(/\D/g, ""), input);
  if (!e164) return null;
  if (e164.startsWith("+91")) {
    const national = normaliseMobile(e164.slice(3));
    return national ? { e164, key: national } : null;
  }
  return { e164, key: e164 };
}
