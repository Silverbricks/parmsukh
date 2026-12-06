import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { ENTRY_STATUS_BADGE, ENTRY_STATUS_LABELS } from "@/lib/library";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { fmtDate, istNow } from "@/lib/format";

export const metadata = { title: "Health conditions" };

export default async function AdminConditions({ searchParams }: { searchParams: Promise<{ category?: string; status?: string; q?: string }> }) {
  await requirePermission("content:edit");
  const sp = await searchParams;
  const today = istNow().date;
  const rows = await db.healthCondition.findMany({
    where: {
      ...(sp.category && sp.category in CONDITION_CATEGORIES ? { category: sp.category } : {}),
      ...(sp.status && sp.status in ENTRY_STATUS_BADGE ? { status: sp.status } : {}),
      ...(sp.q ? { OR: [{ name: { contains: sp.q } }, { altNames: { contains: sp.q } }] } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
  });
  return (
    <div className="space-y-6">
      <PageHeader title="Health conditions" sub="Education pages for the Health Hub. Each page is approved by a second person and reviewed again within 24 months." actions={<Link href="/admin/conditions/new" className="btn-primary">New condition</Link>} />
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder="Name or other name" />
        <select className="input w-56" name="category" defaultValue={sp.category ?? ""}><option value="">All categories</option>{Object.entries(CONDITION_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input w-40" name="status" defaultValue={sp.status ?? ""}><option value="">Any status</option>{Object.keys(ENTRY_STATUS_BADGE).map((k) => <option key={k} value={k}>{ENTRY_STATUS_LABELS[k] ?? k}</option>)}</select>
        <button className="btn-primary">Filter</button>
      </form>
      {rows.length === 0 ? <Empty>No condition pages yet.</Empty> : (
        <div className="card overflow-x-auto">
          <table className="table" data-testid="admin-conditions">
            <thead><tr><th>Condition</th><th>Category</th><th>Status</th><th>Version</th><th>Review due</th><th /></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td className="text-xs">{CONDITION_CATEGORIES[c.category as ConditionCategory] ?? c.category}</td>
                <td><Badge s={ENTRY_STATUS_BADGE[c.status] ?? "PENDING"} text={ENTRY_STATUS_LABELS[c.status] ?? c.status} /></td>
                <td>{c.version}</td>
                <td className={`text-xs ${c.reviewDue && c.reviewDue <= today ? "font-semibold text-red-700" : ""}`}>{c.reviewDue ? fmtDate(c.reviewDue) : "—"}{c.reviewDue && c.reviewDue <= today ? " (overdue)" : ""}</td>
                <td><Link href={`/admin/conditions/${c.id}`} className="text-forest-700 underline">Open</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
