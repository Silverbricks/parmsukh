import Link from "next/link";
import { Download, EyeOff, KeyRound, Lock, Mail, ShieldCheck, SlidersHorizontal, UserCheck, type LucideIcon } from "lucide-react";
import { CLINIC } from "@/lib/constants";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { POLICY_VERSIONS } from "@/lib/registry-rules";
import { CASE_KINDS } from "@/lib/privacy-cases";
import { submitPrivacyRequest } from "@/app/actions/privacy";
import { ActionForm } from "@/components/action-form";
import { PrivacyPromise } from "@/components/privacy-note";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("legal.centre.metaTitle"), description: t("legal.centre.metaDescription") };
}

// Every statement on this page describes how the site works today. Change it when the system changes.
// Each entry is [icon, key]: the text is legal.centre.<key>Title and legal.centre.<key>.
const SAFEGUARDS: [LucideIcon, string][] = [[Lock, "secure"], [UserCheck, "need"], [EyeOff, "public"], [ShieldCheck, "trackers"]];

export default async function PrivacyCentre() {
  const t = await getT();
  const c = (k: string) => t(`legal.centre.${k}`);
  const link = (href: string) => function RichLink(s: string) { return <Link href={href} className="underline">{s}</Link>; };
  return (
    <div className="container-p max-w-4xl py-12">
      <div className="flex items-center gap-3 text-forest-700"><ShieldCheck size={36} aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">{c("eyebrow")}</span></div>
      <h1 className="mt-2 text-4xl font-semibold">{c("title")}</h1>
      <p className="mt-3 max-w-3xl text-charcoal-700"><Rich text={c("intro")} tags={{ link: link("/privacy/policy") }} /></p>
      <p className="mt-2 text-xs text-charcoal-500" data-testid="policy-version">{t("privacy.version", { version: POLICY_VERSIONS.privacy, date: POLICY_VERSIONS.privacy })}</p>
      <div className="mt-6" id="promise"><PrivacyPromise /></div>

      <h2 className="mt-10 text-2xl font-semibold">{c("guestTitle")}</h2>
      <p className="mt-2 text-charcoal-700">{c("guest")}</p>

      <h2 className="mt-10 text-2xl font-semibold">{c("protectTitle")}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2" data-testid="safeguards">
        {SAFEGUARDS.map(([I, k]) => (
          <div key={k} className="card">
            <div className="flex items-center gap-2 font-semibold text-forest-800"><I size={22} aria-hidden="true" className="text-forest-600" />{c(`${k}Title`)}</div>
            <p className="mt-2 text-sm text-charcoal-700">{c(k)}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-2xl font-semibold">{c("privateTitle")}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-charcoal-700">
        <li><Rich text={c("private1")} tags={{ link: link("/ask-parmsukh") }} /></li>
        <li>{c("private2")}</li>
        <li>{c("private3")}</li>
        <li>{c("private4")}</li>
      </ul>

      <h2 className="mt-10 text-2xl font-semibold">{c("controlTitle")}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="card"><div className="flex items-center gap-2 font-semibold text-forest-800"><SlidersHorizontal size={20} aria-hidden="true" />{c("consentTitle")}</div><p className="mt-2 text-sm text-charcoal-700">{c("consent")}</p></div>
        <div className="card"><div className="flex items-center gap-2 font-semibold text-forest-800"><Download size={20} aria-hidden="true" />{c("accessTitle")}</div><p className="mt-2 text-sm text-charcoal-700">{c("access")}</p></div>
        <div className="card"><div className="flex items-center gap-2 font-semibold text-forest-800"><KeyRound size={20} aria-hidden="true" />{c("deleteTitle")}</div><p className="mt-2 text-sm text-charcoal-700">{c("delete")}</p></div>
      </div>
      <Link href="/account/privacy" className="btn-primary mt-4">{c("openSettings")}</Link>
      <p className="mt-2 text-xs text-charcoal-500">{c("signInFirst")}</p>

      <h2 className="mt-10 text-2xl font-semibold">{c("limitsTitle")}</h2>
      <p className="mt-2 text-charcoal-700">{c("limits")}</p>

      <section className="card mt-10" id="request" data-testid="privacy-request">
        <h2 className="text-2xl font-semibold">{t("privacy.request.title")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("privacy.request.intro")}</p>
        <ActionForm action={submitPrivacyRequest} submit={t("privacy.request.send")} resetOnSuccess className="mt-4 space-y-3" encType="multipart/form-data">
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <label className="block"><span className="label">{t("privacy.request.kind")}</span>
            <select className="input" name="kind" required defaultValue="">
              <option value="" disabled>—</option>
              {CASE_KINDS.map((k) => <option key={k} value={k}>{t(`privacy.request.k.${k}`)}</option>)}
            </select>
          </label>
          <label className="block"><span className="label">{t("privacy.request.name")}</span><input className="input" name="name" required maxLength={120} autoComplete="name" /></label>
          <label className="block"><span className="label">{t("privacy.request.email")}</span><input className="input" type="email" name="email" required maxLength={200} autoComplete="email" /></label>
          <label className="block"><span className="label">{t("privacy.request.details")}</span><textarea className="textarea" name="details" rows={4} required maxLength={5000} /><span className="mt-1 block text-xs text-charcoal-500">{t("privacy.request.detailsHint")}</span></label>
          <label className="block"><span className="label">{t("privacy.request.attachment")}</span><input className="input" type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png,.webp" /></label>
          <p className="text-xs text-charcoal-500">{t("privacy.request.deletionNote")}</p>
        </ActionForm>
      </section>

      <div className="card mt-10 flex flex-wrap items-center justify-between gap-4">
        <div><div className="font-semibold">{c("questions")}</div><p className="text-sm text-charcoal-600">{c("questionsText")}</p></div>
        <a href={`mailto:${CLINIC.email}?subject=Privacy`} className="btn-outline"><Mail size={18} aria-hidden="true" />{CLINIC.email}</a>
      </div>
    </div>
  );
}
