import { StaffLoginForm } from "./form";

import Link from "next/link";

export const metadata = { title: "Practitioner & Staff Login" };

export default async function StaffLogin({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string }> }) {
  const { next, verified } = await searchParams;
  return (
    <div className="container-p max-w-md py-12">
      <div className="card">
        <h1 className="text-3xl font-semibold">Practitioner &amp; staff login</h1>
        <p className="mt-1 text-sm text-charcoal-500">Practitioner portal, clinic admin and staff portals.</p>
        {verified && <p className="mt-3 rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">Your email address is confirmed. Sign in to complete your profile.</p>}
        <div className="mt-6"><StaffLoginForm next={next ?? ""} /></div>
      </div>
      <p className="mt-4 text-center text-sm">New practitioner or physiotherapist? <Link href="/practitioner-signup" className="text-forest-700 underline">Register here</Link></p>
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
