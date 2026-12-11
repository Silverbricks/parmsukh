import { emergencyCountries } from "@/lib/emergency";
import { json, rateLimited } from "@/lib/emergency-api";

export const dynamic = "force-dynamic";

/** GET /api/emergency/countries: countries the emergency module covers. */
export async function GET(req: Request) {
  const limited = rateLimited(req);
  if (limited) return limited;
  const countries = await emergencyCountries();
  return json({ countries: countries.map((c) => ({ code: c.code, name: c.name, dialCode: c.dialCode, hasRegions: c.hasRegions })) });
}
