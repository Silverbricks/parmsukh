import { db } from "@/lib/db";
import { fmtDateTime } from "@/lib/format";
import { confirmConsentEmail, resendConsentLink, withdrawByLink } from "@/app/actions/stories";
import { ActionForm } from "@/components/action-form";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("stories.consent.receiptTitle"), robots: { index: false, follow: false } };
}
type P = { searchParams: Promise<{ r?: string }> };

const ANSWERS = ["condition", "treatment", "outcomes", "website", "articles", "social", "marketing", "photos", "videos", "documents"] as const;

/**
 * The patient's own consent, reached by the secret link in their email (no account needed). They can confirm their
 * email, download the receipt and withdraw at any time. Always available, even while Health Stories are hidden, so a
 * withdrawal is never blocked. Shows no health details.
 */
export default async function StoryConsentPage({ searchParams }: P) {
  const [t, { r }, locale] = await Promise.all([getT(), searchParams, getLocale()]);
  const c = r && /^[a-f0-9]{48}$/.test(r) ? await db.storyConsent.findUnique({ where: { receiptToken: r } }) : null;
  const intl = LOCALES[locale].intl;
  return (
    <div className="container-p max-w-2xl py-10">
      <h1 className="text-3xl font-semibold">{t("stories.consent.receiptTitle")}</h1>
      {r && !c && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" data-testid="consent-bad-link">{t("stories.consent.badLink")}</p>}
      {c && (
        <section className="card mt-6 space-y-3" data-testid="consent-receipt">
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-charcoal-500">{t("stories.consent.ref")}</dt><dd data-testid="consent-ref">{c.ref}</dd>
            <dt className="text-charcoal-500">{t("stories.consent.signedOn")}</dt><dd>{fmtDateTime(c.createdAt, intl)}</dd>
            <dt className="text-charcoal-500">{t("stories.consent.status")}</dt><dd data-testid="consent-status">{t(`stories.consent.st.${c.status}`)}</dd>
            <dt className="text-charcoal-500">{t("stories.consent.method")}</dt><dd>{t(`stories.consent.m.${c.method}`)}</dd>
          </dl>
          <p className="text-xs text-charcoal-500">{t("stories.consent.version", { version: c.formVersion })}</p>
          <ul className="divide-y divide-ivory-100 text-sm">
            {ANSWERS.map((k) => <li key={k} className="flex justify-between gap-4 py-1.5"><span>{t(`stories.consent.q.${k}`)}</span><b data-testid={`answer-${k}`}>{c[k] ? t("stories.consent.yes") : t("stories.consent.no")}</b></li>)}
            <li className="flex justify-between gap-4 py-1.5"><span>{t("stories.consent.attribution")}</span><b>{t(`stories.consent.attr.${c.attribution}`)}</b></li>
            <li className="flex justify-between gap-4 py-1.5"><span>{t("stories.consent.expiry")}</span><b>{c.expiresAt ? fmtDateTime(c.expiresAt, intl) : t("stories.consent.exp.NONE")}</b></li>
          </ul>
          <p className="text-sm text-charcoal-700">{t("stories.consent.refusal")}</p>
          <div className="flex flex-wrap gap-3">
            <a href={`/api/stories/consent-receipt?r=${c.receiptToken}`} className="btn-outline btn-sm" data-testid="consent-download">{t("stories.consent.download")}</a>
            {c.emailConfirmedAt && <p className="text-sm text-forest-800" data-testid="consent-email-confirmed">{t("stories.consent.confirmed")}</p>}
            {!c.emailConfirmedAt && c.method === "E_SIGNATURE" && (
              <div data-testid="consent-confirm"><ActionForm action={confirmConsentEmail} submit={t("stories.consent.confirmEmail")} submitClass="btn-primary btn-sm" className="space-y-2"><input type="hidden" name="r" value={c.receiptToken} /></ActionForm></div>
            )}
          </div>
          {c.status !== "WITHDRAWN" ? (
            <div className="mt-4 rounded-xl border border-red-200 p-4" data-testid="consent-withdraw">
              <h2 className="text-lg font-semibold">{t("stories.consent.withdrawTitle")}</h2>
              <p className="mt-1 text-sm text-charcoal-700">{t("stories.consent.withdrawInfo")}</p>
              <ActionForm action={withdrawByLink} submit={t("stories.consent.withdrawBtn")} submitClass="btn-outline border-red-300 text-red-800" className="mt-3 space-y-3">
                <input type="hidden" name="r" value={c.receiptToken} />
                <label className="block"><span className="label">{t("stories.consent.withdrawReason")}</span><input className="input" name="reason" maxLength={200} /></label>
              </ActionForm>
            </div>
          ) : <p className="rounded-lg bg-ivory-100 p-3 text-sm" data-testid="consent-withdrawn">{t("stories.consent.withdrawn")}</p>}
        </section>
      )}
      {!c && (
        <section className="card mt-6" data-testid="consent-lost">
          <h2 className="text-lg font-semibold">{t("stories.consent.lostTitle")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("stories.consent.lostIntro")}</p>
          <ActionForm action={resendConsentLink} submit={t("stories.consent.lostSend")} className="mt-3 space-y-3">
            <label className="block"><span className="label">{t("stories.consent.lostRef")}</span><input className="input" name="ref" required maxLength={12} /></label>
            <label className="block"><span className="label">{t("stories.submit.email")}</span><input className="input" type="email" name="email" required maxLength={200} /></label>
          </ActionForm>
        </section>
      )}
    </div>
  );
}
