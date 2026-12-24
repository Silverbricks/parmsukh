import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Notice, PageHeader } from "@/components/ui";
import { memberCloseSupport, memberSupportReply } from "@/app/actions/support";
import { openMessages, openSubject, retentionDays } from "@/lib/support";
import { isSupportRef } from "@/lib/support-rules";
import { AttachmentInput, SupportNotice, SupportStatusBadge, SupportThread } from "@/components/support/support-parts";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** One of the member's own support conversations. Internal staff notes are never loaded here. */
export default async function MemberSupportConversation({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { session: s } = await requirePatient();
  const [{ ref }, sp, t] = await Promise.all([params, searchParams, getT()]);
  const c = isSupportRef(ref) ? await db.supportConversation.findUnique({ where: { ref } }) : null;
  if (!c || c.userId !== s.uid) notFound(); // another member's conversation is "not found", never "forbidden"
  const [messages, days] = await Promise.all([openMessages(c.id, true), retentionDays()]);
  await db.supportMessage.updateMany({ where: { conversationId: c.id, author: "STAFF", internal: false, readAt: null }, data: { readAt: new Date() } });
  return (
    <div className="space-y-6" data-testid="member-support-conversation">
      <PageHeader title={openSubject(c.subjectEnc) || c.ref} sub={`${c.ref}`} actions={<Link href="/account/support" className="btn-ghost btn-sm">{t("support.back")}</Link>} />
      <SupportNotice t={t} />
      {sp.sent && <Notice tone="ok">{t("support.msg.started")}</Notice>}
      <div className="flex items-center gap-2 text-sm"><SupportStatusBadge t={t} status={c.status} /></div>
      <SupportThread t={t} messages={messages} staffView={false} />
      {c.status === "CLOSED" ? (
        <Notice tone="info"><span data-testid="support-closed">{c.legalHold ? t("support.closedNote") : t("support.closedDeletion", { days })}</span></Notice>
      ) : (
        <>
          <div className="card">
            <ActionForm action={memberSupportReply} encType="multipart/form-data" submit={t("support.reply")} resetOnSuccess>
              <input type="hidden" name="ref" value={c.ref} />
              <Area label={t("support.f.reply")} name="body" rows={4} />
              <AttachmentInput t={t} />
            </ActionForm>
          </div>
          <ActionForm action={memberCloseSupport} submit={t("support.close")} submitClass="btn-ghost btn-sm"><input type="hidden" name="ref" value={c.ref} /></ActionForm>
        </>
      )}
    </div>
  );
}
