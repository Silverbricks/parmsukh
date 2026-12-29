import { db } from "@/lib/db";
import { PrivacyNote } from "@/components/privacy-note";
import { publicPlace } from "@/lib/location-privacy";
import { getSession } from "@/lib/auth";
import { featureLive } from "@/lib/countries";
import { bookableWhere } from "@/lib/practitioners";
import { SYSTEMS } from "@/lib/constants";
import { istNow } from "@/lib/format";
import { ageOnDate } from "@/lib/practitioners";
import { BookingWizard } from "./wizard";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { ComingSoon } from "@/components/page-hero";

/** Booking (URL SRS): /appointments/book, and /appointments/physiotherapy with physiotherapy chosen. */
export async function bookMetadata() {
  return { title: (await getT())("booking.title") };
}

export async function BookPage({ searchParams }: { searchParams: Promise<{ doctor?: string; system?: string; service?: string }> }) {
  const sp = await searchParams;
  const t = await getT();
  const s = await getSession();
  const patient = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, include: { family: { where: { active: true }, orderBy: { createdAt: "asc" } } } }) : null;
  const doctors = await db.doctor.findMany({
    where: bookableWhere(), include: { user: true, locations: { where: { active: true }, orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "asc" },
  });
  // Only categories whose country switch is on (natural practitioner booking and physiotherapy booking are separate).
  const live = await Promise.all(doctors.map(async (d) => ({
    natural: await featureLive(d.countryCode, "bookingEnabled"), physio: await featureLive(d.countryCode, "physioEnabled"),
  })));
  const today = istNow().date;
  const bookable = doctors.map((d, i) => ({
    id: d.id, name: d.user.name, fee: d.fee, onlineFee: d.onlineFee, followUpFee: d.followUpFee, specialisations: d.specialisations, practiceType: d.practiceType,
    systems: d.systems.split(",").filter((x) => x in SYSTEMS && (x === "PHYSIOTHERAPY" ? live[i].physio : live[i].natural)),
    modes: [d.inPersonAvailable && "IN_PERSON", d.onlineAvailable && "ONLINE", d.phoneAvailable && "PHONE"].filter(Boolean) as string[],
    requests: d.bookingMode === "REQUEST",
    locations: d.locations.map((l) => ({ id: l.id, label: publicPlace(l) })),
  })).filter((d) => d.systems.length > 0);
  return (
    <div className="container-p max-w-4xl py-10">
      <h1 className="text-4xl font-semibold">{t("booking.title")}</h1>
      <p className="mt-1 text-sm text-charcoal-500">
        {patient ? <Rich text={t("booking.bookingAs", { name: `${patient.firstName} ${patient.lastName}`, code: patient.patientCode })} tags={{ b: (c) => <b>{c}</b> }} /> : t("booking.noAccount")}
      </p>
      <p className="mt-2 text-xs text-charcoal-500">{t("booking.disclaimer")}</p>
      <div className="mt-3"><PrivacyNote compact /></div>
      {bookable.length === 0 ? (
        <ComingSoon testid="booking-none" title={t("booking.noneTitle")} text={t("booking.noneText")}
          links={[{ href: "/health-guidance", label: t("booking.noneGuidance") }, { href: "/contact", label: t("booking.noneContact") }]} />
      ) : (
      <div className="mt-6">
        <BookingWizard
          loggedIn={!!patient}
          family={(patient?.family ?? []).map((f) => ({ id: f.id, name: `${f.firstName} ${f.lastName}`.trim(), minor: ageOnDate(f.dob, today) < 18 }))}
          initial={{ doctorId: sp.doctor, system: sp.system && sp.system in SYSTEMS ? sp.system : undefined, service: sp.service }}
          doctors={bookable}
        />
      </div>
      )}
    </div>
  );
}
