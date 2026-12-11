import { getLocale, getT } from "@/i18n/server";
import { currentLocation, emergencyInfo } from "@/lib/emergency";
import { EM_PAGE, EmergencyHeader, EmergencyView, LocationChooser } from "@/components/emergency/view";
import { SafetyNotes } from "@/components/emergency/card";

export const dynamic = "force-dynamic";
type SP = { change?: string };

export async function generateMetadata() {
  const t = await getT();
  return { title: t("emergency.title"), description: t("emergency.metaDescription") };
}

/**
 * /emergency-services (SRS §4): the visitor's current emergency location and its verified numbers, without login.
 * When no country is known the visitor is asked to choose one: a default number is never shown as if it were right.
 */
export default async function EmergencyServices({ searchParams }: { searchParams: Promise<SP> }) {
  const [t, locale, sp, loc] = await Promise.all([getT(), getLocale(), searchParams, currentLocation()]);
  const info = loc.country && !sp.change ? await emergencyInfo(loc.country, loc.region, locale) : null;
  return (
    <div className={EM_PAGE}>
      <EmergencyHeader title={t("emergency.title")} />
      {info ? <EmergencyView info={info} source={loc.source} travel={loc.travel} /> : (
        <div className="mt-6 space-y-6">
          <LocationChooser country={loc.country ?? ""} region={loc.region} suggestion={loc.suggestion} />
          <SafetyNotes />
        </div>
      )}
    </div>
  );
}
