import Link from "next/link";
import { getT } from "@/i18n/server";
import { findInvite } from "@/lib/invitations";
import { ROLE_LABELS } from "@/lib/rbac";
import type { Role } from "@/lib/session";
import { AcceptInviteForm } from "../../activate/[token]/form";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("users.link.staffTitle"), robots: { index: false } };
}

// P2: a new staff member accepts their invitation and sets a password. The account stays off until then.
export default async function StaffInvite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const found = await findInvite(token, "STAFF");
  return (
    <div className="container-p max-w-xl py-12">
      <div className="card space-y-4" data-testid="staff-invite-page">
        <h1 className="text-2xl font-semibold">{t("users.link.staffTitle")}</h1>
        {"error" in found ? (
          <>
            <p className="text-sm text-charcoal-700" data-testid="invite-error">{t(`users.link.${found.error}`)}</p>
            <Link href="/staff-login" className="btn-outline">{t("users.link.toStaffLogin")}</Link>
          </>
        ) : (
          <>
            <p className="text-sm text-charcoal-700">{t("users.link.staffIntro", { email: found.inv.email, role: t.label("admin.role", found.inv.role ?? "", ROLE_LABELS[found.inv.role as Role] ?? "") })}</p>
            <AcceptInviteForm token={token} kind="STAFF" />
            <p className="text-xs text-charcoal-500">{t("users.link.staffMfa")}</p>
          </>
        )}
      </div>
    </div>
  );
}
