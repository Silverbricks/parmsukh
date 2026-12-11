import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, PageHeader, Select } from "@/components/ui";
import { ProductForm } from "@/components/product-form";
import { addBatch, adjustStock } from "@/app/actions/admin";
import { fmtDate, fmtDateTime, istNow, label } from "@/lib/format";
import { ProductWorkflow } from "@/components/product-workflow";
import { PRODUCT_ACTIONS, productProblems, type ProductAction } from "@/lib/catalog";
import { can } from "@/lib/rbac";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import { translateProblem } from "@/lib/content-problems-i18n";
import { AddressEditor } from "@/components/address-editor";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("admin:access");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const reason = (k: string) => t.label("adminContent.product.reasonCode", k, label(k));
  const editor = can(s.role, "products:manage"), approver = can(s.role, "products:approve");
  if (!editor && !approver) notFound();
  const [p, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { category: true, batches: { orderBy: { expiryDate: "asc" } }, stockMovements: { orderBy: { createdAt: "desc" }, take: 30, include: { batch: true } } } }),
    db.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  if (!p) notFound();
  const today = istNow().date;
  const problems = productProblems({ ...p, categorySlug: p.category.slug, categoryKind: p.category.kind });
  const allowed = (Object.keys(PRODUCT_ACTIONS) as ProductAction[]).filter((a) => PRODUCT_ACTIONS[a].from.includes(p.status as never) && can(s.role, PRODUCT_ACTIONS[a].perm) && !(a === "APPROVE" && p.submittedById === s.uid));
  const people = await db.user.findMany({ where: { id: { in: [p.submittedById, p.reviewedById].filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const nameOf = (id: string | null) => people.find((u) => u.id === id)?.name;
  return (
    <div className="space-y-6">
      <PageHeader title={p.name} sub={`${p.sku} · ${p.brand}`} />
      <AddressEditor entity="Product" id={p.id} slug={p.slug} path={`/shop/products/${p.slug}`} />
      <ProductWorkflow p={p} problems={problems.map((x) => translateProblem(t, x))} allowed={allowed} submitter={nameOf(p.submittedById)} reviewer={nameOf(p.reviewedById)} />
      {editor && <div className="card"><ProductForm p={p} categories={categories} /></div>}
      {editor && <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="section-title">{t("adminContent.product.batchesTitle")}</h2>
          <table className="table mt-3">
            <thead><tr><th>{t("adminContent.product.colBatch")}</th><th>{t("adminContent.product.colMfg")}</th><th>{t("adminContent.product.colExpiry")}</th><th>{t("adminContent.product.colQty")}</th><th /></tr></thead>
            <tbody>{p.batches.map((b) => (
              <tr key={b.id}><td className="font-mono text-xs">{b.batchNo}</td><td>{fmtDate(b.mfgDate, intl)}</td><td>{fmtDate(b.expiryDate, intl)}</td><td>{b.quantity}</td>
                <td>{b.expiryDate <= today ? <Badge s="NO_SHOW" text={t("adminContent.product.expiredUnavailable")} /> : <Badge s="CONFIRMED" text={t("adminContent.product.sellable")} />}</td></tr>
            ))}</tbody>
          </table>
          <ActionForm action={addBatch} submit={t("adminContent.product.addBatch")} resetOnSuccess className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="productId" value={p.id} />
            <Field label={t("adminContent.product.batchNumber")} name="batchNo" required />
            <Field label={t("adminContent.product.quantity")} name="quantity" type="number" required min={1} />
            <Field label={t("adminContent.product.mfgDate")} name="mfgDate" type="date" required />
            <Field label={t("adminContent.product.expiryDate")} name="expiryDate" type="date" required />
          </ActionForm>
        </div>
        <div className="card">
          <h2 className="section-title">{t("adminContent.product.stockAdjustment")}</h2>
          <ActionForm action={adjustStock} submit={t("adminContent.product.applyAdjustment")} resetOnSuccess className="mt-3 grid gap-3 sm:grid-cols-3">
            <Select label={t("adminContent.product.batch")} name="batchId" required options={p.batches.map((b) => [b.id, `${b.batchNo} (${b.quantity})`] as [string, string])} />
            <Field label={t("adminContent.product.change")} name="change" type="number" required />
            <Select label={t("adminContent.product.reason")} name="reason" required options={["ADJUSTMENT", "EXPIRED", "RETURN"].map((k) => [k, reason(k)] as [string, string])} />
          </ActionForm>
          <h3 className="mt-6 font-semibold">{t("adminContent.product.stockMovements")}</h3>
          <table className="table mt-2 text-xs">
            <tbody>{p.stockMovements.map((m) => <tr key={m.id}><td>{fmtDateTime(m.createdAt, intl)}</td><td>{m.batch?.batchNo}</td><td className={m.change < 0 ? "text-red-700" : "text-forest-700"}>{m.change > 0 ? "+" : ""}{m.change}</td><td>{reason(m.reason)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>}
    </div>
  );
}
