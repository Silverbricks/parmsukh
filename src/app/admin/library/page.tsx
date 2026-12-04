import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { ENTRY_STATUS_BADGE as STATUS_BADGE, ENTRY_STATUS_LABELS, EVIDENCE_LABELS, LIBRARY_SYSTEMS, type EvidenceLabel, type LibrarySystem } from "@/lib/library";
import { fmtDate } from "@/lib/format";


export default async function AdminLibrary({ searchParams }: { searchParams: Promise<{ system?: string; status?: string; q?: string }> }) {
  await requirePermission("content:edit");
  const sp = await searchParams;
  const entries = await db.libraryEntry.findMany({
    where: {
      ...(sp.system && sp.system in LIBRARY_SYSTEMS ? { system: sp.system } : {}),
      ...(sp.status && sp.status in STATUS_BADGE ? { status: sp.status } : {}),
      ...(sp.q ? { OR: [{ title: { contains: sp.q } }, { altNames: { contains: sp.q } }] } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
  });
  return (
    <div className="space-y-6">
      <PageHeader title="Knowledge library" sub="Homoeopathy, Ayurveda, Herbal & Natural and Natural Wellness entries. Every entry is reviewed by a second person before it is published." actions={<Link href="/admin/library/new" className="btn-primary">New entry</Link>} />
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder="Title or other name" />
        <select className="input w-48" name="system" defaultValue={sp.system ?? ""}><option value="">All libraries</option>{Object.entries(LIBRARY_SYSTEMS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input w-40" name="status" defaultValue={sp.status ?? ""}><option value="">Any status</option>{Object.keys(STATUS_BADGE).map((k) => <option key={k} value={k}>{ENTRY_STATUS_LABELS[k] ?? k}</option>)}</select>
        <button className="btn-primary">Filter</button>
      </form>
      {entries.length === 0 ? <Empty>No entries yet.</Empty> : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr><th>Title</th><th>Library</th><th>Evidence</th><th>Status</th><th>Version</th><th>Review due</th><th /></tr></thead>
            <tbody>{entries.map((e) => (
              <tr key={e.id}>
                <td>{e.title}{e.altNames && <div className="text-xs text-charcoal-500">{e.altNames}</div>}</td>
                <td className="text-xs">{LIBRARY_SYSTEMS[e.system as LibrarySystem] ?? e.system}</td>
                <td className="text-xs">{EVIDENCE_LABELS[e.evidenceLabel as EvidenceLabel]?.title}</td>
                <td><Badge s={STATUS_BADGE[e.status] ?? "PENDING"} text={ENTRY_STATUS_LABELS[e.status] ?? e.status} /></td>
                <td>{e.version}</td><td className="text-xs">{e.reviewDue ? fmtDate(e.reviewDue) : "—"}</td>
                <td><Link href={`/admin/library/${e.id}`} className="text-forest-700 underline">Open</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
