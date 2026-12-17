import { notFound } from "next/navigation";
import { CATEGORIES, STORY_CONSENT_VERSION, storiesPublic } from "@/lib/stories";
import { healthDataReady } from "@/lib/secure-data";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { submitStory } from "@/app/actions/stories";
import { ActionForm } from "@/components/action-form";
import { PageHero } from "@/components/page-hero";
import { PrivacyPromise } from "@/components/privacy-note";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("stories.submit.title"), robots: { index: false, follow: false } };
}

const REQUIRED = ["condition", "treatment", "outcomes", "website", "articles"];
const OPTIONAL = ["social", "marketing", "photos", "videos", "documents"];

/**
 * Share your experience + the separate patient story consent (Master Development Command §4): eleven separate answers
 * (ten permissions and the attribution), the representative's authority, expiry, a typed e-signature and the statement
 * that refusing does not affect treatment. Nothing is published from here.
 */
export default async function SubmitStory() {
  if (!(await storiesPublic())) notFound();
  const [t, s] = await Promise.all([getT(), getSession()]);
  const staff = s && s.role !== "PATIENT";
  const user = s && !staff ? await db.user.findUnique({ where: { id: s.uid }, select: { name: true, email: true } }) : null;
  const yesNo = (k: string) => (
    <fieldset key={k} className="rounded-lg border border-ivory-200 p-3" data-testid={`q-${k}`}>
      <legend className="px-1 text-sm font-medium">{t(`stories.consent.q.${k}`)}</legend>
      <div className="mt-1 flex gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="radio" name={`c_${k}`} value="yes" required /> {t("stories.consent.yes")}</label>
        <label className="flex items-center gap-2"><input type="radio" name={`c_${k}`} value="no" required /> {t("stories.consent.no")}</label>
      </div>
    </fieldset>
  );
  return (
    <div className="container-p max-w-3xl py-8">
      <PageHero section="knowledge" trail={[{ name: t("stories.list.title"), href: "/health-stories" }]} title={t("stories.submit.title")} intro={t("stories.submit.intro")} />
      <div className="mt-6"><PrivacyPromise /></div>
      <p className="mt-4 rounded-lg border border-gold-300 bg-gold-100 p-3 text-sm">{t("stories.submit.warning")}</p>
      {!healthDataReady() || staff ? <p className="card mt-6" data-testid="story-unavailable">{t("stories.submit.notReady")}</p> : (
        <div className="card mt-6" data-testid="story-form">
          <ActionForm action={submitStory} submit={t("stories.submit.send")} pendingText={t("stories.submit.sending")} resetOnSuccess className="space-y-6">
            <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">{t("stories.submit.you")}</h2>
              <label className="block"><span className="label">{t("stories.submit.name")} *</span><input className="input" name="name" required maxLength={120} defaultValue={user?.name ?? ""} autoComplete="name" /></label>
              <label className="block"><span className="label">{t("stories.submit.email")} *</span><input className="input" type="email" name="email" required maxLength={200} defaultValue={user?.email ?? ""} autoComplete="email" /></label>
              <label className="block"><span className="label">{t("stories.submit.mobile")}</span><input className="input" name="mobile" maxLength={30} autoComplete="tel" /></label>
              <label className="block"><span className="label">{t("stories.submit.place")}</span><input className="input" name="place" maxLength={120} /><span className="mt-1 block text-xs text-charcoal-500">{t("stories.submit.placeHint")}</span></label>
            </section>
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">{t("stories.submit.story")}</h2>
              <label className="block"><span className="label">{t("stories.submit.category")}</span>
                <select className="input" name="category" defaultValue="EXPERIENCE">{CATEGORIES.map((c) => <option key={c} value={c}>{t(`stories.cat.${c}`)}</option>)}</select>
              </label>
              <label className="block"><span className="label">{t("stories.submit.concern")} *</span><input className="input" name="concern" required maxLength={3000} /></label>
              <label className="block"><span className="label">{t("stories.submit.symptoms")}</span><textarea className="textarea" name="symptoms" rows={4} maxLength={5000} /></label>
              <label className="block"><span className="label">{t("stories.submit.treatment")}</span><textarea className="textarea" name="treatment" rows={4} maxLength={5000} /></label>
              <label className="block"><span className="label">{t("stories.submit.outcome")}</span><textarea className="textarea" name="outcome" rows={3} maxLength={5000} /></label>
              <label className="block"><span className="label">{t("stories.submit.attachment")}</span><input className="input" type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" /><span className="mt-1 block text-xs text-charcoal-500">{t("stories.submit.attachmentHint")}</span></label>
            </section>
            <section className="space-y-3 rounded-xl border-2 border-forest-200 p-4" data-testid="story-consent-form">
              <h2 className="text-xl font-semibold">{t("stories.consent.title")}</h2>
              <p className="text-xs text-charcoal-500" data-testid="consent-version">{t("stories.consent.version", { version: STORY_CONSENT_VERSION })}</p>
              <p className="text-sm text-charcoal-700">{t("stories.consent.intro")}</p>
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="editorial" required className="mt-1" /> {t("stories.consent.editorial")}</label>
              <h3 className="font-semibold">{t("stories.consent.required")}</h3>
              {REQUIRED.map(yesNo)}
              <h3 className="font-semibold">{t("stories.consent.optional")}</h3>
              {OPTIONAL.map(yesNo)}
              <fieldset className="rounded-lg border border-ivory-200 p-3" data-testid="q-attribution">
                <legend className="px-1 text-sm font-medium">{t("stories.consent.attribution")}</legend>
                {["REAL", "ANONYMOUS", "FICTIONAL"].map((a) => <label key={a} className="mt-1 flex items-center gap-2 text-sm"><input type="radio" name="attribution" value={a} required /> {t(`stories.consent.attr.${a}`)}</label>)}
              </fieldset>
              <fieldset className="rounded-lg border border-ivory-200 p-3" data-testid="q-behalf">
                <legend className="px-1 text-sm font-medium">{t("stories.consent.onBehalf")}</legend>
                {["SELF", "PARENT_GUARDIAN", "AUTHORISED_REPRESENTATIVE"].map((a) => <label key={a} className="mt-1 flex items-center gap-2 text-sm"><input type="radio" name="onBehalf" value={a} required defaultChecked={a === "SELF"} /> {t(`stories.consent.behalf.${a}`)}</label>)}
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <label className="block"><span className="label">{t("stories.consent.behalfName")}</span><input className="input" name="behalfName" maxLength={120} /></label>
                  <label className="block"><span className="label">{t("stories.consent.relationship")}</span><input className="input" name="relationship" maxLength={80} /></label>
                </div>
                <p className="mt-1 text-xs text-charcoal-500">{t("stories.consent.behalfNote")}</p>
              </fieldset>
              <label className="block"><span className="label">{t("stories.consent.expiry")}</span>
                <select className="input" name="expiry" defaultValue="2">{["NONE", "1", "2", "5"].map((e) => <option key={e} value={e}>{t(`stories.consent.exp.${e}`)}</option>)}</select>
              </label>
              <p className="text-sm text-charcoal-700">{t("stories.consent.withdrawInfo")}</p>
              <label className="flex items-start gap-2 text-sm font-medium"><input type="checkbox" name="refusal" required className="mt-1" /> {t("stories.consent.refusal")}</label>
              <label className="block"><span className="label">{t("stories.consent.signature")} *</span><input className="input" name="signature" required maxLength={120} autoComplete="off" data-testid="signature" /><span className="mt-1 block text-xs text-charcoal-500">{t("stories.consent.signatureHint")}</span></label>
            </section>
          </ActionForm>
        </div>
      )}
    </div>
  );
}
