import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { CASE_KINDS, CASE_STATUSES } from "@/lib/privacy-cases";

export const dynamic = "force-dynamic";
export const metadata = { title: "Privacy Centre cases" };

/** Privacy Centre cases (privacy:cases: Privacy Officer and Super Admin; never marketing). The list shows no contents. */
export default async function PrivacyCases({ searchParams }: { searchParams: Promise<{ status?: string; kind?: string }> }) {
  await requirePermission("privacy:cases");
  const sp = await searchParams;
  const status = (CASE_STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status : undefined;
  const kind = (CASE_KINDS as readonly string[]).includes(sp.kind ?? "") ? sp.kind : undefined;
  const rows = await db.privacyCase.findMany({ where: { ...(status ? { status } : { status: { not: "CLOSED" } }), ...(kind ? { kind } : {}) }, orderBy: { createdAt: "desc" }, take: 300,
    select: { id: true, ref: true, kind: true, status: true, dueAt: true, createdAt: true, userId: true } });
  const now = Date.now();
  return (
    <div className="space-y-6" data-testid="privacy-cases">
      <PageHeader title="Privacy Centre cases" sub="Questions, complaints, access, correction, deletion, export, consent withdrawal, incident reports and story requests. Opening a case is logged." />
      <form className="card flex flex-wrap gap-2">
        <select className="input w-auto" name="status" defaultValue={status ?? ""}><option value="">Open (not closed)</option>{CASE_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
        <select className="input w-auto" name="kind" defaultValue={kind ?? ""}><option value="">All kinds</option>{CASE_KINDS.map((k) => <option key={k} value={k}>{label(k)}</option>)}</select>
        <button className="btn-primary btn-sm">Filter</button>
        <Link href="/admin/privacy/incidents" className="btn-outline btn-sm">Privacy incidents</Link>
      </form>
      {rows.length ? (
        <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Case</th><th>Kind</th><th>Status</th><th>Account</th><th>Opened</th><th>Reply due</th></tr></thead>
          <tbody>{rows.map((c) => <tr key={c.id}><td className="font-mono"><Link href={`/admin/privacy/${c.id}`} className="underline">{c.ref}</Link></td><td>{label(c.kind)}</td><td>{label(c.status)}</td><td>{c.userId ? "member" : "guest"}</td><td>{fmtDateTime(c.createdAt)}</td>
            <td className={c.dueAt && c.dueAt.getTime() < now && c.status !== "RESOLVED" ? "font-semibold text-red-700" : ""}>{c.dueAt ? fmtDateTime(c.dueAt) : "—"}</td></tr>)}</tbody></table></div>
      ) : <Empty>No cases.</Empty>}
    </div>
  );
}
