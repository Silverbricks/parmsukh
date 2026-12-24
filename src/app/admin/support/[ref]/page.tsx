import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { ActionForm } from "@/components/action-form";
import { Area, Notice, PageHeader } from "@/components/ui";
import { assignSupport, setSupportStatus, staffSupportReply } from "@/app/actions/support";
import { openMessages, openSubject } from "@/lib/support";
import { isSupportRef, SUPPORT_STATUSES } from "@/lib/support-rules";
import { AttachmentInput, SupportNotice, SupportStatusBadge, SupportThread } from "@/components/support/support-parts";
import { fmtDateTime } from "@/lib/format";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/**
 * One support conversation for staff with support:manage. Every opening is audited (AD security rules). The member is
 * shown by name and member code only: no clinical record is linked from here.
 */
export default async function AdminSupportConversation({ params }: { params: Promise<{ ref: string }> }) {
  const s = await requirePermission("support:manage");
  const [{ ref }, t] = await Promise.all([params, getT()]);
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c) notFound();
  await audit(s, "SUPPORT_CONVERSATION_VIEWED", "SupportConversation", c.id, { ref });
  const [messages, member, team] = await Promise.all([
    openMessages(c.id, false),
    db.user.findUnique({ where: { id: c.userId }, select: { name: true, patient: { select: { patientCode: true } } } }),
    db.user.findMany({ where: { active: true, role: { in: ["SUPER_ADMIN", "CUSTOMER_SUPPORT"] } }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  await db.supportMessage.updateMany({ where: { conversationId: c.id, author: "MEMBER", readAt: null }, data: { readAt: new Date() } });
  const names = new Map(team.map((u) => [u.id, u.name]));
  const closed = c.status === "CLOSED";
  return (
    <div className="space-y-6" data-testid="admin-support-conversation">
      <PageHeader title={openSubject(c.subjectEnc) || c.ref} sub={`${c.ref} · ${member?.name ?? "—"}${member?.patient?.patientCode ? ` · ${member.patient.patientCode}` : ""} · ${fmtDateTime(c.createdAt)}`}
        actions={<Link href="/admin/support" className="btn-ghost btn-sm">{t("support.back")}</Link>} />
      <SupportNotice t={t} />
      <div className="flex flex-wrap items-center gap-2 text-sm"><SupportStatusBadge t={t} status={c.status} />{c.legalHold && <span className="badge bg-red-100 text-red-800" data-testid="legal-hold">{t("support.retention.hold")}</span>}</div>
      <SupportThread t={t} messages={messages} staffView names={names} />
      {closed ? <Notice tone="info">{t("support.admin.closedStaff")}</Notice> : (
        <div className="card" data-testid="staff-reply">
          <ActionForm action={staffSupportReply} encType="multipart/form-data" submit={t("support.admin.send")} resetOnSuccess>
            <input type="hidden" name="ref" value={c.ref} />
            <Area label={t("support.f.reply")} name="body" rows={4} />
            <AttachmentInput t={t} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="internal" /> {t("support.admin.internal")}</label>
            <p className="text-xs text-charcoal-600">{t("support.admin.emailNote")}</p>
          </ActionForm>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {!closed && (
          <div className="card">
            <ActionForm action={setSupportStatus} submit={t("support.admin.saveStatus")}>
              <input type="hidden" name="ref" value={c.ref} />
              <label className="block text-sm"><span className="label">{t("support.admin.col.status")}</span>
                <select className="input mt-1" name="status" defaultValue={c.status}>{SUPPORT_STATUSES.map((st) => <option key={st} value={st}>{t(`support.status.${st}`)}</option>)}</select></label>
            </ActionForm>
          </div>
        )}
        <div className="card">
          <ActionForm action={assignSupport} submit={t("support.admin.assign")}>
            <input type="hidden" name="ref" value={c.ref} />
            <label className="block text-sm"><span className="label">{t("support.admin.col.assigned")}</span>
              <select className="input mt-1" name="assignee" defaultValue={c.assignedToId ?? ""}><option value="">{t("support.admin.unassigned")}</option>{team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
          </ActionForm>
        </div>
      </div>
    </div>
  );
}
