import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { getT, getLocale } from "@/i18n/server";
import { fmtDateTime } from "@/lib/format";
import { markAllNotificationsRead, markNotificationRead } from "@/app/actions/notifications";

export async function generateMetadata() {
  return { title: (await getT())("emergency.notifications.title") };
}

/** /account/notifications (SRS §7): the member's in-app messages, newest first. */
export default async function NotificationsPage() {
  const { session } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const items = await db.notification.findMany({ where: { userId: session.uid, channel: "IN_APP" }, orderBy: { createdAt: "desc" }, take: 100 });
  const unread = items.filter((n) => !n.readAt).length;
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.notifications.title")} sub={t("emergency.notifications.sub")}
        actions={<Link href="/account/notifications/settings" className="btn-outline" data-testid="notification-settings">{t("emergency.notifications.settings")}</Link>} />
      {unread > 0 && (
        <form action={markAllNotificationsRead}><button className="text-sm text-forest-800 underline" data-testid="mark-all-read">{t("emergency.notifications.markAll", { count: unread })}</button></form>
      )}
      {items.length === 0 ? <Empty>{t("emergency.notifications.none")}</Empty> : (
        <ul className="space-y-3" data-testid="notification-list">
          {items.map((n) => (
            <li key={n.id} className={`card ${n.readAt ? "" : "border-l-4 border-l-forest-600"}`} data-testid="notification">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold">{n.subject}</h2>
                <span className="text-xs text-charcoal-500">
                  {n.category ? `${t.label("emergency.notifications.cat", n.category, n.category)} · ` : ""}{fmtDateTime(n.createdAt, locale === "en" ? "en-IN" : `${locale}-IN`)}
                </span>
              </div>
              <p className="mt-1 whitespace-pre-line text-sm text-charcoal-700">{n.message}</p>
              {!n.readAt && (
                <form action={markNotificationRead} className="mt-2"><input type="hidden" name="id" value={n.id} />
                  <button className="text-xs text-forest-800 underline">{t("emergency.notifications.markRead")}</button></form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
