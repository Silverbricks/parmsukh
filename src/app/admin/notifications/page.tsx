import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { fmtDateTime } from "@/lib/format";
import { sendAnnouncement } from "@/app/actions/notifications";

/** /admin/notifications (SRS §7.3): in-app announcements to members, plus delivery counts. Super Admin only. */
export default async function AdminNotifications() {
  await requirePermission("notifications:manage");
  const t = await getT();
  const [byStatus, recent] = await Promise.all([
    db.notification.groupBy({ by: ["channel", "status"], _count: true, where: { createdAt: { gte: new Date(Date.now() - 30 * 864e5) } } }),
    db.auditLog.findMany({ where: { action: "ANNOUNCEMENT_SENT" }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications.admin.notifTitle")} sub={t("notifications.admin.notifSub")}
        actions={<div className="flex flex-wrap gap-2"><Link href="/admin/announcements" className="btn-secondary">{t("announcements.title")}</Link><Link href="/admin/notifications/rules" className="btn-secondary">{t("notifications.rules.title")}</Link><Link href="/admin/notifications/history" className="btn-secondary">{t("notifications.history.title")}</Link><Link href="/admin/notifications/sms" className="btn-secondary">{t("notifications.sms.title")}</Link><Link href="/admin/notifications/analytics" className="btn-secondary">{t("notifications.analytics.title")}</Link></div>} />
      <Notice tone="warn">{t("notifications.admin.notifRule")}</Notice>
      <div className="card">
        <h2 className="section-title">{t("notifications.admin.announce")}</h2>
        <ActionForm action={sendAnnouncement} submit={t("notifications.admin.announceSend")} resetOnSuccess className="mt-3 space-y-3">
          <label className="block"><span className="label">{t("notifications.admin.f.category")}</span>
            <select className="input max-w-xs" name="category" defaultValue="GENERAL">
              <option value="GENERAL">{t.label("notifications.centre.cat", "GENERAL", "General")}</option>
            </select></label>
          <label className="block"><span className="label">{t("notifications.admin.f.subject")}</span><input className="input" name="subject" maxLength={120} required /></label>
          <label className="block"><span className="label">{t("notifications.admin.f.message")}</span><textarea className="input min-h-24" name="message" maxLength={1000} required /></label>
        </ActionForm>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="section-title">{t("notifications.admin.delivery")}</h2>
          <table className="mt-2 w-full text-sm"><tbody>
            {byStatus.map((b) => <tr key={`${b.channel}${b.status}`} className="border-t border-stone-200"><td className="py-1">{b.channel}</td><td>{b.status}</td><td className="text-right">{b._count}</td></tr>)}
          </tbody></table>
        </div>
        <div className="card">
          <h2 className="section-title">{t("notifications.admin.sent")}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {recent.map((r) => { const m = JSON.parse(r.meta ?? "{}") as { subject?: string; recipients?: number };
              return <li key={r.id}>{fmtDateTime(r.createdAt)} · {m.subject} · {m.recipients}</li>; })}
          </ul>
        </div>
      </div>
    </div>
  );
}
