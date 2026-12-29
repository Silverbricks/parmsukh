// CSV export of enquiries for staff who handle them. Message text is included because staff need it to reply;
// the export is audited. Cells that a spreadsheet would run as a formula are prefixed with an apostrophe.
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { ALL_ENQUIRY_TOPICS, ENQUIRY_SOURCES, ENQUIRY_STATUSES } from "@/lib/enquiries";

const cell = (v: unknown) => {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || !can(s.role, "appointments:manage")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status"), source = sp.get("source");
  const rows = await db.enquiry.findMany({
    where: { ...(status && status in ENQUIRY_STATUSES ? { status } : {}), ...(source && (ENQUIRY_SOURCES as readonly string[]).includes(source) ? { source } : {}) },
    orderBy: { createdAt: "desc" }, take: 5000,
  });
  const staff = new Map((await db.user.findMany({ where: { id: { in: [...new Set(rows.map((e) => e.assignedToId).filter((x): x is string => !!x))] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const head = ["Reference", "Received", "Status", "Priority", "Assigned to", "First reply", "Source", "Category", "Name", "Email", "Phone", "Country", "Reply language", "Medicine", "Subject", "Photo", "Question", "Staff note"];
  const lines = rows.map((e) => [e.ref, e.createdAt, e.status, e.priority, e.assignedToId ? staff.get(e.assignedToId) ?? "" : "", e.firstRepliedAt ?? "", e.source, ALL_ENQUIRY_TOPICS[e.topic as keyof typeof ALL_ENQUIRY_TOPICS] ?? e.topic, e.name, e.email, e.mobile, e.country, e.language, e.medicineName, e.subject, e.labelFile ? "yes" : "", e.message, e.staffNote].map(cell).join(","));
  await audit(s, "ENQUIRIES_EXPORTED", "Enquiry", undefined, { count: rows.length, status, source });
  return new NextResponse("\uFEFF" + [head.join(","), ...lines].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="parmsukh-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
