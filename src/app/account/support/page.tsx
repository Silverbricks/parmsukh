import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Field, Notice, PageHeader } from "@/components/ui";
import { startSupportConversation } from "@/app/actions/support";
import { openSubject, supportReady } from "@/lib/support";
import { AttachmentInput, SupportNotice, SupportStatusBadge } from "@/components/support/support-parts";
import { fmtDateTime } from "@/lib/format";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** /account/support (Addendum AD phase 5): the member's own support conversations, and a new one. */
export default async function MemberSupport() {
  const { session: s } = await requirePatient();
  const t = await getT();
  const rows = await db.supportConversation.findMany({ where: { userId: s.uid }, orderBy: { lastActivityAt: "desc" }, take: 50 });
  const unread = await db.supportMessage.groupBy({ by: ["conversationId"], where: { conversationId: { in: rows.map((r) => r.id) }, author: "STAFF", internal: false, readAt: null }, _count: true });
  const unreadOf = new Map(unread.map((u) => [u.conversationId, u._count]));
  return (
    <div className="space-y-6" data-testid="member-support">
      <PageHeader title={t("support.title")} sub={t("support.sub")} />
      <SupportNotice t={t} />
      {rows.length > 0 && (
        <ul className="card divide-y divide-stone-200 p-0" data-testid="support-list">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 p-3 text-sm" data-testid={`support-${c.ref}`}>
              <Link href={`/account/support/${c.ref}`} className="font-medium text-forest-700 underline">{openSubject(c.subjectEnc) || c.ref}</Link>
              <span className="text-xs text-charcoal-600">{c.ref} · {fmtDateTime(c.lastActivityAt)}</span>
              <SupportStatusBadge t={t} status={c.status} />
              {(unreadOf.get(c.id) ?? 0) > 0 && <span className="badge bg-forest-700 text-white" data-testid="support-unread">{t("support.unread", { n: unreadOf.get(c.id)! })}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="card">
        <h2 className="section-title mb-3">{t("support.new")}</h2>
        {supportReady() ? (
          <ActionForm action={startSupportConversation} encType="multipart/form-data" submit={t("support.send")}>
            <Field label={t("support.f.subject")} name="subject" maxLength={120} required />
            <Area label={t("support.f.body")} name="body" rows={5} />
            <AttachmentInput t={t} />
          </ActionForm>
        ) : <Notice tone="warn"><span data-testid="support-not-ready">{t("support.msg.notReady")}</span></Notice>}
      </div>
    </div>
  );
}
