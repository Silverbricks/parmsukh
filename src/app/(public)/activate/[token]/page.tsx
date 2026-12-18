import Link from "next/link";
import { getT } from "@/i18n/server";
import { db } from "@/lib/db";
import { findInvite } from "@/lib/invitations";
import { maskEmail } from "@/lib/email";
import { PrivacyPromise } from "@/components/privacy-note";
import { AcceptInviteForm } from "./form";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("users.link.patientTitle"), robots: { index: false } };
}

// P2: a staff-registered patient activates their online account. Opening the page never uses the link; only the form does.
// The page shows the first name and a masked email only (whoever holds the link already has the email).
export default async function ActivateAccount({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const found = await findInvite(token, "PATIENT");
  const inv = "inv" in found ? found.inv : null;
  const p = inv?.patientId ? await db.patient.findUnique({ where: { id: inv.patientId }, select: { firstName: true, userId: true } }) : null;
  const error = "error" in found ? found.error : !p || p.userId ? "alreadyActive" : null;
  return (
    <div className="container-p max-w-xl py-12">
      <div className="card space-y-4" data-testid="activate-page">
        <h1 className="text-2xl font-semibold">{t("users.link.patientTitle")}</h1>
        {error || !inv ? (
          <>
            <p className="text-sm text-charcoal-700" data-testid="invite-error">{t(`users.link.${error ?? "invalid"}`)}</p>
            <Link href="/login" className="btn-outline">{t("users.link.toLogin")}</Link>
          </>
        ) : (
          <>
            <p className="text-sm text-charcoal-700">{t("users.link.patientIntro", { name: p!.firstName, email: maskEmail(inv.email) })}</p>
            <AcceptInviteForm token={token} kind="PATIENT" />
            <PrivacyPromise compact />
          </>
        )}
      </div>
    </div>
  );
}
