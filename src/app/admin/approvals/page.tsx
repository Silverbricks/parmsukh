import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { LIBRARY_SYSTEMS, type LibrarySystem } from "@/lib/library";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

/** Review queue: products and library entries waiting for a second person. */
export default async function Approvals() {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const products = can(s.role, "products:approve") ? await db.product.findMany({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED"] } }, include: { category: true }, orderBy: { submittedAt: "asc" } }) : [];
  const entries = can(s.role, "content:review") ? await db.libraryEntry.findMany({ where: { status: "IN_REVIEW" }, orderBy: { submittedAt: "asc" } }) : [];
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.approvals")} sub={t("admin.approvals.sub")} />
      <div className="card">
        <h2 className="section-title">{t("admin.approvals.productsCount", { count: products.length })}</h2>
        {products.length === 0 ? <Empty>{t("admin.approvals.noProducts")}</Empty> : (
          <table className="table mt-3"><thead><tr><th>{t("admin.approvals.product")}</th><th>{t("admin.approvals.store")}</th><th>{t("admin.approvals.status")}</th><th>{t("admin.approvals.submitted")}</th><th /></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p.id}><td>{p.name}<div className="text-xs text-charcoal-500">{p.category.name}</div></td><td className="text-xs">{p.kind === "EQUIPMENT" ? t("admin.approvals.equipment") : t("admin.approvals.natural")}</td>
                <td><Badge s="PENDING" text={t.label("admin.productStatus", p.status, p.status.replace("_", " "))} /></td><td className="text-xs">{fmtDateTime(p.submittedAt, intl)}{p.submittedById === s.uid && <div className="text-charcoal-500">{t("admin.approvals.byYou")}</div>}</td>
                <td><Link className="text-forest-700 underline" href={`/admin/products/${p.id}`}>{t("admin.approvals.review")}</Link></td></tr>
            ))}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2 className="section-title">{t("admin.approvals.entriesCount", { count: entries.length })}</h2>
        {entries.length === 0 ? <Empty>{t("admin.approvals.noEntries")}</Empty> : (
          <table className="table mt-3"><thead><tr><th>{t("admin.approvals.entry")}</th><th>{t("admin.approvals.library")}</th><th>{t("admin.approvals.submitted")}</th><th /></tr></thead>
            <tbody>{entries.map((e) => (
              <tr key={e.id}><td>{e.title}</td><td className="text-xs">{t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem])}</td><td className="text-xs">{fmtDateTime(e.submittedAt, intl)}{e.authorId === s.uid && <div className="text-charcoal-500">{t("admin.approvals.writtenByYou")}</div>}</td>
                <td><Link className="text-forest-700 underline" href={`/admin/library/${e.id}`}>{t("admin.approvals.review")}</Link></td></tr>
            ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
