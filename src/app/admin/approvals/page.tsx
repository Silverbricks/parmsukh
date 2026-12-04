import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { LIBRARY_SYSTEMS, type LibrarySystem } from "@/lib/library";

/** Review queue: products and library entries waiting for a second person. */
export default async function Approvals() {
  const s = await requirePermission("admin:access");
  const products = can(s.role, "products:approve") ? await db.product.findMany({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED"] } }, include: { category: true }, orderBy: { submittedAt: "asc" } }) : [];
  const entries = can(s.role, "content:review") ? await db.libraryEntry.findMany({ where: { status: "IN_REVIEW" }, orderBy: { submittedAt: "asc" } }) : [];
  return (
    <div className="space-y-6">
      <PageHeader title="Review queue" sub="Products and library content waiting for review. You cannot approve anything you submitted or wrote yourself." />
      <div className="card">
        <h2 className="section-title">Products ({products.length})</h2>
        {products.length === 0 ? <Empty>No products waiting.</Empty> : (
          <table className="table mt-3"><thead><tr><th>Product</th><th>Store</th><th>Status</th><th>Submitted</th><th /></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p.id}><td>{p.name}<div className="text-xs text-charcoal-500">{p.category.name}</div></td><td className="text-xs">{p.kind === "EQUIPMENT" ? "Equipment" : "Natural"}</td>
                <td><Badge s="PENDING" text={p.status.replace("_", " ")} /></td><td className="text-xs">{fmtDateTime(p.submittedAt)}{p.submittedById === s.uid && <div className="text-charcoal-500">by you</div>}</td>
                <td><Link className="text-forest-700 underline" href={`/admin/products/${p.id}`}>Review</Link></td></tr>
            ))}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2 className="section-title">Library entries ({entries.length})</h2>
        {entries.length === 0 ? <Empty>No entries waiting.</Empty> : (
          <table className="table mt-3"><thead><tr><th>Entry</th><th>Library</th><th>Submitted</th><th /></tr></thead>
            <tbody>{entries.map((e) => (
              <tr key={e.id}><td>{e.title}</td><td className="text-xs">{LIBRARY_SYSTEMS[e.system as LibrarySystem]}</td><td className="text-xs">{fmtDateTime(e.submittedAt)}{e.authorId === s.uid && <div className="text-charcoal-500">written by you</div>}</td>
                <td><Link className="text-forest-700 underline" href={`/admin/library/${e.id}`}>Review</Link></td></tr>
            ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
