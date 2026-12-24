import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader } from "@/components/ui";
import { setSupportLegalHold, setSupportRetention } from "@/app/actions/support";
import { retentionDays } from "@/lib/support";
import { deletionDate, RETENTION_MAX, RETENTION_MIN } from "@/lib/support-rules";
import { fmtDateTime } from "@/lib/format";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/**
 * Support retention and legal holds (AD-M8), for privacy case holders. Shows references, statuses and dates only: never
 * subjects or messages, so a privacy officer can manage deletion without reading members' health questions.
 */
export default async function SupportRetention() {
  await requirePermission("privacy:cases");
  const [t, days] = await Promise.all([getT(), retentionDays()]);
  const rows = await db.supportConversation.findMany({ orderBy: [{ legalHold: "desc" }, { closedAt: "asc" }], take: 200, select: { id: true, ref: true, status: true, closedAt: true, legalHold: true, legalHoldReason: true, createdAt: true } });
  const deleted = await db.auditLog.count({ where: { action: "SUPPORT_CONVERSATION_DELETED" } });
  return (
    <div className="space-y-6" data-testid="support-retention">
      <PageHeader title={t("support.retention.title")} sub={t("support.retention.sub")} />
      <Notice tone="info">{t("support.retention.rule", { days })}</Notice>
      <div className="card">
        <ActionForm action={setSupportRetention} submit={t("support.retention.save")}>
          <Field label={t("support.retention.days")} name="days" type="number" min={RETENTION_MIN} max={RETENTION_MAX} defaultValue={days} hint={t("support.retention.range", { min: RETENTION_MIN, max: RETENTION_MAX })} />
        </ActionForm>
        <p className="mt-3 text-sm text-charcoal-600" data-testid="support-deleted-count">{t("support.retention.deleted", { n: deleted })}</p>
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-ivory-100 text-left text-xs uppercase text-charcoal-600"><tr><th className="p-3">{t("support.admin.col.ref")}</th><th className="p-3">{t("support.admin.col.status")}</th><th className="p-3">{t("support.retention.deletes")}</th><th className="p-3">{t("support.retention.hold")}</th></tr></thead>
          <tbody>
            {rows.map((c) => {
              const when = deletionDate(c, days);
              return (
                <tr key={c.id} className="border-t border-stone-200 align-top" data-testid={`retention-${c.ref}`}>
                  <td className="p-3 font-medium">{c.ref}<div className="text-xs text-charcoal-600">{fmtDateTime(c.createdAt)}</div></td>
                  <td className="p-3">{t(`support.status.${c.status}`)}</td>
                  <td className="p-3 text-xs">{c.legalHold ? t("support.retention.onHold") : when ? fmtDateTime(when) : t("support.retention.whenClosed")}</td>
                  <td className="p-3">
                    <ActionForm action={setSupportLegalHold} submit={c.legalHold ? t("support.retention.lift") : t("support.retention.place")} submitClass="btn-secondary btn-sm" className="space-y-2">
                      <input type="hidden" name="ref" value={c.ref} /><input type="hidden" name="hold" value={c.legalHold ? "off" : "on"} />
                      {c.legalHold && <p className="text-xs" data-testid="hold-reason">{c.legalHoldReason}</p>}
                      <input className="input w-full" name="reason" maxLength={300} required placeholder={t("support.retention.reason")} aria-label={t("support.retention.reason")} />
                    </ActionForm>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={4} className="p-4 text-charcoal-600">{t("support.admin.none")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
