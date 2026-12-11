// Emergency Services SRS v1.1 – launch data. Pure data plus an idempotent seeder used by seed-content.ts.
//
// Every emergency record is created as DRAFT with its official source. Nothing here is published: a Super Admin
// checks each source, records the date they verified it and approves it in Admin › Emergency services (SRS §10.2).
// The seeder never changes a record, region or country an admin has already edited.
import type { PrismaClient } from "@prisma/client";

type CountryMeta = { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean; postcodePattern: string };

export const EMERGENCY_COUNTRIES: CountryMeta[] = [
  { code: "IN", name: "India", dialCode: "91", hasRegions: true, postcodeRequired: true, postcodePattern: "^[1-9][0-9]{5}$" },
  { code: "AU", name: "Australia", dialCode: "61", hasRegions: true, postcodeRequired: true, postcodePattern: "^[0-9]{4}$" },
  { code: "GB", name: "United Kingdom", dialCode: "44", hasRegions: true, postcodeRequired: true, postcodePattern: "^[A-Za-z]{1,2}[0-9][A-Za-z0-9]? ?[0-9][A-Za-z]{2}$" },
  { code: "US", name: "United States", dialCode: "1", hasRegions: true, postcodeRequired: true, postcodePattern: "^[0-9]{5}(-[0-9]{4})?$" },
  { code: "CA", name: "Canada", dialCode: "1", hasRegions: true, postcodeRequired: true, postcodePattern: "^[A-Za-z][0-9][A-Za-z] ?[0-9][A-Za-z][0-9]$" },
];

/** ISO 3166-2 subdivisions used at registration and for regional records. */
export const EMERGENCY_REGIONS: Record<string, [string, string][]> = {
  IN: [
    ["IN-AN", "Andaman and Nicobar Islands"], ["IN-AP", "Andhra Pradesh"], ["IN-AR", "Arunachal Pradesh"], ["IN-AS", "Assam"], ["IN-BR", "Bihar"],
    ["IN-CH", "Chandigarh"], ["IN-CT", "Chhattisgarh"], ["IN-DH", "Dadra and Nagar Haveli and Daman and Diu"], ["IN-DL", "Delhi"], ["IN-GA", "Goa"],
    ["IN-GJ", "Gujarat"], ["IN-HR", "Haryana"], ["IN-HP", "Himachal Pradesh"], ["IN-JK", "Jammu and Kashmir"], ["IN-JH", "Jharkhand"],
    ["IN-KA", "Karnataka"], ["IN-KL", "Kerala"], ["IN-LA", "Ladakh"], ["IN-LD", "Lakshadweep"], ["IN-MP", "Madhya Pradesh"],
    ["IN-MH", "Maharashtra"], ["IN-MN", "Manipur"], ["IN-ML", "Meghalaya"], ["IN-MZ", "Mizoram"], ["IN-NL", "Nagaland"],
    ["IN-OR", "Odisha"], ["IN-PY", "Puducherry"], ["IN-PB", "Punjab"], ["IN-RJ", "Rajasthan"], ["IN-SK", "Sikkim"],
    ["IN-TN", "Tamil Nadu"], ["IN-TG", "Telangana"], ["IN-TR", "Tripura"], ["IN-UP", "Uttar Pradesh"], ["IN-UT", "Uttarakhand"], ["IN-WB", "West Bengal"],
  ],
  AU: [
    ["AU-ACT", "Australian Capital Territory"], ["AU-NSW", "New South Wales"], ["AU-NT", "Northern Territory"], ["AU-QLD", "Queensland"],
    ["AU-SA", "South Australia"], ["AU-TAS", "Tasmania"], ["AU-VIC", "Victoria"], ["AU-WA", "Western Australia"],
  ],
  GB: [["GB-ENG", "England"], ["GB-NIR", "Northern Ireland"], ["GB-SCT", "Scotland"], ["GB-WLS", "Wales"]],
  US: [
    ["US-AL", "Alabama"], ["US-AK", "Alaska"], ["US-AZ", "Arizona"], ["US-AR", "Arkansas"], ["US-CA", "California"], ["US-CO", "Colorado"],
    ["US-CT", "Connecticut"], ["US-DE", "Delaware"], ["US-DC", "District of Columbia"], ["US-FL", "Florida"], ["US-GA", "Georgia"], ["US-HI", "Hawaii"],
    ["US-ID", "Idaho"], ["US-IL", "Illinois"], ["US-IN", "Indiana"], ["US-IA", "Iowa"], ["US-KS", "Kansas"], ["US-KY", "Kentucky"],
    ["US-LA", "Louisiana"], ["US-ME", "Maine"], ["US-MD", "Maryland"], ["US-MA", "Massachusetts"], ["US-MI", "Michigan"], ["US-MN", "Minnesota"],
    ["US-MS", "Mississippi"], ["US-MO", "Missouri"], ["US-MT", "Montana"], ["US-NE", "Nebraska"], ["US-NV", "Nevada"], ["US-NH", "New Hampshire"],
    ["US-NJ", "New Jersey"], ["US-NM", "New Mexico"], ["US-NY", "New York"], ["US-NC", "North Carolina"], ["US-ND", "North Dakota"], ["US-OH", "Ohio"],
    ["US-OK", "Oklahoma"], ["US-OR", "Oregon"], ["US-PA", "Pennsylvania"], ["US-RI", "Rhode Island"], ["US-SC", "South Carolina"], ["US-SD", "South Dakota"],
    ["US-TN", "Tennessee"], ["US-TX", "Texas"], ["US-UT", "Utah"], ["US-VT", "Vermont"], ["US-VA", "Virginia"], ["US-WA", "Washington"],
    ["US-WV", "West Virginia"], ["US-WI", "Wisconsin"], ["US-WY", "Wyoming"],
  ],
  CA: [
    ["CA-AB", "Alberta"], ["CA-BC", "British Columbia"], ["CA-MB", "Manitoba"], ["CA-NB", "New Brunswick"], ["CA-NL", "Newfoundland and Labrador"],
    ["CA-NS", "Nova Scotia"], ["CA-NT", "Northwest Territories"], ["CA-NU", "Nunavut"], ["CA-ON", "Ontario"], ["CA-PE", "Prince Edward Island"],
    ["CA-QC", "Quebec"], ["CA-SK", "Saskatchewan"], ["CA-YT", "Yukon"],
  ],
};

