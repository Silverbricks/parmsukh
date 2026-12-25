import { StaffLoginForm } from "./form";
import Link from "next/link";
import { AuthForm, AuthLayout } from "@/components/auth/auth-layout";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  return { title: (await getT())("auth.staff.title") };
}

export default async function StaffLogin({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string; invited?: string; reset?: string }> }) {
  const { next, verified, invited, reset } = await searchParams;
  const t = await getT();
  return (
    <AuthLayout variant="professional" portal="staff">
      <AuthForm title={t("auth.ui.staff.heading")} intro={t("auth.ui.staff.intro")} testid="staff-login-page"
        notice={verified ? t("auth.staff.verified") : undefined}>
        {(invited || reset) && <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800" data-testid="link-done">{t(invited ? "practMgmt.link.invitedDone" : "practMgmt.link.resetDone")}</p>}
        <StaffLoginForm next={next ?? ""} />
        <div className="space-y-3 rounded-xl border border-forest-100 bg-forest-50 p-5" data-testid="staff-join">
          <p className="font-semibold text-forest-800">{t("auth.ui.staff.joinTitle")}</p>
          <p className="text-sm text-charcoal-600">{t("auth.ui.staff.joinText")}</p>
          <Link href="/practitioners/join" className="btn-outline inline-flex min-h-11 items-center">{t("auth.ui.staff.join")}</Link>
          <p className="border-t border-forest-100 pt-3 text-sm text-charcoal-600" data-testid="no-staff-signup">{t("auth.ui.staff.invited")}</p>
        </div>
        <p className="text-sm text-charcoal-600"><Rich text={t("auth.ui.staff.trouble")} tags={{ link: (s) => <Link href="/contact" className="text-forest-700 underline">{s}</Link> }} /></p>
      </AuthForm>
      {/* Development only: demo accounts list, English. */}
      {process.env.DEV_SHOW_OTP === "true" && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <b>Development demo accounts</b> (password <code>Parmsukh@123</code>):<br />
          dr.darshan@parmsukh.com – Practitioner<br />physio@parmsukh.com – Physiotherapist<br />admin@parmsukh.com – Clinic Admin<br />superadmin@parmsukh.com – Super Admin<br />
          reception@parmsukh.com · store@parmsukh.com · orders@parmsukh.com<br />
          Patient: aman.singh@example.com via /login (same password)
        </div>
      )}
    </AuthLayout>
  );
}
