// Translates the English rule messages produced by entryProblems (library), conditionProblems (conditions),
// productProblems / checkProductAction (catalog), checkEntryAction (library) and checkAppointmentAction (practitioners)
// at the place they are shown. The rule functions themselves stay English (unit tests assert their output);
// an unknown message is shown unchanged.
import type { T } from "@/i18n/format";
import { navId } from "./navigation";
import { ENTRY_ACTIONS } from "./library";
import { PRODUCT_ACTIONS } from "./catalog";
import { APPOINTMENT_ACTIONS } from "./practitioners";

const EXACT: Record<string, string> = {
  "Choose a library.": "chooseLibrary",
  "Title is required.": "titleRequired",
  "You can only change content you wrote.": "notYours",
  "Write a summary of at least 40 characters.": "summary40",
  "Choose an evidence label.": "chooseEvidence",
  "Homoeopathy entries cannot carry the “Established evidence” label.": "homoeoEstablished",
  "Safety information is required (warnings, interactions, who should avoid it).": "safetyRequired",
  "List at least one source.": "sourceRequired",
  "Tag at least one concern category.": "concernRequired",
  "Contraindications are required for herbal entries.": "contraindicationsRequired",
  "Interactions are required for herbal entries.": "interactionsRequired",
  "Name is required.": "nameRequired",
  "Choose a category.": "chooseCategory",
  "Choose a group that belongs to the category.": "chooseSubgroup",
  'Write each FAQ as a "Q:" line followed by an "A:" line.': "faqFormat",
  "Write an overview of at least 60 characters.": "overview60",
  "Describe the common signs.": "signsRequired",
  "Say when to see a doctor.": "seekHelpRequired",
  "List the warning signs that need emergency care.": "emergencyRequired",
  "Choose an evidence label for the natural approaches.": "evidenceForApproaches",
  "Search description must be 160 characters or fewer.": "seo160",
  "Prescription-only products cannot be sold on PARMSUKH.": "prescriptionBlocked",
  "The category does not belong to this store (natural products vs equipment).": "wrongStore",
  "Manufacturer is required.": "manufacturerRequired",
  "Warnings and precautions are required.": "warningsRequired",
  "Regulatory classification / licence details are required.": "regulatoryRequired",
  "Ingredients are required for natural products.": "ingredientsRequired",
  "Equipment must be in one of the allowed equipment categories.": "equipmentCategory",
  "Intended use is required for equipment.": "intendedUseRequired",
  "Maximum user weight is required for mobility aids.": "weightRequired",
  "Unknown action.": "unknownAction",
  "You do not have permission for this action.": "noPermission",
  "The author of an entry cannot approve it. Another reviewer must.": "authorCannotApprove",
  "The person who submitted a product cannot approve it.": "submitterCannotApprove",
  "You can only record attendance once the appointment time has passed.": "attendanceTooEarly",
  "This appointment time has already passed.": "timePassed",
  "Please give the patient a short reason.": "giveReason",
  // Natural Health & Treatment Library (23 Dec 2026): linked entries and formulas.
  "A linked entry must point to a Sexual Health page address (/sexual-health/topic/page).": "linkToInvalid",
  "Write a library card description of at least 40 characters.": "linkSummary40",
  "Linked entry text contains a dose or dosing schedule.": "linkDose",
  'Linked entry text contains a claim that is not allowed (cure, guarantee, "no side effects", miracle).': "linkClaim",
  "Formula name is required.": "formulaName",
  "Choose the medicine system.": "formulaSystem",
  "Choose the condition this formula is for.": "formulaCondition",
  "List the ingredients, one per line.": "formulaIngredients",
  "Describe the clinical evidence and its limitations.": "formulaEvidence",
  "Describe the traditional use.": "formulaTraditional",
  "State who should avoid it (contraindications).": "formulaContra",
  'State known medicine interactions ("None known" is an answer).': "formulaInteractions",
  "Choose the pregnancy safety status.": "formulaPregnancy",
  "Mineral preparations and shilajit need documented purity and contamination checks.": "formulaMinerals",
  "Pregnancy safety must be reviewed before approval.": "formulaPregnancyReview",
  "The author of a formula cannot approve it. Another practitioner must.": "formulaAuthor",
};

const FIELD = (t: T, field: string) => t.label("adminContent.field", navId(field), field);
const actionLabel = (t: T, label: string) => {
  const entry = Object.entries(ENTRY_ACTIONS).find(([, v]) => v.label === label)?.[0];
  if (entry) return t.label("adminContent.entryAction", entry, label);
  const product = Object.entries(PRODUCT_ACTIONS).find(([, v]) => v.label === label)?.[0];
  if (product) return t.label("adminContent.productAction", product, label);
  const appt = Object.entries(APPOINTMENT_ACTIONS).find(([, v]) => v.label === label)?.[0];
  if (appt) return t.label("practitionerPortal.apptAction", appt, label);
  return label;
};
const statusText = (t: T, status: string) => t.label("adminContent.statusText", status.toUpperCase().replace(" ", "_"), status);

const PATTERNS: [RegExp, (t: T, m: RegExpMatchArray) => string][] = [
  [/^(.+) contains a dose or dosing schedule\. Library content must not give doses\.$/, (t, m) => t("adminContent.problem.doseLibrary", { field: FIELD(t, m[1]) })],
  [/^(.+) contains a dose or dosing schedule\. Condition pages must not give doses\.$/, (t, m) => t("adminContent.problem.doseCondition", { field: FIELD(t, m[1]) })],
  [/^(.+) contains a dose or dosing schedule\. Say "follow the directions on the pack" instead\.$/, (t, m) => t("adminContent.problem.doseProduct", { field: FIELD(t, m[1]) })],
  [/^(.+) contains a claim that is not allowed \(cure, guarantee, "no side effects", miracle\)\.$/, (t, m) => t("adminContent.problem.claim", { field: FIELD(t, m[1]) })],
  [/^(.+) speaks as if diagnosing the reader \("you have…"\)\. Describe the condition in general terms\.$/, (t, m) => t("adminContent.problem.diagnosing", { field: FIELD(t, m[1]) })],
  [/^(.+) contains a dose or dosing schedule\. Formulas must not give doses\.$/, (t, m) => t("adminContent.problem.doseFormula", { field: FIELD(t, m[1]) })],
  [/^This formula is (.+); “(.+)” is not possible\.$/, (t, m) => t("adminContent.problem.formulaNotPossible", { status: statusText(t, m[1]), action: m[2] })],
  [/^Unknown practitioner category: (.+)\.$/, (t, m) => t("adminContent.problem.unknownSystem", { code: m[1] })],
  [/^This entry is (.+); “(.+)” is not possible\.$/, (t, m) => t("adminContent.problem.entryNotPossible", { status: statusText(t, m[1]), action: actionLabel(t, m[2]) })],
  [/^A product that is (.+) cannot be moved with “(.+)”\.$/, (t, m) => t("adminContent.problem.productNotPossible", { status: statusText(t, m[1]), action: actionLabel(t, m[2]) })],
  [/^This booking is (.+); “(.+)” is not possible\.$/, (t, m) => t("adminContent.problem.bookingNotPossible", { status: statusText(t, m[1]), action: actionLabel(t, m[2]) })],
];

/** The message in the visitor's language, or unchanged when it is not a known rule message. */
export function translateProblem(t: T, msg: string): string {
  const k = EXACT[msg];
  if (k) return t(`adminContent.problem.${k}`);
  for (const [re, fn] of PATTERNS) {
    const m = msg.match(re);
    if (m) return fn(t, m);
  }
  return msg;
}
