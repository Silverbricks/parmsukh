import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, PageHeader } from "@/components/ui";
import { addDays, fmtDate, fmtDateTime, istNow, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function Inventory() {
  await requirePermission("products:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const today = istNow().date;
  const [batches, movements] = await Promise.all([
    db.productBatch.findMany({ where: { quantity: { gt: 0 } }, include: { product: true }, orderBy: { expiryDate: "asc" } }),
    db.stockMovement.findMany({ include: { product: true, batch: true }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const status = (exp: string) => exp <= today ? <Badge s="NO_SHOW" text={t("admin.inventory.expired")} /> : exp <= addDays(today, 30) ? <Badge s="URGENT" text={t("admin.inventory.lt30")} /> : exp <= addDays(today, 90) ? <Badge s="PENDING" text={t("admin.inventory.lt90")} /> : <Badge s="CONFIRMED" text={t("admin.inventory.ok")} />;
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.inventory")} sub={t("admin.inventory.sub")} />
      <div className="card overflow-x-auto">
        <h2 className="section-title mb-3">{t("admin.inventory.batches")}</h2>
        <table className="table">
          <thead><tr><th>{t("admin.inventory.product")}</th><th>{t("admin.inventory.batch")}</th><th>{t("admin.inventory.mfg")}</th><th>{t("admin.inventory.expiry")}</th><th>{t("admin.inventory.qty")}</th><th>{t("admin.inventory.status")}</th></tr></thead>
          <tbody>{batches.map((b) => (
            <tr key={b.id}><td><Link href={`/admin/products/${b.productId}`} className="hover:underline">{b.product.name}</Link></td><td className="font-mono text-xs">{b.batchNo}</td><td>{fmtDate(b.mfgDate, intl)}</td><td>{fmtDate(b.expiryDate, intl)}</td><td>{b.quantity}</td><td>{status(b.expiryDate)}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="card overflow-x-auto">
        <h2 className="section-title mb-3">{t("admin.inventory.movements")}</h2>
        <table className="table text-xs">
          <thead><tr><th>{t("admin.inventory.when")}</th><th>{t("admin.inventory.product")}</th><th>{t("admin.inventory.batch")}</th><th>{t("admin.inventory.change")}</th><th>{t("admin.inventory.reason")}</th></tr></thead>
          <tbody>{movements.map((m) => <tr key={m.id}><td>{fmtDateTime(m.createdAt, intl)}</td><td>{m.product.name}</td><td>{m.batch?.batchNo}</td><td className={m.change < 0 ? "text-red-700" : "text-forest-700"}>{m.change > 0 ? "+" : ""}{m.change}</td><td>{t.label("admin.inventory.reasons", m.reason, label(m.reason))}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
