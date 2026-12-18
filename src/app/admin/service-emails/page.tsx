import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { SERVICE_EMAILS, renderServiceEmail } from "@/lib/service-emails";
import { serviceEmailMessages } from "@/lib/service-emails-server";
import { getT } from "@/i18n/server";

/** Template library, service emails: every account and service email, with pending wording changes per language. */
export default async function ServiceEmails() {
  await requirePermission("translations:edit");
  const t = await getT();
  const en = await serviceEmailMessages("en", false);
  const drafts = await db.translationEntry.findMany({ where: { key: { startsWith: "emails." }, draft: { not: null } }, select: { key: true, locale: true } });
  return (
    <div className="space-y-6">
      <PageHeader title={t("serviceEmails.title")} sub={t("serviceEmails.sub")} />
      <div className="card overflow-x-auto" data-testid="service-emails">
        <table className="table">
          <thead><tr><th>{t("serviceEmails.f.email")}</th><th>{t("serviceEmails.f.subject")}</th><th>{t("serviceEmails.f.pending")}</th></tr></thead>
          <tbody>{SERVICE_EMAILS.map((d) => {
            const { content, keys } = renderServiceEmail(d, en, "en");
            const pending = drafts.filter((x) => keys.includes(x.key));
            return (
              <tr key={d.id} data-testid={`service-email-${d.id}`}>
                <td><Link className="text-forest-700 hover:underline" href={`/admin/service-emails/${d.id}`}>{t(`serviceEmails.name.${d.id}`)}</Link></td>
                <td className="text-sm">{content.subject}</td>
                <td className="text-sm">{pending.length ? [...new Set(pending.map((p) => p.locale.toUpperCase()))].map((l) => `${l}: ${pending.filter((p) => p.locale.toUpperCase() === l).length}`).join(" · ") : "—"}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <p className="text-xs text-charcoal-600">{t("serviceEmails.marketingNote")} <Link className="text-forest-700 hover:underline" href="/admin/marketing">{t("serviceEmails.marketingLink")}</Link></p>
    </div>
  );
}
