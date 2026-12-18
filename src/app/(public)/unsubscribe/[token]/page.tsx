import { getT } from "@/i18n/server";
import { ActionForm } from "@/components/action-form";
import { readUnsubscribeToken } from "@/lib/marketing";
import { unsubscribeAction } from "@/app/actions/marketing";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("marketing.public.unsubTitle"), robots: { index: false } };
}

// P4: unsubscribe from PARMSUKH marketing emails. Opening the page changes nothing; the button does (no sign-in needed).
// Account and service emails (orders, appointments, security) are not affected.
export default async function Unsubscribe({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const ok = !!readUnsubscribeToken(token);
  return (
    <div className="container-p max-w-xl py-12">
      <div className="card space-y-4" data-testid="unsubscribe-page">
        <h1 className="text-2xl font-semibold">{t("marketing.public.unsubTitle")}</h1>
        {ok ? (
          <>
            <p className="text-sm text-charcoal-700">{t("marketing.public.unsubIntro")}</p>
            <ActionForm action={unsubscribeAction} submit={t("marketing.public.unsubButton")}>
              <input type="hidden" name="token" value={token} />
            </ActionForm>
            <p className="text-xs text-charcoal-600">{t("marketing.public.unsubNote")}</p>
          </>
        ) : <p className="text-sm text-charcoal-700" data-testid="unsubscribe-error">{t("marketing.public.badLink")}</p>}
      </div>
    </div>
  );
}
