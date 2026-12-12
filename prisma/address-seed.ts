// Address reference data for registration and the account address form: dialling codes, postcode rules and regions
// (ISO 3166-2) of the launch countries. Idempotent; never changes a country or region an admin has already edited.
import type { PrismaClient } from "@prisma/client";


type CountryMeta = { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean; postcodePattern: string };

export const ADDRESS_COUNTRIES: CountryMeta[] = [
  { code: "IN", name: "India", dialCode: "91", hasRegions: true, postcodeRequired: true, postcodePattern: "^[1-9][0-9]{5}$" },
  { code: "AU", name: "Australia", dialCode: "61", hasRegions: true, postcodeRequired: true, postcodePattern: "^[0-9]{4}$" },
  { code: "GB", name: "United Kingdom", dialCode: "44", hasRegions: true, postcodeRequired: true, postcodePattern: "^[A-Za-z]{1,2}[0-9][A-Za-z0-9]? ?[0-9][A-Za-z]{2}$" },
  { code: "US", name: "United States", dialCode: "1", hasRegions: true, postcodeRequired: true, postcodePattern: "^[0-9]{5}(-[0-9]{4})?$" },
  { code: "CA", name: "Canada", dialCode: "1", hasRegions: true, postcodeRequired: true, postcodePattern: "^[A-Za-z][0-9][A-Za-z] ?[0-9][A-Za-z][0-9]$" },
];

/** ISO 3166-2 subdivisions used at registration and for regional records. */
export const ADDRESS_REGIONS: Record<string, [string, string][]> = {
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

export async function seedAddressData(db: PrismaClient) {
  for (const c of ADDRESS_COUNTRIES) {
    const cur = await db.country.findUnique({ where: { code: c.code } });
    if (!cur) continue; // countries themselves come from the country packs
    if (!cur.dialCode) {
      // emergencyActive = "listed in registration and address forms" (column name kept; see src/lib/address-countries.ts)
      await db.country.update({ where: { code: c.code }, data: { emergencyActive: true, dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern } });
    }
    const regions = ADDRESS_REGIONS[c.code] ?? [];
    for (const [i, [code, name]] of regions.entries()) {
      await db.region.upsert({ where: { code }, update: {}, create: { code, countryCode: c.code, name, sort: i } });
    }
  }
}
