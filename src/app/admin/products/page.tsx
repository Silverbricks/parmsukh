import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, PageHeader } from "@/components/ui";
import { createCategory } from "@/app/actions/admin";
import { inr, istNow } from "@/lib/format";
import { PRODUCT_STATUSES } from "@/lib/catalog";
import { getT } from "@/i18n/server";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string; status?: string }> }) {
  const { q, kind, status } = await searchParams;
  await requirePermission("products:manage");
  const t = await getT();
  const today = istNow().date;
  const [products, categories] = await Promise.all([
    db.product.findMany({ where: { ...(q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }, { brand: { contains: q } }] } : {}), ...(kind === "EQUIPMENT" || kind === "NATURAL" ? { kind } : {}), ...(status && (PRODUCT_STATUSES as readonly string[]).includes(status) ? { status } : {}) }, include: { category: true, batches: true }, orderBy: { name: "asc" } }),
    db.category.findMany({ orderBy: { sort: "asc" }, include: { _count: { select: { products: true } } } }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminContent.product.title")} sub={t("adminContent.product.sub")} actions={<><Link href="/admin/products/new" className="btn-primary">{t("adminContent.product.addNatural")}</Link><Link href="/admin/products/new?kind=EQUIPMENT" className="btn-outline">{t("adminContent.product.addEquipment")}</Link></>} />
      <form className="card flex flex-wrap gap-2"><input className="input max-w-md" name="q" defaultValue={q} placeholder={t("adminContent.product.searchPlaceholder")} />
        <select className="input w-44" name="kind" defaultValue={kind ?? ""}><option value="">{t("adminContent.product.bothStores")}</option><option value="NATURAL">{t("adminContent.product.naturalProducts")}</option><option value="EQUIPMENT">{t("adminContent.product.equipment")}</option></select>
        <select className="input w-44" name="status" defaultValue={status ?? ""}><option value="">{t("adminContent.common.anyStatus")}</option>{PRODUCT_STATUSES.map((x) => <option key={x} value={x}>{t.label("adminContent.productStatus", x, x.replace("_", " "))}</option>)}</select>
        <button className="btn-primary">{t("adminContent.common.filter")}</button></form>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>{t("adminContent.product.colSku")}</th><th>{t("adminContent.product.colProduct")}</th><th>{t("adminContent.common.status")}</th><th>{t("adminContent.product.colCategory")}</th><th>{t("adminContent.product.colMrp")}</th><th>{t("adminContent.product.colPrice")}</th><th>{t("adminContent.product.colSellable")}</th><th>{t("adminContent.product.colBatches")}</th><th>{t("adminContent.product.colFlags")}</th><th /></tr></thead>
          <tbody>{products.map((p) => {
            const sellable = p.batches.filter((b) => b.expiryDate > today).reduce((s, b) => s + b.quantity, 0);
            const expired = p.batches.filter((b) => b.expiryDate <= today && b.quantity > 0).reduce((s, b) => s + b.quantity, 0);
            return (
              <tr key={p.id}>
                <td className="font-mono text-xs">{p.sku}</td>
                <td>{p.name}<div className="text-xs text-charcoal-500">{p.brand} · {p.packSize}</div></td>
                <td><Badge s={p.status === "PUBLISHED" ? "CONFIRMED" : ["REJECTED", "RECALLED"].includes(p.status) ? "NO_SHOW" : "PENDING"} text={t.label("adminContent.productStatus", p.status, p.status.replace("_", " "))} /></td>
                <td className="text-xs">{p.category.name}{p.kind === "EQUIPMENT" && <div className="text-charcoal-500">{t("adminContent.product.equipment")}</div>}</td><td>{inr(p.mrp)}</td><td>{inr(p.price)}</td>
                <td>{sellable <= 10 ? <span className="font-semibold text-red-700">{sellable}</span> : sellable}{expired > 0 && <div className="text-xs text-red-700">{t("adminContent.product.expired", { count: expired })}</div>}</td>
                <td>{p.batches.length}</td>
                <td className="space-x-1">{!p.active && <Badge s="CANCELLED" text={t("adminContent.product.hidden")} />}{p.requiresPrescription && <Badge s="URGENT" text={t("adminContent.product.rxBlocked")} />}{p.restricted && <Badge s="PROMPT" text={t("adminContent.product.noGuest")} />}{p.ownBrand && <Badge s="PAID" text={t("adminContent.product.ownBrand")} />}</td>
                <td><Link href={`/admin/products/${p.id}`} className="text-forest-700 underline">{t("adminContent.product.edit")}</Link></td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <div className="card">
        <h2 className="section-title">{t("adminContent.product.categoriesTitle")}</h2>
        <p className="text-xs text-charcoal-500">{t("adminContent.product.categoriesNote")}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">{categories.filter((c) => c.kind === "NATURAL").map((c) => <span key={c.id} className="badge bg-ivory-200 text-charcoal-700">{c.name} ({c._count.products})</span>)}</div>
        <form action={createCategory} className="mt-3 flex gap-2"><input className="input max-w-xs" name="name" placeholder={t("adminContent.product.newCategory")} required /><button className="btn-outline">{t("adminContent.product.add")}</button></form>
      </div>
    </div>
  );
}
