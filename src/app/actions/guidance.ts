"use server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { istNow, str } from "@/lib/format";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { EQUIPMENT_CATEGORIES } from "@/lib/catalog";
import { DISCLAIMER, OUTCOME_TEXT, assess, selectEntries, validateInput, type GuidanceInput, type Outcome } from "@/lib/guidance";

export type GuidanceResult = {
  outcome: Outcome; title: string; text: string; reasons: string[];
  rules: { id: string; title: string; urgency: string }[];
  emergencyNumber: string; urgentNumber: string; countryName: string; countryLive: boolean;
  cautions: string[];
  entries: { slug: string; title: string; system: string; summary: string; evidenceLabel: string; safety: string }[];
  practitionerSystems: string[]; equipment: { slug: string; name: string }[];
  disclaimer: string; saved: boolean;
};
export type GuidanceState = null | { error: string } | { result: GuidanceResult };

const GUEST_RETENTION_MS = 24 * 3600 * 1000;

/**
 * Runs health guidance. Free text, conditions, allergies and medicines are used only for this request and
 * are never stored or logged. Only coded answers are saved, and a guest's record is deleted after 24 hours.
 */
export async function runGuidance(_: GuidanceState, fd: FormData): Promise<GuidanceState> {
  const today = istNow().date;
  const input: GuidanceInput = {
    forWhom: str(fd, "forWhom") as GuidanceInput["forWhom"], dob: str(fd, "dob"), country: str(fd, "country").toUpperCase() || DEFAULT_COUNTRY,
    concern: str(fd, "concern") as GuidanceInput["concern"], duration: str(fd, "duration") as GuidanceInput["duration"],
    severity: str(fd, "severity") as GuidanceInput["severity"], preference: (str(fd, "preference") || "UNSURE") as GuidanceInput["preference"],
    pregnancy: (str(fd, "pregnancy") || "NA") as GuidanceInput["pregnancy"], emergency: fd.getAll("emergency").map(String),
    description: str(fd, "description"), hasConditions: fd.get("hasConditions") === "on", hasAllergies: fd.get("hasAllergies") === "on",
    takesMedicines: fd.get("takesMedicines") === "on", guardianConfirmed: fd.get("guardianConfirmed") === "on",
  };
  const country = await db.country.findUnique({ where: { code: input.country } });
  if (!country) return { error: "Choose a country." };
  // Emergency screening runs even before the rest of the form is validated: a red flag always gets an answer.
  const invalid = validateInput(input, today);
  const a = invalid ? null : assess(input, today);
  if (invalid) {
    const quick = assess({ ...input, dob: /^\d{4}-\d{2}-\d{2}$/.test(input.dob) && input.dob <= today ? input.dob : "1990-01-01", severity: "UNSURE", guardianConfirmed: true }, today);
    if (quick.outcome !== "EMERGENCY") return { error: invalid };
    return { result: build(quick, input, country, [], false) };
  }
  const live = country.enabled && country.guidanceEnabled;
  const entries = a!.showLibrary && live && country.libraryEnabled
    ? selectEntries(await db.libraryEntry.findMany({ where: { status: "PUBLISHED" } }), input, a!.age)
    : [];
  const s = await getSession();
  const userId = s?.role === "PATIENT" ? s.uid : null;
  await db.guidanceSession.deleteMany({ where: { userId: null, createdAt: { lt: new Date(Date.now() - GUEST_RETENTION_MS) } } });
  await db.guidanceSession.create({
    data: {
      userId, forWhom: input.forWhom, ageBand: a!.ageBand, countryCode: country.code, concern: input.concern, duration: input.duration,
      severity: input.severity, preference: input.preference, outcome: a!.outcome,
      ruleIds: JSON.stringify(a!.rules.map((r) => r.id)), entryIds: JSON.stringify(entries.map((e) => e.id)),
    },
  });
  return { result: build(a!, input, country, entries, !!userId) };
}

function build(
  a: ReturnType<typeof assess>, input: GuidanceInput,
  country: { name: string; emergencyNumber: string; urgentNumber: string; enabled: boolean; guidanceEnabled: boolean; equipmentEnabled: boolean },
  entries: { slug: string; title: string; system: string; summary: string; evidenceLabel: string; safety: string }[], saved: boolean,
): GuidanceResult {
  const t = OUTCOME_TEXT[a.outcome];
  const live = country.enabled && country.guidanceEnabled;
  const systems = input.preference === "HOMOEOPATHY" || input.preference === "AYURVEDA" ? [input.preference] : ["AYURVEDA", "HOMOEOPATHY"];
  const equipment = a.equipment && live && country.equipmentEnabled
    ? EQUIPMENT_CATEGORIES.filter((c) => (input.concern === "MOBILITY" || input.concern === "ELDERLY_LIVING" ? c.mobility || c.slug === "bathroom-aids" || c.slug === "daily-living-aids" : c.slug === "support-products" || c.slug === "exercise-equipment"))
      .map((c) => ({ slug: c.slug, name: c.name }))
    : [];
  return {
    outcome: a.outcome, title: t.title, text: t.text, reasons: a.reasons,
    rules: a.rules.map((r) => ({ id: r.id, title: r.title, urgency: r.urgency })),
    emergencyNumber: country.emergencyNumber, urgentNumber: country.urgentNumber, countryName: country.name, countryLive: live,
    cautions: a.showLibrary ? a.cautions : [],
    entries: entries.map((e) => ({ slug: e.slug, title: e.title, system: e.system, summary: e.summary, evidenceLabel: e.evidenceLabel, safety: e.safety })),
    practitionerSystems: a.outcome === "EMERGENCY" || a.outcome === "URGENT" ? [] : systems,
    equipment, disclaimer: DISCLAIMER, saved,
  };
}
