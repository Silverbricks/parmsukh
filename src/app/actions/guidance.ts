"use server";
import { limited } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { localizeRows } from "@/lib/content-i18n";
import { getSession } from "@/lib/auth";
import { istNow, str } from "@/lib/format";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { EQUIPMENT_CATEGORIES } from "@/lib/catalog";
import { getT } from "@/i18n/server";
import { DISCLAIMER, OUTCOME_TEXT, assess, selectEntries, validateInput, type GuidanceInput, type Outcome } from "@/lib/guidance";
import { verifiedNationalNumbers } from "@/lib/emergency";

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

/** Translation keys for the English text produced by lib/guidance (the lib keeps its English and its logic). */
const TEXT_KEYS: Record<string, string> = {
  "Choose who the guidance is for.": "guidance.err.forWhom",
  "Enter a valid date of birth.": "guidance.err.dob",
  "Choose a country.": "guidance.err.country",
  "Choose the main concern.": "guidance.err.concern",
  "Choose how long it has been going on.": "guidance.err.duration",
  "Choose how severe it is.": "guidance.err.severity",
  "Choose an approach.": "guidance.err.preference",
  "Answer the pregnancy question.": "guidance.err.pregnancy",
  "For anyone under 18, a parent or guardian must complete this with them. Please confirm.": "guidance.err.guardian",
  "Please keep the description under 1,000 characters.": "guidance.err.description",
  "Your description mentions a symptom that should be checked by a medical doctor.": "guidance.reason.mentions",
  "Babies and children under 2 should always be assessed by a medical doctor or qualified practitioner.": "guidance.reason.infant",
  "A severe concern should be assessed by a medical doctor before trying anything else.": "guidance.reason.severe",
  "Children and teenagers should see a practitioner before using any product.": "guidance.reason.child",
  "During pregnancy or breastfeeding, check with a practitioner before using any product.": "guidance.reason.pregnancy",
  "A concern lasting more than a month deserves a professional assessment.": "guidance.reason.long",
  "Existing health conditions change which products are suitable.": "guidance.reason.conditions",
  "Herbal and natural products can interact with medicines. Show your doctor or practitioner everything you take. Do not stop or change prescribed medicines.": "guidance.caution.medicines",
  "Check every ingredient list against your allergies before using a product.": "guidance.caution.allergies",
  "Many herbal and Ayurvedic products are not suitable during pregnancy or breastfeeding.": "guidance.caution.pregnancy",
  "Older adults can be more sensitive to side effects and interactions.": "guidance.caution.older",
  "Use products for children only on a practitioner's advice.": "guidance.caution.children",
  "Long-term conditions (for example kidney, liver or heart conditions) can make some natural products unsafe.": "guidance.caution.conditions",
  "Natural does not always mean safe. Product quality varies, so buy only from licensed manufacturers.": "guidance.caution.natural",
  [DISCLAIMER]: "guidance.disclaimer",
};
type Tr = Awaited<ReturnType<typeof getT>>;
const tx = (t: Tr, text: string) => (TEXT_KEYS[text] ? t.maybe(TEXT_KEYS[text]) ?? text : text);

/**
 * Runs health guidance. Free text, conditions, allergies and medicines are used only for this request and
 * are never stored or logged. Only coded answers are saved, and a guest's record is deleted after 24 hours.
 */
