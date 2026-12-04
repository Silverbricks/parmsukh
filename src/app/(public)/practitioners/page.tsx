import Link from "next/link";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";
import { SYSTEMS, SYSTEM_LABELS } from "@/lib/constants";
import { BOOKABLE_PRACTITIONER, PRACTICE_TYPES } from "@/lib/practitioners";

export const dynamic = "force-dynamic";
export const metadata = { title: "Find a practitioner" };

/** Only verified, approved, active practitioners are listed. */
export default async function Practitioners({ searchParams }: { searchParams: Promise<{ type?: string; system?: string }> }) {
  const sp = await searchParams;
  const type = sp.type === "PHYSIOTHERAPY" || sp.type === "NATURAL" ? sp.type : undefined;
  const system = sp.system && sp.system in SYSTEMS ? sp.system : undefined;
  const all = await db.doctor.findMany({ where: { ...BOOKABLE_PRACTITIONER, ...(type ? { practiceType: type } : {}) }, include: { user: true, locations: { where: { active: true } } }, orderBy: { createdAt: "asc" } });
  const doctors = system ? all.filter((d) => d.systems.split(",").includes(system)) : all;
  const tab = (label: string, href: string, on: boolean) => <Link href={href} className={on ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{label}</Link>;
  return (
    <div className="container-p py-12">
      <h1 className="text-4xl font-semibold">{type === "PHYSIOTHERAPY" ? "Physiotherapists" : "Find a practitioner"}</h1>
      <p className="mt-1 max-w-3xl text-sm text-charcoal-500">Every practitioner listed here has had their qualifications and professional registration checked by PARMSUKH. Booking is for appointments only; PARMSUKH does not diagnose or give treatment advice.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tab("All", "/practitioners", !type && !system)}
        {tab("Natural healthcare", "/practitioners?type=NATURAL", type === "NATURAL" && !system)}
        {tab("Physiotherapy", "/practitioners?type=PHYSIOTHERAPY", type === "PHYSIOTHERAPY")}
        {(["HOMOEOPATHY", "AYURVEDA", "HERBAL", "WELLNESS"] as const).map((k) => tab(SYSTEMS[k], `/practitioners?system=${k}`, system === k))}
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2" data-testid="practitioner-list">
        {doctors.map((d) => (
          <div key={d.id} className="card">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest-100 font-serif text-2xl text-forest-800">
                {d.user.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 3)}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-semibold">{d.user.name}</h2>
                <div className="text-sm text-charcoal-500">{PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES]} · {d.systems.split(",").map((s) => SYSTEM_LABELS[s] ?? s).join(" · ")}</div>
                <div className="mt-1 text-xs text-charcoal-500">{d.qualifications} · Languages: {d.languages}</div>
                {d.locations.length > 0 && <div className="mt-1 text-xs text-charcoal-500">{[...new Set(d.locations.map((l) => l.city))].join(", ")}</div>}
                <span className="badge mt-2 bg-forest-100 text-forest-800">Credentials verified</span>
              </div>
            </div>
            <p className="mt-4 line-clamp-3 text-sm text-charcoal-700">{d.bio}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm">Fee <b>{inr(d.fee)}</b>{d.followUpFee ? <> · Follow-up {inr(d.followUpFee)}</> : null}</span>
              <div className="flex gap-2">
                <Link href={`/practitioners/${d.slug}`} className="btn-outline btn-sm">Profile</Link>
                <Link href={`/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : system ? `&system=${system}` : ""}`} className="btn-primary btn-sm">Book</Link>
              </div>
            </div>
          </div>
        ))}
        {!doctors.length && <p className="text-sm text-charcoal-500">No verified practitioners are taking bookings in this category yet.</p>}
      </div>
      <p className="mt-10 text-sm">Are you a practitioner or physiotherapist? <Link href="/practitioner-signup" className="text-forest-700 underline">Register to offer appointments</Link>.</p>
    </div>
  );
}
