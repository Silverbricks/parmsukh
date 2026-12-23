import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { saveNotificationRules } from "@/app/actions/notifications";
import { LOCKED_CHANNELS, NOTIFICATION_CATEGORIES, NOTIFICATION_CHANNELS, PRIORITIES, isLocked, ruleFromRow } from "@/lib/notification-rules";

export const dynamic = "force-dynamic";

/**
 * /admin/notifications/rules (Addendum AD P1, AD-N1/AD-N2): one row per notification category with on/off, channels and
 * priority. Locked categories show their fixed parts as ticked and greyed out; the values the server must receive are
 * sent in hidden fields, because a disabled checkbox is never submitted.
 */
export default async function NotificationRulesPage() {
  await requirePermission("notifications:manage");
  const t = await getT();
  const rows = await db.notificationRule.findMany();
  const rules = Object.keys(NOTIFICATION_CATEGORIES).map((c) => ({ ...ruleFromRow(c, rows.find((r) => r.category === c)), locked: isLocked(c) }));
  const chLabel = (ch: string) => t.label("notifications.rules.channel", ch, ch);
  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications.rules.title")} sub={t("notifications.rules.sub")}
        actions={<Link href="/admin/notifications" className="btn-secondary">{t("notifications.rules.back")}</Link>} />
      <Notice tone="info">{t("notifications.rules.note")}</Notice>
      <ActionForm action={saveNotificationRules} submit={t("notifications.rules.save")} className="space-y-4">
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm" data-testid="rules-table">
            <thead className="bg-stone-50 text-left text-xs uppercase text-stone-600">
              <tr>
                <th className="px-3 py-2">{t("notifications.rules.col.category")}</th>
                <th className="px-3 py-2">{t("notifications.rules.col.on")}</th>
                {NOTIFICATION_CHANNELS.map((ch) => <th key={ch} className="px-3 py-2">{chLabel(ch)}</th>)}
                <th className="px-3 py-2">{t("notifications.rules.col.priority")}</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.category} className="border-t border-stone-200" data-testid={`rule-${r.category}`}>
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    {t.label("notifications.centre.cat", r.category, r.category)}
                    {r.locked && <span className="ml-2 rounded bg-stone-100 px-1.5 py-0.5 text-xs text-stone-700" data-testid={`locked-${r.category}`}>{t("notifications.rules.locked")}</span>}
                  </th>
                  <td className="px-3 py-2">
                    {r.locked
                      ? <><input type="hidden" name={`${r.category}:enabled`} value="on" /><input type="checkbox" checked disabled aria-label={t("notifications.rules.onFor", { category: r.category })} /></>
                      : <input type="checkbox" name={`${r.category}:enabled`} defaultChecked={r.enabled} aria-label={t("notifications.rules.onFor", { category: r.category })} />}
                  </td>
                  {NOTIFICATION_CHANNELS.map((ch) => {
                    const fixed = r.locked && LOCKED_CHANNELS.includes(ch);
                    const label = `${chLabel(ch)} – ${r.category}`;
                    return (
                      <td key={ch} className="px-3 py-2">
                        {fixed
                          ? <><input type="hidden" name={`${r.category}:ch:${ch}`} value="on" /><input type="checkbox" checked disabled aria-label={label} /></>
                          : <input type="checkbox" name={`${r.category}:ch:${ch}`} defaultChecked={r.channels.includes(ch)} aria-label={label} />}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2">
                    <select className="input py-1" name={`${r.category}:priority`} defaultValue={r.priority} aria-label={t("notifications.rules.priorityFor", { category: r.category })}>
                      {PRIORITIES.filter((p) => !r.locked || p === "CRITICAL" || p === "HIGH").map((p) => <option key={p} value={p}>{t.label("notifications.rules.priority", p, p)}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ActionForm>
      <p className="text-sm text-stone-600">{t("notifications.rules.smsPush")}</p>
    </div>
  );
}
