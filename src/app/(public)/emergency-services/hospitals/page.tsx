import { getT } from "@/i18n/server";
import { currentLocation, publishedRecords } from "@/lib/emergency";
import { telHref } from "@/lib/emergency-rules";
import { EM_PAGE, EmergencyHeader, LocationChooser, infoFromQuery } from "@/components/emergency/view";
import { EmergencyCard, LocationLine, SafetyNotes } from "@/components/emergency/card";
import { NearbyHospitals } from "@/components/emergency/client";

export const dynamic = "force-dynamic";
type SP = { country?: string; region?: string; q?: string };

export async function generateMetadata() {
  const t = await getT();
  return { title: t("emergency.hospitals.title"), description: t("emergency.hospitals.intro"), robots: { index: false, follow: true } };
}

/**
 * /emergency-services/hospitals (SRS §5.2): verified emergency hospitals. Search by city or postcode without location
 * permission; with permission the device sorts them by distance (the position never leaves the device).
 */
export default async function HospitalsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const [t, sp, loc] = await Promise.all([getT(), searchParams, currentLocation()]);
  const info = await infoFromQuery(sp, loc);
  const q = (sp.q ?? "").trim().slice(0, 60);
  const rows = info ? await publishedRecords(info.country.code, "HOSPITAL", {
    ...(info.region && !q ? { OR: [{ regionCode: info.region.code }, { regionCode: "" }] } : {}),
    ...(q ? { OR: [{ city: { contains: q } }, { postcode: { startsWith: q } }, { name: { contains: q } }] } : {}),
  }) : [];
  return (
    <div className={EM_PAGE}>
      <EmergencyHeader title={t("emergency.hospitals.title")} trail={[{ name: t("emergency.hospitals.title"), href: "" }]} />
      {!info ? <div className="mt-6"><LocationChooser next="/emergency-services/hospitals" suggestion={loc.suggestion} /></div> : (
        <div className="mt-6 space-y-6">
          <EmergencyCard info={info} compact />
          <LocationLine t={t} info={info} />
          <p className="text-sm text-charcoal-700">{t("emergency.hospitals.intro")}</p>
          <form method="get" className="flex max-w-xl gap-2" role="search">
            <input type="hidden" name="country" value={info.country.code} />
            {info.region && <input type="hidden" name="region" value={info.region.code} />}
            <input className="input flex-1" name="q" defaultValue={q} maxLength={60} placeholder={t("emergency.hospitals.search")} aria-label={t("emergency.hospitals.search")} />
            <button className="btn-primary">{t("emergency.hospitals.searchButton")}</button>
          </form>
          {rows.length === 0 ? <p className="card text-sm" data-testid="hospital-none">{t("emergency.hospitals.none")}</p> : (
            <NearbyHospitals hospitals={rows.map((h) => ({ id: h.id, name: h.name, address: h.address, city: h.city, postcode: h.postcode, phone: h.number, tel: h.number ? telHref(h.number) : "", lat: h.lat, lng: h.lng, edVerified: h.edVerified }))} />
          )}
          <SafetyNotes />
        </div>
      )}
    </div>
  );
}
