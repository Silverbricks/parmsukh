import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader } from "@/components/ui";
import { reviewAnnouncement, submitAnnouncement, withdrawAnnouncement } from "@/app/actions/announcements";
import { approvePermission, canDo, parseTexts, shownStatus } from "@/lib/announcement-rules";
import { audienceSize } from "@/lib/announcements";
import { fmtDateTime } from "@/lib/format";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";
import { AnnouncementForm, STATUS_TONE } from "../form";

export const dynamic = "force-dynamic";
const DONE = ["submitted", "approved", "rejected", "withdrawn"];

/**
 * One announcement: preview in each language, who it reaches (the group size only, never names: AD-A5), its status, and
 * the step that comes next — submit, approve or send back (never by its author), withdraw — with its history.
 */
export default async function AdminAnnouncement({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; done?: string }> }) {
  const s = await requireAnyPermission(["announcements:manage", "content:review"]);
  const [{ id }, sp, t] = await Promise.all([params, searchParams, getT()]);
  const a = await db.scheduledAnnouncement.findUnique({ where: { id }, include: { audience: true } });
  if (!a) notFound();
  const [size, history, people] = await Promise.all([
    a.audience ? audienceSize(a.audience) : Promise.resolve(null),
    db.auditLog.findMany({ where: { entity: "ScheduledAnnouncement", entityId: a.id }, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, action: true, createdAt: true, userId: true, meta: true } }),
    db.user.findMany({ where: { id: { in: [a.authorId, a.approvedById, a.withdrawnById].filter((x): x is string => !!x) } }, select: { id: true, name: true, email: true } }),
  ]);
  const who = (uid: string | null): string => { const u = people.find((p) => p.id === uid); return u ? u.name || u.email || "—" : "—"; };
  const texts = parseTexts(a.textsJson);
  const st = shownStatus(a);
  const author = can(s.role, "announcements:manage");
  const mayReview = can(s.role, approvePermission(a.health)) && a.authorId !== s.uid;
  const aud = a.audience;
  return (
    <div className="space-y-6" data-testid="admin-announcement" data-status={st}>
      <PageHeader title={texts.en?.heading ?? t("announcements.title")} sub={t("announcements.detailSub")}
        actions={<Link href="/admin/announcements" className="btn-ghost btn-sm">{t("announcements.back")}</Link>} />
      {sp.created && <Notice tone="ok">{t("announcements.msg.created")}</Notice>}
      {sp.done && DONE.includes(sp.done) && <Notice tone="ok"><span data-testid="announcement-done">{t(`announcements.msg.${sp.done}`)}</span></Notice>}
      {a.rejectedReason && a.status === "DRAFT" && <Notice tone="warn"><span data-testid="rejected-reason">{t("announcements.sentBack", { reason: a.rejectedReason })}</span></Notice>}
      {a.status === "WITHDRAWN" && <Notice tone="warn"><span data-testid="withdrawn-reason">{t("announcements.withdrawnNote", { reason: a.withdrawReason, who: who(a.withdrawnById) })}</span></Notice>}

      <div className="card grid gap-3 text-sm md:grid-cols-2" data-testid="announcement-summary">
        <div><span className="label">{t("announcements.col.status")}</span> <span className={`badge ${STATUS_TONE[st]}`} data-testid="announcement-status">{t(`announcements.status.${st}`)}</span>{a.health && <span className="badge ml-2 bg-gold-100 text-gold-700" data-testid="health-badge">{t("announcements.healthBadge")}</span>}</div>
        <div><span className="label">{t("announcements.col.audience")}</span> {t(`announcements.level.${aud?.level ?? "EVERYONE"}`)}
          {aud?.level === "GROUP" && <span className="text-charcoal-600"> — {[aud.language && LOCALES[aud.language as keyof typeof LOCALES]?.native, aud.country, aud.premium && t("announcements.f.premium"), t(`announcements.role.${aud.role ?? "PATIENT"}`)].filter(Boolean).join(" · ")}</span>}
        </div>
        <div data-testid="audience-size">{size === null ? t("announcements.sizePublic") : t("announcements.size", { n: size })}</div>
        <div>{t("announcements.col.dates")}: {a.startsAt ? fmtDateTime(a.startsAt) : t("announcements.now")} → {a.endsAt ? fmtDateTime(a.endsAt) : t("announcements.noEnd")}</div>
        <div>{t("announcements.f.device")}: {t(`announcements.device.${a.device}`)} · {t("announcements.f.frequency")}: {t(`announcements.frequency.${a.frequency}`)}</div>
        <div>{t("announcements.byline", { author: who(a.authorId), approver: a.approvedById ? who(a.approvedById) : "—" })}</div>
        {a.inApp && <div data-testid="in-app-delivery">{a.deliveredAt ? t("announcements.delivered", { n: a.deliveredCount, when: fmtDateTime(a.deliveredAt) }) : t("announcements.notDelivered")}</div>}
      </div>

      <div className="card space-y-3" data-testid="announcement-preview">
        <h2 className="section-title">{t("announcements.preview")}</h2>
        {LOCALE_CODES.filter((l) => texts[l]).map((l) => (
          <div key={l} lang={l} className="rounded-lg border border-forest-200 bg-forest-50 p-3 text-sm" data-testid={`preview-${l}`}>
            <div className="mb-1 text-xs text-charcoal-600">{LOCALES[l].native} · {l === "en" || texts[l]!.approved ? t("announcements.trApproved") : t("announcements.trNotApproved")}</div>
            <strong>{texts[l]!.heading}</strong>{texts[l]!.body && <span className="ml-2 whitespace-pre-line">{texts[l]!.body}</span>}
            {a.href && a.linkLabel && <span className="ml-2 font-medium text-forest-700 underline">{a.linkLabel}</span>}
          </div>
        ))}
      </div>

      {author && canDo("submit", a.status) && (
        <div className="card"><ActionForm action={submitAnnouncement} submit={t("announcements.submit")}><input type="hidden" name="id" value={a.id} /><p className="text-sm text-charcoal-600">{t("announcements.submitHelp")}</p></ActionForm></div>
      )}

      {a.status === "IN_REVIEW" && (mayReview ? (
        <div className="card space-y-4" data-testid="announcement-review">
          <h2 className="section-title">{t("announcements.review")}</h2>
          <ActionForm action={reviewAnnouncement} submit={t("announcements.approve")}>
            <input type="hidden" name="id" value={a.id} /><input type="hidden" name="decision" value="APPROVE" />
            <p className="text-sm text-charcoal-600">{t("announcements.approveHelp")}</p>
            {LOCALE_CODES.filter((l) => l !== "en" && texts[l]).map((l) => (
              <label key={l} className="flex items-center gap-2 text-sm"><input type="checkbox" name={`approve_${l}`} data-testid={`approve-${l}`} /> {t("announcements.approveLang", { lang: LOCALES[l].native })}</label>
            ))}
          </ActionForm>
          <ActionForm action={reviewAnnouncement} submit={t("announcements.reject")} submitClass="btn-ghost text-red-700">
            <input type="hidden" name="id" value={a.id} /><input type="hidden" name="decision" value="REJECT" />
            <Field label={t("announcements.f.reason")} name="reason" maxLength={300} required />
          </ActionForm>
        </div>
      ) : (
        <Notice tone="info"><span data-testid="review-not-yours">{a.authorId === s.uid ? t("announcements.msg.ownWork") : t(a.health ? "announcements.msg.healthReviewer" : "announcements.msg.noPermission")}</span></Notice>
      ))}

      {author && canDo("withdraw", a.status) && (
        <div className="card" data-testid="announcement-withdraw">
          <ActionForm action={withdrawAnnouncement} submit={t("announcements.withdraw")} submitClass="btn-ghost text-red-700">
            <input type="hidden" name="id" value={a.id} />
            <Field label={t("announcements.f.reason")} name="reason" maxLength={300} required />
          </ActionForm>
        </div>
      )}

      {author && canDo("edit", a.status) && (
        <div className="card" data-testid="announcement-edit">
          <h2 className="section-title mb-1">{t("announcements.edit")}</h2>
          {a.status !== "DRAFT" && <p className="mb-3 text-sm text-gold-700">{t("announcements.editBackToDraft")}</p>}
          <AnnouncementForm t={t} a={a} />
        </div>
      )}

      <div className="card" data-testid="announcement-history">
        <h2 className="section-title mb-2">{t("announcements.history")}</h2>
        <ul className="space-y-1 text-sm">
          {history.map((h) => <li key={h.id}>{fmtDateTime(h.createdAt)} · {t.label("announcements.action", h.action, h.action)}</li>)}
        </ul>
      </div>
    </div>
  );
}
