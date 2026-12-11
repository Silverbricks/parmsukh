import { emergencyInfo } from "@/lib/emergency";
import { countryParam, json, publicRecord, rateLimited, regionParam } from "@/lib/emergency-api";

export const dynamic = "force-dynamic";

/** GET /api/emergency/ambulances?country=IN&region=IN-PB: verified ambulance services. */
export async function GET(req: Request) {
  const limited = rateLimited(req);
  if (limited) return limited;
  const u = new URL(req.url);
  const cc = countryParam(u.searchParams.get("country"));
  if (!cc) return json({ error: "country is required (ISO 3166-1 alpha-2)" }, 400);
  const info = await emergencyInfo(cc, regionParam(u.searchParams.get("region")));
  if (!info) return json({ error: "Country not covered" }, 404);
  return json({ country: cc, region: info.region?.code ?? null, ambulances: info.ambulances.map(publicRecord) });
}
