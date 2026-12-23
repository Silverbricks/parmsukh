import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, Notice, PageHeader, Select } from "@/components/ui";
import { saveTemplate, templateAction, testTemplate, restoreTemplateVersion } from "@/app/actions/marketing";
import { claimWarnings, templateProblems } from "@/lib/marketing-rules";
import { fillVariables, usedVariables } from "@/lib/comm-rules";
import { centreMessage } from "@/lib/email-templates";
import { appUrl, emailConfigured, emailLang } from "@/lib/email";
import { whatsappConfigured } from "@/lib/whatsapp";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

/** One template: edit (each change kept as a version), preview on desktop and mobile, approve (someone else), test send to self. */
export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requirePermission("marketing:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const { id } = await params;
  const tpl = await db.messageTemplate.findUnique({ where: { id }, include: { versions: { orderBy: { version: "desc" }, take: 20 } } });
  if (!tpl) notFound();
  const people = await db.user.findMany({ where: { id: { in: [tpl.updatedById, tpl.approvedById, ...tpl.versions.map((v) => v.savedById)].filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const who = (uid?: string | null) => people.find((p) => p.id === uid)?.name ?? "—";
  const sample = { first_name: "Asha", last_name: "Test", patient_id: "PAR-000000", website_url: appUrl(), order_reference: "ORD-TEST", appointment_date: "1 January 2027", support_email: "support@example.com", blog_title: "Sample article", unsubscribe_url: `${appUrl()}/unsubscribe/sample` };
  const lang = await emailLang(tpl.locale);
  const preview = tpl.channel === "EMAIL"
    ? centreMessage(fillVariables(tpl.subject, sample).text, fillVariables(tpl.body, sample).text, { button: tpl.ctaUrl && tpl.ctaLabel ? { label: tpl.ctaLabel, url: fillVariables(tpl.ctaUrl, sample).text } : undefined, preheader: fillVariables(tpl.previewText, sample).text, plainText: fillVariables(tpl.plainText, sample).text }, lang)
    : null;
  const claims = claimWarnings(`${tpl.subject} ${tpl.body} ${tpl.previewText} ${tpl.plainText}`);
  const problems = templateProblems(tpl);
  const canApprove = can(s.role, "marketing:approve");
  const editable = tpl.status !== "ARCHIVED";
  const tone = tpl.status === "APPROVED" ? "CONFIRMED" : tpl.status === "ARCHIVED" ? "CANCELLED" : "PENDING";
  return (
    <div className="space-y-6">
      <PageHeader title={tpl.name} sub={`${t(`marketing.key.${tpl.key}`)} · ${t(`comms.channel.${tpl.channel}`)} · ${t(`marketing.purpose.${tpl.purpose}`)} · ${tpl.locale}`}
        actions={<Link href="/admin/marketing" className="btn-ghost">{t("marketing.back")}</Link>} />
      <div className="card flex flex-wrap items-center gap-4 text-sm" data-testid="template-status">
        <Badge s={tone} text={t(`marketing.tstatus.${tpl.status}`)} />
        <span>v{tpl.version}</span>
        <span>{t("marketing.lastEdit", { name: who(tpl.updatedById), when: fmtDateTime(tpl.updatedAt, intl) })}</span>
        {tpl.approvedAt && <span>{t("marketing.approvedBy", { name: who(tpl.approvedById), when: fmtDateTime(tpl.approvedAt, intl) })}</span>}
        {tpl.channel === "WHATSAPP" && <span data-testid="provider-status">{t("marketing.providerStatus")}: {t(`marketing.provider.${tpl.providerStatus}`)}</span>}
      </div>
      {problems.length > 0 && <Notice tone="error">{t("marketing.hasProblems")}</Notice>}
      {claims.length > 0 && <div data-testid="claims"><Notice tone="warn">{t("marketing.claimsFound", { words: claims.join(", ") })}</Notice></div>}
      {tpl.channel === "WHATSAPP" && !whatsappConfigured() && <Notice tone="info">{t("marketing.whatsappOff")}</Notice>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card" data-testid="template-edit">
          <h2 className="section-title">{t("marketing.edit")}</h2>
          {editable ? (
            <ActionForm action={saveTemplate} submit={t("marketing.saveTemplate")} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={tpl.id} />
              <Field label={t("marketing.f.name")} name="name" required maxLength={120} defaultValue={tpl.name} />
              {tpl.channel === "EMAIL" && <Field label={t("marketing.f.subject")} name="subject" required maxLength={150} defaultValue={tpl.subject} />}
              {tpl.channel === "EMAIL" && <Field label={t("marketing.f.previewText")} name="previewText" maxLength={150} defaultValue={tpl.previewText} />}
              <label className="block"><span className="label">{t("marketing.f.body")} <span className="text-red-600">*</span></span>
                <textarea name="body" required rows={10} maxLength={tpl.channel === "WHATSAPP" ? 1024 : 8000} className="input" defaultValue={tpl.body} /></label>
              {tpl.channel === "EMAIL" && (
                <label className="block"><span className="label">{t("marketing.f.plainText")}</span>
                  <textarea name="plainText" rows={5} maxLength={8000} className="input" defaultValue={tpl.plainText} />
                  <span className="text-xs text-charcoal-600">{t("marketing.plainTextHelp")}</span></label>
              )}
              <Field label={t("marketing.f.ctaLabel")} name="ctaLabel" maxLength={60} defaultValue={tpl.ctaLabel} />
              <Field label={t("marketing.f.ctaUrl")} name="ctaUrl" maxLength={300} defaultValue={tpl.ctaUrl} />
              <p className="text-xs text-charcoal-600">{t("marketing.varsHelp")}</p>
              {tpl.status === "APPROVED" && <p className="text-xs text-charcoal-600">{t("marketing.editResets")}</p>}
            </ActionForm>
          ) : <p className="mt-2 text-sm">{t("marketing.archivedNote")}</p>}
          <p className="mt-3 text-xs text-charcoal-600">{t("marketing.usesVars", { names: usedVariables(`${tpl.subject} ${tpl.body} ${tpl.ctaUrl} ${tpl.previewText} ${tpl.plainText}`).join(", ") || "—" })}</p>
        </div>

        <div className="card space-y-3" data-testid="template-preview">
          <h2 className="section-title">{t("marketing.preview")}</h2>
          {preview ? (
            <>
              <p className="text-sm"><strong>{t("marketing.f.subject")}:</strong> {preview.subject}</p>
              <p className="text-xs text-charcoal-600">{t("marketing.previewNote")}</p>
              <div className="text-xs font-semibold">{t("marketing.desktop")}</div>
              <iframe title={t("marketing.desktop")} sandbox="" srcDoc={preview.html} className="h-96 w-full rounded border border-cream-200 bg-white" />
              <div className="text-xs font-semibold">{t("marketing.mobile")}</div>
              <iframe title={t("marketing.mobile")} sandbox="" srcDoc={preview.html} className="h-96 w-[375px] max-w-full rounded border border-cream-200 bg-white" />
            </>
          ) : <pre className="whitespace-pre-wrap rounded bg-cream-50 p-3 text-sm">{fillVariables(tpl.body, sample).text}</pre>}
        </div>
      </div>

      {editable && (
        <div className="card space-y-4" data-testid="template-actions">
          <h2 className="section-title">{t("marketing.actions")}</h2>
          {tpl.status === "DRAFT" && (canApprove ? (
            tpl.updatedById === s.uid ? <p className="text-sm">{t("marketing.cannotApproveOwn")}</p> : (
              <ActionForm action={templateAction} submit={t("marketing.approve")} className="space-y-2">
                <input type="hidden" name="id" value={tpl.id} /><input type="hidden" name="op" value="approve" />
                {tpl.purpose === "MARKETING" && <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="compliance" className="mt-1" /> <span>{t("marketing.complianceConfirm")}</span></label>}
              </ActionForm>
            )
          ) : <p className="text-sm">{t("marketing.needApprover")}</p>)}
          {tpl.channel === "EMAIL" && (
            emailConfigured() ? (
              <ActionForm action={testTemplate} submit={t("marketing.sendTest")} submitClass="btn-ghost">
                <input type="hidden" name="id" value={tpl.id} />
                <p className="text-xs text-charcoal-600">{t("marketing.testHelp")}</p>
              </ActionForm>
            ) : <p className="text-sm text-charcoal-600">{t("marketing.emailOff")}</p>
          )}
          {tpl.channel === "WHATSAPP" && (
            <ActionForm action={templateAction} submit={t("marketing.recordProvider")} submitClass="btn-ghost" className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={tpl.id} /><input type="hidden" name="op" value="provider" />
              <Select label={t("marketing.providerStatus")} name="providerStatus" defaultValue={tpl.providerStatus} options={["NOT_SUBMITTED", "PENDING", "APPROVED", "REJECTED"].map((x) => [x, t(`marketing.provider.${x}`)] as [string, string])} />
            </ActionForm>
          )}
          <ActionForm action={templateAction} submit={t("marketing.archive")} submitClass="btn-ghost">
            <input type="hidden" name="id" value={tpl.id} /><input type="hidden" name="op" value="archive" />
            <p className="text-xs text-charcoal-600">{t("marketing.archiveHelp")}</p>
          </ActionForm>
        </div>
      )}

      <div className="card overflow-x-auto" data-testid="template-versions">
        <h2 className="section-title">{t("marketing.versions")}</h2>
        {tpl.versions.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("marketing.f.version")}</th><th>{t("marketing.f.subject")}</th><th>{t("marketing.savedBy")}</th><th>{t("marketing.f.when")}</th><th /></tr></thead>
            <tbody>{tpl.versions.map((v) => (
              <tr key={v.id}><td>v{v.version}</td><td><details><summary>{v.subject || "—"}</summary><pre className="mt-2 whitespace-pre-wrap text-xs">{v.body}</pre></details></td><td>{who(v.savedById)}</td><td>{fmtDateTime(v.createdAt, intl)}</td><td>{tpl.status !== "ARCHIVED" && (
                <ActionForm action={restoreTemplateVersion} submit={t("marketing.restore")} submitClass="btn-ghost" className="inline">
                  <input type="hidden" name="id" value={tpl.id} /><input type="hidden" name="versionId" value={v.id} />
                </ActionForm>
              )}</td></tr>))}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("marketing.noVersions")}</p>}
      </div>
    </div>
  );
}
