import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { db } from "@/lib/db";
import { getLocale, getT } from "@/i18n/server";
import { emergencyInfo, type EmergencyInfo } from "@/lib/emergency";
import { telHref, travelActive, type ServiceType } from "@/lib/emergency-rules";
import { loadAddress } from "@/lib/user-address";
import { CopyNumber } from "./client";

type T = Awaited<ReturnType<typeof getT>>;

function Numbers({ t, info, label }: { t: T; info: EmergencyInfo; label: string }) {
  const nat = info.services.NATIONAL;
  const rows: ServiceType[] = ["AMBULANCE", "POLICE", "FIRE"];
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-red-900">{label}</div>
      {nat ? (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <a href={telHref(nat.number)} className="text-6xl font-extrabold leading-none tracking-tight text-red-800" data-testid="profile-national-number"
              aria-label={t("emergency.callNow", { number: nat.number })}>{nat.number}</a>
            <span className="pb-1 text-sm font-medium text-charcoal-800">({info.country.name} – {t("emergency.types.NATIONAL")})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={telHref(nat.number)} className="btn border border-red-800 bg-red-700 font-bold text-white hover:bg-red-800">{t("emergency.callNow", { number: nat.number })}</a>
            <CopyNumber number={nat.number} />
          </div>
          <dl className="grid grid-cols-3 gap-2 text-sm">
            {rows.map((k) => (
              <div key={k} className="rounded-lg border border-red-200 bg-white p-2">
                <dt className="text-xs font-semibold uppercase text-red-900">{t(`emergency.types.${k}`)}</dt>
                <dd className="text-lg font-bold text-red-800">{info.services[k] ? <a href={telHref(info.services[k]!.number)}>{info.services[k]!.number}</a> : "—"}</dd>
              </div>
            ))}
          </dl>
          {info.instructions[0] && <p className="text-sm text-charcoal-800">{info.instructions[0].body}</p>}
          {nat.website && <a href={nat.website} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-red-900 underline">{t("emergency.officialSite")}</a>}
        </>
      ) : (
        <p className="rounded-lg border-2 border-red-700 bg-white p-3 text-sm text-charcoal-900" data-testid="emergency-unverified">{t("emergency.unverified.text", { place: info.region ? `${info.region.name}, ${info.country.name}` : info.country.name })}</p>
      )}
    </div>
  );
}

/**
 * My Profile › Emergency Information (SRS §8.3): red, directly under the personal details, never in a tab. It loads
 * its own data and catches its own errors, so it stays on screen even if another part of the profile fails.
 */
export async function EmergencySection({ userId }: { userId: string }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  let body: React.ReactNode;
  try {
    const [addr, loc] = await Promise.all([loadAddress(userId), db.userEmergencyLocation.findUnique({ where: { userId } })]);
    const travel = travelActive(loc) ? await emergencyInfo(loc!.travelCountry!, loc!.travelRegion, locale) : null;
    const home = addr ? await emergencyInfo(addr.country, addr.region, locale) : null;
    body = (
      <div className="space-y-4">
        {loc?.needsConfirm && <p className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white" data-testid="confirm-location">{t("emergency.confirm.prompt")} <Link href="/account/emergency" className="underline">{t("emergency.confirm.go")}</Link></p>}
        {travel && <Numbers t={t} info={travel} label={t("emergency.profile.travelNow", { place: travel.region ? `${travel.region.name}, ${travel.country.name}` : travel.country.name })} />}
        {home ? (
          <div className={travel ? "border-t border-red-200 pt-4" : ""}>
            {!travel && <Numbers t={t} info={home} label={t("emergency.profile.main")} />}
            <div className="mt-3 text-sm" data-testid="registered-location">
              <div className="font-semibold text-red-900">{t("emergency.profile.registered")}</div>
              <div>{[addr!.city, addr!.regionName, addr!.countryName].filter(Boolean).join(", ")}</div>
              <div className="text-xs text-charcoal-600">{[addr!.street, addr!.postcode].filter(Boolean).join(", ")} · {t("emergency.profile.onlyYou")}</div>
            </div>
          </div>
        ) : (
          <p className="text-sm" data-testid="no-address">{t("emergency.profile.noAddress")}</p>
        )}
      </div>
    );
  } catch {
    body = <p className="text-sm font-semibold text-red-900">{t("emergency.profile.loadFailed")}</p>;
  }
  return (
    <section className="rounded-2xl border-2 border-red-700 bg-red-50 p-5" aria-labelledby="em-info-title" data-testid="profile-emergency">
      <h2 id="em-info-title" className="flex flex-wrap items-center gap-2 text-lg font-bold uppercase tracking-wide text-red-900">
        <AlertTriangle size={20} aria-hidden="true" /> {t("emergency.profile.title")}
        <span className="rounded bg-red-700 px-2 py-0.5 text-xs font-bold text-white">{t("emergency.important")}</span>
      </h2>
      <div className="mt-3">{body}</div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/account/address" className="btn-sm btn border border-red-700 bg-white text-red-900 hover:bg-red-100">{t("emergency.profile.updateAddress")}</Link>
        <Link href="/account/emergency#travel" className="btn-sm btn border border-red-700 bg-white text-red-900 hover:bg-red-100">{t("emergency.profile.updateLocation")}</Link>
        <Link href="/emergency-services" className="btn-sm btn border border-red-700 bg-white text-red-900 hover:bg-red-100">{t("emergency.profile.viewServices")}</Link>
        <Link href="/account/emergency-contacts" className="btn-sm btn border border-red-700 bg-white text-red-900 hover:bg-red-100">{t("emergency.profile.addContact")}</Link>
      </div>
      <div className="mt-4 space-y-2 rounded-lg border border-red-300 bg-white p-3 text-sm text-charcoal-900" data-testid="emergency-notes">
        <p>{t("emergency.note1")}</p>
        <p>{t("emergency.note2")}</p>
      </div>
    </section>
  );
}

/** Dashboard emergency card (SRS §8.2): the current emergency location's verified numbers; never throws. */
export async function DashboardEmergencyCard() {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  try {
    const { currentLocation } = await import("@/lib/emergency");
    const { EmergencyCard } = await import("./card");
    const loc = await currentLocation();
    const info = loc.country ? await emergencyInfo(loc.country, loc.region, locale) : null;
    if (info) return <EmergencyCard info={info} source={loc.source} compact title={t("emergency.dashboard.title")} />;
  } catch { /* fall through to the plain prompt */ }
  return (
    <section className="rounded-2xl border-2 border-red-700 bg-red-50 p-5" data-testid="emergency-card">
      <h2 className="text-lg font-bold uppercase tracking-wide text-red-900">{t("emergency.dashboard.title")}</h2>
      <p className="mt-1 text-sm">{t("emergency.dashboard.noLocation")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/account/address" className="btn border border-red-800 bg-red-700 text-white hover:bg-red-800">{t("emergency.profile.updateAddress")}</Link>
        <Link href="/emergency-services" className="btn border border-red-700 bg-white text-red-900">{t("emergency.profile.viewServices")}</Link>
      </div>
    </section>
  );
}
