import { evaluateSafety, type SafetyRule } from "./safety";
import { CONCERNS, EVIDENCE_ORDER, shownInCountry, splitList, type ConcernKey, type EvidenceLabel } from "./library";

/**
 * Health guidance engine (SRS v4.1 §6, SRS v1.2 §4). Deterministic and unit-tested.
 * It gives education and care pathways only: it never diagnoses, names a remedy as right for a person,
 * or gives a dose. Emergency screening always runs first and stops everything else.
 * The output is built only from reviewed, published library entries. A language-model layer can later
 * rephrase that output, but it can never add or remove a safety outcome decided here.
 */

export const FOR_WHOM = {
  SELF: "For myself", SOMEONE_ELSE: "For someone else", CHILD: "For my child",
  ELDERLY: "For an elderly family member", DEPENDANT: "For another family member or dependant",
} as const;
export const DURATIONS = {
  LT_24H: "Less than 24 hours", DAYS_1_7: "1–7 days", WEEKS_1_4: "1–4 weeks", MONTHS_1_6: "1–6 months", GT_6M: "More than 6 months",
} as const;
export const SEVERITIES = { MILD: "Mild", MODERATE: "Moderate", SEVERE: "Severe", UNSURE: "Not sure" } as const;
export const PREFERENCES = {
  UNSURE: "Show all relevant options", HOMOEOPATHY: "Homoeopathy", AYURVEDA: "Ayurveda", HERBAL: "Herbal & natural", WELLNESS: "General wellness",
} as const;
export const PREGNANCY = { NA: "Not applicable", NO: "No", YES: "Yes, pregnant or breastfeeding", UNSURE: "Not sure" } as const;

/** Emergency questions asked of everyone. Each maps to a safety rule. */
export const EMERGENCY_QUESTIONS = [
  { id: "breathing", label: "Severe difficulty breathing", rule: "BREATHING_DIFFICULTY" },
  { id: "chest", label: "Chest pain or tightness", rule: "CHEST_PAIN" },
  { id: "stroke", label: "Face drooping, arm weakness or slurred speech", rule: "NEURO_WEAKNESS" },
  { id: "allergy", label: "Swelling of the face, lips or throat (severe allergic reaction)", rule: "ANAPHYLAXIS" },
  { id: "unconscious", label: "Unconscious, collapsed or very hard to wake", rule: "UNCONSCIOUS" },
  { id: "poisoning", label: "Poisoning or an overdose", rule: "POISONING" },
  { id: "bleeding", label: "Severe bleeding that will not stop", rule: "SEVERE_BLEEDING" },
  { id: "suicidal", label: "Thoughts of suicide or of not being able to stay safe", rule: "SUICIDAL_INTENT" },
] as const;

export type AgeBand = "INFANT" | "CHILD" | "ADOLESCENT" | "ADULT" | "OLDER_ADULT";
export const AGE_BAND_LABELS: Record<AgeBand, string> = {
  INFANT: "Under 2 years", CHILD: "2–11 years", ADOLESCENT: "12–17 years", ADULT: "18–64 years", OLDER_ADULT: "65 years and over",
};

export function ageBand(age: number): AgeBand {
  if (age < 2) return "INFANT";
  if (age < 12) return "CHILD";
  if (age < 18) return "ADOLESCENT";
  if (age < 65) return "ADULT";
  return "OLDER_ADULT";
}

/** Whole years between a YYYY-MM-DD birth date and `today` (YYYY-MM-DD). */
export function ageOn(dob: string, today: string) {
  const [by, bm, bd] = dob.split("-").map(Number), [ty, tm, td] = today.split("-").map(Number);
  let a = ty - by;
  if (tm < bm || (tm === bm && td < bd)) a--;
  return a;
}

export type GuidanceInput = {
  forWhom: keyof typeof FOR_WHOM; dob: string; country: string; concern: ConcernKey;
  duration: keyof typeof DURATIONS; severity: keyof typeof SEVERITIES; preference: keyof typeof PREFERENCES;
  pregnancy: keyof typeof PREGNANCY; emergency: string[]; description: string;
  hasConditions: boolean; hasAllergies: boolean; takesMedicines: boolean; guardianConfirmed: boolean;
};

export function validateInput(i: GuidanceInput, today: string): string | null {
  if (!(i.forWhom in FOR_WHOM)) return "Choose who the guidance is for.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.dob) || i.dob > today) return "Enter a valid date of birth.";
  const age = ageOn(i.dob, today);
  if (age > 120) return "Enter a valid date of birth.";
  if (!/^[A-Z]{2}$/.test(i.country)) return "Choose a country.";
  if (!(i.concern in CONCERNS)) return "Choose the main concern.";
  if (!(i.duration in DURATIONS)) return "Choose how long it has been going on.";
  if (!(i.severity in SEVERITIES)) return "Choose how severe it is.";
  if (!(i.preference in PREFERENCES)) return "Choose an approach.";
  if (!(i.pregnancy in PREGNANCY)) return "Answer the pregnancy question.";
  if (age < 18 && !i.guardianConfirmed) return "For anyone under 18, a parent or guardian must complete this with them. Please confirm.";
  if (i.description.length > 1000) return "Please keep the description under 1,000 characters.";
  return null;
}

