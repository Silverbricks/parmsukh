/** "Ask Parmsukh" enquiries. Pure rules, unit-tested. Practical questions only: no medical advice is given by reply. */

export const ENQUIRY_TOPICS = {
  BOOKING: "Booking or changing an appointment",
  PRACTITIONER: "Finding the right practitioner",
  CALL_BACK: "Please call me back about an appointment",
  ORDER: "An order or a product",
  ACCOUNT: "My account",
  FEEDBACK: "Feedback or a complaint about our service",
  OTHER: "Something else",
} as const;
export type EnquiryTopic = keyof typeof ENQUIRY_TOPICS;

/** Knowledge Centre "Ask PARMSUKH" categories (Homoeopathy SRS §11). General information only: never diagnosis or dosing. */
export const KNOWLEDGE_TOPICS = {
  HOMOEOPATHY_INFO: "General Homoeopathy information",
  INGREDIENTS: "Medicine ingredients",
  POTENCY: "Understanding potency",
  MEDICINE_SAFETY: "Medicine safety",
  SIDE_EFFECTS: "Side effects",
  PRODUCT_INFO: "Product information",
  AYURVEDA: "Ayurveda",
  HERBAL: "Herbal medicine",
  WELLNESS: "Natural wellness",
  PHYSIOTHERAPY: "Physiotherapy",
  APPOINTMENTS: "Appointments",
  OTHER_QUESTION: "Other questions",
} as const;
export const ALL_ENQUIRY_TOPICS = { ...ENQUIRY_TOPICS, ...KNOWLEDGE_TOPICS } as const;
export const ENQUIRY_LANGUAGES = ["en", "hi", "pa"] as const;

export const ENQUIRY_STATUSES = { NEW: "New", IN_PROGRESS: "In progress", CLOSED: "Closed" } as const;

/** At most this many enquiries per email address per hour (spam and abuse protection). */
export const ENQUIRY_LIMIT_PER_HOUR = 3;
export const ENQUIRY_MAX_LENGTH = 1000;

/** International phone numbers: 7–15 digits (the E.164 maximum), optional leading +. */
export const validIntlPhone = (p: string) => /^\+?\d{7,15}$/.test(p.replace(/[\s\-()]/g, ""));

export function enquiryProblem(e: { name: string; email: string | null; mobile: string; topic: string; message: string; consent: boolean; country?: string; source?: string }): string | null {
  if (!e.name.trim()) return "Please enter your name.";
  if (!e.email) return "Please enter a valid email address so we can reply.";
  const india = !e.country || e.country === "IN";
  if (e.mobile && india && !/^[6-9]\d{9}$/.test(e.mobile)) return "Mobile number must be 10 digits.";
  if (e.mobile && !india && !validIntlPhone(e.mobile)) return "Enter a phone number with 7 to 15 digits, including the country code.";
  if (!(e.topic in (e.source === "knowledge" ? KNOWLEDGE_TOPICS : ENQUIRY_TOPICS))) return "Choose what your enquiry is about.";
  if (e.message.trim().length < 10) return "Please write a little more about your enquiry.";
  if (e.message.length > ENQUIRY_MAX_LENGTH) return `Please keep your message under ${ENQUIRY_MAX_LENGTH} characters.`;
  if (!e.consent) return "Please agree that we may use your details to reply.";
  return null;
}
