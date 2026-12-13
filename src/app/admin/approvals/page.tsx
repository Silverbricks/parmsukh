import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { ENTRY_STATUS_LABELS, LIBRARY_SYSTEMS, type LibrarySystem } from "@/lib/library";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

/**
 * Review queue: products, and clinical content (library entries, condition pages, knowledge articles) that is under review
 * or approved and waiting to be published. Only reviewers (content:review) see the content queue.
 */
export default async function Approvals() {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const products = can(s.role, "products:approve") ? await db.product.findMany({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED"] } }, include: { category: true }, orderBy: { submittedAt: "asc" } }) : [];
  const queue = { status: { in: ["IN_REVIEW", "APPROVED"] } };
  const reviewer = can(s.role, "content:review");
  const [lib, conds, arts] = reviewer ? await Promise.all([
    db.libraryEntry.findMany({ where: queue, orderBy: { submittedAt: "asc" }, select: { id: true, title: true, system: true, status: true, submittedAt: true, authorId: true } }),
    db.healthCondition.findMany({ where: queue, orderBy: { submittedAt: "asc" }, select: { id: true, name: true, status: true, submittedAt: true, authorId: true } }),
    db.knowledgeArticle.findMany({ where: queue, orderBy: { updatedAt: "asc" }, select: { id: true, title: true, system: true, status: true, updatedAt: true, authorId: true } }),
  ]) : [[], [], []];
  const entries = [
    ...lib.map((e) => ({ id: e.id, title: e.title, kind: t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem]), status: e.status, at: e.submittedAt, own: e.authorId === s.uid, href: `/admin/library/${e.id}` })),
    ...conds.map((c) => ({ id: c.id, title: c.name, kind: t("admin.nav.conditions"), status: c.status, at: c.submittedAt, own: c.authorId === s.uid, href: `/admin/conditions/${c.id}` })),
    ...arts.map((a) => ({ id: a.id, title: a.title, kind: t.label("adminKnowledge.system", a.system, a.system), status: a.status, at: a.updatedAt, own: a.authorId === s.uid, href: `/admin/knowledge/${a.id}` })),
  ];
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
          <table className="table mt-3" data-testid="content-queue"><thead><tr><th>{t("admin.approvals.entry")}</th><th>{t("admin.approvals.library")}</th><th>{t("admin.approvals.status")}</th><th>{t("admin.approvals.submitted")}</th><th /></tr></thead>
            <tbody>{entries.map((e) => (
              <tr key={e.id}><td>{e.title}</td><td className="text-xs">{e.kind}</td><td><Badge s={e.status === "APPROVED" ? "PROCESSING" : "PENDING"} text={t.label("adminContent.status", e.status, ENTRY_STATUS_LABELS[e.status] ?? e.status)} /></td><td className="text-xs">{e.at ? fmtDateTime(e.at, intl) : "—"}{e.own && <div className="text-charcoal-500">{t("admin.approvals.writtenByYou")}</div>}</td>
                <td><Link className="text-forest-700 underline" href={e.href}>{t("admin.approvals.review")}</Link></td></tr>
            ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
