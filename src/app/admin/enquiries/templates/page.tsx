import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Empty, PageHeader } from "@/components/ui";
import { saveEnquiryTemplate } from "@/app/actions/enquiry-admin";
import { REPLY_MAX, TEMPLATE_NAME_MAX } from "@/lib/enquiries";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("admin.enquiries.templates") };
}

/** Reply templates for the Enquiries inbox (L2). Managed with clinic:manage; retired ones are kept for the history. */
export default async function EnquiryTemplates() {
  await requirePermission("clinic:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const rows = await db.enquiryTemplate.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }] });
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.enquiries.templates")} sub={t("admin.enquiries.templatesSub")}
        actions={<Link href="/admin/enquiries" className="btn-outline btn-sm">{t("admin.enquiries.back")}</Link>} />
      <section className="card space-y-3" data-testid="template-new">
        <h2 className="section-title">{t("admin.enquiries.newTemplate")}</h2>
        <ActionForm action={saveEnquiryTemplate} submit={t("admin.enquiries.addTemplate")} resetOnSuccess>
          <label className="block"><span className="label">{t("admin.enquiries.templateName")}</span><input className="input" name="name" required maxLength={TEMPLATE_NAME_MAX} /></label>
          <label className="block"><span className="label">{t("admin.enquiries.templateBody")}</span><textarea className="textarea" name="body" rows={6} required maxLength={REPLY_MAX} /></label>
          <p className="text-xs text-charcoal-600">{t("admin.enquiries.templateHint")}</p>
        </ActionForm>
      </section>
      {rows.length === 0 ? <Empty>{t("admin.enquiries.noTemplates")}</Empty> : (
        <div className="space-y-3" data-testid="template-list">
          {rows.map((x) => (
            <div key={x.id} className="card space-y-2" data-testid={`template-${x.name}`}>
              <div className="text-xs text-charcoal-500">{x.active ? t("admin.enquiries.templateActive") : t("admin.enquiries.templateRetired")} · {fmtDateTime(x.updatedAt, intl)}</div>
              <ActionForm action={saveEnquiryTemplate} submit={t("admin.enquiries.save")}>
                <input type="hidden" name="id" value={x.id} />
                <input className="input" name="name" required maxLength={TEMPLATE_NAME_MAX} defaultValue={x.name} aria-label={t("admin.enquiries.templateName")} />
                <textarea className="textarea" name="body" rows={5} required maxLength={REPLY_MAX} defaultValue={x.body} aria-label={t("admin.enquiries.templateBody")} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={x.active} /> {t("admin.enquiries.templateInUse")}</label>
              </ActionForm>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
