import type { Prisma } from "@prisma/client";

/**
 * Audit log search (release readiness 13 Dec 2026), shared by the admin page and the CSV export so both show the
 * same rows. Filters: action, record id, staff member (name or email), role, date range (YYYY-MM-DD, inclusive,
 * UTC) and free text in the action name or details.
 */
export type AuditFilters = { action?: string; entityId?: string; user?: string; role?: string; from?: string; to?: string; q?: string };
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const clip = (v: string | null | undefined) => (v ?? "").trim().slice(0, 120);

export function auditFilters(get: (k: string) => string | null | undefined): AuditFilters {
  return { action: clip(get("action")), entityId: clip(get("entityId")), user: clip(get("user")), role: clip(get("role")), from: clip(get("from")), to: clip(get("to")), q: clip(get("q")) };
}

export function auditWhere(f: AuditFilters): Prisma.AuditLogWhereInput {
  const and: Prisma.AuditLogWhereInput[] = [];
  if (f.action) and.push({ action: f.action });
  if (f.entityId) and.push({ entityId: f.entityId });
  if (f.role) and.push({ role: f.role });
  if (f.user) and.push({ user: { OR: [{ name: { contains: f.user } }, { email: { contains: f.user.toLowerCase() } }] } });
  if (f.from && DATE.test(f.from)) and.push({ createdAt: { gte: new Date(`${f.from}T00:00:00Z`) } });
  if (f.to && DATE.test(f.to)) and.push({ createdAt: { lt: new Date(new Date(`${f.to}T00:00:00Z`).getTime() + 86_400_000) } });
  if (f.q) and.push({ OR: [{ action: { contains: f.q.toUpperCase().replace(/\s+/g, "_") } }, { meta: { contains: f.q } }, { entity: { contains: f.q } }] });
  return and.length ? { AND: and } : {};
}

/** Query string for the same filters (used by the export link). */
export const auditQuery = (f: AuditFilters) => new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
