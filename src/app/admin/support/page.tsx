import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { openSubject } from "@/lib/support";
import { isSupportRef, isSupportStatus, SUPPORT_STATUSES } from "@/lib/support-rules";
import { SupportNotice, SupportStatusBadge } from "@/components/support/support-parts";
import { fmtDateTime } from "@/lib/format";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** Admin → Support (Addendum AD phase 5): conversations by status, search by reference (AD-M4). */
export default async function AdminSupport({ searchParams }: { searchParams: Promise<{ status?: string; ref?: string; mine?: string }> }) {
  const s = await requirePermission("support:manage");
  const [sp, t] = await Promise.all([searchParams, getT()]);
  const status = isSupportStatus(sp.status) ? sp.status : undefined;
  const ref = (sp.ref ?? "").trim().toUpperCase();
  const where = { ...(status ? { status } : { status: { not: "CLOSED" } }), ...(ref ? { ref: isSupportRef(ref) ? ref : "—" } : {}), ...(sp.mine ? { assignedToId: s.uid } : {}) };
  const rows = await db.supportConversation.findMany({ where, orderBy: { lastActivityAt: "desc" }, take: 100 });
  const unread = await db.supportMessage.groupBy({ by: ["conversationId"], where: { conversationId: { in: rows.map((r) => r.id) }, author: "MEMBER", readAt: null }, _count: true });
  const unreadOf = new Map(unread.map((u) => [u.conversationId, u._count]));
  const staff = await db.user.findMany({ where: { id: { in: rows.map((r) => r.assignedToId).filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const nameOf = new Map(staff.map((u) => [u.id, u.name]));
  const tab = (label: string, q: string, on: boolean) => <Link key={q} href={`/admin/support${q}`} aria-current={on ? "page" : undefined} className={`rounded-full px-3 py-1 text-sm ${on ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{label}</Link>;
  return (
    <div className="space-y-6" data-testid="admin-support">
      <PageHeader title={t("support.admin.title")} sub={t("support.admin.sub")}
        actions={can(s.role, "privacy:cases") ? <Link href="/admin/support/retention" className="btn-secondary">{t("support.retention.title")}</Link> : undefined} />
      <SupportNotice t={t} />
      <div className="flex flex-wrap items-center gap-2">
        {tab(t("support.admin.active"), "", !status && !sp.mine)}
        {tab(t("support.admin.mine"), "?mine=1", !!sp.mine)}
        {SUPPORT_STATUSES.map((st) => tab(t(`support.status.${st}`), `?status=${st}`, status === st))}
        <form className="ml-auto flex gap-2" action="/admin/support"><input className="input w-40" name="ref" placeholder="SUP-…" defaultValue={sp.ref} aria-label={t("support.admin.search")} /><button className="btn-secondary btn-sm">{t("support.admin.search")}</button></form>
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-ivory-100 text-left text-xs uppercase text-charcoal-600"><tr><th className="p-3">{t("support.admin.col.ref")}</th><th className="p-3">{t("support.admin.col.subject")}</th><th className="p-3">{t("support.admin.col.status")}</th><th className="p-3">{t("support.admin.col.assigned")}</th><th className="p-3">{t("support.admin.col.activity")}</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-t border-stone-200" data-testid={`admin-support-${c.ref}`}>
                <td className="p-3"><Link href={`/admin/support/${c.ref}`} className="font-medium text-forest-700 underline">{c.ref}</Link>{(unreadOf.get(c.id) ?? 0) > 0 && <span className="badge ml-2 bg-forest-700 text-white">{t("support.unread", { n: unreadOf.get(c.id)! })}</span>}</td>
                <td className="p-3 break-words">{openSubject(c.subjectEnc)}</td>
                <td className="p-3"><SupportStatusBadge t={t} status={c.status} />{c.legalHold && <span className="badge ml-1 bg-red-100 text-red-800">{t("support.retention.hold")}</span>}</td>
                <td className="p-3">{c.assignedToId ? nameOf.get(c.assignedToId) ?? "—" : t("support.admin.unassigned")}</td>
                <td className="p-3 text-xs text-charcoal-600">{fmtDateTime(c.lastActivityAt)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-4 text-charcoal-600">{t("support.admin.none")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
