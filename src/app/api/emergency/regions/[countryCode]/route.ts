import { emergencyRegions } from "@/lib/emergency";
import { countryParam, json, rateLimited } from "@/lib/emergency-api";

export const dynamic = "force-dynamic";

/** GET /api/emergency/regions/AU: active regions (ISO 3166-2) of a country. */
export async function GET(req: Request, { params }: { params: Promise<{ countryCode: string }> }) {
  const limited = rateLimited(req);
  if (limited) return limited;
  const cc = countryParam((await params).countryCode);
  if (!cc) return json({ error: "Unknown country" }, 400);
  return json({ country: cc, regions: await emergencyRegions(cc) });
}
