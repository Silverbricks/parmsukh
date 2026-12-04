import "server-only";
import { db } from "./db";
import { num, optStr, str } from "./format";
import { cleanSystems, effectiveStatus, practitionerProblems, PRACTICE_TYPES } from "./practitioners";

/** Shared by the practitioner portal and the admin practitioner pages, so both apply the same rules. */

export function profileFromForm(fd: FormData, practiceType: string, current: { fee: number }) {
  return {
    qualifications: str(fd, "qualifications").slice(0, 300), registrationNo: optStr(fd, "registrationNo"), registrationBody: optStr(fd, "registrationBody"),
    specialisations: str(fd, "specialisations").slice(0, 300), systems: cleanSystems(practiceType, fd.getAll("systems").map(String)).join(","),
    experienceYears: Math.max(0, Math.min(70, num(fd, "experienceYears") ?? 0)), languages: str(fd, "languages").slice(0, 200),
    fee: Math.max(0, num(fd, "fee") ?? current.fee), followUpFee: Math.max(0, num(fd, "followUpFee") ?? 0),
    slotMinutes: Math.max(10, Math.min(120, num(fd, "slotMinutes") ?? 30)), bio: str(fd, "bio").slice(0, 3000),
    onlineAvailable: fd.get("onlineAvailable") === "on", inPersonAvailable: fd.get("inPersonAvailable") === "on", phoneAvailable: fd.get("phoneAvailable") === "on",
    bookingMode: str(fd, "bookingMode") === "REQUEST" ? "REQUEST" : "INSTANT",
  };
}

/** Changing any of these after verification sends the practitioner back for verification and stops new bookings. */
export const CREDENTIAL_FIELDS = ["qualifications", "registrationNo", "registrationBody", "systems"] as const;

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
