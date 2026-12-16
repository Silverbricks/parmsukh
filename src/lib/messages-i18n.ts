// Translates the English messages returned by shared lib code (OTP codes, uploads, practitioner locations and
// verification, patient booking changes, family members, translation review) at the place they are shown.
// The lib functions stay English: their unit tests assert the English text. Unknown messages are returned unchanged.
// Content-workflow messages (library, conditions, products, appointments) are handled by content-problems-i18n.ts.
import type { T } from "@/i18n/format";
import { PRACTITIONER_ACTIONS, PRACTITIONER_STATUSES } from "./practitioners";
import { translateProblem } from "./content-problems-i18n";

const EXACT: Record<string, string> = {
  "Too many code requests. Please wait a few minutes.": "otp.tooMany",
  "We can't send verification codes right now. Please call the clinic.": "otp.unavailable",
  "We couldn't send the code. Please check the email address and try again.": "otp.sendFailed",
  "Code expired. Please request a new one.": "otp.expired",
  "Too many attempts. Request a new code.": "otp.attempts",
  "Incorrect code.": "otp.incorrect",
  "Please wait a minute before asking for another code.": "otp.wait",
  "Too many codes tried. Please wait a few minutes.": "otp.tooManyChecks",
  "Please choose a file.": "file.choose",
  "File is larger than 10 MB.": "file.tooLarge",
  "Only PDF, JPG, PNG or WEBP files are allowed.": "file.type",
  "Enter the clinic name, address and city.": "location.required",
  "PIN code must be 6 digits.": "location.pinCode",
  "Unknown action.": "practitioner.unknownAction",
  "You cannot take this action.": "practitioner.cannotTakeAction",
  "Please give a reason.": "practitioner.giveReason",
  "Choose the practitioner category.": "practitioner.category",
  "Add your qualifications.": "practitioner.qualifications",
  "Add your professional registration number and the council or board you are registered with.": "practitioner.registration",
  "A physiotherapist can offer physiotherapy appointments only, and a natural healthcare practitioner cannot offer physiotherapy.": "practitioner.systemsMismatch",
  "Set an appointment fee.": "practitioner.fee",
  "Appointment length must be between 10 and 120 minutes.": "practitioner.slotLength",
  "Offer at least one appointment type (in person, video or phone).": "practitioner.oneType",
  "Add at least one clinic location for in-person appointments.": "practitioner.location",
  "Set your weekly availability.": "practitioner.availability",
  "Upload a qualification certificate.": "practitioner.qualificationDoc",
  "Upload your professional registration certificate.": "practitioner.registrationDoc",
  "Only upcoming bookings can be changed.": "booking.onlyUpcoming",
  "First name is required.": "family.firstName",
  "Enter a valid date of birth.": "family.dob",
  "Choose the relationship.": "family.relationship",
  "Unknown language.": "translationsAdmin.unknownLanguage",
  "The translation cannot be empty.": "translationsAdmin.empty",
};

const practitionerStatus = (t: T, lowered: string) => {
  const code = Object.entries(PRACTITIONER_STATUSES).find(([, v]) => v.toLowerCase() === lowered)?.[0] ?? lowered.toUpperCase();
  return t.label("labels.practitionerStatus", code, lowered);
};
const practitionerAction = (t: T, label: string) => {
  const code = Object.entries(PRACTITIONER_ACTIONS).find(([, v]) => v.label === label)?.[0];
  if (code === "SUBMIT") return t("practitionerPortal.profile.submit");
  return code ? t.label("admin.practitionerAction", code, label) : label;
};

const PATTERNS: [RegExp, (t: T, m: RegExpMatchArray) => string][] = [
  [/^This practitioner is (.+); “(.+)” is not possible\.$/, (t, m) => t("messages.practitioner.notPossible", { status: practitionerStatus(t, m[1]), action: practitionerAction(t, m[2]) })],
  [/^Bookings can be changed online up to (\d+) hours before the appointment\. Please contact the practitioner\.$/, (t, m) => t("messages.booking.cutoff", { hours: m[1] })],
  [/^A booking can be rescheduled online at most (\d+) times\. Please cancel and book again\.$/, (t, m) => t("messages.booking.maxReschedules", { max: m[1] })],
  [/^Unknown key: (.+)$/, (t, m) => t("messages.translationsAdmin.unknownKey", { key: m[1] })],
  [/^Keep it under (\d+) characters\.$/, (t, m) => t("messages.translationsAdmin.tooLong", { max: m[1] })],
  [/^Keep these exactly as they are: (.*)$/, (t, m) => t("messages.translationsAdmin.keepTokens", { tokens: m[1] === "(none)" ? t("messages.translationsAdmin.none") : m[1] })],
];

/** The message in the reader's language; falls back to the content-workflow translations, then to the English text. */
export function translateMessage(t: T, msg: string): string;
export function translateMessage(t: T, msg: string | undefined): string | undefined;
export function translateMessage(t: T, msg: string | undefined): string | undefined {
  if (msg === undefined) return undefined;
  const k = EXACT[msg];
  if (k) return t(`messages.${k}`);
  for (const [re, fn] of PATTERNS) {
    const m = msg.match(re);
    if (m) return fn(t, m);
  }
  return translateProblem(t, msg);
}
