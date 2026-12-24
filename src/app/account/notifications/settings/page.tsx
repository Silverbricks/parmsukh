import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getLocale, getT } from "@/i18n/server";
import { allowedToSend, NOTIFICATION_CATEGORIES, NOTIFICATION_CHANNELS } from "@/lib/notification-rules";
import { removePushDeviceById, saveNotificationPreferences } from "@/app/actions/notifications";
import { pushPublicKey, pushReady } from "@/lib/push";
import { PushOptIn } from "@/components/push-opt-in";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("notifications.centre.settingsTitle") };
}

/** SMS and push go live with their providers (API keys are added last); until then the switches are stored. */
const providerReady = (ch: string) => ch === "IN_APP" || ch === "EMAIL" || (ch === "SMS" && !!process.env.MSG91_AUTHKEY) || (ch === "PUSH" && pushReady());

/** /account/notifications/settings (SRS §7.2): category × channel. Essential categories are always on. */
export default async function NotificationSettingsPage() {
  const { session } = await requirePatient();
  const [t, prefs, devices, locale] = await Promise.all([getT(), db.notificationPreference.findMany({ where: { userId: session.uid } }),
    db.pushSubscription.findMany({ where: { userId: session.uid }, select: { id: true, deviceType: true, createdAt: true, lastUsedAt: true }, orderBy: { createdAt: "desc" } }), getLocale()]);
  const key = pushReady() ? pushPublicKey() : null;
  const p = (k: string) => t(`notifications.push.${k}`);
  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications.centre.settingsTitle")} sub={t("notifications.centre.settingsSub")} />
      <div className="card overflow-x-auto">
        <ActionForm action={saveNotificationPreferences} submit={t("notifications.centre.save")}>
          <table className="w-full text-sm" data-testid="notification-matrix">
            <thead><tr className="text-left">
              <th className="py-2 pr-4">{t("notifications.centre.category")}</th>
              {NOTIFICATION_CHANNELS.map((ch) => (
                <th key={ch} className="px-2 py-2 text-center">{t.label("notifications.centre.channel", ch, ch)}
                  {!providerReady(ch) && <span className="block text-[11px] font-normal text-charcoal-500">{t("notifications.centre.notConfigured")}</span>}</th>
              ))}
            </tr></thead>
            <tbody>
              {Object.entries(NOTIFICATION_CATEGORIES).map(([cat, c]) => (
                <tr key={cat} className="border-t border-stone-200" data-testid={`pref-${cat}`}>
                  <td className="py-2 pr-4">
                    <span className="font-medium">{t.label("notifications.centre.cat", cat, cat)}</span>
                    {c.locked && <span className="block text-xs text-charcoal-500">{t("notifications.centre.locked")}</span>}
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
          <p className="text-xs text-charcoal-500">{t("notifications.centre.privacy")}</p>
        </ActionForm>
      </div>
      <div className="card space-y-3" data-testid="push-settings">
        <h2 className="section-title">{p("heading")}</h2>
        <p className="text-sm text-charcoal-700">{p("intro")}</p>
        {key ? (
          <PushOptIn publicKey={key} labels={{ unsupported: p("unsupported"), blocked: p("blocked"), off: p("off"), on: p("on"), turnOn: p("turnOn"), turnOff: p("turnOff"), working: p("working"), saved: p("saved"), removed: p("removed"), failed: p("failed"), invalid: p("invalid"), tooMany: p("tooMany"), denied: p("denied") }} />
        ) : <p className="text-sm text-charcoal-600" data-testid="push-not-ready">{p("notReady")}</p>}
        {devices.length > 0 && (
          <ul className="divide-y divide-stone-200 text-sm" data-testid="push-devices">
            {devices.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2" data-testid={`push-device-${d.id}`}>
                <span>{t.label("notifications.push.device", d.deviceType, d.deviceType)} · {p("added")} {fmtDateTime(d.createdAt, LOCALES[locale].intl)}{d.lastUsedAt ? ` · ${p("lastUsed")} ${fmtDateTime(d.lastUsedAt, LOCALES[locale].intl)}` : ""}</span>
                <form action={removePushDeviceById}><input type="hidden" name="id" value={d.id} /><button className="text-xs text-red-700 underline">{p("remove")}</button></form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
