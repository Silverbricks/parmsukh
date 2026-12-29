import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { addDays, fmtDate, inr, istNow } from "@/lib/format";
import { MODES, SYSTEM_LABELS } from "@/lib/constants";
import { isBookable, PRACTICE_TYPES } from "@/lib/practitioners";
import { isCategory } from "@/lib/practitioner-rules";
import { nextAvailable, servicesOf } from "@/lib/practitioner-search";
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
  const d = await db.doctor.findUnique({ where: { slug }, include: { user: true, locations: { where: { active: true } }, availability: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] },
    documents: { where: { kind: "REGISTRATION", status: "VERIFIED" }, orderBy: { reviewedAt: "desc" }, take: 1 } } });
  // Unverified, suspended and inactive practitioners have no public profile.
  if (!d || !isBookable(d)) notFound();
  const t = await getT();
  const locale = await getLocale();
  const intl = LOCALES[locale].intl;
  const now = istNow();
  const [leaves, booked, holidays] = await Promise.all([
    db.doctorLeave.findMany({ where: { doctorId: d.id, date: { gte: now.date } }, select: { date: true } }),
    db.appointment.findMany({ where: { doctorId: d.id, date: { gte: now.date, lte: addDays(now.date, 21) }, slotKey: { not: null } }, select: { date: true, time: true } }),
    db.clinicSetting.findUnique({ where: { key: "holidays" } }),
  ]);
  const slot = nextAvailable(d, new Set([...(holidays?.value ?? "").split(",").map((x) => x.trim()), ...leaves.map((l) => l.date)]), new Set(booked.map((b) => `${b.date} ${b.time}`)), now);
  const services = servicesOf(d, now.date);
  const verifiedOn = d.documents[0]?.reviewedAt ?? d.reviewedAt;
  const modes = ([d.inPersonAvailable && "IN_PERSON", d.onlineAvailable && "ONLINE", d.phoneAvailable && "PHONE"].filter(Boolean) as (keyof typeof MODES)[]).map((m) => t.label("labels.mode", m, MODES[m]));
  return (
    <div className="container-p grid gap-8 py-12 md:grid-cols-3">
      <div className="md:col-span-2">
        <EnglishOnlyNote />
        <h1 className="text-4xl font-semibold">{d.user.name}</h1>
        <p className="mt-1 text-charcoal-500">{isCategory(d.category) ? `${t(`practMgmt.category.${d.category}`)} · ` : ""}{t.label("labels.practiceType", d.practiceType, PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES])} · {d.systems.split(",").map((s) => t.label("labels.system", s, SYSTEM_LABELS[s] ?? s)).join(" · ")}</p>
        <p className="mt-6 whitespace-pre-line text-charcoal-700">{d.bio}</p>
        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2" data-testid="credentials">
          <div><dt className="text-charcoal-500">{t("practitioners.qualifications")}</dt><dd>{d.qualifications}</dd></div>
          <div><dt className="text-charcoal-500">{t("practitioners.registration")}</dt><dd>{d.registrationNo} ({d.registrationBody})</dd>
            <dd className="text-xs text-forest-800" data-testid="registration-verified">{verifiedOn ? t("practitioners.registrationValid", { date: fmtDate(verifiedOn, intl) }) : t("practitioners.verified")}{d.registrationExpiry ? ` · ${t("practitioners.registrationUntil", { date: fmtDate(d.registrationExpiry, intl) })}` : ""}</dd></div>
          {(d.specialtyCodes || d.specialisations) && <div><dt className="text-charcoal-500">{t("practitioners.interests")}</dt><dd>{d.specialtyCodes ? d.specialtyCodes.split(",").filter(Boolean).map((c) => t(`practMgmt.specialty.${c}`)).join(", ") : d.specialisations.split(",").join(", ")}</dd></div>}
          {services.length > 0 && <div data-testid="services"><dt className="text-charcoal-500">{t("practitioners.services")}</dt><dd>{services.map((x) => t(`practMgmt.perm.${x}`)).join(", ")}</dd></div>}
          <div><dt className="text-charcoal-500">{t("practitioners.experience")}</dt><dd>{t("practitioners.years", { count: d.experienceYears })}</dd></div>
          <div><dt className="text-charcoal-500">{t("practitioners.languages")}</dt><dd>{languageNames(d.languages, intl)}</dd></div>
          <div><dt className="text-charcoal-500">{t("practitioners.types")}</dt><dd>{modes.join(", ")}</dd></div>
        </dl>
        {d.locations.length > 0 && (
          <div className="mt-6"><h2 className="section-title">{t("practitioners.locations")}</h2>
            <ul className="mt-2 space-y-1 text-sm" data-testid="practitioner-locations">{d.locations.map((l) => <li key={l.id}><b>{l.name}</b> – {l.city}</li>)}</ul>
            <p className="mt-1 text-xs text-charcoal-500">{t("practitioners.addressLater")}</p></div>
        )}
        {d.practiceType === "PHYSIOTHERAPY" && <p className="mt-6 text-xs text-charcoal-500">{t("practitioners.physioNote")}</p>}
      </div>
      <aside className="card h-fit">
        <div className="text-sm text-charcoal-500">{t("booking.apptFee")}</div>
        <div className="font-serif text-3xl font-semibold text-forest-800">{inr(d.fee)}</div>
        {d.onlineFee > 0 && <div className="text-sm">{t("practitioners.onlineFee")}: {inr(d.onlineFee)}</div>}
        {d.followUpFee > 0 && <div className="text-sm">{t("practitioners.followUp")}: {inr(d.followUpFee)}</div>}
        <p className="mt-3 text-sm font-medium text-forest-800" data-testid="next-available">{slot ? t("practitioners.nextAvailable", { date: fmtDate(slot.date, intl), time: slot.time }) : t("practitioners.noSlots")}</p>
        <div className="mt-4 text-sm font-medium">{t("practitioners.hours")}</div>
        <ul className="mt-1 space-y-0.5 text-sm text-charcoal-700">
          {d.availability.map((a) => <li key={a.id}>{t.label("practitioners.day", String(a.weekday), DAYS[a.weekday])}: {a.startTime}–{a.endTime}</li>)}
        </ul>
        <Link href={`/appointments/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : ""}`} className="btn-primary mt-5 w-full">{t("practitioners.bookWith", { name: d.user.name.split(" ").slice(0, 2).join(" ") })}</Link>
      </aside>
    </div>
  );
}
