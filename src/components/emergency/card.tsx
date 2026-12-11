import Link from "next/link";
import { AlertTriangle, Ambulance, Hospital, Info, MapPin, Phone } from "lucide-react";
import type { EmergencyRecord } from "@prisma/client";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { db } from "@/lib/db";
import { emergencyCountries, emergencyInfo, type EmergencyInfo } from "@/lib/emergency";
import { telHref, type LocationSource, type ServiceType } from "@/lib/emergency-rules";
import { setEmergencyLocation } from "@/app/actions/emergency";
import { CopyNumber, CountryRegionFields, type RegionsByCountry } from "./client";

type T = Awaited<ReturnType<typeof getT>>;
const place = (i: EmergencyInfo) => (i.region ? `${i.region.name}, ${i.country.name}` : i.country.name);

export async function regionsByCountry(): Promise<RegionsByCountry> {
  const rows = await db.region.findMany({ where: { active: true, countryCode: { in: (await emergencyCountries()).map((c) => c.code) } }, orderBy: [{ sort: "asc" }, { name: "asc" }], select: { code: true, name: true, countryCode: true } });
  const out: RegionsByCountry = {};
  for (const r of rows) (out[r.countryCode] ??= []).push({ code: r.code, name: r.name });
  return out;
}

/** The big tap-to-call number with a copy action for devices that cannot call (SRS §5.3). */
export function CallNumber({ t, rec, label, big = false }: { t: T; rec: EmergencyRecord; label: string; big?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={telHref(rec.number)} className={`btn border border-red-800 bg-red-700 font-bold text-white hover:bg-red-800 ${big ? "px-6 py-3 text-2xl" : ""}`} data-testid={big ? "call-national" : undefined}>
        <Phone size={big ? 24 : 18} aria-hidden="true" /> {label}
      </a>
      <CopyNumber number={rec.number} />
    </div>
  );
}

