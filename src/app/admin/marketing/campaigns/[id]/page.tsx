import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, Notice, PageHeader, Select, Stat } from "@/components/ui";
import { campaignAction, saveCampaign } from "@/app/actions/marketing";
import { audience } from "@/lib/marketing";
import { CAMPAIGN_TYPES, readSegment } from "@/lib/marketing-rules";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

/** One campaign through its workflow: Draft → In review → Approved (someone else, compliance confirmed) → Scheduled → Sent. */
export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requirePermission("marketing:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const { id } = await params;
  const c = await db.campaign.findUnique({ where: { id } });
  if (!c) notFound();
  const [tpl, approved, people, msg] = await Promise.all([
    db.messageTemplate.findUnique({ where: { id: c.templateId } }),
    db.messageTemplate.findMany({ where: { purpose: "MARKETING", status: "APPROVED", channel: "EMAIL" }, orderBy: { name: "asc" } }),
    db.user.findMany({ where: { id: { in: [c.createdById, c.approvedById, c.reviewedById].filter((x): x is string => !!x) } }, select: { id: true, name: true } }),
    c.messageId ? db.commMessage.findUnique({ where: { id: c.messageId }, include: { recipients: { select: { status: true } } } }) : null,
  ]);
  const who = (uid?: string | null) => people.find((p) => p.id === uid)?.name ?? "—";
  const seg = readSegment(JSON.parse(c.segment || "null"));
  const reach = seg && !["SENT", "SENDING", "CANCELLED"].includes(c.status) ? (await audience(seg)).length : null;
  const counts = (msg?.recipients ?? []).reduce<Record<string, number>>((a, r) => ({ ...a, [r.status]: (a[r.status] ?? 0) + 1 }), {});
  const canApprove = can(s.role, "marketing:approve");
  const own = c.createdById === s.uid;
  const tplStale = !tpl || tpl.status !== "APPROVED" || tpl.version !== c.templateVersion;
  const tone = c.status === "SENT" || c.status === "APPROVED" ? "CONFIRMED" : c.status === "REJECTED" || c.status === "CANCELLED" ? "CANCELLED" : "PENDING";
  const op = (o: string, label: string, extra?: React.ReactNode, ghost = false) => (
    <ActionForm action={campaignAction} submit={label} submitClass={ghost ? "btn-ghost" : "btn-primary"} className="space-y-2">
      <input type="hidden" name="id" value={c.id} /><input type="hidden" name="op" value={o} />{extra}
    </ActionForm>
  );
  return (
    <div className="space-y-6">
      <PageHeader title={c.name} sub={`${c.ref} · ${t(`marketing.type.${c.type}`)}`} actions={<Link href="/admin/marketing" className="btn-ghost">{t("marketing.back")}</Link>} />
      <div className="card grid gap-3 text-sm sm:grid-cols-2" data-testid="campaign-summary">
        <div><span className="text-charcoal-600">{t("marketing.f.status")}:</span> <span data-testid="campaign-status"><Badge s={tone} text={t(`marketing.cstatus.${c.status}`)} /></span></div>
        <div><span className="text-charcoal-600">{t("marketing.f.template")}:</span> {tpl ? <Link className="text-forest-700 hover:underline" href={`/admin/marketing/templates/${tpl.id}`}>{tpl.name}</Link> : "—"} (v{c.templateVersion})</div>
        <div><span className="text-charcoal-600">{t("marketing.f.source")}:</span> {seg ? [t(`marketing.source.${seg.source}`), seg.locale, seg.country].filter(Boolean).join(" · ") : "—"}</div>
        <div><span className="text-charcoal-600">{t("marketing.f.when")}:</span> {c.scheduledAt ? fmtDateTime(c.scheduledAt, intl) : t("marketing.notScheduled")}</div>
        <div><span className="text-charcoal-600">{t("marketing.createdBy")}:</span> {who(c.createdById)}</div>
        {c.approvedAt && <div><span className="text-charcoal-600">{t("marketing.approvedByLabel")}:</span> {who(c.approvedById)} · {fmtDateTime(c.approvedAt, intl)}</div>}
        {c.reviewNote && (c.reviewNote.startsWith("auto:")
          ? <div className="sm:col-span-2" data-testid="auto-note">{t(`marketing.auto.${c.reviewNote.slice(5)}`)}</div>
          : <div className="sm:col-span-2"><span className="text-charcoal-600">{t("marketing.reviewNote")}:</span> {c.reviewNote}</div>)}
        {reach !== null && <div className="sm:col-span-2" data-testid="audience-count">{t("marketing.reachNow", { n: reach })}</div>}
      </div>
      {c.claims && <div data-testid="claims"><Notice tone="warn">{t("marketing.claimsFound", { words: c.claims })}</Notice></div>}
      {tplStale && !["SENT", "CANCELLED"].includes(c.status) && <Notice tone="error">{t("marketing.templateStale")}</Notice>}

      {msg && (
        <div className="card" data-testid="delivery-report">
          <h2 className="section-title">{t("marketing.delivery")}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <Stat label={t("marketing.f.audience")} value={c.audienceCount} />
            {["SENT", "DELIVERED", "FAILED", "SKIPPED", "QUEUED"].map((k) => <Stat key={k} label={t(`comms.rstatus.${k}`)} value={counts[k] ?? 0} tone={k === "FAILED" ? "red" : "forest"} />)}
          </div>
          {can(s.role, "comms:send") && <p className="mt-3 text-xs"><Link className="text-forest-700 hover:underline" href={`/admin/communications/${msg.id}`}>{t("marketing.openMessage", { ref: msg.ref })}</Link></p>}
        </div>
      )}

      <div className="card space-y-4" data-testid="campaign-actions">
        <h2 className="section-title">{t("marketing.actions")}</h2>
        {["DRAFT", "REJECTED"].includes(c.status) && op("submit", t("marketing.op.submit"))}
        {c.status === "IN_REVIEW" && (!canApprove ? <p className="text-sm">{t("marketing.needApprover")}</p> : own ? <p className="text-sm">{t("marketing.cannotApproveOwn")}</p> : (
          <>
            {op("approve", t("marketing.op.approve"), <>
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="compliance" className="mt-1" /> <span>{t("marketing.complianceConfirm")}</span></label>
              <Field label={t("marketing.complianceNote")} name="note" maxLength={500} />
            </>)}
            {op("return", t("marketing.op.return"), <Field label={t("marketing.reviewNote")} name="note" required maxLength={500} />, true)}
            {op("reject", t("marketing.op.reject"), <Field label={t("marketing.reviewNote")} name="note" required maxLength={500} />, true)}
          </>
        ))}
        {c.status === "APPROVED" && (
          <>
            {c.scheduledAt && c.scheduledAt > new Date() ? op("schedule", t("marketing.op.schedule")) : <p className="text-sm text-charcoal-600">{t("marketing.scheduleHelp")}</p>}
            {op("sendNow", t("marketing.op.sendNow"), <p className="text-xs text-charcoal-600">{t("marketing.sendNowHelp", { n: reach ?? 0 })}</p>)}
          </>
        )}
        {["DRAFT", "IN_REVIEW", "APPROVED", "SCHEDULED"].includes(c.status) && op("cancel", t("marketing.op.cancel"), undefined, true)}
        {["SENDING", "SENT", "CANCELLED"].includes(c.status) && <p className="text-sm text-charcoal-600">{t("marketing.noActions")}</p>}
      </div>

      {["DRAFT", "REJECTED"].includes(c.status) && (
        <div className="card" data-testid="campaign-edit">
          <h2 className="section-title">{t("marketing.edit")}</h2>
          <ActionForm action={saveCampaign} submit={t("marketing.saveCampaign")} className="mt-3 grid gap-3 md:grid-cols-2">
            <input type="hidden" name="id" value={c.id} />
            <Field label={t("marketing.f.name")} name="name" required maxLength={120} defaultValue={c.name} />
            <Select label={t("marketing.f.type")} name="type" required defaultValue={c.type} options={CAMPAIGN_TYPES.filter((x) => x !== "WHATSAPP").map((x) => [x, t(`marketing.type.${x}`)] as [string, string])} />
            <Select label={t("marketing.f.template")} name="templateId" required defaultValue={c.templateId} options={approved.map((x) => [x.id, `${x.name} (v${x.version}, ${x.locale})`] as [string, string])} />
            <Select label={t("marketing.f.source")} name="source" required defaultValue={seg?.source} options={["ALL", "PATIENTS", "NEWSLETTER"].map((x) => [x, t(`marketing.source.${x}`)] as [string, string])} />
            <Select label={t("marketing.f.locale")} name="segLocale" defaultValue={seg?.locale ?? ""} options={[["", t("marketing.anyLanguage")], ["en", "English"], ["hi", "हिन्दी"], ["pa", "ਪੰਜਾਬੀ"]]} />
            <Field label={t("marketing.f.country")} name="segCountry" maxLength={60} defaultValue={seg?.country ?? ""} />
            <Field label={t("marketing.f.when")} name="scheduledAt" type="datetime-local" hint={t("marketing.whenHint")} />
          </ActionForm>
        </div>
      )}
    </div>
  );
}
