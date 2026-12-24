import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { checkSmsConfig, smsConfiguredProvider, smsSendingOn } from "@/lib/sms";
import { getT } from "@/i18n/server";

const PROVIDER_NAMES = { twilio: "Twilio", msg91: "MSG91" } as const;

/**
 * SMS settings (Addendum AD phase 3, AD-N9): provider status, read-only. SMS stays switched off until the owner approves it
 * separately; switching it on is a server setting (SMS_SENDING=on), so no screen here can do it. Settings problems are
 * shown by name only, never values.
 */
export default async function SmsSettings() {
  await requirePermission("notifications:manage");
  const t = await getT();
  const provider = smsConfiguredProvider();
  const on = smsSendingOn() && !!provider;
  const problems = checkSmsConfig();
  const since = new Date(Date.now() - 30 * 86400_000);
  const [sent, failed] = await Promise.all([
    db.smsDelivery.count({ where: { status: "SENT", createdAt: { gte: since } } }),
    db.smsDelivery.count({ where: { status: "FAILED", createdAt: { gte: since } } }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("notifications.sms.title")} sub={t("notifications.sms.sub")} actions={<Link href="/admin/notifications" className="btn-ghost">{t("notifications.rules.back")}</Link>} />
      <div className="card space-y-3" data-testid="sms-status">
        <p className="text-sm"><strong>{t("notifications.sms.status")}:</strong> <span data-testid="sms-on">{on ? t("notifications.sms.on") : t("notifications.sms.off")}</span></p>
        <p className="text-sm"><strong>{t("notifications.sms.provider")}:</strong> <span data-testid="sms-provider">{provider ? PROVIDER_NAMES[provider] : t("notifications.sms.none")}</span></p>
        <p className="text-sm"><strong>{t("notifications.sms.last30")}:</strong> {t("notifications.sms.counts", { sent, failed })}</p>
        {problems.length > 0 && <Notice tone="warn"><ul className="list-disc pl-5">{problems.map((p) => <li key={p}>{p}</li>)}</ul></Notice>}
      </div>
      <Notice tone="info"><span data-testid="sms-approval-note">{t("notifications.sms.approvalNote")}</span></Notice>
    </div>
  );
}
