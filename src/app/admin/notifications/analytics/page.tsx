import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";
import { PERIODS, byLabel, channelSummary, daily, emailSummary, parsePeriod, periodStart, smsSummary } from "@/lib/delivery-analytics";

export const dynamic = "force-dynamic";
const EMAIL_PROBLEMS = ["FAILED", "BOUNCED", "COMPLAINED"];
const SMS_PROBLEMS = ["FAILED", "UNDELIVERED"];

/**
 * Addendum AD phase 8: delivery analytics. Counts only (no addresses, numbers or message text), for the chosen period.
 * No open or click tracking exists anywhere: see src/lib/delivery-analytics.ts.
 */
export default async function DeliveryAnalytics({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requirePermission("notifications:manage");
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const days = parsePeriod(sp.days);
  const since = periodStart(days);
  const where = { createdAt: { gte: since } };

  const [emailG, smsG, notifG, emailRows, smsRows, retried, waitingRetry, gaveUp] = await Promise.all([
    db.emailDelivery.groupBy({ by: ["tag", "status"], where, _count: { _all: true } }),
    db.smsDelivery.groupBy({ by: ["tag", "status"], where, _count: { _all: true } }),
    db.notification.groupBy({ by: ["channel", "status"], where: { ...where, channel: { in: ["IN_APP", "PUSH"] } }, _count: { _all: true } }),
    db.emailDelivery.findMany({ where, select: { createdAt: true, status: true } }),
    db.smsDelivery.findMany({ where, select: { createdAt: true, status: true } }),
    db.notification.count({ where: { ...where, channel: "EMAIL", attempts: { gt: 1 } } }),
    db.notification.count({ where: { channel: "EMAIL", status: { in: ["QUEUED", "SENDING"] }, nextAttemptAt: { not: null } } }),
    db.notification.count({ where: { ...where, channel: "EMAIL", status: "FAILED", attempts: { gt: 1 } } }),
  ]);
  const flat = (g: { status: string; _count: { _all: number } }[]) => g.map((r) => ({ status: r.status, count: r._count._all }));
  const email = emailSummary(flat(emailG));
  const sms = smsSummary(flat(smsG));
  const notif = notifG.map((r) => ({ channel: r.channel, status: r.status, count: r._count._all }));
  const inApp = channelSummary(notif, "IN_APP"), push = channelSummary(notif, "PUSH");
  const read = await db.notification.count({ where: { ...where, channel: "IN_APP", readAt: { not: null } } });
  const emailTags = byLabel(emailG.map((r) => ({ label: r.tag, status: r.status, count: r._count._all })), EMAIL_PROBLEMS);
  const smsTags = byLabel(smsG.map((r) => ({ label: r.tag, status: r.status, count: r._count._all })), SMS_PROBLEMS);
  const emailDays = daily(emailRows, days, EMAIL_PROBLEMS), smsDays = daily(smsRows, days, SMS_PROBLEMS);

  const P = (v: number | null) => (v === null ? "–" : `${v}%`);
  const Tile = ({ label, value, sub, testid }: { label: string; value: string | number; sub?: string; testid: string }) => (
    <div className="rounded-lg border border-stone-200 p-3" data-testid={testid}>
      <div className="text-xs text-charcoal-600">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-forest-800" data-testid={`${testid}-value`}>{value}</div>
      {sub && <div className="text-xs text-charcoal-500">{sub}</div>}
    </div>
  );
  const Labels = ({ rows, testid }: { rows: ReturnType<typeof byLabel>; testid: string }) => rows.length === 0 ? <p className="text-sm text-charcoal-600">{t("notifications.analytics.none")}</p> : (
    <table className="w-full text-sm" data-testid={testid}>
      <thead><tr className="text-left text-xs uppercase text-charcoal-500"><th className="p-2">{t("notifications.analytics.col.type")}</th><th className="p-2 text-right">{t("notifications.analytics.col.total")}</th><th className="p-2 text-right">{t("notifications.analytics.col.problems")}</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.label} className="border-t border-stone-200"><td className="p-2 font-mono text-xs">{r.label}</td><td className="p-2 text-right">{r.total}</td><td className={`p-2 text-right ${r.problems ? "text-red-700" : ""}`}>{r.problems}</td></tr>)}</tbody>
    </table>
  );

  return (
    <div className="space-y-6" data-testid="delivery-analytics" data-days={days}>
      <PageHeader title={t("notifications.analytics.title")} sub={t("notifications.analytics.sub")}
        actions={<Link href="/admin/notifications" className="btn-ghost btn-sm">{t("notifications.admin.notifTitle")}</Link>} />
      <Notice tone="info"><span data-testid="no-tracking">{t("notifications.analytics.noTracking")}</span></Notice>
      <nav className="flex gap-2 text-sm" aria-label={t("notifications.analytics.period")}>
        {PERIODS.map((d) => <Link key={d} href={`/admin/notifications/analytics?days=${d}`} className={d === days ? "btn-primary btn-sm" : "btn-outline btn-sm"} aria-current={d === days ? "page" : undefined} data-testid={`period-${d}`}>{t("notifications.analytics.days", { n: d })}</Link>)}
      </nav>

      <section className="card space-y-3" data-testid="analytics-email">
        <h2 className="section-title">{t("notifications.analytics.email")}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label={t("notifications.analytics.attempted")} value={email.attempted} sub={t("notifications.analytics.acceptedN", { n: email.accepted })} testid="email-attempted" />
          <Tile label={t("notifications.analytics.deliveryRate")} value={P(email.deliveryRate)} sub={t("notifications.analytics.deliveredN", { n: email.delivered, waiting: email.awaiting + email.delayed })} testid="email-delivery" />
          <Tile label={t("notifications.analytics.bounceRate")} value={P(email.bounceRate)} sub={t("notifications.analytics.complaintsN", { n: email.complained })} testid="email-bounce" />
          <Tile label={t("notifications.analytics.failureRate")} value={P(email.failureRate)} sub={t("notifications.analytics.failedN", { n: email.failed })} testid="email-failure" />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Tile label={t("notifications.analytics.retried")} value={retried} testid="email-retried" />
          <Tile label={t("notifications.analytics.waitingRetry")} value={waitingRetry} testid="email-waiting" />
          <Tile label={t("notifications.analytics.gaveUp")} value={gaveUp} testid="email-gave-up" />
        </div>
        <h3 className="text-sm font-semibold">{t("notifications.analytics.byType")}</h3>
        <Labels rows={emailTags} testid="email-by-type" />
        <Link href="/admin/email" className="text-sm text-forest-700 underline">{t("notifications.analytics.historyLink")}</Link>
      </section>

      <section className="card space-y-3" data-testid="analytics-sms">
        <h2 className="section-title">{t("notifications.analytics.sms")}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Tile label={t("notifications.analytics.attempted")} value={sms.attempted} sub={t("notifications.analytics.acceptedN", { n: sms.accepted })} testid="sms-attempted" />
          <Tile label={t("notifications.analytics.deliveryRate")} value={P(sms.deliveryRate)} sub={t("notifications.analytics.smsDeliveredN", { n: sms.delivered, u: sms.undelivered })} testid="sms-delivery" />
          <Tile label={t("notifications.analytics.failureRate")} value={P(sms.failureRate)} sub={t("notifications.analytics.failedN", { n: sms.failed })} testid="sms-failure" />
        </div>
        <Labels rows={smsTags} testid="sms-by-type" />
      </section>

      <section className="card space-y-3" data-testid="analytics-site">
        <h2 className="section-title">{t("notifications.analytics.site")}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label={t("notifications.analytics.inApp")} value={inApp.total} sub={t("notifications.analytics.readN", { n: read })} testid="inapp-total" />
          <Tile label={t("notifications.analytics.push")} value={push.sent} sub={t("notifications.analytics.failedN", { n: push.failed })} testid="push-sent" />
          <Tile label={t("notifications.analytics.pushFailure")} value={P(push.failureRate)} testid="push-failure" />
          <Tile label={t("notifications.analytics.waiting")} value={inApp.waiting + push.waiting} testid="site-waiting" />
        </div>
        <p className="text-xs text-charcoal-600">{t("notifications.analytics.readHelp")}</p>
      </section>

      <section className="card overflow-x-auto" data-testid="analytics-daily">
        <h2 className="section-title mb-2">{t("notifications.analytics.daily")}</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs uppercase text-charcoal-500"><th className="p-2">{t("notifications.analytics.col.day")}</th><th className="p-2 text-right">{t("notifications.analytics.col.emails")}</th><th className="p-2 text-right">{t("notifications.analytics.col.emailProblems")}</th><th className="p-2 text-right">{t("notifications.analytics.col.sms")}</th><th className="p-2 text-right">{t("notifications.analytics.col.smsProblems")}</th></tr></thead>
          <tbody>{[...emailDays].reverse().map((d) => { const s2 = smsDays.find((x) => x.day === d.day)!; return (
            <tr key={d.day} className="border-t border-stone-200" data-testid={`day-${d.day}`}><td className="p-2">{d.day}</td><td className="p-2 text-right">{d.total}</td><td className={`p-2 text-right ${d.problems ? "text-red-700" : ""}`}>{d.problems}</td><td className="p-2 text-right">{s2.total}</td><td className={`p-2 text-right ${s2.problems ? "text-red-700" : ""}`}>{s2.problems}</td></tr>
          ); })}</tbody>
        </table>
      </section>
    </div>
  );
}
