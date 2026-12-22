import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader } from "@/components/ui";
import { confirmStepUp, sendStepUpCode } from "@/app/actions/step-up";
import { STEP_UP_MINUTES, hasFreshStepUp, stepUpEnforced, stepUpNext } from "@/lib/step-up";
import { getT } from "@/i18n/server";

/** Confirm it is you: a code emailed to your own work address, before a high-risk admin action (lib/step-up.ts). */
export default async function VerifyItsYou({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const s = await requirePermission("admin:access");
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const next = stepUpNext(sp.next);
  const enforced = stepUpEnforced();
  const fresh = enforced && (await hasFreshStepUp(s));
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <PageHeader title={t("admin.stepUp.title")} sub={t("admin.stepUp.sub", { minutes: STEP_UP_MINUTES })} />
      {!enforced ? <p className="card text-sm" data-testid="step-up-not-needed">{t("admin.stepUp.notNeeded")}</p>
        : fresh ? <p className="card text-sm" data-testid="step-up-fresh">{t("admin.stepUp.fresh")} <Link href={next} className="text-forest-700 underline">{t("admin.stepUp.back")}</Link></p>
        : (
          <div className="card space-y-4" data-testid="step-up">
            <ActionForm action={sendStepUpCode} submit={t("admin.stepUp.send")} submitClass="btn-outline"><span /></ActionForm>
            <ActionForm action={confirmStepUp} submit={t("admin.stepUp.confirm")}>
              <input type="hidden" name="next" value={next} />
              <Field label={t("admin.stepUp.code")} name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
            </ActionForm>
          </div>
        )}
    </div>
  );
}
