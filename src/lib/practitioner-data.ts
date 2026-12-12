import "server-only";
import { db } from "./db";
import { num, optStr, str } from "./format";
import { cleanSystems, effectiveStatus, practitionerProblems, PRACTICE_TYPES } from "./practitioners";
import {
  cleanSpecialties, isCategory, LANGUAGES, PRACTITIONER_CATEGORIES, PRACTITIONER_GENDERS, PRACTITIONER_TITLES, PROFESSIONAL_STATUSES, SPECIALTIES,
} from "./practitioner-rules";
import { normaliseEmail } from "./otp";
import { sealText } from "./secure-data";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pick = <T extends readonly string[]>(list: T, v: string) => ((list as readonly string[]).includes(v) ? v : "");

/** The practice type follows the category (a physiotherapist books physiotherapy only). Old records keep theirs. */
export const practiceTypeFor = (category: string, current: string) => (isCategory(category) ? PRACTITIONER_CATEGORIES[category].practiceType : current);

/** Personal, professional and contact details (Manage Practitioners SRS §1). Qualification and experience stay separate. */
export function identityFromForm(fd: FormData) {
  const langs = fd.getAll("lang").map(String).filter((l) => (LANGUAGES as readonly string[]).includes(l));
  const otherLang = str(fd, "langOther").slice(0, 80);
  const category = isCategory(str(fd, "category")) ? str(fd, "category") : "";
  const codes = cleanSpecialties(category, fd.getAll("specialties").map(String));
  const custom = str(fd, "specialtyCustom").slice(0, 200);
  return {
    title: pick(PRACTITIONER_TITLES, str(fd, "title")), firstName: str(fd, "firstName").slice(0, 80), middleName: str(fd, "middleName").slice(0, 80),
    lastName: str(fd, "lastName").slice(0, 80), displayName: str(fd, "displayName").slice(0, 120),
    gender: pick(PRACTITIONER_GENDERS, str(fd, "gender")) || null, dob: ISO.test(str(fd, "dob")) ? str(fd, "dob") : null,
    category, categoryOther: category === "OTHER" ? str(fd, "categoryOther").slice(0, 80) : "",
    professionalStatus: pick(PROFESSIONAL_STATUSES, str(fd, "professionalStatus")),
    specialtyCodes: codes.join(","), specialtyCustom: custom,
    // Public profile text stays as before: the English labels of the chosen specialisations plus any custom ones.
    specialisations: [...codes.map((c) => SPECIALTY_EN[c] ?? c), ...custom.split(",").map((x) => x.trim()).filter(Boolean)].join(", ").slice(0, 300),
    experienceMonths: Math.max(0, Math.min(11, num(fd, "experienceMonths") ?? 0)),
    registrationExpiry: ISO.test(str(fd, "registrationExpiry")) ? str(fd, "registrationExpiry") : null,
    previousWorkplace: str(fd, "previousWorkplace").slice(0, 200),
    onlineFee: Math.max(0, num(fd, "onlineFee") ?? 0),
    languages: [...langs, ...otherLang.split(",").map((x) => x.trim()).filter(Boolean)].join(", ").slice(0, 200),
    officialEmail: str(fd, "officialEmail") ? normaliseEmail(str(fd, "officialEmail")) : null,
    alternateMobile: str(fd, "alternateMobile").slice(0, 20) || null, whatsapp: str(fd, "whatsapp").slice(0, 20) || null,
  };
}

/** Residential address, encrypted (never shown publicly). Empty when no part is filled in. */
export function homeAddressFromForm(fd: FormData) {
  const a = { street: str(fd, "homeStreet").slice(0, 160), city: str(fd, "homeCity").slice(0, 80), state: str(fd, "homeState").slice(0, 80), country: str(fd, "homeCountry").slice(0, 60), postcode: str(fd, "homePostcode").slice(0, 12) };
  return Object.values(a).some(Boolean) ? sealText(JSON.stringify(a)) : "";
}

const SPECIALTY_EN: Record<string, string> = {
  GENERAL: "General healthcare", SKIN_HAIR: "Skin and hair", DIGESTIVE: "Digestive health", JOINT_MUSCLE: "Joint and muscular health",
  WOMENS: "Women's wellness", CHILDRENS: "Children's wellness", LIFESTYLE_NUTRITION: "Lifestyle and nutrition", STRESS: "Stress management",
  CHRONIC: "Chronic health support", SPORTS_REHAB: "Sports injury rehabilitation", BACK_NECK: "Back and neck care", POST_SURGERY: "Post-surgery rehabilitation", WEIGHT: "Weight management",
};
export const SPECIALTY_CODES = Object.keys(SPECIALTIES);

/** Shared by the practitioner portal and the admin practitioner pages, so both apply the same rules. */