export type Outcome = "EMERGENCY" | "URGENT" | "SEE_DOCTOR" | "SEE_PRACTITIONER" | "INFORMATION";

export type Assessment = {
  outcome: Outcome; ageBand: AgeBand; age: number; rules: SafetyRule[];
  showLibrary: boolean; cautions: string[]; reasons: string[]; equipment: boolean;
};

const EQUIPMENT_CONCERNS: ConcernKey[] = ["MOBILITY", "JOINT_MUSCLE", "BACK_NECK", "ELDERLY_LIVING"];

export function assess(i: GuidanceInput, today: string): Assessment {
  const age = ageOn(i.dob, today), band = ageBand(age);
  const flags = EMERGENCY_QUESTIONS.filter((q) => i.emergency.includes(q.id)).map((q) => q.rule);
  const rules = evaluateSafety({ text: i.description, flags });
  const reasons: string[] = [];

  let outcome: Outcome;
  if (rules.some((r) => r.urgency === "EMERGENCY")) outcome = "EMERGENCY";
  else if (rules.some((r) => r.urgency === "URGENT")) outcome = "URGENT";
  else if (rules.length) { outcome = "SEE_DOCTOR"; reasons.push("Your description mentions a symptom that should be checked by a medical doctor."); }
  else if (band === "INFANT") { outcome = "SEE_DOCTOR"; reasons.push("Babies and children under 2 should always be assessed by a medical doctor or qualified practitioner."); }
  else if (i.severity === "SEVERE") { outcome = "SEE_DOCTOR"; reasons.push("A severe concern should be assessed by a medical doctor before trying anything else."); }
  else {
    if (band === "CHILD" || band === "ADOLESCENT") reasons.push("Children and teenagers should see a practitioner before using any product.");
    if (i.pregnancy === "YES") reasons.push("During pregnancy or breastfeeding, check with a practitioner before using any product.");
    if (i.duration === "MONTHS_1_6" || i.duration === "GT_6M") reasons.push("A concern lasting more than a month deserves a professional assessment.");
    if (i.hasConditions) reasons.push("Existing health conditions change which products are suitable.");
    outcome = reasons.length ? "SEE_PRACTITIONER" : "INFORMATION";
  }

  const cautions: string[] = [];
  if (i.takesMedicines) cautions.push("Herbal and natural products can interact with medicines. Show your doctor or practitioner everything you take. Do not stop or change prescribed medicines.");
  if (i.hasAllergies) cautions.push("Check every ingredient list against your allergies before using a product.");
  if (i.pregnancy === "YES" || i.pregnancy === "UNSURE") cautions.push("Many herbal and Ayurvedic products are not suitable during pregnancy or breastfeeding.");
  if (band === "OLDER_ADULT") cautions.push("Older adults can be more sensitive to side effects and interactions.");
  if (band === "CHILD" || band === "ADOLESCENT") cautions.push("Use products for children only on a practitioner's advice.");
  if (i.hasConditions) cautions.push("Long-term conditions (for example kidney, liver or heart conditions) can make some natural products unsafe.");
  cautions.push("Natural does not always mean safe. Product quality varies, so buy only from licensed manufacturers.");

  const showLibrary = outcome === "SEE_PRACTITIONER" || outcome === "INFORMATION";
  return {
    outcome, ageBand: band, age, rules, showLibrary, cautions, reasons,
    equipment: showLibrary && EQUIPMENT_CONCERNS.includes(i.concern) && band !== "INFANT",
  };
}

type EntryLike = { id: string; system: string; evidenceLabel: string; concerns: string; countries: string; minAge: number; status: string };

/** Published entries for this concern, country, age and preferred approach; best evidence first, at most `limit`. */
export function selectEntries<E extends EntryLike>(entries: E[], i: Pick<GuidanceInput, "concern" | "country" | "preference">, age: number, limit = 6): E[] {
  return entries
    .filter((e) => e.status === "PUBLISHED")
    .filter((e) => splitList(e.concerns).includes(i.concern))
    .filter((e) => shownInCountry(e.countries, i.country))
    .filter((e) => e.minAge <= age)
    .filter((e) => i.preference === "UNSURE" || e.system === i.preference)
    .sort((a, b) => EVIDENCE_ORDER.indexOf(a.evidenceLabel as EvidenceLabel) - EVIDENCE_ORDER.indexOf(b.evidenceLabel as EvidenceLabel))
    .slice(0, limit);
}

export const OUTCOME_TEXT: Record<Outcome, { title: string; text: string }> = {
  EMERGENCY: { title: "Get emergency help now", text: "Call your emergency number or go to the nearest emergency department. Do not wait and do not use natural remedies instead." },
  URGENT: { title: "Get medical help today", text: "Please see a medical doctor or go to urgent care today. Natural options are not a substitute for this." },
  SEE_DOCTOR: { title: "See a medical doctor first", text: "Please arrange an assessment with a medical doctor before trying natural options." },
  SEE_PRACTITIONER: { title: "A practitioner should assess this", text: "Book a qualified practitioner to look at this with you. The information below is general education only." },
  INFORMATION: { title: "General information", text: "Here is general education about natural approaches. See a practitioner if things do not improve or get worse." },
};

export const DISCLAIMER = "This is educational guidance, not a diagnosis or prescription. It does not replace an assessment by a qualified professional.";
