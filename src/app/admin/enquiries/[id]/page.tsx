import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, PageHeader } from "@/components/ui";
import { updateEnquiry } from "@/app/actions/enquiry";
import { logEnquiryInbound, sendEnquiryReply, setEnquiryHandling } from "@/app/actions/enquiry-admin";
import { ALL_ENQUIRY_TOPICS, ENQUIRY_PRIORITIES, ENQUIRY_STATUSES, REPLY_MAX, fillTemplate, topicLabelNs } from "@/lib/enquiries";
import { enquiryHandlers } from "@/lib/enquiry-staff";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("admin.enquiries.detailTitle") };
}
const TONE: Record<string, string> = { NEW: "PENDING", IN_PROGRESS: "PROCESSING", REPLIED: "DISPATCHED", CLOSED: "CONFIRMED" };
const DELIVERY_TONE: Record<string, string> = { SENT: "CONFIRMED", QUEUED: "PENDING", FAILED: "NO_SHOW" };

/**
 * One enquiry (SRS-PAR-BOOK-001 §5, L2): the person's message and the conversation after it, reply by email (with an
 * optional template), a reply the person sent back by phone or email, priority and assignment, status, and the
 * enquiry's audit history. appointments:manage, checked here and again by every action.
 */
export default async function EnquiryDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ template?: string }> }) {
  const s = await requirePermission("appointments:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const { id } = await params;
  const sp = await searchParams;
  const e = await db.enquiry.findUnique({ where: { id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
  if (!e) notFound();
  await audit(s, "ENQUIRY_VIEWED", "Enquiry", id);

  const handlers = await enquiryHandlers();
  const templates = await db.enquiryTemplate.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, body: true } });
  const chosen = templates.find((x) => x.id === sp.template);
  const staffIds = [...new Set([...e.messages.map((m) => m.authorId), ...(e.assignedToId ? [e.assignedToId] : [])])];
  const notificationIds = e.messages.map((m) => m.notificationId).filter((x): x is string => !!x);
  const [staff, deliveries, history] = await Promise.all([
    db.user.findMany({ where: { id: { in: staffIds } }, select: { id: true, name: true } }),
    db.notification.findMany({ where: { id: { in: notificationIds } }, select: { id: true, status: true } }),
    db.auditLog.findMany({ where: { entity: "Enquiry", entityId: id }, orderBy: { createdAt: "desc" }, take: 200, include: { user: { select: { name: true } } } }),
  ]);
  const who = new Map(staff.map((u) => [u.id, u.name]));
  const delivery = new Map(deliveries.map((d) => [d.id, d.status]));
  const statusLabel = (k: string) => t.label("labels.enquiryStatus", k, ENQUIRY_STATUSES[k as keyof typeof ENQUIRY_STATUSES] ?? k);

  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.enquiries.detailHeading", { ref: e.ref })} sub={t.label(topicLabelNs(e.source), e.topic, ALL_ENQUIRY_TOPICS[e.topic as keyof typeof ALL_ENQUIRY_TOPICS] ?? e.topic)}
        actions={<Link href="/admin/enquiries" className="btn-outline btn-sm">{t("admin.enquiries.back")}</Link>} />

      <section className="card space-y-2" data-testid="enquiry-summary">
        <div className="flex flex-wrap items-center gap-3">
          <Badge s={TONE[e.status] ?? "PENDING"} text={statusLabel(e.status)} />
          <span className="text-xs text-charcoal-500">{fmtDateTime(e.createdAt, intl)}</span>
        </div>
        <div className="text-sm"><b>{e.name}</b> · {e.email}{e.mobile && <> · {e.mobile}</>}{e.callBack && <> · {t("admin.enquiries.wantsCall")}</>}</div>
        {e.subject && <div className="text-sm font-medium">{e.subject}</div>}
      </section>

      <section className="card space-y-3" data-testid="enquiry-conversation">
        <h2 className="section-title">{t("admin.enquiries.conversation")}</h2>
        <div className="rounded-lg bg-ivory-100 p-3 text-sm">
          <div className="mb-1 text-xs text-charcoal-500">{t("admin.enquiries.fromPerson", { name: e.name })} · {fmtDateTime(e.createdAt, intl)}</div>
          <p className="whitespace-pre-wrap">{e.message}</p>
        </div>
        {e.messages.map((m) => (
          <div key={m.id} className={`rounded-lg p-3 text-sm ${m.direction === "OUT" ? "ml-6 bg-forest-50" : "bg-ivory-100"}`} data-testid={`enquiry-message-${m.direction}`}>
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-charcoal-500">
              {m.direction === "OUT"
                ? <span>{t("admin.enquiries.replyBy", { name: who.get(m.authorId) ?? t("admin.enquiries.formerStaff") })}</span>
                : <span>{t(m.channel === "PHONE" ? "admin.enquiries.inboundPhone" : "admin.enquiries.inboundEmail", { name: e.name, staff: who.get(m.authorId) ?? t("admin.enquiries.formerStaff") })}</span>}
              <span>· {fmtDateTime(m.createdAt, intl)}</span>
              {m.direction === "OUT" && m.notificationId && (() => {
                const st = delivery.get(m.notificationId) ?? "QUEUED";
                return <Badge s={DELIVERY_TONE[st] ?? "PENDING"} text={t.label("labels.deliveryStatus", st, st)} />;
              })()}
            </div>
            <p className="whitespace-pre-wrap">{m.body}</p>
          </div>
        ))}
      </section>

      {e.status !== "CLOSED" ? (
        <section className="card space-y-3" data-testid="enquiry-reply">
          <h2 className="section-title">{t("admin.enquiries.replyTitle")}</h2>
          {templates.length > 0 && (
            <form className="flex flex-wrap items-end gap-2" data-testid="template-picker">
              <label className="block"><span className="label">{t("admin.enquiries.template")}</span>
                <select className="input w-64" name="template" defaultValue={chosen?.id ?? ""}><option value="">—</option>{templates.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
              </label>
              <button className="btn-outline">{t("admin.enquiries.useTemplate")}</button>
            </form>
          )}
          <ActionForm action={sendEnquiryReply} submit={t("admin.enquiries.sendReply")} pendingText={t("admin.enquiries.sending")} resetOnSuccess>
            <input type="hidden" name="id" value={e.id} />
            {chosen && <input type="hidden" name="templateId" value={chosen.id} />}
            <label className="block"><span className="label">{t("admin.enquiries.replyTo", { email: e.email })}</span>
              <textarea className="textarea" name="body" rows={8} required maxLength={REPLY_MAX} defaultValue={chosen ? fillTemplate(chosen.body, e) : ""} key={chosen?.id ?? "blank"} />
            </label>
            <p className="text-xs text-charcoal-600">{t("admin.enquiries.replyPrivacy")}</p>
          </ActionForm>
          <details>
            <summary className="cursor-pointer text-sm font-medium">{t("admin.enquiries.logInbound")}</summary>
            <ActionForm action={logEnquiryInbound} submit={t("admin.enquiries.saveInbound")} resetOnSuccess className="mt-3 space-y-3">
              <input type="hidden" name="id" value={e.id} />
              <select className="input w-48" name="channel" defaultValue="EMAIL" aria-label={t("admin.enquiries.channel")}>
                <option value="EMAIL">{t("admin.enquiries.channelEmail")}</option><option value="PHONE">{t("admin.enquiries.channelPhone")}</option>
              </select>
              <textarea className="textarea" name="body" rows={4} required maxLength={REPLY_MAX} aria-label={t("admin.enquiries.inboundText")} />
            </ActionForm>
          </details>
        </section>
      ) : <p className="text-sm text-charcoal-600" data-testid="enquiry-closed-note">{t("admin.enquiries.closedNote")}</p>}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3" data-testid="enquiry-handling">
          <h2 className="section-title">{t("admin.enquiries.handling")}</h2>
          <ActionForm action={setEnquiryHandling} submit={t("admin.enquiries.save")}>
            <input type="hidden" name="id" value={e.id} />
            <label className="block"><span className="label">{t("admin.enquiries.priority")}</span>
              <select className="input" name="priority" defaultValue={e.priority}>{Object.entries(ENQUIRY_PRIORITIES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.enquiryPriority", k, v)}</option>)}</select>
            </label>
            <label className="block"><span className="label">{t("admin.enquiries.assignee")}</span>
              <select className="input" name="assignedToId" defaultValue={e.assignedToId ?? ""}><option value="">{t("admin.enquiries.unassigned")}</option>{handlers.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
            </label>
          </ActionForm>
        </div>
        <div className="card space-y-3">
          <h2 className="section-title">{t("admin.enquiries.status")}</h2>
          <ActionForm action={updateEnquiry} submit={t("admin.enquiries.save")}>
            <input type="hidden" name="id" value={e.id} />
            <select className="input" name="status" defaultValue={e.status} aria-label={t("admin.enquiries.status")}>{Object.keys(ENQUIRY_STATUSES).map((k) => <option key={k} value={k}>{statusLabel(k)}</option>)}</select>
            <input className="input" name="staffNote" defaultValue={e.staffNote} placeholder={t("admin.enquiries.notePlaceholder")} aria-label={t("admin.enquiries.note")} />
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="notifyUser" /> {t("admin.enquiries.notifyUser")}</label>
          </ActionForm>
        </div>
      </section>

      <section className="card space-y-2" data-testid="enquiry-history">
        <h2 className="section-title">{t("admin.enquiries.history")}</h2>
        <ul className="space-y-1 text-sm">
          {history.map((h) => (
            <li key={h.id} className="flex flex-wrap gap-2">
              <span className="text-xs text-charcoal-500">{fmtDateTime(h.createdAt, intl)}</span>
              <span className="font-medium">{t.label("labels.enquiryAudit", h.action, h.action)}</span>
              <span className="text-charcoal-600">{h.user?.name ?? t("admin.enquiries.visitor")}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
