"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { EmergencyRecord } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import { approvalProblem, dialable, RECORD_KINDS, SERVICE_TYPES } from "@/lib/emergency-rules";

type State = { error?: string; message?: string } | null;
const str = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);
const ymd = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/** Fields an admin may edit; verification fields are set only by approval. */
const EDITABLE = ["countryCode", "regionCode", "kind", "serviceType", "name", "number", "description", "website", "ownership", "availability",
  "eligibility", "address", "city", "postcode", "lat", "lng", "edVerified", "locale", "body", "languages", "sort", "sourceUrl", "sourceOrg",
  "lastVerified", "nextReview"] as const;
const snapshot = (r: Partial<EmergencyRecord> | null) => (r ? Object.fromEntries([...EDITABLE, "status", "approvedBy"].map((k) => [k, (r as Record<string, unknown>)[k] ?? null])) : null);

function refresh() {
  revalidatePath("/admin/emergency-services", "layout");
  revalidatePath("/emergency-services", "layout");
}

/**
 * Create or edit an emergency record (SRS §10). Any change to a verified record sends it back to DRAFT: the
 * public keeps seeing nothing new until a Super Admin approves the change. Audited with before/after values.
 */
export async function saveEmergencyRecord(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("emergency:manage");
  const t = await getT();
  const id = str(fd, "id", 40);
  const kind = str(fd, "kind", 20);
  const num = (k: string) => { const v = str(fd, k, 20); const n = Number(v); return v && Number.isFinite(n) ? n : null; };
  const data = {
    countryCode: str(fd, "countryCode", 2).toUpperCase(), regionCode: str(fd, "regionCode", 10).toUpperCase(), kind,
    serviceType: kind === "SERVICE" ? str(fd, "serviceType", 20) : "", name: str(fd, "name", 160), number: str(fd, "number", 30),
    description: str(fd, "description", 1000), website: str(fd, "website", 300), ownership: str(fd, "ownership", 20),
    availability: str(fd, "availability", 200), eligibility: str(fd, "eligibility", 1000), address: str(fd, "address", 300),
    city: str(fd, "city", 100), postcode: str(fd, "postcode", 20), lat: num("lat"), lng: num("lng"), edVerified: fd.get("edVerified") === "on",
    locale: str(fd, "locale", 5) || "en", body: str(fd, "body", 4000), languages: str(fd, "languages", 300), sort: Math.trunc(num("sort") ?? 0),
    sourceUrl: str(fd, "sourceUrl", 500), sourceOrg: str(fd, "sourceOrg", 200),
    lastVerified: ymd(str(fd, "lastVerified", 10)), nextReview: ymd(str(fd, "nextReview", 10)),
  };
  if (!(RECORD_KINDS as readonly string[]).includes(kind)) return { error: t("emergency.admin.err.kind") };
  if (kind === "SERVICE" && !(SERVICE_TYPES as readonly string[]).includes(data.serviceType)) return { error: t("emergency.admin.err.serviceType") };
  if (data.name.length < 2) return { error: t("emergency.admin.err.name") };
  if (data.number && !dialable(data.number)) return { error: t("emergency.admin.err.number") };
  if (data.website && !/^https:\/\//.test(data.website)) return { error: t("emergency.admin.err.website") };
  if (!(await db.country.findUnique({ where: { code: data.countryCode } }))) return { error: t("emergency.admin.err.country") };
  if (data.regionCode && !(await db.region.findFirst({ where: { code: data.regionCode, countryCode: data.countryCode } }))) return { error: t("emergency.admin.err.region") };
  if (id) {
    const before = await db.emergencyRecord.findUnique({ where: { id } });
    if (!before) return { error: t("emergency.admin.err.notFound") };
    const after = await db.emergencyRecord.update({
      where: { id },
      data: { ...data, ...(before.status === "ARCHIVED" ? {} : { status: "DRAFT" }), approvedById: null, approvedBy: "", approvedAt: null },
    });
    await audit(s, "EMERGENCY_RECORD_UPDATE", "EmergencyRecord", id, { before: snapshot(before), after: snapshot(after) });
    refresh();
    return { message: t(before.status === "VERIFIED" ? "emergency.admin.savedNeedsApproval" : "emergency.admin.saved") };
  }
  const created = await db.emergencyRecord.create({ data: { ...data, status: "DRAFT", createdById: s.uid } });
  await audit(s, "EMERGENCY_RECORD_CREATE", "EmergencyRecord", created.id, { before: null, after: snapshot(created) });
  refresh();
  redirect(`/admin/emergency-services/${created.id}?saved=1`);
}

/**
 * Approval by a human Super Admin (SRS §10.2): only with an official https source, the organisation, a verification
 * date not in the future and a review date in the future. The approver's name and time are recorded.
 */
export async function approveEmergencyRecord(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("emergency:manage");
  const t = await getT();
  const id = str(fd, "id", 40);
  const before = await db.emergencyRecord.findUnique({ where: { id } });
  if (!before) return { error: t("emergency.admin.err.notFound") };
  if (fd.get("confirm") !== "on") return { error: t("emergency.admin.err.confirm") };
  const problem = approvalProblem(before);
  if (problem) return { error: t(`emergency.admin.problem.${problem}`) };
  const after = await db.emergencyRecord.update({ where: { id }, data: { status: "VERIFIED", approvedById: s.uid, approvedBy: s.name, approvedAt: new Date() } });
  await audit(s, "EMERGENCY_RECORD_APPROVE", "EmergencyRecord", id, { before: snapshot(before), after: snapshot(after) });
  refresh();
  return { message: t("emergency.admin.approved") };
}

/** Archive (never delete) a record; it disappears from public pages immediately. */
export async function archiveEmergencyRecord(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("emergency:manage");
  const t = await getT();
  const id = str(fd, "id", 40);
  const before = await db.emergencyRecord.findUnique({ where: { id } });
  if (!before) return { error: t("emergency.admin.err.notFound") };
  const after = await db.emergencyRecord.update({ where: { id }, data: { status: "ARCHIVED" } });
  await audit(s, "EMERGENCY_RECORD_ARCHIVE", "EmergencyRecord", id, { before: snapshot(before), after: snapshot(after) });
  refresh();
  return { message: t("emergency.admin.archived") };
}

/** Emergency settings of a country: on/off for the emergency module, dial code, regions and postcode rules. */
export async function saveEmergencyCountry(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("emergency:manage");
  const t = await getT();
  const code = str(fd, "code", 2).toUpperCase();
  const before = await db.country.findUnique({ where: { code } });
  if (!before) return { error: t("emergency.admin.err.country") };
  const dialCode = str(fd, "dialCode", 4).replace(/\D/g, "");
  const postcodePattern = str(fd, "postcodePattern", 200);
  if (!/^\d{1,4}$/.test(dialCode)) return { error: t("emergency.admin.err.dialCode") };
  if (postcodePattern) { try { new RegExp(postcodePattern); } catch { return { error: t("emergency.admin.err.pattern") }; } }
  const data = { emergencyActive: fd.get("emergencyActive") === "on", dialCode, hasRegions: fd.get("hasRegions") === "on", postcodeRequired: fd.get("postcodeRequired") === "on", postcodePattern };
  await db.country.update({ where: { code }, data });
  const pick = (c: typeof before) => ({ emergencyActive: c.emergencyActive, dialCode: c.dialCode, hasRegions: c.hasRegions, postcodeRequired: c.postcodeRequired, postcodePattern: c.postcodePattern });
  await audit(s, "EMERGENCY_COUNTRY_UPDATE", "Country", code, { before: pick(before), after: data });
  refresh();
  return { message: t("emergency.admin.saved") };
}

/** Add a region (ISO 3166-2 code) or switch one on or off. */
export async function saveRegion(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("emergency:manage");
  const t = await getT();
  const countryCode = str(fd, "countryCode", 2).toUpperCase();
  const code = str(fd, "code", 10).toUpperCase();
  const name = str(fd, "name", 100);
  if (!/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(code) || !code.startsWith(`${countryCode}-`)) return { error: t("emergency.admin.err.regionCode") };
  if (name.length < 2) return { error: t("emergency.admin.err.name") };
  if (!(await db.country.findUnique({ where: { code: countryCode } }))) return { error: t("emergency.admin.err.country") };
  const before = await db.region.findUnique({ where: { code } });
  const after = await db.region.upsert({ where: { code }, create: { code, countryCode, name, active: fd.get("active") === "on" }, update: { name, active: fd.get("active") === "on" } });
  await audit(s, before ? "REGION_UPDATE" : "REGION_CREATE", "Region", code, { before, after });
  refresh();
  return { message: t("emergency.admin.saved") };
}