type Draft = { countryCode: string; regionCode?: string; kind: "SERVICE" | "AMBULANCE" | "INSTRUCTION"; serviceType?: string; name: string; number?: string;
  description?: string; website?: string; ownership?: string; availability?: string; eligibility?: string; body?: string; sourceUrl: string; sourceOrg: string; sort?: number };

/** Draft records, each with the official page it was taken from. A Super Admin verifies and approves every one. */
export const EMERGENCY_DRAFTS: Draft[] = [
  // India – ERSS 112 (Ministry of Home Affairs)
  { countryCode: "IN", kind: "SERVICE", serviceType: "NATIONAL", name: "Emergency Response Support System (ERSS)", number: "112", sort: 1,
    description: "India's single emergency number for police, fire, health (ambulance) and other emergencies.", website: "https://112.gov.in",
    sourceUrl: "https://112.gov.in/about", sourceOrg: "Ministry of Home Affairs, Government of India" },
  { countryCode: "IN", kind: "SERVICE", serviceType: "AMBULANCE", name: "Ambulance through 112", number: "112", sort: 2,
    description: "Call 112 and ask for an ambulance. State ambulance services may also run their own numbers.",
    sourceUrl: "https://www.mha.gov.in/emergency-response-support-system-erss", sourceOrg: "Ministry of Home Affairs, Government of India" },
  { countryCode: "IN", kind: "SERVICE", serviceType: "POLICE", name: "Police through 112", number: "112", sort: 3,
    sourceUrl: "https://112.gov.in/about", sourceOrg: "Ministry of Home Affairs, Government of India" },
  { countryCode: "IN", kind: "SERVICE", serviceType: "FIRE", name: "Fire and rescue through 112", number: "112", sort: 4,
    sourceUrl: "https://112.gov.in/about", sourceOrg: "Ministry of Home Affairs, Government of India" },
  { countryCode: "IN", kind: "INSTRUCTION", name: "Calling 112 in India", sort: 1,
    body: "Call 112 for police, fire or an ambulance. Say what has happened, where you are (a landmark helps) and the phone number you are calling from. Stay on the line and follow the call-taker's instructions. Some states also run separate ambulance numbers; 112 remains the national number.",
    sourceUrl: "https://112.gov.in/about", sourceOrg: "Ministry of Home Affairs, Government of India" },

  // Australia – Triple Zero
  { countryCode: "AU", kind: "SERVICE", serviceType: "NATIONAL", name: "Triple Zero (000)", number: "000", sort: 1,
    description: "Police, fire and ambulance in a life-threatening or time-critical emergency. Free from any phone.", website: "https://www.triplezero.gov.au",
    sourceUrl: "https://www.triplezero.gov.au", sourceOrg: "Australian Government – Triple Zero" },
  { countryCode: "AU", kind: "SERVICE", serviceType: "AMBULANCE", name: "Ambulance through Triple Zero", number: "000", sort: 2,
    description: "Call 000 and ask for an ambulance.", sourceUrl: "https://www.triplezero.gov.au", sourceOrg: "Australian Government – Triple Zero" },
  { countryCode: "AU", kind: "SERVICE", serviceType: "POLICE", name: "Police through Triple Zero", number: "000", sort: 3,
    sourceUrl: "https://www.triplezero.gov.au", sourceOrg: "Australian Government – Triple Zero" },
  { countryCode: "AU", kind: "SERVICE", serviceType: "FIRE", name: "Fire through Triple Zero", number: "000", sort: 4,
    sourceUrl: "https://www.triplezero.gov.au", sourceOrg: "Australian Government – Triple Zero" },
  { countryCode: "AU", kind: "SERVICE", serviceType: "RELAY", name: "National Relay Service (text-based)", number: "106", sort: 5,
    description: "For people who are deaf or have a speech impairment, using a text-based device.",
    sourceUrl: "https://www.triplezero.gov.au/triple-zero/other-emergency-numbers", sourceOrg: "Australian Government – Triple Zero" },
  { countryCode: "AU", kind: "INSTRUCTION", name: "Calling Triple Zero (000)", sort: 1,
    body: "Call 000 and say whether you need police, fire or ambulance. 112 can also be dialled from a mobile phone and reaches the same service. You cannot text 000 or 112.",
    sourceUrl: "https://www.infrastructure.gov.au/media-communications/phone/triple-zero/how-call-triple-zero-000", sourceOrg: "Department of Infrastructure, Australian Government" },

  // United Kingdom – 999 / 112, NHS 111
  { countryCode: "GB", kind: "SERVICE", serviceType: "NATIONAL", name: "999 (or 112)", number: "999", sort: 1,
    description: "Police, fire, ambulance and coastguard. 112 works the same way in the UK.",
    sourceUrl: "https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers", sourceOrg: "GOV.UK" },
  { countryCode: "GB", kind: "SERVICE", serviceType: "AMBULANCE", name: "Ambulance through 999", number: "999", sort: 2,
    description: "Call 999 for a medical emergency when someone is seriously ill or injured and their life is at risk.",
    sourceUrl: "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-call-999/", sourceOrg: "NHS" },
  { countryCode: "GB", kind: "SERVICE", serviceType: "POLICE", name: "Police through 999", number: "999", sort: 3,
    sourceUrl: "https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers", sourceOrg: "GOV.UK" },
  { countryCode: "GB", kind: "SERVICE", serviceType: "FIRE", name: "Fire through 999", number: "999", sort: 4,
    sourceUrl: "https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers", sourceOrg: "GOV.UK" },
  { countryCode: "GB", kind: "SERVICE", serviceType: "MEDICAL_ADVICE", name: "NHS 111", number: "111", sort: 5,
    description: "Urgent medical help that is not life-threatening (England, Scotland and Wales).", website: "https://111.nhs.uk",
    sourceUrl: "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-call-999/", sourceOrg: "NHS" },

  // United States – 911
  { countryCode: "US", kind: "SERVICE", serviceType: "NATIONAL", name: "9-1-1", number: "911", sort: 1,
    description: "Police, fire and emergency medical services.", sourceUrl: "https://www.fcc.gov/node/25869", sourceOrg: "Federal Communications Commission" },
  { countryCode: "US", kind: "SERVICE", serviceType: "AMBULANCE", name: "Ambulance through 9-1-1", number: "911", sort: 2,
    sourceUrl: "https://www.fcc.gov/node/25869", sourceOrg: "Federal Communications Commission" },
  { countryCode: "US", kind: "SERVICE", serviceType: "POLICE", name: "Police through 9-1-1", number: "911", sort: 3,
    sourceUrl: "https://www.fcc.gov/node/25869", sourceOrg: "Federal Communications Commission" },
  { countryCode: "US", kind: "SERVICE", serviceType: "FIRE", name: "Fire through 9-1-1", number: "911", sort: 4,
    sourceUrl: "https://www.fcc.gov/node/25869", sourceOrg: "Federal Communications Commission" },

  // Canada – 9-1-1 (CRTC)
  { countryCode: "CA", kind: "SERVICE", serviceType: "NATIONAL", name: "9-1-1", number: "911", sort: 1,
    description: "Police, fire and ambulance in most of Canada.", sourceUrl: "https://crtc.gc.ca/eng/phone/911/index.htm", sourceOrg: "Canadian Radio-television and Telecommunications Commission (CRTC)" },
  { countryCode: "CA", kind: "SERVICE", serviceType: "AMBULANCE", name: "Ambulance through 9-1-1", number: "911", sort: 2,
    sourceUrl: "https://crtc.gc.ca/eng/phone/911/index.htm", sourceOrg: "CRTC" },
  { countryCode: "CA", kind: "SERVICE", serviceType: "POLICE", name: "Police through 9-1-1", number: "911", sort: 3,
    sourceUrl: "https://crtc.gc.ca/eng/phone/911/index.htm", sourceOrg: "CRTC" },
  { countryCode: "CA", kind: "SERVICE", serviceType: "FIRE", name: "Fire through 9-1-1", number: "911", sort: 4,
    sourceUrl: "https://crtc.gc.ca/eng/phone/911/index.htm", sourceOrg: "CRTC" },
  { countryCode: "CA", regionCode: "CA-NU", kind: "INSTRUCTION", name: "Nunavut: 9-1-1 is not available everywhere", sort: 1,
    body: "Where 9-1-1 service is not available, such as in parts of Nunavut, emergency services are reached through local telephone numbers. Check your community's local numbers in advance.",
    sourceUrl: "https://crtc.gc.ca/eng/phone/911/can.htm", sourceOrg: "CRTC" },
];

/** Idempotent: fills country formats once, adds missing regions and creates each draft record once. */
export async function seedEmergency(db: PrismaClient) {
  for (const c of EMERGENCY_COUNTRIES) {
    const cur = await db.country.findUnique({ where: { code: c.code } });
    if (!cur) continue; // countries themselves come from the country packs
    if (!cur.dialCode) {
      await db.country.update({ where: { code: c.code }, data: { emergencyActive: true, dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern } });
    }
    const regions = EMERGENCY_REGIONS[c.code] ?? [];
    for (const [i, [code, name]] of regions.entries()) {
      await db.region.upsert({ where: { code }, update: {}, create: { code, countryCode: c.code, name, sort: i } });
    }
  }
  for (const d of EMERGENCY_DRAFTS) {
    const exists = await db.emergencyRecord.findFirst({ where: { countryCode: d.countryCode, regionCode: d.regionCode ?? "", kind: d.kind, name: d.name } });
    if (exists) continue;
    await db.emergencyRecord.create({ data: { ...d, regionCode: d.regionCode ?? "", serviceType: d.serviceType ?? "", status: "DRAFT" } });
  }
}
