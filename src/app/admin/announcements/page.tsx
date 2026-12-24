import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Notice, PageHeader } from "@/components/ui";
import { parseTexts, shownStatus } from "@/lib/announcement-rules";
import { getT } from "@/i18n/server";
import { fmtDateTime } from "@/lib/format";
import { AnnouncementForm, STATUS_TONE } from "./form";

export const dynamic = "force-dynamic";

/** Admin → Announcements (Addendum AD phase 4): everyone, members or a group; scheduled, approved by someone else, withdrawable. */
export default async function AdminAnnouncements() {
  const s = await requireAnyPermission(["announcements:manage", "content:review"]);
  const [t, rows] = await Promise.all([getT(), db.scheduledAnnouncement.findMany({ include: { audience: true }, orderBy: { updatedAt: "desc" }, take: 100 })]);
  const now = new Date();
  const author = can(s.role, "announcements:manage");
  return (
    <div className="space-y-6" data-testid="admin-announcements">
      <PageHeader title={t("announcements.title")} sub={t("announcements.sub")} />
      <Notice tone="info">{t("announcements.rules")}</Notice>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-ivory-100 text-left text-xs uppercase text-charcoal-600">
            <tr><th className="p-3">{t("announcements.col.heading")}</th><th className="p-3">{t("announcements.col.audience")}</th><th className="p-3">{t("announcements.col.status")}</th><th className="p-3">{t("announcements.col.dates")}</th></tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const st = shownStatus(a, now);
              return (
                <tr key={a.id} className="border-t border-stone-200" data-testid={`announcement-row-${a.id}`} data-status={st}>
                  <td className="p-3"><Link href={`/admin/announcements/${a.id}`} className="font-medium text-forest-700 underline">{parseTexts(a.textsJson).en?.heading ?? a.id}</Link>{a.health && <span className="badge ml-2 bg-gold-100 text-gold-700">{t("announcements.healthBadge")}</span>}</td>
                  <td className="p-3">{t(`announcements.level.${a.audience?.level ?? "EVERYONE"}`)}</td>
                  <td className="p-3"><span className={`badge ${STATUS_TONE[st]}`}>{t(`announcements.status.${st}`)}</span></td>
                  <td className="p-3 text-xs text-charcoal-600">{a.startsAt ? fmtDateTime(a.startsAt) : t("announcements.now")} → {a.endsAt ? fmtDateTime(a.endsAt) : t("announcements.noEnd")}</td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={4} className="p-4 text-charcoal-600">{t("announcements.none")}</td></tr>}
          </tbody>
        </table>
      </div>
      {author && <div className="card" data-testid="announcement-new"><h2 className="section-title mb-3">{t("announcements.new")}</h2><AnnouncementForm t={t} /></div>}
    </div>
  );
}
