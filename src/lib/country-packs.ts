// Pure data (no database import) so the seed script can use it too.
/**
 * Launch country packs (SRS v4.1 §4). Every country is supported in code; a super admin switches each one
 * on or off and adds further countries from Admin → Countries. Only India is enabled at launch.
 * Emergency numbers are shown for every listed country whether or not it is enabled.
 */
export const COUNTRY_PACKS = [
  { code: "IN", name: "India", enabled: true, emergencyNumber: "112", urgentNumber: "", crisisLine: "Tele-MANAS 14416", currency: "INR", regulator: "CDSCO, Ministry of AYUSH", privacyLaw: "DPDP Act 2023", guidanceEnabled: true, storeEnabled: true, equipmentEnabled: true, bookingEnabled: true, physioEnabled: true, libraryEnabled: true, paymentProvider: "" },
  { code: "AU", name: "Australia", enabled: false, emergencyNumber: "000", urgentNumber: "", crisisLine: "Lifeline 13 11 14", currency: "AUD", regulator: "TGA", privacyLaw: "Privacy Act 1988", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false, physioEnabled: false, libraryEnabled: false, paymentProvider: "" },
  { code: "GB", name: "United Kingdom", enabled: false, emergencyNumber: "999", urgentNumber: "111", crisisLine: "Samaritans 116 123", currency: "GBP", regulator: "MHRA", privacyLaw: "UK GDPR, DPA 2018", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false, physioEnabled: false, libraryEnabled: false, paymentProvider: "" },
  { code: "US", name: "United States", enabled: false, emergencyNumber: "911", urgentNumber: "", crisisLine: "988 Suicide & Crisis Lifeline", currency: "USD", regulator: "FDA, FTC", privacyLaw: "HIPAA where applicable, state laws", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false, physioEnabled: false, libraryEnabled: false, paymentProvider: "" },
  { code: "CA", name: "Canada", enabled: false, emergencyNumber: "911", urgentNumber: "", crisisLine: "9-8-8 Suicide Crisis Helpline", currency: "CAD", regulator: "Health Canada", privacyLaw: "PIPEDA, provincial laws", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false, physioEnabled: false, libraryEnabled: false, paymentProvider: "" },
] as const;

export const DEFAULT_COUNTRY = "IN";

export const COUNTRY_FEATURES = ["guidanceEnabled", "libraryEnabled", "storeEnabled", "equipmentEnabled", "bookingEnabled", "physioEnabled"] as const;
export type CountryFeature = (typeof COUNTRY_FEATURES)[number];
export const FEATURE_LABELS: Record<CountryFeature, string> = {
  guidanceEnabled: "Health guidance", libraryEnabled: "Knowledge library", storeEnabled: "Natural products store", equipmentEnabled: "Equipment store",
  bookingEnabled: "Natural practitioner booking", physioEnabled: "Physiotherapy booking",
};

/**
 * Payment providers that can be named for a country. None is active anywhere yet: a provider is only switched on
 * after its merchant account, webhooks, refunds and payment verification have been tested (SRS v1.3 §11).
 * Until then bookings are paid at the clinic and store orders use the existing manual payment flow.
 */
export const PAYMENT_PROVIDERS = { "": "Not configured", RAZORPAY: "Razorpay (planned for India)", STRIPE: "Stripe (planned for Australia)" } as const;

