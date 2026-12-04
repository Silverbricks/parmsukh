// Pure data (no database import) so the seed script can use it too.
/**
 * Launch country packs (SRS v4.1 §4). Every country is supported in code; a super admin switches each one
 * on or off and adds further countries from Admin → Countries. Only India is enabled at launch.
 * Emergency numbers are shown for every listed country whether or not it is enabled.
 */
export const COUNTRY_PACKS = [
  { code: "IN", name: "India", enabled: true, emergencyNumber: "112", urgentNumber: "", currency: "INR", regulator: "CDSCO, Ministry of AYUSH", privacyLaw: "DPDP Act 2023", guidanceEnabled: true, storeEnabled: true, equipmentEnabled: true, bookingEnabled: true },
  { code: "AU", name: "Australia", enabled: false, emergencyNumber: "000", urgentNumber: "", currency: "AUD", regulator: "TGA", privacyLaw: "Privacy Act 1988", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false },
  { code: "GB", name: "United Kingdom", enabled: false, emergencyNumber: "999", urgentNumber: "111", currency: "GBP", regulator: "MHRA", privacyLaw: "UK GDPR, DPA 2018", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false },
  { code: "US", name: "United States", enabled: false, emergencyNumber: "911", urgentNumber: "", currency: "USD", regulator: "FDA, FTC", privacyLaw: "HIPAA where applicable, state laws", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false },
  { code: "CA", name: "Canada", enabled: false, emergencyNumber: "911", urgentNumber: "", currency: "CAD", regulator: "Health Canada", privacyLaw: "PIPEDA, provincial laws", guidanceEnabled: false, storeEnabled: false, equipmentEnabled: false, bookingEnabled: false },
] as const;

export const DEFAULT_COUNTRY = "IN";

export const COUNTRY_FEATURES = ["guidanceEnabled", "storeEnabled", "equipmentEnabled", "bookingEnabled"] as const;
export type CountryFeature = (typeof COUNTRY_FEATURES)[number];
export const FEATURE_LABELS: Record<CountryFeature, string> = {
  guidanceEnabled: "Health guidance", storeEnabled: "Natural products store", equipmentEnabled: "Equipment store", bookingEnabled: "Practitioner booking",
};

