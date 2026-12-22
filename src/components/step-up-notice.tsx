import Link from "next/link";
import { STEP_UP_MINUTES, stepUpNeeded } from "@/lib/step-up";
import type { SessionPayload } from "@/lib/session";
import type { T } from "@/i18n/format";

/** On pages with high-risk actions: in email sign-in mode, a link to confirm it is you first (lib/step-up.ts). */
export async function StepUpNotice({ t, s, next }: { t: T; s: SessionPayload; next: string }) {
  if (!(await stepUpNeeded(s))) return null;
  return (
    <p className="rounded-lg border border-gold-300 bg-gold-50 p-3 text-sm text-charcoal-800" data-testid="step-up-notice">
      {t("admin.stepUp.notice", { minutes: STEP_UP_MINUTES })}{" "}
      <Link href={`/admin/verify?next=${encodeURIComponent(next)}`} className="font-medium text-forest-700 underline">{t("admin.stepUp.title")}</Link>
    </p>
  );
}
