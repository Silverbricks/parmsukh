import Link from "next/link";
import { getT } from "@/i18n/server";
import { findPractitionerLink } from "@/lib/practitioner-admin";
import { displayNameFor } from "@/lib/practitioner-rules";
import { InviteForm } from "./form";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("practMgmt.link.title"), robots: { index: false } };
}

// Opening the page never uses the link (email scanners open links too): only submitting the form does.
export default async function PractitionerInvite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const found = await findPractitionerLink(token);
  return (
    <div className="container-p max-w-xl py-12">
      <div className="card space-y-4" data-testid="practitioner-invite">
        {"error" in found ? (
          <>
            <h1 className="text-2xl font-semibold">{t("practMgmt.link.title")}</h1>
            <p className="text-sm text-charcoal-700">{t(`practMgmt.link.${found.error}`)}</p>
            <Link href="/staff-login" className="btn-outline">{t("practMgmt.link.toLogin")}</Link>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold">{t(found.inv.kind === "INVITE" ? "practMgmt.link.inviteHeading" : "practMgmt.link.resetHeading")}</h1>
            <p className="text-sm text-charcoal-700">{t(found.inv.kind === "INVITE" ? "practMgmt.link.inviteIntro" : "practMgmt.link.resetIntro", { name: displayNameFor(found.inv.doctor) || found.inv.doctor.user.name, email: found.inv.email })}</p>
            {found.inv.doctor.username && <p className="text-sm">{t("practMgmt.link.username")} <b className="font-mono">{found.inv.doctor.username}</b></p>}
            <InviteForm token={token} invite={found.inv.kind === "INVITE"} />
            {found.inv.kind === "INVITE" && <p className="text-xs text-charcoal-500">{t("practMgmt.link.notClinical")}</p>}
          </>
        )}
      </div>
    </div>
  );
}
