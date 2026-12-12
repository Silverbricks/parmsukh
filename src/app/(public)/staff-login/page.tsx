import { StaffLoginForm } from "./form";

import Link from "next/link";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  return { title: (await getT())("auth.staff.title") };
}

export default async function StaffLogin({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string; invited?: string; reset?: string }> }) {
  const { next, verified, invited, reset } = await searchParams;
  const t = await getT();
  return (
    <div className="container-p max-w-md py-12">
      <div className="card">
        <h1 className="text-3xl font-semibold">{t("auth.staff.heading")}</h1>
        <p className="mt-1 text-sm text-charcoal-500">{t("auth.staff.intro")}</p>
        {verified && <p className="mt-3 rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{t("auth.staff.verified")}</p>}
        {(invited || reset) && <p className="mt-3 rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800" data-testid="link-done">{t(invited ? "practMgmt.link.invitedDone" : "practMgmt.link.resetDone")}</p>}
        <div className="mt-6"><StaffLoginForm next={next ?? ""} /></div>
      </div>
      <p className="mt-4 text-center text-sm"><Rich text={t("auth.staff.newPractitioner")} tags={{ link: (s) => <Link href="/practitioners/join" className="text-forest-700 underline">{s}</Link> }} /></p>
      {/* Development only: demo accounts list, English. */}
      {process.env.DEV_SHOW_OTP === "true" && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <b>Development demo accounts</b> (password <code>Parmsukh@123</code>):<br />
          dr.darshan@parmsukh.com – Practitioner<br />physio@parmsukh.com – Physiotherapist<br />admin@parmsukh.com – Clinic Admin<br />superadmin@parmsukh.com – Super Admin<br />
          reception@parmsukh.com · store@parmsukh.com · orders@parmsukh.com<br />
          Patient: aman.singh@example.com via /login (same password)
        </div>
      )}
    </div>
  );
}
