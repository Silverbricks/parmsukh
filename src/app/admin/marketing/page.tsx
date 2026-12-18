import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Empty, Field, PageHeader, Select, Stat } from "@/components/ui";
import { saveCampaign, saveTemplate, suppressAddress } from "@/app/actions/marketing";
import { audience, marketingStats } from "@/lib/marketing";
import { CAMPAIGN_TYPES, TEMPLATE_KEYS } from "@/lib/marketing-rules";
import { statusTone } from "@/lib/comm-rules";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

/**
 * Marketing Centre (P4): numbers only (never a list of people), templates, campaigns and the suppression list. Only
 * people who agreed to marketing are ever counted or sent to; registering as a patient is not agreement.
 */
export default async function Marketing() {
  await requirePermission("marketing:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const [stats, templates, campaigns, all, patients, newsletter] = await Promise.all([
    marketingStats(),
    db.messageTemplate.findMany({ orderBy: [{ purpose: "asc" }, { key: "asc" }] }),
    db.campaign.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    audience({ source: "ALL" }), audience({ source: "PATIENTS" }), audience({ source: "NEWSLETTER" }),
  ]);
  const approved = templates.filter((x) => x.purpose === "MARKETING" && x.status === "APPROVED" && x.channel === "EMAIL");
  const st = (s: string) => (s === "APPROVED" || s === "SENT" ? "CONFIRMED" : s === "REJECTED" || s === "CANCELLED" || s === "ARCHIVED" ? "CANCELLED" : statusTone(s));
  return (
    <div className="space-y-6">
      <PageHeader title={t("marketing.title")} sub={t("marketing.sub")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="marketing-stats">
        <Stat label={t("marketing.stat.reachable")} value={all.length} />
        <Stat label={t("marketing.stat.patients")} value={patients.length} />
        <Stat label={t("marketing.stat.newsletter")} value={newsletter.length} />
        <Stat label={t("marketing.stat.unsubscribed")} value={stats.unsubscribed} tone="gold" />
      </div>
      <p className="text-xs text-charcoal-600">{t("marketing.consentRule", { pending: stats.pending, suppressed: stats.suppressed })}</p>

      <div className="card overflow-x-auto" data-testid="campaigns">
        <h2 className="section-title">{t("marketing.campaigns")}</h2>
        {campaigns.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("marketing.f.ref")}</th><th>{t("marketing.f.name")}</th><th>{t("marketing.f.type")}</th><th>{t("marketing.f.when")}</th><th>{t("marketing.f.audience")}</th><th>{t("marketing.f.status")}</th></tr></thead>
            <tbody>{campaigns.map((c) => (
              <tr key={c.id}><td className="font-mono text-xs"><Link className="text-forest-700 hover:underline" href={`/admin/marketing/campaigns/${c.id}`}>{c.ref}</Link></td><td>{c.name}</td><td>{t(`marketing.type.${c.type}`)}</td>
                <td>{c.scheduledAt ? fmtDateTime(c.scheduledAt, intl) : "—"}</td><td>{c.audienceCount || "—"}</td><td><Badge s={st(c.status)} text={t(`marketing.cstatus.${c.status}`)} /></td></tr>))}</tbody>
          </table>
        ) : <Empty>{t("marketing.noCampaigns")}</Empty>}
      </div>

      <div className="card" data-testid="new-campaign">
        <h2 className="section-title">{t("marketing.newCampaign")}</h2>
        {approved.length ? (
          <ActionForm action={saveCampaign} submit={t("marketing.createDraft")} className="mt-3 grid gap-3 md:grid-cols-2">
            <Field label={t("marketing.f.name")} name="name" required maxLength={120} />
            <Select label={t("marketing.f.type")} name="type" required options={CAMPAIGN_TYPES.filter((x) => x !== "WHATSAPP").map((x) => [x, t(`marketing.type.${x}`)] as [string, string])} />
            <Select label={t("marketing.f.template")} name="templateId" required options={approved.map((x) => [x.id, `${x.name} (v${x.version}, ${x.locale})`] as [string, string])} />
            <Select label={t("marketing.f.source")} name="source" required options={["ALL", "PATIENTS", "NEWSLETTER"].map((x) => [x, t(`marketing.source.${x}`)] as [string, string])} />
            <Select label={t("marketing.f.locale")} name="segLocale" options={[["", t("marketing.anyLanguage")], ["en", "English"], ["hi", "हिन्दी"], ["pa", "ਪੰਜਾਬੀ"]]} />
            <Field label={t("marketing.f.country")} name="segCountry" maxLength={60} />
            <Field label={t("marketing.f.when")} name="scheduledAt" type="datetime-local" hint={t("marketing.whenHint")} />
          </ActionForm>
        ) : <p className="mt-2 text-sm text-charcoal-700">{t("marketing.needApprovedTemplate")}</p>}
      </div>

      <div className="card overflow-x-auto" data-testid="templates">
        <h2 className="section-title">{t("marketing.templates")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("marketing.templatesHelp")}</p>
        {templates.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("marketing.f.name")}</th><th>{t("marketing.f.channel")}</th><th>{t("marketing.f.purpose")}</th><th>{t("marketing.f.locale")}</th><th>{t("marketing.f.version")}</th><th>{t("marketing.f.status")}</th></tr></thead>
            <tbody>{templates.map((x) => (
              <tr key={x.id} data-testid={`template-${x.key}`}><td><Link className="text-forest-700 hover:underline" href={`/admin/marketing/templates/${x.id}`}>{x.name}</Link></td><td>{t(`comms.channel.${x.channel}`)}</td>
                <td>{t(`marketing.purpose.${x.purpose}`)}</td><td>{x.locale}</td><td>v{x.version}</td><td><Badge s={st(x.status)} text={t(`marketing.tstatus.${x.status}`)} /></td></tr>))}</tbody>
          </table>
        ) : <Empty>{t("marketing.noTemplates")}</Empty>}
        <p className="mt-3 text-xs text-charcoal-600" data-testid="service-emails">{t("marketing.serviceEmails", { names: Object.entries(TEMPLATE_KEYS).filter(([, p]) => p === "TRANSACTIONAL").map(([k]) => t(`marketing.key.${k}`)).join(", ") })}</p>
        <h3 className="mt-6 font-semibold">{t("marketing.newTemplate")}</h3>
        <ActionForm action={saveTemplate} submit={t("marketing.createTemplate")} className="mt-3 grid gap-3 md:grid-cols-2">
          <Select label={t("marketing.f.key")} name="key" required options={Object.entries(TEMPLATE_KEYS).filter(([, p]) => p === "MARKETING").map(([k]) => [k, t(`marketing.key.${k}`)] as [string, string])} />
          <Select label={t("marketing.f.channel")} name="channel" required options={[["EMAIL", t("comms.channel.EMAIL")], ["WHATSAPP", t("comms.channel.WHATSAPP")]]} />
          <Select label={t("marketing.f.locale")} name="locale" required options={[["en", "English"], ["hi", "हिन्दी"], ["pa", "ਪੰਜਾਬੀ"]]} />
          <Field label={t("marketing.f.name")} name="name" required maxLength={120} />
          <Field label={t("marketing.f.subject")} name="subject" maxLength={150} className="md:col-span-2" />
          <label className="block md:col-span-2"><span className="label">{t("marketing.f.body")} <span className="text-red-600">*</span></span>
            <textarea name="body" required rows={6} maxLength={8000} className="input" /></label>
          <Field label={t("marketing.f.ctaLabel")} name="ctaLabel" maxLength={60} />
          <Field label={t("marketing.f.ctaUrl")} name="ctaUrl" maxLength={300} placeholder="{{website_url}}/shop" />
          <p className="text-xs text-charcoal-600 md:col-span-2">{t("marketing.varsHelp")}</p>
        </ActionForm>
      </div>

      <div className="card" data-testid="suppression">
        <h2 className="section-title">{t("marketing.suppression")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("marketing.suppressionHelp")}</p>
        <ActionForm action={suppressAddress} submit={t("marketing.suppress")} resetOnSuccess className="mt-3 flex flex-wrap items-end gap-3">
          <Field label={t("marketing.f.email")} name="email" type="email" required />
        </ActionForm>
      </div>
    </div>
  );
}
