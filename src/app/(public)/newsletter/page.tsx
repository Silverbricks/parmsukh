import Link from "next/link";
import { getT } from "@/i18n/server";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/ui";
import { newsletterSignup } from "@/app/actions/marketing";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("marketing.public.nlTitle"), description: t("marketing.public.nlIntro") };
}

// P4: newsletter sign-up. Optional, unticked by default, confirmed by email before anything is sent (double opt-in).
export default async function Newsletter() {
  const t = await getT();
  return (
    <div className="container-p max-w-xl py-12">
      <div className="card space-y-4" data-testid="newsletter">
        <h1 className="text-2xl font-semibold">{t("marketing.public.nlTitle")}</h1>
        <p className="text-sm text-charcoal-700">{t("marketing.public.nlIntro")}</p>
        <ActionForm action={newsletterSignup} submit={t("marketing.public.nlButton")} resetOnSuccess>
          <Field label={t("marketing.public.name")} name="name" maxLength={80} autoComplete="given-name" />
          <Field label={t("marketing.public.emailLabel")} name="email" type="email" required autoComplete="email" />
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="agree" required className="mt-1" /> <span>{t("marketing.public.agreeText")}</span></label>
          <p className="text-xs text-charcoal-600">{t("marketing.public.nlNote")} <Link href="/privacy/policy" className="underline">{t("marketing.public.privacyLink")}</Link></p>
        </ActionForm>
      </div>
    </div>
  );
}
