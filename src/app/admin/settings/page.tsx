import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader } from "@/components/ui";
import { saveSecurityAlertEmail, saveSettings, sendTestEmail } from "@/app/actions/admin";
import { SECURITY_ALERT_SETTING } from "@/lib/security-alerts";
import { checkEmailConfig } from "@/lib/email";
import { getT } from "@/i18n/server";

export default async function Settings() {
  const me = await requirePermission("clinic:manage");
  const t = await getT();
  const s = Object.fromEntries((await db.clinicSetting.findMany()).map((x) => [x.key, x.value]));
  const emailProblems = await checkEmailConfig();
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={t("admin.nav.settings")} />
      <div className="card space-y-3">
        <h2 className="section-title">{t("admin.settings.email")}</h2>
        <p className="text-sm text-charcoal-700">{t("admin.settings.emailHelp")}</p>
        {emailProblems.length
          ? <ul className="list-disc rounded-lg bg-red-50 py-2 pl-8 pr-3 text-sm text-red-800">{emailProblems.map((p) => <li key={p}>{p}</li>)}</ul>
          : <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{t("admin.settings.emailOk")}</p>}
        <ActionForm action={sendTestEmail} submit={t("admin.settings.test")} pendingText={t("admin.settings.checking")} submitClass="btn-outline"><span /></ActionForm>
      </div>
      <div className="card space-y-3" data-testid="security-alerts">
        <h2 className="section-title">{t("admin.settings.alerts")}</h2>
        <p className="text-sm text-charcoal-700">{t("admin.settings.alertsHelp")}</p>
        {me.role === "SUPER_ADMIN"
          ? <ActionForm action={saveSecurityAlertEmail} submit={t("admin.settings.save")}><Field label={t("admin.settings.alertEmail")} name="security_alert_email" type="email" defaultValue={s[SECURITY_ALERT_SETTING] ?? ""} /></ActionForm>
          : <p className="text-sm text-charcoal-600">{t("admin.settings.alertEmail")}: <b>{s[SECURITY_ALERT_SETTING] || "—"}</b> · {t("admin.settings.alertsSuperOnly")}</p>}
      </div>
      <div className="card">
        <ActionForm action={saveSettings} submit={t("admin.settings.save")}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t("admin.settings.clinicName")} name="clinic_name" defaultValue={s.clinic_name} />
            <Field label={t("admin.settings.phone")} name="clinic_phone" defaultValue={s.clinic_phone} />
            <Field label={t("admin.settings.address")} name="clinic_address" defaultValue={s.clinic_address} className="md:col-span-2" hint={t("admin.settings.pinHint")} />
            <Field label={t("admin.settings.emailField")} name="clinic_email" defaultValue={s.clinic_email} />
            <Field label={t("admin.settings.hours")} name="opening_hours" defaultValue={s.opening_hours} />
            <Field label={t("admin.settings.holidays")} name="holidays" defaultValue={s.holidays} className="md:col-span-2" hint={t("admin.settings.holidaysHint")} />
            <Field label={t("admin.settings.invoicePrefix")} name="invoice_prefix" defaultValue={s.invoice_prefix} />
            <Field label="GSTIN" name="gstin" defaultValue={s.gstin} />
          </div>
        </ActionForm>
      </div>
      <Notice tone="warn">
        <b>{t("admin.settings.integrationsTitle")}</b> {t("admin.settings.integrationsText")}
      </Notice>
    </div>
  );
}
