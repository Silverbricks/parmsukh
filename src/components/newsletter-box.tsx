import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/ui";
import { newsletterSignup } from "@/app/actions/marketing";
import type { T } from "@/i18n/format";

/** The newsletter sign-up fields (name, email, consent): the same on /newsletter and in the article box. Double opt-in. */
export function NewsletterFields({ t }: { t: T }) {
  return (
    <>
      <Field label={t("marketing.public.name")} name="name" maxLength={80} autoComplete="given-name" />
      <Field label={t("marketing.public.emailLabel")} name="email" type="email" required autoComplete="email" />
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="agree" required className="mt-1" /> <span>{t("marketing.public.agreeText")}</span></label>
      <p className="text-xs text-charcoal-600">{t("marketing.public.nlNote")} <Link href="/privacy/policy" className="underline">{t("marketing.public.privacyLink")}</Link></p>
    </>
  );
}

/** Growth Centre phase 4: a compact sign-up box at the end of articles, shown when switched on in Site settings. */
export function NewsletterBox({ t }: { t: T }) {
  return (
    <section className="no-print mt-8 rounded-xl border border-ivory-200 bg-ivory-50 p-5" data-testid="article-newsletter" aria-labelledby="article-newsletter-title">
      <h2 id="article-newsletter-title" className="text-lg font-semibold">{t("marketing.public.nlTitle")}</h2>
      <p className="mt-1 text-sm text-charcoal-700">{t("marketing.public.nlIntro")}</p>
      <ActionForm action={newsletterSignup} submit={t("marketing.public.nlButton")} resetOnSuccess className="mt-3 space-y-3">
        <NewsletterFields t={t} />
      </ActionForm>
    </section>
  );
}
