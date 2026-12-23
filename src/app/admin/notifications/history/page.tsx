import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Empty, Notice, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { fmtDateTime } from "@/lib/format";
import { maskEmail, emailConfigured } from "@/lib/email";
import { retryNotification } from "@/app/actions/notifications";
import { NOTIFICATION_CATEGORIES, PRIORITIES } from "@/lib/notification-rules";

export const dynamic = "force-dynamic";

const DAYS = 14;
const STATUSES = ["QUEUED", "SENDING", "SENT", "FAILED"] as const;

/**
 * /admin/notifications/history (Addendum AD P1, AD-N4/AD-N5): delivery counts per category and per day for the last 14
 * days, and the failed email notifications with their reason and a manual retry. Addresses are masked; message text is
 * never shown here.
 */
export default async function NotificationHistoryPage({ searchParams }: { searchParams: Promise<{ category?: string; retried?: string }> }) {
  await requirePermission("notifications:manage");
  const t = await getT();
  const sp = await searchParams;
  const category = sp.category && sp.category in NOTIFICATION_CATEGORIES ? sp.category : undefined;
  const since = new Date(Date.now() - DAYS * 864e5);
  const where = { createdAt: { gte: since }, ...(category ? { category } : {}) };
  const [byCat, rows, failed] = await Promise.all([
    db.notification.groupBy({ by: ["category", "status"], _count: true, where: { createdAt: { gte: since } } }),
    db.notification.findMany({ where, select: { createdAt: true, status: true } }),
    db.notification.findMany({
      where: { channel: "EMAIL", status: "FAILED", ...(category ? { category } : {}) }, orderBy: { createdAt: "desc" }, take: 200,
      select: { id: true, email: true, subject: true, category: true, priority: true, attempts: true, failureReason: true, nextAttemptAt: true, createdAt: true },
    }),
  ]);
  // Most urgent first (CRITICAL, HIGH, NORMAL, LOW), newest first within a priority.
  const failedSorted = [...failed].sort((a, b) => PRIORITIES.indexOf(a.priority as (typeof PRIORITIES)[number]) - PRIORITIES.indexOf(b.priority as (typeof PRIORITIES)[number])).slice(0, 50);
  const cats = [...Object.keys(NOTIFICATION_CATEGORIES), ""];
  const count = (c: string, s: string) => byCat.find((b) => (b.category ?? "") === c && b.status === s)?._count ?? 0;
  const days = Array.from({ length: DAYS }, (_, i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const perDay = (d: string, s: string) => rows.filter((r) => r.createdAt.toISOString().slice(0, 10) === d && r.status === s).length;
  const catName = (c: string) => (c ? t.label("notifications.centre.cat", c, c) : t("notifications.history.essential"));
  const statusName = (s: string) => t.label("notifications.history.status", s, s);

  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications.history.title")} sub={t("notifications.history.sub", { days: DAYS })}
        actions={<Link href="/admin/notifications" className="btn-secondary">{t("notifications.rules.back")}</Link>} />
      {!emailConfigured() && <Notice tone="warn">{t("notifications.history.emailOff")}</Notice>}
      {sp.retried === "sent" && <Notice tone="ok">{t("notifications.history.retrySent")}</Notice>}
      {sp.retried && ["failed", "notFound", "notFailed", "emailOff"].includes(sp.retried) && <Notice tone="error">{t(`notifications.history.retry.${sp.retried}`)}</Notice>}

      <div className="card overflow-x-auto">
        <h2 className="section-title">{t("notifications.history.byCategory")}</h2>
        <table className="mt-2 w-full min-w-[520px] text-sm" data-testid="history-by-category">
          <thead><tr className="text-left text-xs uppercase text-stone-600"><th className="py-1">{t("notifications.rules.col.category")}</th>{STATUSES.map((s) => <th key={s} className="py-1 text-right">{statusName(s)}</th>)}</tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c || "none"} className="border-t border-stone-200" data-testid={`history-cat-${c || "NONE"}`}>
                <th scope="row" className="py-1 text-left font-normal"><Link className="underline" href={c ? `/admin/notifications/history?category=${c}` : "/admin/notifications/history"}>{catName(c)}</Link></th>
                {STATUSES.map((s) => <td key={s} className="py-1 text-right">{count(c, s)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card overflow-x-auto">
        <h2 className="section-title">{category ? t("notifications.history.perDayFor", { category: catName(category) }) : t("notifications.history.perDay")}</h2>
        <table className="mt-2 w-full min-w-[420px] text-sm" data-testid="history-per-day">
          <thead><tr className="text-left text-xs uppercase text-stone-600"><th className="py-1">{t("notifications.history.day")}</th>{STATUSES.map((s) => <th key={s} className="py-1 text-right">{statusName(s)}</th>)}</tr></thead>
          <tbody>
            {days.map((d) => (
              <tr key={d} className="border-t border-stone-200"><th scope="row" className="py-1 text-left font-normal">{d}</th>{STATUSES.map((s) => <td key={s} className="py-1 text-right">{perDay(d, s)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2 className="section-title">{t("notifications.history.failed")}</h2>
        <p className="mt-1 text-sm text-stone-600">{t("notifications.history.failedNote")}</p>
        {failedSorted.length === 0 ? <Empty>{t("notifications.history.noFailed")}</Empty> : (
          <ul className="mt-3 divide-y divide-stone-200" data-testid="failed-list">
            {failedSorted.map((f) => (
              <li key={f.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm" data-testid={`failed-${f.id}`}>
                <div className="min-w-0">
                  <p className="font-medium">{f.subject}</p>
                  <p className="text-stone-600">{maskEmail(f.email ?? "")} · {catName(f.category ?? "")} · {t.label("notifications.rules.priority", f.priority, f.priority)} · {fmtDateTime(f.createdAt)}</p>
                  <p className="text-stone-600">{t("notifications.history.attempts", { count: f.attempts })} · {f.failureReason ?? ""}</p>
                  <p className="text-stone-600">{f.nextAttemptAt ? t("notifications.history.nextAt", { time: fmtDateTime(f.nextAttemptAt) }) : t("notifications.history.noMoreAuto")}</p>
                </div>
                <ActionForm action={retryNotification} submit={t("notifications.history.retryNow")} pendingText={t("notifications.history.retrying")} submitClass="btn-secondary" className="space-y-1">
                  <input type="hidden" name="id" value={f.id} />
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
