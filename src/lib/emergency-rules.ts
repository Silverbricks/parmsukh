// Emergency Services SRS v1.1 – pure rules (no database), shared by the pages, the API, the admin and the tests.

export const SERVICE_TYPES = ["NATIONAL", "AMBULANCE", "POLICE", "FIRE", "MEDICAL_ADVICE", "CRISIS", "RELAY"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];
export const RECORD_KINDS = ["SERVICE", "AMBULANCE", "HOSPITAL", "INSTRUCTION"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];
export const RECORD_STATUSES = ["DRAFT", "VERIFIED", "EXPIRED", "ARCHIVED"] as const;
export type RecordStatus = (typeof RECORD_STATUSES)[number];

export type VerifiableRecord = { status: string; approvedById: string | null; nextReview: string | null; lastVerified: string | null; sourceUrl: string };

/** Today as YYYY-MM-DD (UTC is fine: review dates are whole days and a one-day margin is irrelevant here). */
export const todayYmd = (d = new Date()) => d.toISOString().slice(0, 10);

/**
 * The status a record really has today (SRS §10.2): a VERIFIED record whose next review date has passed is EXPIRED,
 * even before the stored status is updated.
 */
export function effectiveStatus(r: Pick<VerifiableRecord, "status" | "nextReview">, today = todayYmd()): RecordStatus {
  if (r.status === "VERIFIED" && (!r.nextReview || r.nextReview < today)) return "EXPIRED";
  return (RECORD_STATUSES as readonly string[]).includes(r.status) ? (r.status as RecordStatus) : "DRAFT";
}

/** Only VERIFIED, unexpired records with an approving admin, a verification date and an official source are published. */
export function isPublishable(r: VerifiableRecord, today = todayYmd()) {
  return effectiveStatus(r, today) === "VERIFIED" && !!r.approvedById && !!r.lastVerified && /^https:\/\//.test(r.sourceUrl);
}

/** What must be true before an admin may approve a record. Returns a problem key or null. */
export function approvalProblem(r: { sourceUrl: string; sourceOrg: string; lastVerified: string | null; nextReview: string | null; kind: string; number: string; body: string }, today = todayYmd()) {
  if (!/^https:\/\/[^\s]+\.[^\s]+/.test(r.sourceUrl)) return "sourceUrl";
  if (!r.sourceOrg.trim()) return "sourceOrg";
  if (!r.lastVerified || !/^\d{4}-\d{2}-\d{2}$/.test(r.lastVerified) || r.lastVerified > today) return "lastVerified";
  if (!r.nextReview || !/^\d{4}-\d{2}-\d{2}$/.test(r.nextReview) || r.nextReview <= today) return "nextReview";
  if ((r.kind === "SERVICE" || r.kind === "AMBULANCE") && !dialable(r.number)) return "number";
  if (r.kind === "INSTRUCTION" && !r.body.trim()) return "body";
  return null;
}

/** A number someone can dial: digits, spaces, "+" and "-" only, 2–20 digits. */
export const dialable = (n: string) => /^\+?[0-9][0-9 \-]{0,24}$/.test(n.trim()) && n.replace(/\D/g, "").length >= 2 && n.replace(/\D/g, "").length <= 20;
/** tel: link for a number ("1800 022 222" → "tel:1800022222"). */
export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

type Rec = { regionCode: string; serviceType: string; sort: number };
/**
 * The record to show for each service type (SRS §4.3): the region's own verified record when there is one, otherwise
 * the national one. `records` must already be publishable.
 */
export function pickServices<R extends Rec>(records: R[], region: string): Partial<Record<ServiceType, R>> {
  const out: Partial<Record<ServiceType, R>> = {};
  const sorted = [...records].sort((a, b) => a.sort - b.sort);
  for (const t of SERVICE_TYPES) {
    const regional = region ? sorted.find((r) => r.serviceType === t && r.regionCode === region) : undefined;
    const national = sorted.find((r) => r.serviceType === t && !r.regionCode);
    const pick = regional ?? national;
    if (pick) out[t] = pick;
  }
  return out;
}

/** Regional entries first, then national ones (ambulances, hospitals, instructions). */
export const forRegion = <R extends { regionCode: string; sort: number }>(records: R[], region: string) =>
  records.filter((r) => !r.regionCode || r.regionCode === region).sort((a, b) => (a.regionCode ? 0 : 1) - (b.regionCode ? 0 : 1) || a.sort - b.sort);

export type LocationSource = "CONFIRMED" | "TRAVEL" | "REGISTERED" | "GUEST_CHOICE" | "NONE";
export type ResolvedLocation = { country: string | null; region: string; source: LocationSource };

/**
 * Current emergency location (SRS §2.1), in order: the location just chosen on this device, the location confirmed on
 * the emergency page, Travel Mode while active (turning it on clears the first two), the registered country and region. Never a default country: if nothing is
 * known the result is { country: null } and the page asks the visitor to choose.
 */
