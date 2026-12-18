import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { ActionForm } from "@/components/action-form";
import { Badge, PageHeader } from "@/components/ui";
import { can } from "@/lib/rbac";
import { cancelMessageAction, sendDraft } from "@/app/actions/comms";
import { canCancelMessage, canEditMessage, statusTone } from "@/lib/comm-rules";
import { emailConfigured } from "@/lib/email";
import { whatsappConfigured } from "@/lib/whatsapp";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { Compose } from "../compose";

/** One message: who it went to (masked addresses only), each delivery status, and send / cancel for drafts and queued messages. */
export default async function Message({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("comms:send");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const msg = await db.commMessage.findUnique({ where: { id }, include: { recipients: { orderBy: { createdAt: "asc" }, take: 500 } } });
  if (!msg) notFound();
  await audit(s, "MESSAGE_VIEW", "CommMessage", id);
  const author = await db.user.findUnique({ where: { id: msg.createdById }, select: { name: true } });
  const a = JSON.parse(msg.audience || "{}") as { type?: string; role?: string; userId?: string; patientId?: string };
  const one = a.type === "USER" ? await db.user.findUnique({ where: { id: a.userId }, select: { email: true } }) : null;
  const pat = a.type === "PATIENT" ? await db.patient.findUnique({ where: { id: a.patientId }, select: { patientCode: true } }) : null;
  const audienceText = a.type === "STAFF" ? (a.role === "ALL" ? t("comms.to.allStaff") : t.label("admin.role", a.role ?? "", a.role ?? ""))
    : a.type === "PATIENTS_WITH_ACCOUNT" ? t("comms.to.patients") : pat?.patientCode ?? one?.email ?? (msg.kind === "INVITATION" ? t("comms.kind.INVITATION") : "—");
  const counts = msg.recipients.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {});
  return (
    <div className="space-y-6">
      <p className="text-sm"><Link href="/admin/communications" className="text-forest-700 hover:underline">← {t("comms.title")}</Link></p>
      <PageHeader title={`${msg.ref}: ${msg.kind === "INVITATION" ? t.label("comms.subjectCode", msg.subject, msg.subject) : msg.subject}`} sub={t("comms.detailSub")} />
      <div className="card" data-testid="message-summary">
        <table className="table"><tbody>
          <tr><th className="w-1/3 text-left">{t("comms.f.status")}</th><td data-testid="message-status"><Badge s={statusTone(msg.status)} text={t(`comms.status.${msg.status}`)} /></td></tr>
          <tr><th className="text-left">{t("comms.f.kind")}</th><td>{t(`comms.kind.${msg.kind}`)} · {t(`comms.channel.${msg.channel}`)} · {t.label("comms.category", msg.category, msg.category)}</td></tr>
          <tr><th className="text-left">{t("comms.f.to")}</th><td>{audienceText}</td></tr>
          <tr><th className="text-left">{t("comms.f.author")}</th><td>{author?.name ?? "—"} · {fmtDateTime(msg.createdAt, intl)}</td></tr>
          {msg.sentAt && <tr><th className="text-left">{t("comms.f.sentAt")}</th><td>{fmtDateTime(msg.sentAt, intl)}</td></tr>}
          {msg.cancelledAt && <tr><th className="text-left">{t("comms.f.cancelledAt")}</th><td>{fmtDateTime(msg.cancelledAt, intl)}</td></tr>}
          <tr><th className="text-left">{t("comms.f.recipients")}</th><td data-testid="recipient-counts">{Object.entries(counts).map(([k, v]) => `${t(`comms.rstatus.${k}`)}: ${v}`).join(" · ") || "—"}</td></tr>
        </tbody></table>
        {msg.body && <div className="mt-4 whitespace-pre-wrap rounded-lg bg-ivory-100 p-3 text-sm">{msg.body}</div>}
      </div>
      <div className="flex flex-wrap gap-3">
        {canEditMessage(msg.status) && msg.purpose === "TRANSACTIONAL" && (
          <div data-testid="send-draft"><ActionForm action={sendDraft} submit={t("comms.sendDraft")} className="flex items-center gap-2"><input type="hidden" name="id" value={msg.id} /></ActionForm></div>
        )}
        {canCancelMessage(msg.status) && msg.kind !== "CAMPAIGN" && (
          <div data-testid="cancel-message"><ActionForm action={cancelMessageAction} submit={t("comms.cancel")} submitClass="btn-outline text-red-700" className="flex items-center gap-2"><input type="hidden" name="id" value={msg.id} /></ActionForm></div>
        )}
      </div>
      {canEditMessage(msg.status) && msg.purpose === "TRANSACTIONAL" && (
        <div className="card">
          <h2 className="section-title">{t("comms.editDraft")}</h2>
          <div className="mt-3"><Compose t={t} draft={msg} recipient={pat?.patientCode ?? one?.email ?? ""} canPatients={can(s.role, "patients:read")} canAllPatients={can(s.role, "notifications:manage")} emailOn={emailConfigured()} whatsappOn={whatsappConfigured()} /></div>
        </div>
      )}
      <div className="card overflow-x-auto">
        <h2 className="section-title">{t("comms.recipients")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("comms.recipientsHelp")}</p>
        {msg.recipients.length ? (
          <table className="table mt-2" data-testid="recipients">
            <thead><tr><th>{t("comms.f.address")}</th><th>{t("comms.f.status")}</th><th>{t("comms.f.reason")}</th><th>{t("comms.f.sentAt")}</th><th>{t("comms.f.deliveredAt")}</th></tr></thead>
            <tbody>{msg.recipients.map((r) => (
              <tr key={r.id}><td className="font-mono text-xs">{r.toMasked}</td><td><Badge s={statusTone(r.status)} text={t(`comms.rstatus.${r.status}`)} /></td>
                <td className="text-xs">{r.skipReason ? t.label("comms.skip", r.skipReason, r.skipReason) : r.error}</td><td>{r.sentAt ? fmtDateTime(r.sentAt, intl) : "—"}</td><td>{r.deliveredAt ? fmtDateTime(r.deliveredAt, intl) : "—"}</td></tr>))}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("comms.noRecipients")}</p>}
      </div>
    </div>
  );
}
