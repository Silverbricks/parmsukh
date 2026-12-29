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
/** Lifestyle Guidance "Need Help? Contact PARMSUKH" categories (Lifestyle SRS §16). Support, never a clinical consultation. */
export const LIFESTYLE_TOPICS = {
  LIFESTYLE_GENERAL: "General lifestyle guidance",
  NUTRITION_EDUCATION: "Nutrition and diet education",
  WEBSITE_HELP: "Website assistance",
  PRACTITIONER_ENQUIRY: "Practitioner enquiry",
  APPOINTMENT_HELP: "Appointment assistance",
  CONTENT_CORRECTION: "Content correction",
  TECHNICAL_SUPPORT: "Technical support",
  LIFESTYLE_OTHER: "Other",
} as const;
/** Contact Us form categories (SRS-PAR-BOOK-001 §5, owner text 29 Dec 2026). */
export const CONTACT_TOPICS = {
  CONTACT_APPOINTMENT: "Appointment and booking",
  CONTACT_PRACTITIONER: "Practitioner enquiry",
  CONTACT_TRADITIONAL: "Ayurveda, Homoeopathy or Herbal Care",
  CONTACT_PHYSIO: "Physiotherapy appointments",
  CONTACT_ORDERS: "Products and orders",
  CONTACT_ACCOUNT: "Account and registration",
  CONTACT_BUSINESS: "Business and partnerships",
  CONTACT_OTHER: "Other enquiry",
} as const;
export const ALL_ENQUIRY_TOPICS = { ...ENQUIRY_TOPICS, ...KNOWLEDGE_TOPICS, ...LIFESTYLE_TOPICS, ...CONTACT_TOPICS } as const;
/** Contact Us: a subject is required (up to this length), and a form sent faster than a person could fill it is ignored. */
export const CONTACT_SUBJECT_MAX = 150;
export const CONTACT_MIN_FILL_MS = 3000;
/** Sent too fast to be a person (the page writes the time it was opened into the form). */
export const tooFast = (startedAt: number, now: number) => !Number.isFinite(startedAt) || startedAt <= 0 || now - startedAt < CONTACT_MIN_FILL_MS;
/** Where an enquiry came from: the general Ask form, the Knowledge Centre form or the Lifestyle Guidance form. */
export const ENQUIRY_SOURCES = ["ask", "knowledge", "lifestyle", "contact"] as const;
export type EnquirySource = (typeof ENQUIRY_SOURCES)[number];
export const topicsFor = (source?: string) => (source === "knowledge" ? KNOWLEDGE_TOPICS : source === "lifestyle" ? LIFESTYLE_TOPICS : source === "contact" ? CONTACT_TOPICS : ENQUIRY_TOPICS);
/** Message namespace of a source's topic labels. */
export const topicLabelNs = (source?: string) => (source === "knowledge" ? "labels.knowledgeTopic" : source === "lifestyle" ? "labels.lifestyleTopic" : source === "contact" ? "labels.contactTopic" : "labels.enquiryTopic");
export const ENQUIRY_LANGUAGES = ["en", "hi", "pa"] as const;

/** IN_PROGRESS keeps its stored key (existing records) and is shown as "Open" (owner wording, SRS-PAR-BOOK-001 §5). */
export const ENQUIRY_STATUSES = { NEW: "New", IN_PROGRESS: "Open", REPLIED: "Replied", CLOSED: "Closed" } as const;
export const ENQUIRY_PRIORITIES = { NORMAL: "Normal", HIGH: "High", URGENT: "Urgent" } as const;
/** Open work: everything not closed. The inbox shows this unless a status is chosen. */
export const OPEN_ENQUIRY_STATUSES = ["NEW", "IN_PROGRESS", "REPLIED"] as const;
export const REPLY_MAX = 5000;
export const TEMPLATE_NAME_MAX = 80;

/** Fills a reply template's {name} (first name) and {ref}. Unknown placeholders are left as written. */
export function fillTemplate(body: string, e: { name: string; ref: string }): string {
  const first = e.name.trim().split(/\s+/)[0] ?? "";
  return body.replace(/\{name\}/g, first).replace(/\{ref\}/g, e.ref);
}

/** Problems with a staff reply before it is emailed. */
export function replyProblem(body: string): string | null {
  if (body.trim().length < 2) return "Write the reply first.";
  if (body.length > REPLY_MAX) return `Keep the reply under ${REPLY_MAX} characters.`;
  return null;
}

/** Status after a conversation step: an emailed reply marks it Replied; the person writing back reopens it. */
export function statusAfter(step: "REPLY_SENT" | "INBOUND" | "ASSIGNED", current: string): string {
  if (current === "CLOSED" && step === "ASSIGNED") return current;
  if (step === "REPLY_SENT") return "REPLIED";
  if (step === "INBOUND") return "IN_PROGRESS";
  return current === "NEW" ? "IN_PROGRESS" : current;
}

/** Middle value of a list of durations (ms), or null when there are none. */
export function median(ms: number[]): number | null {
  if (!ms.length) return null;
  const v = [...ms].sort((x, y) => x - y), m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2);
}

/** At most this many enquiries per email address per hour (spam and abuse protection). */
export const ENQUIRY_LIMIT_PER_HOUR = 3;
export const ENQUIRY_MAX_LENGTH = 1000;

/** International phone numbers: 7–15 digits (the E.164 maximum), optional leading +. */
export const validIntlPhone = (p: string) => /^\+?\d{7,15}$/.test(p.replace(/[\s\-()]/g, ""));

export function enquiryProblem(e: { name: string; email: string | null; mobile: string; topic: string; message: string; consent: boolean; country?: string; source?: string; subject?: string; callBack?: boolean }): string | null {
  if (!e.name.trim()) return "Please enter your name.";
  if (!e.email) return "Please enter a valid email address so we can reply.";
  // With no country chosen (the Contact Us form), a number starting with + is checked as international.
  const india = e.country ? e.country === "IN" : !e.mobile.startsWith("+");
  if (e.mobile && india && !/^[6-9]\d{9}$/.test(e.mobile)) return "Mobile number must be 10 digits.";
  if (e.mobile && !india && !validIntlPhone(e.mobile)) return "Enter a phone number with 7 to 15 digits, including the country code.";
  if (!(e.topic in topicsFor(e.source))) return "Choose what your enquiry is about.";
  if (e.source === "contact" && !e.subject?.trim()) return "Please add a subject.";
  if (e.source === "contact" && e.callBack && !e.mobile) return "Add a phone number so we can call you.";
  if (e.message.trim().length < 10) return "Please write a little more about your enquiry.";
  if (e.message.length > ENQUIRY_MAX_LENGTH) return `Please keep your message under ${ENQUIRY_MAX_LENGTH} characters.`;
  if (!e.consent) return "Please agree that we may use your details to reply.";
  return null;
}
