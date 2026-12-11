import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Badge, Empty, Notice, PageHeader, Stat } from "@/components/ui";
import { fmtDate, fmtDateTime, inr, istNow } from "@/lib/format";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";
import { getLocale, getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { LOCALES } from "@/i18n/config";
import { DashboardEmergencyCard } from "@/components/emergency/profile-section";

/** Fixed record texts stored in English (no link or token is ever stored), shown in the patient's language. */
const NOTICE_KEYS: Record<string, string> = {
  "Account link email (link not stored).": "messages.notice.accountLink",
  "Account access link sent by staff (link not stored).": "messages.notice.accountLinkStaff",
};

export default async function PatientHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { session, patient } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const today = istNow().date;
  // Messages are matched on the account's verified email (mobile numbers are not verified).
  const me = await db.user.findUnique({ where: { id: session.uid }, select: { email: true } });
  const [upcoming, family, orders, notifications] = await Promise.all([
    db.appointment.findMany({ where: { patientId: patient.id, date: { gte: today }, status: { in: ["CONFIRMED", "REQUESTED"] } }, include: { doctor: { include: { user: true } }, location: true, familyMember: true }, orderBy: [{ date: "asc" }, { time: "asc" }], take: 3 }),
    db.familyMember.count({ where: { patientId: patient.id, active: true } }),
    db.order.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "desc" }, take: 3 }),
    me?.email ? db.notification.findMany({ where: { email: me.email, channel: "EMAIL" }, orderBy: { createdAt: "desc" }, take: 5 }) : Promise.resolve([]),
  ]);
  const next = upcoming[0];
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.home.welcome", { name: patient.firstName })} sub={t("dashboard.home.customerId", { code: patient.patientCode })}
        actions={<><Link href="/appointments/book" className="btn-primary">{t("dashboard.home.bookAppointment")}</Link><Link href="/health-guidance" className="btn-outline">{t("dashboard.home.healthGuidance")}</Link><Link href="/shop" className="btn-ghost">{t("dashboard.home.shop")}</Link></>} />
      {welcome && <Notice tone="ok">{t("dashboard.home.ready")}</Notice>}

      <DashboardEmergencyCard />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={t("dashboard.home.upcoming")} value={upcoming.length} href="/account/appointments" />
        <Stat label={t("dashboard.home.family")} value={family} href="/account/family" tone="gold" />
        <Stat label={t("dashboard.home.recentOrders")} value={orders.length} href="/account/orders" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="section-title">{t("dashboard.home.nextAppointment")}</h2>
          {next ? (
            <div className="mt-3 text-sm">
              <div className="font-serif text-2xl text-forest-800">{fmtDate(next.date, intl)} · {next.time}</div>
              <div>{t("dashboard.home.withName", { system: t.label("labels.system", next.system, SYSTEM_LABELS[next.system] ?? next.system), name: next.doctor.user.name })}{next.familyMember ? t("dashboard.home.forName", { name: next.familyMember.firstName }) : ""}</div>
              <div>{next.location ? `${next.location.name}, ${next.location.city}` : t.label("labels.mode", next.mode, MODES[next.mode as keyof typeof MODES])}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-charcoal-500">{t("dashboard.home.ref", { ref: next.ref })} <Badge s={next.status} /></div>
              {next.mode === "ONLINE" && <div className="mt-2 text-xs">{next.videoLink ? <a className="underline" href={next.videoLink} target="_blank" rel="noreferrer">{t("dashboard.home.joinVideo")}</a> : t("dashboard.home.videoLater")}</div>}
            </div>
          ) : <div className="mt-3"><Empty><Rich text={t("dashboard.home.noUpcoming")} tags={{ link: (s) => <Link className="underline" href="/appointments/book">{s}</Link> }} /></Empty></div>}
        </section>
        <section className="card">
          <h2 className="section-title">{t("dashboard.home.recentOrders")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {orders.map((o) => <li key={o.id} className="flex items-center justify-between"><span>{o.number} · {inr(o.total)}</span><Badge s={o.status} /></li>)}
            {!orders.length && <li className="text-charcoal-500">{t("dashboard.home.noOrders")}</li>}
          </ul>
        </section>
      </div>
      <section className="card">
        <h2 className="section-title">{t("dashboard.home.notifications")}</h2>
        <ul className="mt-3 divide-y divide-ivory-100 text-sm">
          {notifications.map((n) => <li key={n.id} className="py-2"><span className="text-xs text-charcoal-500">{fmtDateTime(n.createdAt, intl)}</span><br />{NOTICE_KEYS[n.message] ? t(NOTICE_KEYS[n.message]) : n.message}</li>)}
          {!notifications.length && <li className="text-charcoal-500">{t("dashboard.home.noNotifications")}</li>}
        </ul>
      </section>
    </div>
  );
}