/** Rows for the service numbers of one location (national first). */
export function ServiceRows({ t, info, types = ["AMBULANCE", "POLICE", "FIRE", "MEDICAL_ADVICE", "CRISIS", "RELAY"] }: { t: T; info: EmergencyInfo; types?: ServiceType[] }) {
  const rows = types.map((k) => [k, info.services[k]] as const).filter(([, r]) => r);
  if (!rows.length) return null;
  return (
    <dl className="grid gap-2 sm:grid-cols-2" data-testid="service-rows">
      {rows.map(([k, r]) => (
        <div key={k} className="rounded-lg border border-red-200 bg-white p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-red-900">{t(`emergency.types.${k}`)}</dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-2">
            <a href={telHref(r!.number)} className="text-xl font-bold text-red-800 underline-offset-2 hover:underline">{r!.number}</a>
            <span className="text-sm text-charcoal-700">{r!.description || r!.name}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Location line with "Change location" (SRS §2.1: every emergency screen shows where the numbers apply). */
export function LocationLine({ t, info, source, changeHref = "/emergency-services?change=1" }: { t: T; info: EmergencyInfo; source?: LocationSource; changeHref?: string }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-red-950" data-testid="emergency-location">
      <MapPin size={16} aria-hidden="true" />
      <span>{t("emergency.for", { place: place(info) })}</span>
      {source && source !== "NONE" && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium">{t(`emergency.source.${source}`)}</span>}
      <Link href={changeHref} className="font-semibold underline">{t("emergency.change")}</Link>
    </p>
  );
}

/** Shown when no verified number exists for the place: never a number we have not confirmed (SRS §10.2). */
export function Unverified({ t, info }: { t: T; info: EmergencyInfo }) {
  return (
    <div className="rounded-lg border-2 border-red-700 bg-white p-4" data-testid="emergency-unverified">
      <p className="flex items-center gap-2 font-semibold text-red-900"><AlertTriangle size={18} aria-hidden="true" /> {t("emergency.unverified.title")}</p>
      <p className="mt-1 text-sm text-charcoal-800">{t("emergency.unverified.text", { place: place(info) })}</p>
    </div>
  );
}

/** The red emergency card (dashboard, guidance and the emergency page). Everything comes from verified records. */
export async function EmergencyCard({ info, source, compact = false, title }: { info: EmergencyInfo; source?: LocationSource; compact?: boolean; title?: string }) {
  const t = await getT();
  const nat = info.services.NATIONAL;
  return (
    <section className="rounded-2xl border-2 border-red-700 bg-red-50 p-5 text-charcoal-900" data-testid="emergency-card" aria-labelledby="emergency-card-title">
      <h2 id="emergency-card-title" className="flex items-center gap-2 text-lg font-bold uppercase tracking-wide text-red-900">
        <AlertTriangle size={20} aria-hidden="true" /> {title ?? t("emergency.cardTitle")}
        <span className="rounded bg-red-700 px-2 py-0.5 text-xs font-bold text-white">{t("emergency.important")}</span>
      </h2>
      <div className="mt-2"><LocationLine t={t} info={info} source={source} /></div>
      {info.stale && <p className="mt-2 text-xs text-red-900">{t("emergency.stale")}</p>}
      {nat ? (
        <div className="mt-4 space-y-3">
          <div>
            <div className="text-sm font-semibold text-red-900">{t("emergency.national", { country: info.country.name })}</div>
            <a href={telHref(nat.number)} className="text-5xl font-extrabold tracking-tight text-red-800" data-testid="national-number">{nat.number}</a>
            <p className="text-sm text-charcoal-800">{nat.description || nat.name}</p>
          </div>
          <CallNumber t={t} rec={nat} label={t("emergency.callNow", { number: nat.number })} big={!compact} />
          {!compact && <ServiceRows t={t} info={info} />}
          {compact && info.services.AMBULANCE && <p className="text-sm">{t("emergency.ambulanceLine", { number: info.services.AMBULANCE.number, country: info.country.name })}</p>}
        </div>
      ) : <div className="mt-4"><Unverified t={t} info={info} /></div>}
      <p className="mt-4 text-xs text-charcoal-700">{t("emergency.notDispatch")}</p>
    </section>
  );
}

/** Country/region chooser posting to setEmergencyLocation (cookie for guests, saved for members). */
export async function LocationChooser({ next = "/emergency-services", country = "", region = "", suggestion = null }: { next?: string; country?: string; region?: string; suggestion?: string | null }) {
  const [t, countries, regions] = await Promise.all([getT(), emergencyCountries(), regionsByCountry()]);
  const suggested = suggestion ? countries.find((c) => c.code === suggestion)?.name : null;
  return (
    <form action={setEmergencyLocation} className="card space-y-3 border-2 border-red-200" data-testid="location-chooser">
      <h2 className="text-xl font-semibold">{t("emergency.choose.title")}</h2>
      <p className="text-sm text-charcoal-700">{t("emergency.choose.text")}</p>
      {suggested && <p className="text-sm font-medium text-forest-800">{t("emergency.choose.suggested", { country: suggested })}</p>}
      <input type="hidden" name="next" value={next} />
      <CountryRegionFields countries={countries} regions={regions} country={country} region={region} suggestion={suggestion} />
      <button className="btn border border-red-800 bg-red-700 font-semibold text-white hover:bg-red-800">{t("emergency.choose.submit")}</button>
    </form>
  );
}

/** The four big actions (SRS §5.3). */
export async function EmergencyActions({ info }: { info: EmergencyInfo }) {
  const t = await getT();
  const nat = info.services.NATIONAL, amb = info.services.AMBULANCE ?? info.services.NATIONAL;
  const q = `country=${info.country.code}${info.region ? `&region=${info.region.code}` : ""}`;
  const cls = "flex min-h-16 items-center justify-center gap-2 rounded-xl px-4 py-3 text-center text-lg font-bold";
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="emergency-actions">
      {nat ? <a href={telHref(nat.number)} className={`${cls} bg-red-700 text-white hover:bg-red-800`}><Phone aria-hidden="true" /> {t("emergency.buttons.call")}</a>
        : <span className={`${cls} border-2 border-dashed border-red-300 text-red-900`}>{t("emergency.buttons.callUnverified")}</span>}
      {amb ? <a href={telHref(amb.number)} className={`${cls} bg-red-700 text-white hover:bg-red-800`}><Ambulance aria-hidden="true" /> {t("emergency.buttons.ambulance")}</a>
        : <Link href={`/emergency-services/ambulance?${q}`} className={`${cls} border-2 border-red-700 text-red-900`}><Ambulance aria-hidden="true" /> {t("emergency.buttons.ambulanceInfo")}</Link>}
      <Link href={`/emergency-services/hospitals?${q}`} className={`${cls} border-2 border-red-700 bg-white text-red-900 hover:bg-red-50`}><Hospital aria-hidden="true" /> {t("emergency.buttons.hospital")}</Link>
      <a href="#instructions" className={`${cls} border-2 border-red-700 bg-white text-red-900 hover:bg-red-50`}><Info aria-hidden="true" /> {t("emergency.buttons.instructions")}</a>
    </div>
  );
}

/** The two permanent safety notes (SRS §8.3). */
export async function SafetyNotes() {
  const t = await getT();
  return (
    <div className="space-y-2 rounded-lg border border-red-300 bg-white p-4 text-sm text-charcoal-800" data-testid="emergency-notes">
      <p>{t("emergency.note1")}</p>
      <p>{t("emergency.note2")}</p>
    </div>
  );
}

/** Source and verification line for a set of records. */
export async function VerifiedLine({ info }: { info: EmergencyInfo }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const nat = info.services.NATIONAL;
  if (!nat || !info.lastVerified) return null;
  const date = new Date(`${info.lastVerified}T00:00:00Z`).toLocaleDateString(LOCALES[locale].intl, { dateStyle: "medium", timeZone: "UTC" });
  return (
    <p className="text-xs text-charcoal-600" data-testid="verified-line">
      {t("emergency.verifiedOn", { source: nat.sourceOrg, date })}{" "}
      <a href={nat.sourceUrl} className="underline" target="_blank" rel="noopener noreferrer">{t("emergency.sourceLink")}</a>
      {nat.website && <>{" · "}<a href={nat.website} className="underline" target="_blank" rel="noopener noreferrer">{t("emergency.officialSite")}</a></>}
    </p>
  );
}

/** Instructions list (SRS §4.2 regional guidance, English fallback). */
export async function Instructions({ info }: { info: EmergencyInfo }) {
  const t = await getT();
  return (
    <section id="instructions" className="space-y-3" data-testid="emergency-instructions" aria-labelledby="instr-title">
      <h2 id="instr-title" className="text-2xl font-semibold">{t("emergency.instructions.title")}</h2>
      {info.instructions.length === 0 ? <p className="text-sm text-charcoal-700">{t("emergency.instructions.none")}</p> : info.instructions.map((i) => (
        <article key={i.id} className="card">
          <h3 className="font-semibold">{i.name}</h3>
          <p className="mt-1 whitespace-pre-line text-sm text-charcoal-800">{i.body}</p>
          {i.languages && <p className="mt-2 text-xs text-charcoal-600">{t("emergency.instructions.languages", { languages: i.languages })}</p>}
        </article>
      ))}
      <ul className="list-disc space-y-1 pl-5 text-sm text-charcoal-800">
        <li>{t("emergency.instructions.general1")}</li>
        <li>{t("emergency.instructions.general2")}</li>
        <li>{t("emergency.instructions.general3")}</li>
      </ul>
    </section>
  );
}

export { emergencyInfo, place };
