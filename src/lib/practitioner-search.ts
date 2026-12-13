/**
 * Find a Practitioner SRS (2026-12-13): symptom-to-specialisation matching, services, location matching and the
 * next free appointment. Pure functions (no database), unit-tested.
 *
 * Safety: symptom words only narrow the list to practitioners with a matching area of interest. They never
 * diagnose, and red-flag words (lib/safety) are checked first so emergency guidance is shown before any match.
 */
import { CLINICAL_FUNCTIONS, effectivePermissions, type ClinicalFunction } from "./practitioner-rules";

/** Words a visitor might type, mapped to the specialisation codes in practitioner-rules SPECIALTIES. */
const SYMPTOM_WORDS: [RegExp, string[]][] = [
  [/digest|stomach|acid|bloat|constipat|diarrh|\bibs\b|\bgas\b|indigestion|pile|haemorrhoid|hemorrhoid|nausea|appetite/i, ["DIGESTIVE"]],
  [/skin|eczema|psoriasis|acne|pimple|rash|itch|hives|hair|dandruff|bald/i, ["SKIN_HAIR"]],
  [/joint|knee|arthrit|muscle|sprain|shoulder|\bhip\b|ankle|wrist|elbow|gout/i, ["JOINT_MUSCLE"]],
  [/\bback\b|neck|spine|spinal|sciatica|disc|posture|lumbar/i, ["BACK_NECK", "JOINT_MUSCLE"]],
  [/period|menstru|pcos|pcod|menopaus|pregnan|fertility|women/i, ["WOMENS"]],
  [/child|baby|infant|toddler|\bkids?\b|teen/i, ["CHILDRENS"]],
  [/stress|anxi|sleep|insomnia|tension|worry|low mood|burn ?out/i, ["STRESS"]],
  [/weight|obes|overweight/i, ["WEIGHT"]],
  [/nutrition|\bdiet\b|lifestyle|eating|fitness/i, ["LIFESTYLE_NUTRITION"]],
  [/sport|ligament|tendon|running injur|gym injur/i, ["SPORTS_REHAB"]],
  [/surgery|operation|post[- ]?op|replacement|fracture/i, ["POST_SURGERY"]],
  [/chronic|diabet|sugar|blood pressure|hypertension|thyroid|asthma|allerg|migraine|headache|long[- ]term/i, ["CHRONIC"]],
];

/** Specialisations that fit the words typed; empty when nothing is recognised (then all practitioners stay listed). */
export function specialtiesForSymptoms(text: string): string[] {
  const t = text.slice(0, 200);
  const out = new Set<string>();
  for (const [re, codes] of SYMPTOM_WORDS) if (re.test(t)) codes.forEach((c) => out.add(c));
  return [...out];
}

/** A practitioner fits when they list one of the specialisations, or list general wellbeing. */
export function fitsSpecialties(d: { specialtyCodes: string }, wanted: string[]) {
  if (!wanted.length) return true;
  const codes = d.specialtyCodes.split(",").filter(Boolean);
  return codes.includes("GENERAL") || wanted.some((w) => codes.includes(w));
}

/** Services shown to patients: the clinical functions this practitioner may offer today (category, approval, grants). */
export const SERVICES = CLINICAL_FUNCTIONS;
export function servicesOf(d: Parameters<typeof effectivePermissions>[0], today: string): ClinicalFunction[] {
  const p = effectivePermissions(d, today);
  return CLINICAL_FUNCTIONS.filter((f) => p.includes(f));
}

/** Suburb, city, postcode or address text: case-insensitive; a postcode matches by its start ("1510" finds 151001). */
export function matchesPlace(locations: { city: string; address: string; pinCode: string }[], place: string) {
  const p = place.trim().toLowerCase();
  if (!p) return true;
  if (/^\d{3,}$/.test(p)) return locations.some((l) => l.pinCode.replace(/\s/g, "").startsWith(p));
  return locations.some((l) => [l.city, l.address].some((x) => x.toLowerCase().includes(p)));
}

const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const addDays = (date: string, n: number) => { const d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekday = (date: string) => new Date(date + "T00:00:00Z").getUTCDay();

/** Same rules as lib/slots availableSlots (30-minute lead time today, leave days and clinic holidays closed). */
export const NEXT_AVAILABLE_DAYS = 21;
export function nextAvailable(
  d: { slotMinutes: number; availability: { weekday: number; startTime: string; endTime: string }[] },
  closed: Set<string>, taken: Set<string>, now: { date: string; time: string }, days = NEXT_AVAILABLE_DAYS,
): { date: string; time: string } | null {
  const step = d.slotMinutes >= 5 ? d.slotMinutes : 20;
  for (let i = 0; i < days; i++) {
    const date = addDays(now.date, i);
    if (closed.has(date)) continue;
    const blocks = d.availability.filter((a) => a.weekday === weekday(date)).sort((a, b) => a.startTime.localeCompare(b.startTime));
    for (const b of blocks)
      for (let m = toMin(b.startTime); m + step <= toMin(b.endTime); m += step) {
        if (i === 0 && m <= toMin(now.time) + 30) continue;
        const time = toTime(m);
        if (!taken.has(`${date} ${time}`)) return { date, time };
      }
  }
  return null;
}

/** "soon" filter: free within this many days. */
export const WITHIN = { today: 0, week: 6 } as const;
export const withinDays = (slot: { date: string } | null, today: string, days: number) => !!slot && slot.date <= addDays(today, days);
