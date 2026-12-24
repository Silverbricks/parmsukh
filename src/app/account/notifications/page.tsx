import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { getT, getLocale } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { fmtDateTime } from "@/lib/format";
import { archiveNotification, markAllNotificationsRead, markNotificationRead } from "@/app/actions/notifications";

export async function generateMetadata() {
  return { title: (await getT())("notifications.centre.title") };
}

/**
 * /account/notifications (SRS §7; Addendum AD P3, AD-N8): the member's in-app messages, newest first, with an archive
 * and a priority mark on urgent and important messages. Works as a single column on a phone.
 */
export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { session } = await requirePatient();
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const archived = sp.view === "archived";
  const [items, unread, archivedCount] = await Promise.all([
    db.notification.findMany({ where: { userId: session.uid, channel: "IN_APP", archivedAt: archived ? { not: null } : null }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.notification.count({ where: { userId: session.uid, channel: "IN_APP", archivedAt: null, readAt: null } }),
    db.notification.count({ where: { userId: session.uid, channel: "IN_APP", archivedAt: { not: null } } }),
  ]);
  const intl = LOCALES[locale].intl;
  const tab = (on: boolean) => `rounded-full px-3 py-1 text-sm ${on ? "bg-forest-700 text-white" : "bg-ivory-100 text-charcoal-700 hover:bg-ivory-200"}`;
  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications.centre.title")} sub={t("notifications.centre.sub")}
        actions={<Link href="/account/notifications/settings" className="btn-outline" data-testid="notification-settings">{t("notifications.centre.settings")}</Link>} />
      <nav className="flex flex-wrap items-center gap-2" aria-label={t("notifications.centre.views")} data-testid="notification-views">
        <Link href="/account/notifications" className={tab(!archived)} aria-current={!archived ? "page" : undefined}>{t("notifications.centre.inbox", { count: unread })}</Link>
        <Link href="/account/notifications?view=archived" className={tab(archived)} aria-current={archived ? "page" : undefined}>{t("notifications.centre.archived", { count: archivedCount })}</Link>
      </nav>
      {!archived && unread > 0 && (
        <form action={markAllNotificationsRead}><button className="text-sm text-forest-800 underline" data-testid="mark-all-read">{t("notifications.centre.markAll", { count: unread })}</button></form>
      )}
      {items.length === 0 ? <Empty>{archived ? t("notifications.centre.noneArchived") : t("notifications.centre.none")}</Empty> : (
        <ul className="space-y-3" data-testid="notification-list">
          {items.map((n) => {
            const urgent = n.priority === "CRITICAL" || n.priority === "HIGH";
            return (
              <li key={n.id} className={`card ${n.readAt ? "" : "border-l-4 border-l-forest-600"}`} data-testid="notification" data-priority={n.priority}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="min-w-0 break-words font-semibold">
                    {urgent && <span className={`mr-2 rounded px-1.5 py-0.5 align-middle text-xs font-semibold ${n.priority === "CRITICAL" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"}`} data-testid="priority-badge">{t(`notifications.centre.priority.${n.priority}`)}</span>}
                    {n.subject}
                  </h2>
                  <span className="text-xs text-charcoal-500">
                    {n.category ? `${t.label("notifications.centre.cat", n.category, n.category)} · ` : ""}{fmtDateTime(n.createdAt, intl)}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-line break-words text-sm text-charcoal-700">{n.message}</p>
                <div className="mt-2 flex flex-wrap gap-4">
                  {!n.readAt && (
                    <form action={markNotificationRead}><input type="hidden" name="id" value={n.id} />
                      <button className="text-xs text-forest-800 underline">{t("notifications.centre.markRead")}</button></form>
                  )}
                  <form action={archiveNotification}><input type="hidden" name="id" value={n.id} />{archived && <input type="hidden" name="undo" value="1" />}
                    <button className="text-xs text-charcoal-700 underline" data-testid={archived ? "unarchive" : "archive"}>{archived ? t("notifications.centre.unarchive") : t("notifications.centre.archive")}</button></form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
