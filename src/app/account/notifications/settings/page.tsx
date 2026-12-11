import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { allowedToSend, NOTIFICATION_CATEGORIES, NOTIFICATION_CHANNELS } from "@/lib/emergency-rules";
import { saveNotificationPreferences } from "@/app/actions/notifications";

export async function generateMetadata() {
  return { title: (await getT())("emergency.notifications.settingsTitle") };
}

/** SMS and push go live with their providers (API keys are added last); until then the switches are stored. */
const providerReady = (ch: string) => ch === "IN_APP" || ch === "EMAIL" || (ch === "SMS" && !!process.env.MSG91_AUTHKEY);

/** /account/notifications/settings (SRS §7.2): category × channel. Essential categories are always on. */
export default async function NotificationSettingsPage() {
  const { session } = await requirePatient();
  const [t, prefs] = await Promise.all([getT(), db.notificationPreference.findMany({ where: { userId: session.uid } })]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.notifications.settingsTitle")} sub={t("emergency.notifications.settingsSub")} />
      <div className="card overflow-x-auto">
        <ActionForm action={saveNotificationPreferences} submit={t("emergency.notifications.save")}>
          <table className="w-full text-sm" data-testid="notification-matrix">
            <thead><tr className="text-left">
              <th className="py-2 pr-4">{t("emergency.notifications.category")}</th>
              {NOTIFICATION_CHANNELS.map((ch) => (
                <th key={ch} className="px-2 py-2 text-center">{t.label("emergency.notifications.channel", ch, ch)}
                  {!providerReady(ch) && <span className="block text-[11px] font-normal text-charcoal-500">{t("emergency.notifications.notConfigured")}</span>}</th>
              ))}
            </tr></thead>
            <tbody>
              {Object.entries(NOTIFICATION_CATEGORIES).map(([cat, c]) => (
                <tr key={cat} className="border-t border-stone-200" data-testid={`pref-${cat}`}>
                  <td className="py-2 pr-4">
                    <span className="font-medium">{t.label("emergency.notifications.cat", cat, cat)}</span>
                    {c.locked && <span className="block text-xs text-charcoal-500">{t("emergency.notifications.locked")}</span>}
                  </td>
                  {NOTIFICATION_CHANNELS.map((ch) => (
                    <td key={ch} className="px-2 py-2 text-center">
                      {c.locked
                        ? <input type="checkbox" checked disabled aria-label={`${cat} ${ch}`} />
                        : <input type="checkbox" name={`${cat}:${ch}`} defaultChecked={allowedToSend(cat, ch, prefs)} aria-label={`${cat} ${ch}`} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-charcoal-500">{t("emergency.notifications.privacy")}</p>
        </ActionForm>
      </div>
    </div>
  );
}
