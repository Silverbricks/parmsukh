import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, PageHeader } from "@/components/ui";
import { requestCorrection, requestDeletion, updateConsents } from "@/app/actions/patient";
import { CONSENT_TYPES } from "@/lib/constants";
import { fmtDateTime, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { ClinicalConsents } from "@/components/clinical-consents";

export default async function PrivacyConsent() {
  const { patient } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [history, files] = await Promise.all([
    db.consent.findMany({ where: { patientId: patient.id }, orderBy: { createdAt: "desc" } }),
    db.patientDocument.findMany({ where: { patientId: patient.id }, select: { id: true, title: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
  ]);
  const current = (type: string) => history.find((c) => c.type === type)?.granted ?? false;
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.privacy.title")} sub={t("dashboard.privacy.sub")} />
      <div className="card">
        <ActionForm action={updateConsents} submit={t("dashboard.privacy.updateConsent")}>
          {Object.entries(CONSENT_TYPES).filter(([k]) => k !== "PRIVACY_POLICY" && k !== "TERMS").map(([k, text]) => (
            <label key={k} className="flex items-start gap-2 text-sm"><input type="checkbox" name={k} defaultChecked={current(k)} className="mt-1" /> {t.label("labels.consent", k, text)}</label>
          ))}
          <p className="text-xs text-charcoal-500">{t("dashboard.privacy.withdrawNote")}</p>
        </ActionForm>
      </div>
      <ClinicalConsents rows={history} t={t} intl={intl} />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <h2 className="section-title">{t("dashboard.privacy.downloadTitle")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("dashboard.privacy.downloadText")}</p>
          <a href="/api/me/export" className="btn-outline mt-4">{t("dashboard.privacy.downloadTitle")}</a>
        </div>
        <div className="card">
          <h2 className="section-title">{t("dashboard.privacy.correctionTitle")}</h2>
          <ActionForm action={requestCorrection} submit={t("dashboard.privacy.sendRequest")} resetOnSuccess>
            <Area label={t("dashboard.privacy.whatCorrect")} name="details" />
          </ActionForm>
        </div>
      </div>
      <div className="card" data-testid="delete-account">
        <h2 className="section-title">{t("dashboard.privacy.deleteTitle")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("dashboard.privacy.deleteText")}</p>
        <ActionForm action={requestDeletion} submit={t("dashboard.privacy.requestDeletion")}>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1" /> {t("dashboard.privacy.deleteConfirm")}</label>
        </ActionForm>
      </div>
      {files.length > 0 && (
        <div className="card">
          <h2 className="section-title">{t("dashboard.privacy.filesTitle")}</h2>
          <p className="mt-1 text-xs text-charcoal-500">{t("dashboard.privacy.filesText")}</p>
          <ul className="mt-2 space-y-1 text-sm">{files.map((f) => <li key={f.id}><a className="text-forest-700 underline" href={`/api/documents/${f.id}`} target="_blank" rel="noreferrer">{f.title}</a> <span className="text-xs text-charcoal-500">{fmtDateTime(f.createdAt, intl)}</span></li>)}</ul>
        </div>
      )}
      <div className="card">
        <h2 className="section-title">{t("dashboard.privacy.history")}</h2>
        <table className="table mt-2"><tbody>{history.map((c) => <tr key={c.id}><td>{fmtDateTime(c.createdAt, intl)}</td><td>{label(c.type)}</td><td>{c.granted ? t("dashboard.privacy.granted") : t("dashboard.privacy.withdrawn")}</td><td className="text-xs text-charcoal-500">{label(c.source)}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}