export function resolveLocation(i: {
  confirmed?: { country: string | null; region?: string; at?: Date | null } | null;
  travel?: { country: string | null; region?: string; until?: string | null } | null;
  registered?: { country: string | null; region?: string } | null;
  guest?: { country: string | null; region?: string } | null;
  today?: string;
}): ResolvedLocation {
  const today = i.today ?? todayYmd();
  if (i.guest?.country) return { country: i.guest.country, region: i.guest.region ?? "", source: "GUEST_CHOICE" }; // chosen on this device just now
  if (i.confirmed?.country) return { country: i.confirmed.country, region: i.confirmed.region ?? "", source: "CONFIRMED" };
  if (i.travel?.country && (!i.travel.until || i.travel.until >= today)) return { country: i.travel.country, region: i.travel.region ?? "", source: "TRAVEL" };
  if (i.registered?.country) return { country: i.registered.country, region: i.registered.region ?? "", source: "REGISTERED" };
  return { country: null, region: "", source: "NONE" };
}

/** Travel Mode is on while a travel country is set and its end date (if any) has not passed. */
export const travelActive = (t: { travelCountry: string | null; travelUntil: string | null } | null | undefined, today = todayYmd()) =>
  !!t?.travelCountry && (!t.travelUntil || t.travelUntil >= today);

const TZ_COUNTRY: Record<string, string> = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB", "Europe/Belfast": "GB",
  "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU", "Australia/Perth": "AU", "Australia/Adelaide": "AU",
  "Australia/Hobart": "AU", "Australia/Darwin": "AU", "Australia/Canberra": "AU",
  "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA",
  "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US",
};

/**
 * A suggestion only (SRS §2.1 step 4): from the browser's time zone, else the region in its language list
 * ("en-AU" → AU). Never shown as the answer: the visitor confirms or changes it.
 */
export function suggestCountry(opts: { timeZone?: string | null; acceptLanguage?: string | null }, active: string[]): string | null {
  const tz = opts.timeZone ? TZ_COUNTRY[opts.timeZone] : undefined;
  if (tz && active.includes(tz)) return tz;
  for (const part of (opts.acceptLanguage ?? "").split(",")) {
    const m = part.trim().match(/^[a-z]{2,3}-([A-Z]{2})\b/i);
    if (m && active.includes(m[1].toUpperCase())) return m[1].toUpperCase();
  }
  return null;
}

/** Mobile number in E.164 (SRS §3.1). The dial code comes from the chosen country but the user may override it. */
export function toE164(dialCode: string, input: string): string | null {
  const raw = (input ?? "").trim();
  let digits: string;
  if (raw.startsWith("+")) digits = raw.slice(1).replace(/\D/g, "");
  else if (raw.startsWith("00")) digits = raw.slice(2).replace(/\D/g, "");
  else {
    const national = raw.replace(/\D/g, "").replace(/^0+/, "");
    if (!dialCode || !national) return null;
    digits = dialCode + national;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
}

/** Postcode check against the country's pattern (SRS §3.2). Empty pattern = any non-empty value up to 12 characters. */
export function postcodeValid(pattern: string, value: string) {
  const v = value.trim();
  if (!v || v.length > 12) return false;
  if (!pattern) return true;
  try { return new RegExp(pattern).test(v); } catch { return true; }
}

/** Great-circle distance in km (nearby hospitals; computed on the device, nothing is stored). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Notification categories (SRS §7.1). `locked` ones cannot be switched off. */
export const NOTIFICATION_CATEGORIES = {
  ACCOUNT: { locked: true }, SECURITY: { locked: true }, APPOINTMENTS: { locked: false }, HEALTH: { locked: false },
  EMERGENCY: { locked: false }, ORDERS: { locked: false }, PAYMENTS: { locked: false }, RECEIPTS: { locked: true },
  PRESCRIPTIONS: { locked: false }, GENERAL: { locked: false },
} as const;
export type NotificationCategory = keyof typeof NOTIFICATION_CATEGORIES;
export const NOTIFICATION_CHANNELS = ["IN_APP", "EMAIL", "SMS", "PUSH"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];
/** Whether a message may be sent: locked categories always; otherwise unless the user switched that channel off. */
export function allowedToSend(category: string | null | undefined, channel: string, prefs: { category: string; channel: string; enabled: boolean }[]) {
  if (!category) return true; // legacy messages without a category are treated as essential
  const c = NOTIFICATION_CATEGORIES[category as NotificationCategory];
  if (!c || c.locked) return true;
  const p = prefs.find((x) => x.category === category && x.channel === channel);
  return p ? p.enabled : true;
}

/** Medical information card blood groups (SRS §9.2); "" = not given. */
export const BLOOD_GROUPS = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "UNKNOWN"] as const;
