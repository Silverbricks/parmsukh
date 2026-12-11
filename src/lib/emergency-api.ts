import { NextResponse } from "next/server";
import type { EmergencyRecord } from "@prisma/client";

/**
 * Public emergency API helpers (SRS §13). Read-only, verified records only, no personal data. A simple per-IP
 * limit (in memory, per server process) protects the database from scraping bursts.
 */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 60;
const g = globalThis as unknown as { __emApiHits?: Map<string, { n: number; start: number }> };
const hits = (g.__emApiHits ??= new Map());

export function rateLimited(req: Request, now = Date.now()) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const h = hits.get(ip);
  if (!h || now - h.start > WINDOW_MS) { hits.set(ip, { n: 1, start: now }); if (hits.size > 10_000) hits.clear(); return null; }
  h.n += 1;
  if (h.n <= MAX_PER_WINDOW) return null;
  return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(Math.ceil((h.start + WINDOW_MS - now) / 1000)) } });
}

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });

/** The public view of a record: no internal ids of staff, no workflow fields. */
export function publicRecord(r: EmergencyRecord) {
  const base = {
    id: r.id, country: r.countryCode, region: r.regionCode || null, kind: r.kind, name: r.name,
    source: { url: r.sourceUrl, organisation: r.sourceOrg }, lastVerified: r.lastVerified, nextReview: r.nextReview,
  };
  if (r.kind === "SERVICE") return { ...base, serviceType: r.serviceType, number: r.number, description: r.description, website: r.website || null };
  if (r.kind === "AMBULANCE") return { ...base, number: r.number, description: r.description, website: r.website || null, ownership: r.ownership, availability: r.availability, eligibility: r.eligibility };
  if (r.kind === "HOSPITAL") return { ...base, number: r.number || null, address: r.address, city: r.city, postcode: r.postcode, lat: r.lat, lng: r.lng, emergencyDepartmentVerified: r.edVerified };
  return { ...base, locale: r.locale, body: r.body, languages: r.languages };
}

export const countryParam = (v: string | null) => (v && /^[A-Za-z]{2}$/.test(v) ? v.toUpperCase() : null);
export const regionParam = (v: string | null) => (v && /^[A-Za-z]{2}-[A-Za-z0-9]{1,3}$/.test(v) ? v.toUpperCase() : "");
