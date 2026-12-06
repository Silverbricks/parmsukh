import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";
import { isBookable, PRACTICE_TYPES } from "@/lib/practitioners";

export const dynamic = "force-dynamic";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await db.doctor.findUnique({ where: { slug: (await params).slug }, include: { user: { select: { name: true } } } });
  if (!d || !isBookable(d)) return { title: "Not found" };
  return { title: d.user.name, description: `${d.user.name} – ${d.qualifications}. ${d.bio}`.slice(0, 155), alternates: { canonical: `/practitioners/${d.slug}` } };
}

export default async function PractitionerProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await db.doctor.findUnique({ where: { slug }, include: { user: true, locations: { where: { active: true } }, availability: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] } } });
  // Unverified, suspended and inactive practitioners have no public profile.
  if (!d || !isBookable(d)) notFound();
  const modes = [d.inPersonAvailable && MODES.IN_PERSON, d.onlineAvailable && MODES.ONLINE, d.phoneAvailable && MODES.PHONE].filter(Boolean);
  return (
    <div className="container-p grid gap-8 py-12 md:grid-cols-3">
      <div className="md:col-span-2">
        <h1 className="text-4xl font-semibold">{d.user.name}</h1>
        <p className="mt-1 text-charcoal-500">{PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES]} · {d.systems.split(",").map((s) => SYSTEM_LABELS[s] ?? s).join(" · ")}</p>
        <p className="mt-6 whitespace-pre-line text-charcoal-700">{d.bio}</p>
        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2" data-testid="credentials">
          <div><dt className="text-charcoal-500">Qualifications</dt><dd>{d.qualifications}</dd></div>
          <div><dt className="text-charcoal-500">Registration (verified by PARMSUKH)</dt><dd>{d.registrationNo} ({d.registrationBody})</dd></div>
          {d.specialisations && <div><dt className="text-charcoal-500">Areas of interest</dt><dd>{d.specialisations.split(",").join(", ")}</dd></div>}
          <div><dt className="text-charcoal-500">Experience</dt><dd>{d.experienceYears} years</dd></div>
          <div><dt className="text-charcoal-500">Languages</dt><dd>{d.languages}</dd></div>
          <div><dt className="text-charcoal-500">Appointment types</dt><dd>{modes.join(", ")}</dd></div>
        </dl>
        {d.locations.length > 0 && (
          <div className="mt-6"><h2 className="section-title">Clinic locations</h2>
            <ul className="mt-2 space-y-1 text-sm">{d.locations.map((l) => <li key={l.id}><b>{l.name}</b> – {l.address}, {l.city} {l.pinCode}</li>)}</ul></div>
        )}
        {d.practiceType === "PHYSIOTHERAPY" && <p className="mt-6 text-xs text-charcoal-500">PARMSUKH arranges physiotherapy appointments only. Assessment and any treatment are agreed between you and the physiotherapist at the appointment.</p>}
      </div>
      <aside className="card h-fit">
        <div className="text-sm text-charcoal-500">Appointment fee</div>
        <div className="font-serif text-3xl font-semibold text-forest-800">{inr(d.fee)}</div>
        {d.followUpFee > 0 && <div className="text-sm">Follow-up: {inr(d.followUpFee)}</div>}
        <div className="mt-4 text-sm font-medium">Usual hours</div>
        <ul className="mt-1 space-y-0.5 text-sm text-charcoal-700">
          {d.availability.map((a) => <li key={a.id}>{DAYS[a.weekday]}: {a.startTime}–{a.endTime}</li>)}
        </ul>
        <Link href={`/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : ""}`} className="btn-primary mt-5 w-full">Book with {d.user.name.split(" ").slice(0, 2).join(" ")}</Link>
      </aside>
    </div>
  );
}
