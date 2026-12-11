import { getT } from "@/i18n/server";
import { currentLocation } from "@/lib/emergency";
import { telHref } from "@/lib/emergency-rules";
import { EM_PAGE, EmergencyHeader, LocationChooser, infoFromQuery } from "@/components/emergency/view";
import { EmergencyCard, LocationLine, SafetyNotes } from "@/components/emergency/card";
import { CopyNumber } from "@/components/emergency/client";

export const dynamic = "force-dynamic";
type SP = { country?: string; region?: string };

export async function generateMetadata() {
  const t = await getT();
  return { title: t("emergency.ambulance.title"), description: t("emergency.ambulance.intro") };
}

/** /emergency-services/ambulance (SRS §5.1): verified government (and officially verified private) ambulance services. */
export default async function AmbulancePage({ searchParams }: { searchParams: Promise<SP> }) {
  const [t, sp, loc] = await Promise.all([getT(), searchParams, currentLocation()]);
  const info = await infoFromQuery(sp, loc);
  return (
    <div className={EM_PAGE}>
      <EmergencyHeader title={t("emergency.ambulance.title")} trail={[{ name: t("emergency.ambulance.title"), href: "" }]} />
      {!info ? <div className="mt-6"><LocationChooser next="/emergency-services/ambulance" suggestion={loc.suggestion} /></div> : (
        <div className="mt-6 space-y-6">
          <EmergencyCard info={info} compact />
          <section className="space-y-3" data-testid="ambulance-list">
            <LocationLine t={t} info={info} changeHref="/emergency-services?change=1" />
            <p className="text-sm text-charcoal-700">{t("emergency.ambulance.intro")}</p>
            {info.ambulances.length === 0 ? <p className="card text-sm">{t("emergency.ambulance.none")}</p> : info.ambulances.map((a) => (
              <article key={a.id} className="card space-y-1">
                <h2 className="text-lg font-semibold">{a.name}</h2>
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-600">{t(a.ownership === "PRIVATE" ? "emergency.ambulance.private" : "emergency.ambulance.gov")}</p>
                {a.description && <p className="text-sm">{a.description}</p>}
                {a.number && <div className="flex flex-wrap items-center gap-2"><a href={telHref(a.number)} className="btn border border-red-800 bg-red-700 font-bold text-white hover:bg-red-800">{t("emergency.callNow", { number: a.number })}</a><CopyNumber number={a.number} /></div>}
                {a.availability && <p className="text-sm"><b>{t("emergency.ambulance.availability")}:</b> {a.availability}</p>}
                {a.eligibility && <p className="text-sm"><b>{t("emergency.ambulance.eligibility")}:</b> {a.eligibility}</p>}
                {a.website && <a href={a.website} className="text-sm underline" target="_blank" rel="noopener noreferrer">{t("emergency.officialSite")}</a>}
              </article>
            ))}
          </section>
          <SafetyNotes />
        </div>
      )}
    </div>
  );
}
