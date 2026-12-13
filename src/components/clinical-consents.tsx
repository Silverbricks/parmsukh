import { ActionForm } from "@/components/action-form";
import { Badge } from "@/components/ui";
import { setClinicalConsent } from "@/app/actions/clinical";
import { CLINICAL_CONSENTS, CONSENT_VERSIONS, consentState, type ConsentRow } from "@/lib/clinical-rules";
import { fmtDate } from "@/lib/format";
import type { T } from "@/i18n/format";

/** Patient's treatment and record-sharing consents: versioned, append-only, withdrawable at any time. */
export function ClinicalConsents({ rows, t, intl }: { rows: ConsentRow[]; t: T; intl: string }) {
  return (
    <div className="card space-y-4" data-testid="clinical-consents">
      <div>
        <h2 className="section-title">{t("clinical.consent.title")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("clinical.consent.sub")}</p>
      </div>
      {CLINICAL_CONSENTS.map((type) => {
        const c = consentState(rows, type);
        const status = c.current ? t("clinical.consent.granted", { date: fmtDate(c.at!, intl), version: c.version ?? "" })
          : c.granted ? t("clinical.consent.renew") : c.at ? t("clinical.consent.withdrawn", { date: fmtDate(c.at, intl) }) : t("clinical.consent.none");
        return (
          <div key={type} className="rounded-lg border border-ivory-200 p-4" data-testid={`consent-${type}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-medium">{t(`clinical.consent.${type}.title`)}</h3>
              <Badge s={c.current ? "ACTIVE" : "GUEST"} text={status} />
            </div>
            <p className="mt-2 text-sm text-charcoal-700">{t(`clinical.consent.${type}.text`)} <span className="text-xs text-charcoal-500">({CONSENT_VERSIONS[type]})</span></p>
            {c.current ? (
              <ActionForm action={setClinicalConsent} submit={t("clinical.consent.withdraw")} submitClass="btn-outline" className="mt-3 space-y-2">
                <input type="hidden" name="type" value={type} /><input type="hidden" name="decision" value="withdraw" />
                <p className="text-xs text-charcoal-500">{t("clinical.consent.withdrawNote")}</p>
              </ActionForm>
            ) : (
              <ActionForm action={setClinicalConsent} submit={t("clinical.consent.grant")} className="mt-3 space-y-2">
                <input type="hidden" name="type" value={type} /><input type="hidden" name="decision" value="grant" />
                <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required className="mt-1" /> {t("clinical.consent.confirm")}</label>
              </ActionForm>
            )}
          </div>
        );
      })}
    </div>
  );
}
