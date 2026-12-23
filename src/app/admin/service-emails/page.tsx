import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { SERVICE_EMAILS, renderServiceEmail } from "@/lib/service-emails";
import { serviceEmailMessages } from "@/lib/service-emails-server";
import { EMAIL_CATEGORIES, PROTECTED_SERVICE_EMAILS, SERVICE_EMAIL_CATEGORY, templateCategory } from "@/lib/email-centre";
import { getT } from "@/i18n/server";

/**
 * Email Centre template list (AD-E1): every email PARMSUKH sends, by category. Built-in service emails open their wording
 * editor here; Marketing Centre email templates are listed in the same categories and open in the Marketing Centre.
 */
export default async function ServiceEmails() {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const en = await serviceEmailMessages("en", false);
  const [drafts, templates] = await Promise.all([
    db.translationEntry.findMany({ where: { key: { startsWith: "emails." }, draft: { not: null } }, select: { key: true, locale: true } }),
    can(s.role, "marketing:manage")
      ? db.messageTemplate.findMany({ where: { channel: "EMAIL", status: { not: "ARCHIVED" } }, select: { id: true, key: true, purpose: true, name: true, subject: true, locale: true, status: true }, orderBy: [{ key: "asc" }, { locale: "asc" }] })
      : Promise.resolve([]),
  ]);
  const rows = SERVICE_EMAILS.map((d) => {
    const { content, keys } = renderServiceEmail(d, en, "en");
    const pending = drafts.filter((x) => keys.includes(x.key));
    const counts = [...new Set(pending.map((p) => p.locale.toUpperCase()))].map((l) => `${l}: ${pending.filter((p) => p.locale.toUpperCase() === l).length}`).join(" · ");
    return { id: d.id, category: SERVICE_EMAIL_CATEGORY[d.id] ?? "SYSTEM", subject: content.subject, counts, guarded: (PROTECTED_SERVICE_EMAILS as readonly string[]).includes(d.id) };
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("serviceEmails.title")} sub={t("serviceEmails.sub")} />
      <p className="text-sm text-charcoal-700" data-testid="email-centre-rules">{t("serviceEmails.rules")}</p>
      <div className="card overflow-x-auto" data-testid="service-emails">
        <table className="table">
          <thead><tr><th>{t("serviceEmails.f.email")}</th><th>{t("serviceEmails.f.subject")}</th><th>{t("serviceEmails.f.approval")}</th><th>{t("serviceEmails.f.pending")}</th></tr></thead>
          {EMAIL_CATEGORIES.map((cat) => {
            const own = rows.filter((r) => r.category === cat);
            const mkt = templates.filter((x) => templateCategory(x.key, x.purpose) === cat);
            if (!own.length && !mkt.length) return null;
            return (
              <tbody key={cat} data-testid={`email-cat-${cat}`}>
                <tr><th colSpan={4} className="bg-ivory-100 text-left">{t(`serviceEmails.cat.${cat}`)}</th></tr>
                {own.map((r) => (
                  <tr key={r.id} data-testid={`service-email-${r.id}`}>
                    <td><Link className="text-forest-700 hover:underline" href={`/admin/service-emails/${r.id}`}>{t(`serviceEmails.name.${r.id}`)}</Link></td>
                    <td className="text-sm">{r.subject}</td>
                    <td className="text-xs">{r.guarded ? <span data-testid={`guarded-${r.id}`}>{t("serviceEmails.guarded")}</span> : t("serviceEmails.secondPerson")}</td>
                    <td className="text-sm">{r.counts || "—"}</td>
                  </tr>
                ))}
                {mkt.map((x) => (
                  <tr key={x.id} data-testid={`marketing-template-${x.id}`}>
                    <td><Link className="text-forest-700 hover:underline" href={`/admin/marketing/templates/${x.id}`}>{x.name}</Link> <span className="text-xs text-charcoal-600">({x.locale.toUpperCase()} · {t("serviceEmails.marketingTemplate")})</span></td>
                    <td className="text-sm">{x.subject}</td>
                    <td className="text-xs">{t("serviceEmails.marketingApproval")}</td>
                    <td className="text-sm">{x.status === "DRAFT" ? t("serviceEmails.draftTemplate") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
      <p className="text-xs text-charcoal-600">{t("serviceEmails.marketingNote")} <Link className="text-forest-700 hover:underline" href="/admin/marketing">{t("serviceEmails.marketingLink")}</Link></p>
    </div>
  );
}