export function profileFromForm(fd: FormData, practiceType: string, current: { fee: number }) {
  const identity = identityFromForm(fd);
  return {
    ...identity,
    qualifications: str(fd, "qualifications").slice(0, 300), registrationNo: optStr(fd, "registrationNo"), registrationBody: optStr(fd, "registrationBody"),
    systems: cleanSystems(practiceType, fd.getAll("systems").map(String)).join(","),
    experienceYears: Math.max(0, Math.min(70, num(fd, "experienceYears") ?? 0)),
    fee: Math.max(0, num(fd, "fee") ?? current.fee), followUpFee: Math.max(0, num(fd, "followUpFee") ?? 0),
    slotMinutes: Math.max(10, Math.min(120, num(fd, "slotMinutes") ?? 30)), bio: str(fd, "bio").slice(0, 3000),
    onlineAvailable: fd.get("onlineAvailable") === "on", inPersonAvailable: fd.get("inPersonAvailable") === "on", phoneAvailable: fd.get("phoneAvailable") === "on",
    bookingMode: str(fd, "bookingMode") === "REQUEST" ? "REQUEST" : "INSTANT",
  };
}

/** Changing any of these after verification sends the practitioner back for verification and stops new bookings. */
export const CREDENTIAL_FIELDS = ["qualifications", "registrationNo", "registrationBody", "systems", "category", "professionalStatus", "registrationExpiry"] as const;

export function credentialsChanged(before: Record<string, unknown>, after: Record<string, unknown>) {
  return CREDENTIAL_FIELDS.some((k) => (before[k] ?? "") !== (after[k] ?? ""));
}

export async function saveHours(doctorId: string, fd: FormData) {
  const blocks: { weekday: number; startTime: string; endTime: string }[] = [];
  for (let wd = 0; wd < 7; wd++) {
    for (const b of [0, 1]) {
      const st = str(fd, `s_${wd}_${b}`), en = str(fd, `e_${wd}_${b}`);
      if (/^\d{2}:\d{2}$/.test(st) && /^\d{2}:\d{2}$/.test(en) && st < en) blocks.push({ weekday: wd, startTime: st, endTime: en });
    }
  }
  await db.$transaction([db.doctorAvailability.deleteMany({ where: { doctorId } }), db.doctorAvailability.createMany({ data: blocks.map((b) => ({ ...b, doctorId })) })]);
  return blocks.length;
}

export function locationFromForm(fd: FormData) {
  const loc = { name: str(fd, "name").slice(0, 120), address: str(fd, "address").slice(0, 300), city: str(fd, "city").slice(0, 80), pinCode: str(fd, "pinCode").slice(0, 10) };
  if (!loc.name || !loc.address || !loc.city) return { error: "Enter the clinic name, address and city." } as const;
  if (loc.pinCode && !/^\d{6}$/.test(loc.pinCode)) return { error: "PIN code must be 6 digits." } as const;
  return { loc } as const;
}

/** Everything the verification checklist needs, for the portal and the admin review page. */
export async function verificationState(doctorId: string) {
  const d = await db.doctor.findUniqueOrThrow({
    where: { id: doctorId },
    include: { user: true, documents: { orderBy: { createdAt: "desc" } }, availability: true, locations: { orderBy: { createdAt: "asc" } }, leaves: { orderBy: { date: "asc" } } },
  });
  const problems = practitionerProblems(d, d.documents, d.availability.length, d.locations.filter((l) => l.active).length);
  return { d, problems, status: effectiveStatus(d), typeLabel: PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES] ?? d.practiceType };
}

/**
 * Checks shared by the portal and admin profile saves: names present, registration number not used by another
 * practitioner (compared without spaces or punctuation). Returns an error message key (practMgmt.err.*) or null.
 */
export async function profileProblem(doctorId: string | null, data: { firstName: string; lastName: string; registrationNo: string | null }) {
  if (!data.firstName || !data.lastName) return "names";
  const { normaliseRegNo } = await import("./practitioner-rules");
  const reg = normaliseRegNo(data.registrationNo);
  if (reg) {
    const others = await db.doctor.findMany({ where: { registrationNo: { not: null }, ...(doctorId ? { NOT: { id: doctorId } } : {}) }, select: { registrationNo: true } });
    if (others.some((o) => normaliseRegNo(o.registrationNo) === reg)) return "regNoUsed";
  }
  return null;
}

/** A free username like dr.firstname.lastname. */
export async function freeUsername(title: string, first: string, last: string) {
  const { makeUsername } = await import("./practitioner-rules");
  const taken = new Set((await db.doctor.findMany({ where: { username: { not: null } }, select: { username: true } })).map((d) => d.username));
  return makeUsername(title, first, last, (u) => taken.has(u));
}

/** Decrypted residential address for the form (the practitioner and administrators only). */
export async function openHomeAddress(sealed: string) {
  if (!sealed) return null;
  const { openText } = await import("./secure-data");
  try { return JSON.parse(openText(sealed) ?? "null") as { street: string; city: string; state: string; country: string; postcode: string } | null; } catch { return null; }
}
