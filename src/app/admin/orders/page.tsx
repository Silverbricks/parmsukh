import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { fmtDateTime, inr, label } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/constants";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  await requirePermission("orders:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const where = {
    ...(sp.status === "open" ? { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } } : sp.status === "refunds" ? { paymentStatus: "REFUND_REQUESTED" } : sp.status ? { status: sp.status } : {}),
    ...(sp.q ? { OR: [{ number: { contains: sp.q } }, { mobile: { contains: sp.q } }, { name: { contains: sp.q } }] } : {}),
  };
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, include: { _count: { select: { items: true } } }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const tabs: [string, string][] = [["", t("admin.orders.all")], ["open", t("admin.orders.open")], ...ORDER_STATUSES.map((s) => [s, t.label("admin.status", s, label(s))] as [string, string]), ["refunds", t("admin.orders.refunds")]];
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.orders")} />
      <div className="flex flex-wrap gap-1">
        {tabs.map(([k, tab]) => (
          <Link key={k} href={`/admin/orders${k ? `?status=${k}` : ""}`} className={(sp.status ?? "") === k ? "btn-primary btn-sm" : "btn-outline btn-sm"}>
            {tab}{counts.find((c) => c.status === k) ? ` (${counts.find((c) => c.status === k)!._count})` : ""}
          </Link>
        ))}
      </div>
      <form className="card flex gap-2"><input type="hidden" name="status" value={sp.status ?? ""} /><input className="input max-w-md" name="q" defaultValue={sp.q} placeholder={t("admin.orders.searchPlaceholder")} /><button className="btn-primary">{t("admin.orders.search")}</button></form>
      <div className="card overflow-x-auto">
        {orders.length ? (
          <table className="table">
            <thead><tr><th>{t("admin.orders.order")}</th><th>{t("admin.orders.date")}</th><th>{t("admin.orders.customer")}</th><th>{t("admin.orders.items")}</th><th>{t("admin.orders.total")}</th><th>{t("admin.orders.payment")}</th><th>{t("admin.orders.status")}</th><th /></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-xs">{o.number}</td><td>{fmtDateTime(o.createdAt, intl)}</td>
                <td>{o.name}<div className="text-xs text-charcoal-500">{o.mobile} · {o.isGuest ? t("admin.appts.guest") : t("admin.appts.patient")}</div></td>
                <td>{o._count.items}</td><td>{inr(o.total)}</td>
                <td className="text-xs">{t.label("admin.payMethod", o.paymentMethod, label(o.paymentMethod))}<br /><Badge s={o.paymentStatus} text={t.label("admin.status", o.paymentStatus, label(o.paymentStatus))} /></td>
                <td><Badge s={o.status} text={t.label("admin.status", o.status, label(o.status))} /></td>
                <td><Link href={`/admin/orders/${o.id}`} className="text-forest-700 underline">{t("admin.orders.manage")}</Link></td>
              </tr>
            ))}</tbody>
          </table>
        ) : <Empty>{t("admin.orders.none")}</Empty>}
      </div>
    </div>
  );
}
