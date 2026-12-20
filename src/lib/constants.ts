export const CLINIC = {
  brand: "PARMSUKH",
  name: "PARMSUKH Natural Cure Centre",
  tagline: "Healing by Nature. Guided by Tradition.",
  practitioner: "Dr Darshan Bhogal",
  // SRS §2.1: PIN must be verified before it is printed on official documents (Bathinda PINs are 151xxx).
  address: "Bhatti Road, Bathinda, Punjab, India",
  phone: "+91-XXXXXXXXXX",
  email: "care@parmsukh.com",
  emergency: "112",
};

/**
 * Bookable appointment categories (SRS v1.3). General Medicine is no longer offered; physiotherapy is
 * appointment booking only. GENERAL and REPORT_REVIEW remain only as labels for historical bookings.
 */
/** Minimum password length for staff, practitioner and super admin accounts. User decision 2026-12-05. */
export const MIN_PASSWORD = 8;
/** Minimum password length for patients (owner "Easy Login" decision 2026-12-20); 12 or more is encouraged. */
export const PATIENT_MIN_PASSWORD = 6;
export const RECOMMENDED_PASSWORD = 12;

export const SYSTEMS = {
  HOMOEOPATHY: "Homoeopathy", AYURVEDA: "Ayurveda", HERBAL: "Herbal & Natural", WELLNESS: "Natural Wellness", PHYSIOTHERAPY: "Physiotherapy",
} as const;
export type SystemKey = keyof typeof SYSTEMS;
export const NATURAL_SYSTEMS = ["HOMOEOPATHY", "AYURVEDA", "HERBAL", "WELLNESS"] as const;
/** Display labels, including values that only exist on historical records. */
export const SYSTEM_LABELS: Record<string, string> = { ...SYSTEMS, GENERAL: "General (no longer offered)" };

export const SERVICES = {
  INITIAL: "First appointment",
  FOLLOW_UP: "Follow-up appointment",
  WELLNESS: "Wellness session",
} as const;
export const SERVICE_LABELS: Record<string, string> = { ...SERVICES, REPORT_REVIEW: "Report review (no longer offered)" };

export const MODES = { IN_PERSON: "In-person", ONLINE: "Online (video)", PHONE: "Telephone" } as const;

export const APPOINTMENT_STATUSES = ["REQUESTED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"] as const;
export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED"] as const;

export const CONSENT_TYPES = {
  TERMS: "I agree to the Terms & Conditions",
  PRIVACY_POLICY: "I have read and accept the Privacy Policy",
  HEALTH_DATA: "I consent to PARMSUKH collecting and processing my health information for my care",
  TELECONSULTATION: "I consent to online / telephone appointments",
  MARKETING: "I would like to receive health tips and offers (optional)",
} as const;
