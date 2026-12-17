import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, PageHeader } from "@/components/ui";
import { updateConsents } from "@/app/actions/patient";
import { requestCorrectionCase, requestDeletionCase } from "@/app/actions/privacy";
import { withdrawMyConsent } from "@/app/actions/stories";
import Link from "next/link";
import { CONSENT_TYPES } from "@/lib/constants";
import { fmtDateTime, label } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { ClinicalConsents } from "@/components/clinical-consents";

export default async function PrivacyConsent() {
  const { patient, session } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [history, files, cases, storyConsents] = await Promise.all([
    db.consent.findMany({ where: { patientId: patient.id }, orderBy: { createdAt: "desc" } }),
    db.patientDocument.findMany({ where: { patientId: patient.id }, select: { id: true, title: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    db.privacyCase.findMany({ where: { userId: session.uid }, select: { ref: true, kind: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    db.storyConsent.findMany({ where: { userId: session.uid }, select: { id: true, ref: true, status: true, createdAt: true, receiptToken: true }, orderBy: { createdAt: "desc" } }),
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
          <ActionForm action={requestCorrectionCase} submit={t("dashboard.privacy.sendRequest")} resetOnSuccess>
            <Area label={t("dashboard.privacy.whatCorrect")} name="details" />
          </ActionForm>
        </div>
      </div>
      <div className="card" data-testid="delete-account">
        <h2 className="section-title">{t("dashboard.privacy.deleteTitle")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("dashboard.privacy.deleteText")}</p>
        <ActionForm action={requestDeletionCase} submit={t("dashboard.privacy.requestDeletion")}>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1" /> {t("dashboard.privacy.deleteConfirm")}</label>
        </ActionForm>
      </div>
      <div className="card" data-testid="my-privacy-cases">
        <h2 className="section-title">{t("privacy.case.mine")}</h2>
        {cases.length ? (
          <ul className="mt-2 divide-y divide-ivory-100 text-sm">{cases.map((c) => <li key={c.ref} className="flex flex-wrap justify-between gap-2 py-2"><Link href={`/privacy/case?ref=${c.ref}`} className="text-forest-700 underline">{c.ref}</Link><span>{t(`privacy.request.k.${c.kind}`)}</span><span>{t(`privacy.case.st.${c.status}`)}</span><span className="text-xs text-charcoal-500">{fmtDateTime(c.createdAt, intl)}</span></li>)}</ul>
        ) : <p className="mt-1 text-sm text-charcoal-600">{t("privacy.case.mineNone")}</p>}
        <Link href="/privacy#request" className="btn-outline btn-sm mt-3">{t("privacy.request.title")}</Link>
      </div>
      <div className="card" data-testid="my-story-consents">
        <h2 className="section-title">{t("stories.account.title")}</h2>
        {storyConsents.length ? (
          <ul className="mt-2 divide-y divide-ivory-100 text-sm">{storyConsents.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>{c.ref} · {t(`stories.consent.st.${c.status}`)} · <span className="text-xs text-charcoal-500">{fmtDateTime(c.createdAt, intl)}</span></span>
              <span className="flex items-center gap-2">
                <a href={`/health-stories/consent?r=${c.receiptToken}`} className="text-forest-700 underline">{t("stories.account.view")}</a>
                {c.status !== "WITHDRAWN" && <ActionForm action={withdrawMyConsent} submit={t("stories.account.withdraw")} submitClass="btn-outline btn-sm" className="flex items-center gap-2"><input type="hidden" name="id" value={c.id} /></ActionForm>}
              </span>
            </li>))}</ul>
        ) : <p className="mt-1 text-sm text-charcoal-600">{t("stories.account.none")}</p>}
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
