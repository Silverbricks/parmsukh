import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { bookableWhere } from "@/lib/practitioners";
import { Badge, PageHeader, Stat } from "@/components/ui";
import { addDays, fmtDate, inr, istNow, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { DashboardOverview } from "./dashboard-overview";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { Suspense } from "react";

export default async function AdminDashboard() {
  const s = await requirePermission("admin:access");
  // The enquiry coordinator handles private enquiries only: their home is that queue.
  if (s.role === "ENQUIRY_COORDINATOR") redirect("/admin/private-enquiries");
  // The verification team works only on practitioners waiting for verification.
  if (s.role === "VERIFICATION_TEAM") redirect("/admin/practitioners?status=SUBMITTED");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const today = istNow().date;
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const soon = addDays(today, 60);

  const [patients, newPatients, doctors, todayAppts, upcoming, requested, completed, cancelled, waitingVerification] = await Promise.all([
    db.patient.count(), db.patient.count({ where: { createdAt: { gte: monthStart } } }), db.doctor.count({ where: bookableWhere() }),
    db.appointment.count({ where: { date: today, status: { in: ["CONFIRMED", "REQUESTED"] } } }),
    db.appointment.count({ where: { date: { gt: today }, status: { in: ["CONFIRMED", "REQUESTED"] } } }),
    db.appointment.count({ where: { status: "REQUESTED" } }),
    db.appointment.count({ where: { status: "COMPLETED", updatedAt: { gte: monthStart } } }),
    db.appointment.count({ where: { status: "CANCELLED", updatedAt: { gte: monthStart } } }),
    db.doctor.count({ where: { OR: [{ status: "SUBMITTED" }, { status: "APPROVED", verified: false }] } }),
  ]);
  const showStore = can(s.role, "orders:manage") || can(s.role, "products:manage");
  // Clinic figures (patients, appointments, practitioners) only for roles that work with them, not for writers or SEO.
  const clinic = can(s.role, "appointments:manage") || can(s.role, "patients:read") || can(s.role, "doctors:manage");
  const [orderAgg, pendingOrders, apptRevenue, batches, recentOrders] = showStore ? await Promise.all([
    db.order.aggregate({ _sum: { total: true }, _count: true, where: { status: { notIn: ["CANCELLED", "RETURNED"] }, createdAt: { gte: monthStart } } }),
    db.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } } }),
    db.appointment.aggregate({ _sum: { fee: true, discount: true }, where: { paymentStatus: "PAID", updatedAt: { gte: monthStart } } }),
    db.productBatch.findMany({ include: { product: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]) : [null, 0, null, [], []];

  const stockByProduct = new Map<string, { name: string; qty: number; id: string }>();
  for (const b of batches) {
    if (b.expiryDate <= today) continue;
    const e = stockByProduct.get(b.productId) ?? { name: b.product.name, qty: 0, id: b.productId };
    e.qty += b.quantity; stockByProduct.set(b.productId, e);
  }
  const lowStock = [...stockByProduct.values()].filter((x) => x.qty <= 10);
  const expiring = batches.filter((b) => b.quantity > 0 && b.expiryDate <= soon).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  return (
    <div className="space-y-6">
      <Suspense fallback={<DashboardSkeleton />}><DashboardOverview s={s} t={t} intl={intl} /></Suspense>
      {clinic && <PageHeader title={t("adminCms.dash.clinicToday")} sub={fmtDate(today, intl)} />}
      {clinic && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label={t("admin.dash.customers")} value={patients} href="/admin/patients" />
        <Stat label={t("admin.dash.newCustomers")} value={newPatients} />
        <Stat label={t("admin.dash.bookable")} value={doctors} href={can(s.role, "doctors:manage") ? "/admin/practitioners" : undefined} />
        <Stat label={t("admin.dash.waiting")} value={waitingVerification} tone={waitingVerification ? "gold" : "forest"} href={can(s.role, "doctors:manage") ? "/admin/practitioners?status=SUBMITTED" : undefined} />
        <Stat label={t("admin.dash.today")} value={todayAppts} href="/admin/appointments" />
        <Stat label={t("admin.dash.upcoming")} value={upcoming} href="/admin/appointments" />
        <Stat label={t("admin.dash.pending")} value={requested} tone="gold" href="/admin/appointments?status=REQUESTED" />
        <Stat label={t("admin.dash.attended")} value={completed} />
        <Stat label={t("admin.dash.cancelled")} value={cancelled} tone={cancelled ? "red" : "forest"} />
      </div>}

      {showStore && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={t("admin.dash.sales")} value={inr(orderAgg?._sum.total ?? 0)} href="/admin/orders" />
            <Stat label={t("admin.dash.orders")} value={orderAgg?._count ?? 0} />
            <Stat label={t("admin.dash.pendingOrders")} value={pendingOrders} tone="gold" href="/admin/orders?status=open" />
            <Stat label={t("admin.dash.fees")} value={inr((apptRevenue?._sum.fee ?? 0) - (apptRevenue?._sum.discount ?? 0))} />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="card">
              <h2 className="section-title">{t("admin.dash.lowStock")}</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {lowStock.map((p) => <li key={p.id} className="flex justify-between"><Link href={`/admin/products/${p.id}`} className="hover:underline">{p.name}</Link><Badge s={p.qty === 0 ? "NO_SHOW" : "PENDING"} text={t("admin.dash.left", { count: p.qty })} /></li>)}
                {!lowStock.length && <li className="text-charcoal-500">{t("admin.dash.stockOk")}</li>}
              </ul>
            </section>
            <section className="card">
              <h2 className="section-title">{t("admin.dash.expiring")}</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {expiring.map((b) => <li key={b.id} className="flex justify-between"><span>{b.product.name} · {b.batchNo}</span><span className={b.expiryDate <= today ? "text-red-700" : "text-gold-700"}>{fmtDate(b.expiryDate, intl)} ({b.quantity})</span></li>)}
                {!expiring.length && <li className="text-charcoal-500">{t("admin.dash.noExpiring")}</li>}
              </ul>
            </section>
            <section className="card">
              <h2 className="section-title">{t("admin.dash.recentOrders")}</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {recentOrders.map((o) => <li key={o.id} className="flex justify-between"><Link href={`/admin/orders/${o.id}`} className="hover:underline">{o.number} · {inr(o.total)}</Link><Badge s={o.status} text={t.label("admin.status", o.status, label(o.status))} /></li>)}
                {!recentOrders.length && <li className="text-charcoal-500">{t("admin.dash.noOrders")}</li>}
              </ul>
            </section>
          </div>
        </>
      )}
      <p className="text-xs text-charcoal-500">{t("admin.dash.clinicalNote")}</p>
    </div>
  );
}
