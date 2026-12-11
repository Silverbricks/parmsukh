import { emergencyInfo } from "@/lib/emergency";
import { countryParam, json, publicRecord, rateLimited, regionParam } from "@/lib/emergency-api";

export const dynamic = "force-dynamic";

/**
 * GET /api/emergency/services?country=AU&region=AU-NSW&locale=en: verified emergency numbers (regional over
 * national) and instructions. `verified: false` means no number has been approved yet: never guess one.
 */
export async function GET(req: Request) {
  const limited = rateLimited(req);
  if (limited) return limited;
  const u = new URL(req.url);
  const cc = countryParam(u.searchParams.get("country"));
  if (!cc) return json({ error: "country is required (ISO 3166-1 alpha-2)" }, 400);
  const locale = /^[a-z]{2}$/.test(u.searchParams.get("locale") ?? "") ? u.searchParams.get("locale")! : "en";
  const info = await emergencyInfo(cc, regionParam(u.searchParams.get("region")), locale);
  if (!info) return json({ error: "Country not covered" }, 404);
  return json({
    country: info.country.code, region: info.region?.code ?? null, verified: info.verified, lastVerified: info.lastVerified,
    services: Object.values(info.services).map((r) => publicRecord(r!)), instructions: info.instructions.map(publicRecord),
    notice: "PARMSUKH provides information only and does not dispatch emergency services.",
  });
}
