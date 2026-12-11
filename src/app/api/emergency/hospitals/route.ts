import { publishedRecords } from "@/lib/emergency";
import { countryParam, json, publicRecord, rateLimited } from "@/lib/emergency-api";

export const dynamic = "force-dynamic";

/** GET /api/emergency/hospitals?country=AU&q=2000: verified emergency hospitals, searched by city, postcode or name. */
export async function GET(req: Request) {
  const limited = rateLimited(req);
  if (limited) return limited;
  const u = new URL(req.url);
  const cc = countryParam(u.searchParams.get("country"));
  if (!cc) return json({ error: "country is required (ISO 3166-1 alpha-2)" }, 400);
  const q = (u.searchParams.get("q") ?? "").trim().slice(0, 60);
  const rows = await publishedRecords(cc, "HOSPITAL", q ? { OR: [{ city: { contains: q } }, { postcode: { startsWith: q } }, { name: { contains: q } }] } : {});
  return json({ country: cc, hospitals: rows.slice(0, 100).map(publicRecord) });
}
