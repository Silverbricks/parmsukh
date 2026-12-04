import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, PageHeader } from "@/components/ui";
import { inr } from "@/lib/format";
import { effectiveStatus, PRACTICE_TYPES, PRACTITIONER_STATUSES } from "@/lib/practitioners";
import { SYSTEM_LABELS } from "@/lib/constants";

export default async function AdminPractitioners({ searchParams }: { searchParams: Promise<{ status?: string; type?: string }> }) {
  const sp = await searchParams;
  await requirePermission("doctors:manage");
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const all = await db.doctor.findMany({ include: { user: true, _count: { select: { documents: true } } }, orderBy: { createdAt: "asc" } });
  const list = all.filter((d) => (!sp.status || effectiveStatus(d) === sp.status) && (!sp.type || d.practiceType === sp.type));
  const stats = await Promise.all(list.map(async (d) => {
    const [bookings, attended, revenue] = await Promise.all([
      db.appointment.count({ where: { doctorId: d.id, createdAt: { gte: monthStart } } }),
      db.appointment.count({ where: { doctorId: d.id, status: "COMPLETED", updatedAt: { gte: monthStart } } }),
      db.appointment.aggregate({ _sum: { fee: true, discount: true }, where: { doctorId: d.id, paymentStatus: "PAID" } }),
    ]);
    return { bookings, attended, revenue: (revenue._sum.fee ?? 0) - (revenue._sum.discount ?? 0) };
  }));
  const waiting = all.filter((d) => effectiveStatus(d) === "SUBMITTED").length;
  const f = (k: string, v: string) => { const q = new URLSearchParams({ ...(sp.status ? { status: sp.status } : {}), ...(sp.type ? { type: sp.type } : {}) }); if (v) q.set(k, v); else q.delete(k); return `/admin/practitioners?${q}`; };
  return (
    <div className="space-y-6">
      <PageHeader title="Practitioners" sub={`${waiting} waiting for verification`} actions={<Link href="/admin/practitioners/new" className="btn-primary">Add practitioner</Link>} />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href={f("status", "")} className={!sp.status ? "btn-primary btn-sm" : "btn-outline btn-sm"}>All</Link>
        {Object.entries(PRACTITIONER_STATUSES).map(([k, v]) => <Link key={k} href={f("status", k)} className={sp.status === k ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{v}</Link>)}
        <span className="mx-2" />
        {Object.entries(PRACTICE_TYPES).map(([k, v]) => <Link key={k} href={f("type", sp.type === k ? "" : k)} className={sp.type === k ? "btn-primary btn-sm" : "btn-ghost btn-sm"}>{v}</Link>)}
      </div>
      <div className="card overflow-x-auto">
        <table className="table" data-testid="admin-practitioners">
          <thead><tr><th>ID</th><th>Practitioner</th><th>Category</th><th>Fee</th><th>Bookings (month)</th><th>Attended (month)</th><th>Paid</th><th>Status</th><th /></tr></thead>
          <tbody>{list.map((d, i) => {
            const st = effectiveStatus(d);
            return (
              <tr key={d.id}>
                <td className="font-mono text-xs">{d.code}</td>
                <td>{d.user.name}<div className="text-xs text-charcoal-500">{d.user.email} · {d._count.documents} document(s)</div></td>
                <td className="text-xs">{PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES]}<br />{d.systems.split(",").filter(Boolean).map((x) => SYSTEM_LABELS[x] ?? x).join(", ")}</td>
                <td>{inr(d.fee)}</td><td>{stats[i].bookings}</td><td>{stats[i].attended}</td><td>{inr(stats[i].revenue)}</td>
                <td className="space-x-1"><Badge s={st === "APPROVED" ? "CONFIRMED" : st === "SUBMITTED" ? "REQUESTED" : st === "DRAFT" ? "PENDING" : "CANCELLED"} text={PRACTITIONER_STATUSES[st as keyof typeof PRACTITIONER_STATUSES] ?? st} />{!d.active && <Badge s="CANCELLED" text="Inactive" />}</td>
                <td><Link href={`/admin/practitioners/${d.id}`} className="text-forest-700 underline">{st === "SUBMITTED" ? "Review" : "Manage"}</Link></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
    </div>
  );
}
