import { getT } from "@/i18n/server";
import { ActionForm } from "@/components/action-form";
import { NewsletterFields } from "@/components/newsletter-box";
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
          <NewsletterFields t={t} />
        </ActionForm>
      </div>
    </div>
  );
}
