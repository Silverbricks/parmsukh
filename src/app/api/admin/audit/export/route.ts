// CSV export of the audit log with the same filters as the admin page. Super Admin and Platform Admin (audit:export); every export
// is itself audited with its filters and row count. Cells a spreadsheet would run as a formula get an apostrophe.
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { auditFilters, auditWhere } from "@/lib/audit-query";

const cell = (v: unknown) => {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const MAX_ROWS = 20_000;

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || !can(s.role, "audit:export")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const f = auditFilters((k) => sp.get(k));
  const rows = await db.auditLog.findMany({ where: auditWhere(f), include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" }, take: MAX_ROWS });
  const head = ["When (UTC)", "User", "User email", "Role", "Action", "Record type", "Record id", "Details"];
  const lines = rows.map((l) => [l.createdAt, l.user?.name ?? "", l.user?.email ?? "", l.role ?? "", l.action, l.entity ?? "", l.entityId ?? "", l.meta ?? ""].map(cell).join(","));
  await audit(s, "AUDIT_LOG_EXPORTED", "AuditLog", undefined, { count: rows.length, filters: f });
  return new NextResponse("\uFEFF" + [head.join(","), ...lines].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="parmsukh-audit-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
