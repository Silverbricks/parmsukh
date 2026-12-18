import { getT } from "@/i18n/server";
import { ActionForm } from "@/components/action-form";
import { confirmNewsletterAction } from "@/app/actions/marketing";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("marketing.public.confirmTitle"), robots: { index: false } };
}

// P4: second step of the newsletter sign-up (double opt-in). The yes counts only when this button is pressed.
export default async function ConfirmNewsletter({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  return (
    <div className="container-p max-w-xl py-12">
      <div className="card space-y-4" data-testid="newsletter-confirm">
        <h1 className="text-2xl font-semibold">{t("marketing.public.confirmTitle")}</h1>
        <p className="text-sm text-charcoal-700">{t("marketing.public.confirmIntro")}</p>
        <ActionForm action={confirmNewsletterAction} submit={t("marketing.public.confirmButton")}>
          <input type="hidden" name="token" value={token} />
        </ActionForm>
      </div>
    </div>
  );
}