export async function runGuidance(_: GuidanceState, fd: FormData): Promise<GuidanceState> {
  const today = istNow().date;
  const t = await getT();
  const wait = await limited("guidance");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const input: GuidanceInput = {
    forWhom: str(fd, "forWhom") as GuidanceInput["forWhom"], dob: str(fd, "dob"), country: str(fd, "country").toUpperCase() || DEFAULT_COUNTRY,
    concern: str(fd, "concern") as GuidanceInput["concern"], duration: str(fd, "duration") as GuidanceInput["duration"],
    severity: str(fd, "severity") as GuidanceInput["severity"], preference: (str(fd, "preference") || "UNSURE") as GuidanceInput["preference"],
    pregnancy: (str(fd, "pregnancy") || "NA") as GuidanceInput["pregnancy"], emergency: fd.getAll("emergency").map(String),
    description: str(fd, "description"), hasConditions: fd.get("hasConditions") === "on", hasAllergies: fd.get("hasAllergies") === "on",
    takesMedicines: fd.get("takesMedicines") === "on", guardianConfirmed: fd.get("guardianConfirmed") === "on",
  };
  const found = await db.country.findUnique({ where: { code: input.country } });
  if (!found) return { error: t("guidance.err.country") };
  // Only a verified number is ever shown (Emergency Services SRS §6, §10.2); "" means "your local emergency number".
  const country = { ...found, emergencyNumber: (await verifiedNationalNumbers())[found.code] ?? "" };
  // Emergency screening runs even before the rest of the form is validated: a red flag always gets an answer.
  const invalid = validateInput(input, today);
  const a = invalid ? null : assess(input, today);
  if (invalid) {
    const quick = assess({ ...input, dob: /^\d{4}-\d{2}-\d{2}$/.test(input.dob) && input.dob <= today ? input.dob : "1990-01-01", severity: "UNSURE", guardianConfirmed: true }, today);
    if (quick.outcome !== "EMERGENCY") return { error: tx(t, invalid) };
    return { result: build(t, quick, input, country, [], false) };
  }
  const live = country.enabled && country.guidanceEnabled;
  const entries = a!.showLibrary && live && country.libraryEnabled
    ? await localizeRows("library", selectEntries(await db.libraryEntry.findMany({ where: { status: "PUBLISHED" } }), input, a!.age))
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
  return { result: build(t, a!, input, country, entries, !!userId) };
}

function build(
  tr: Tr, a: ReturnType<typeof assess>, input: GuidanceInput,
  country: { name: string; emergencyNumber: string; urgentNumber: string; enabled: boolean; guidanceEnabled: boolean; equipmentEnabled: boolean },
  entries: { slug: string; title: string; system: string; summary: string; evidenceLabel: string; safety: string }[], saved: boolean,
): GuidanceResult {
  const t = OUTCOME_TEXT[a.outcome];
  const live = country.enabled && country.guidanceEnabled;
  const systems = input.preference === "HOMOEOPATHY" || input.preference === "AYURVEDA" ? [input.preference] : ["AYURVEDA", "HOMOEOPATHY"];
  const equipment = a.equipment && live && country.equipmentEnabled
    ? EQUIPMENT_CATEGORIES.filter((c) => (input.concern === "MOBILITY" || input.concern === "ELDERLY_LIVING" ? c.mobility || c.slug === "bathroom-aids" || c.slug === "daily-living-aids" : c.slug === "support-products" || c.slug === "exercise-equipment"))
      .map((c) => ({ slug: c.slug, name: tr.label("labels.equipmentCategory", c.slug, c.name) }))
    : [];
  return {
    outcome: a.outcome, title: tr.label("guidance.outcome", `${a.outcome}.title`, t.title), text: tr.label("guidance.outcome", `${a.outcome}.text`, t.text),
    reasons: a.reasons.map((x) => tx(tr, x)),
    rules: a.rules.map((r) => ({ id: r.id, title: tr.label("guidance.rule", `${r.id}.title`, r.title), urgency: r.urgency })),
    emergencyNumber: country.emergencyNumber, urgentNumber: country.urgentNumber, countryName: country.name, countryLive: live,
    cautions: a.showLibrary ? a.cautions.map((x) => tx(tr, x)) : [],
    entries: entries.map((e) => ({ slug: e.slug, title: e.title, system: e.system, summary: e.summary, evidenceLabel: e.evidenceLabel, safety: e.safety })),
    practitionerSystems: a.outcome === "EMERGENCY" || a.outcome === "URGENT" ? [] : systems,
    equipment, disclaimer: tx(tr, DISCLAIMER), saved,
  };
}
