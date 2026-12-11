import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";
import { isBookable, PRACTICE_TYPES } from "@/lib/practitioners";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { languageNames } from "@/i18n/format";
import { EnglishOnlyNote } from "@/components/english-only";

export const dynamic = "force-dynamic";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await db.doctor.findUnique({ where: { slug: (await params).slug }, include: { user: { select: { name: true } } } });
  if (!d || !isBookable(d)) return { title: (await getT())("practitioners.notFound") };
  return { title: d.user.name, description: `${d.user.name} – ${d.qualifications}. ${d.bio}`.slice(0, 155), alternates: { canonical: `/practitioners/${d.slug}` } };
}

export default async function PractitionerProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await db.doctor.findUnique({ where: { slug }, include: { user: true, locations: { where: { active: true } }, availability: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] } } });
  // Unverified, suspended and inactive practitioners have no public profile.
  if (!d || !isBookable(d)) notFound();
  const t = await getT();
  const locale = await getLocale();
  const modes = ([d.inPersonAvailable && "IN_PERSON", d.onlineAvailable && "ONLINE", d.phoneAvailable && "PHONE"].filter(Boolean) as (keyof typeof MODES)[]).map((m) => t.label("labels.mode", m, MODES[m]));
  return (
    <div className="container-p grid gap-8 py-12 md:grid-cols-3">
      <div className="md:col-span-2">
        <EnglishOnlyNote />
        <h1 className="text-4xl font-semibold">{d.user.name}</h1>
        <p className="mt-1 text-charcoal-500">{t.label("labels.practiceType", d.practiceType, PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES])} · {d.systems.split(",").map((s) => t.label("labels.system", s, SYSTEM_LABELS[s] ?? s)).join(" · ")}</p>
        <p className="mt-6 whitespace-pre-line text-charcoal-700">{d.bio}</p>
        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2" data-testid="credentials">
          <div><dt className="text-charcoal-500">{t("practitioners.qualifications")}</dt><dd>{d.qualifications}</dd></div>
          <div><dt className="text-charcoal-500">{t("practitioners.registration")}</dt><dd>{d.registrationNo} ({d.registrationBody})</dd></div>
          {d.specialisations && <div><dt className="text-charcoal-500">{t("practitioners.interests")}</dt><dd>{d.specialisations.split(",").join(", ")}</dd></div>}
          <div><dt className="text-charcoal-500">{t("practitioners.experience")}</dt><dd>{t("practitioners.years", { count: d.experienceYears })}</dd></div>
          <div><dt className="text-charcoal-500">{t("practitioners.languages")}</dt><dd>{languageNames(d.languages, LOCALES[locale].intl)}</dd></div>
          <div><dt className="text-charcoal-500">{t("practitioners.types")}</dt><dd>{modes.join(", ")}</dd></div>
        </dl>
        {d.locations.length > 0 && (
          <div className="mt-6"><h2 className="section-title">{t("practitioners.locations")}</h2>
            <ul className="mt-2 space-y-1 text-sm">{d.locations.map((l) => <li key={l.id}><b>{l.name}</b> – {l.address}, {l.city} {l.pinCode}</li>)}</ul></div>
        )}
        {d.practiceType === "PHYSIOTHERAPY" && <p className="mt-6 text-xs text-charcoal-500">{t("practitioners.physioNote")}</p>}
      </div>
      <aside className="card h-fit">
        <div className="text-sm text-charcoal-500">{t("booking.apptFee")}</div>
        <div className="font-serif text-3xl font-semibold text-forest-800">{inr(d.fee)}</div>
        {d.followUpFee > 0 && <div className="text-sm">{t("practitioners.followUp")}: {inr(d.followUpFee)}</div>}
        <div className="mt-4 text-sm font-medium">{t("practitioners.hours")}</div>
        <ul className="mt-1 space-y-0.5 text-sm text-charcoal-700">
          {d.availability.map((a) => <li key={a.id}>{t.label("practitioners.day", String(a.weekday), DAYS[a.weekday])}: {a.startTime}–{a.endTime}</li>)}
        </ul>
        <Link href={`/appointments/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : ""}`} className="btn-primary mt-5 w-full">{t("practitioners.bookWith", { name: d.user.name.split(" ").slice(0, 2).join(" ") })}</Link>
      </aside>
    </div>
  );
}
