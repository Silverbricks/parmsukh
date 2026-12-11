"use client";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/i18n/client";

/** Copies a number to the clipboard (SRS §5.3: devices that cannot place calls). */
export function CopyNumber({ number, label, className = "" }: { number: string; label?: string; className?: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className || "btn border border-red-700 bg-white text-red-800 hover:bg-red-50"} data-testid="copy-number"
      onClick={async () => {
        try { await navigator.clipboard.writeText(number); } catch { /* the number stays visible on screen */ }
        setDone(true); setTimeout(() => setDone(false), 2500);
      }}>
      {done ? t("emergency.copied") : label ?? t("emergency.copy")}
      <span className="sr-only" aria-live="polite">{done ? t("emergency.copied") : ""}</span>
    </button>
  );
}

export type RegionsByCountry = Record<string, { code: string; name: string }[]>;

/**
 * Country and region pickers that depend on each other (SRS §3.2.2). Works without JavaScript too: the region list
 * then shows every region and the server checks that it belongs to the chosen country.
 */
export function CountryRegionFields({ countries, regions, country: c0 = "", region: r0 = "", requireRegion = false, names = { country: "country", region: "region" }, suggestion, onCountry, idPrefix = "loc" }: {
  countries: { code: string; name: string; dialCode?: string; hasRegions?: boolean }[]; regions: RegionsByCountry; country?: string; region?: string;
  requireRegion?: boolean; names?: { country: string; region: string }; suggestion?: string | null; onCountry?: (code: string) => void; idPrefix?: string;
}) {
  const t = useT();
  const [country, setCountry] = useState(c0);
  const [region, setRegion] = useState(r0);
  const [query, setQuery] = useState("");
  // Pre-fill from the device time zone when nothing is chosen (a suggestion only; the visitor confirms).
  useEffect(() => {
    if (c0 || suggestion === undefined) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    const guess = TZ[tz] ?? suggestion ?? "";
    if (guess && countries.some((x) => x.code === guess)) { setCountry(guess); onCountry?.(guess); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => countries.filter((x) => !query || x.name.toLowerCase().includes(query.toLowerCase()) || x.code === query.toUpperCase()), [countries, query]);
  const regs = regions[country] ?? [];
  const needRegion = requireRegion && (countries.find((x) => x.code === country)?.hasRegions ?? true) && regs.length > 0;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor={`${idPrefix}-country`}>{t("emergency.choose.country")}</label>
        {countries.length > 8 && (
          <input className="input mb-1" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("emergency.choose.searchCountry")} aria-label={t("emergency.choose.searchCountry")} />
        )}
        <select id={`${idPrefix}-country`} name={names.country} className="input" required value={country}
          onChange={(e) => { setCountry(e.target.value); setRegion(""); onCountry?.(e.target.value); }}>
          <option value="">{t("emergency.choose.pick")}</option>
          {list.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${idPrefix}-region`}>{needRegion ? t("emergency.choose.regionRequired") : t("emergency.choose.region")}</label>
        <select id={`${idPrefix}-region`} name={names.region} className="input" value={region} required={needRegion} disabled={!country || regs.length === 0}
          onChange={(e) => setRegion(e.target.value)}>
          <option value="">{requireRegion ? t("emergency.choose.pick") : t("emergency.choose.wholeCountry")}</option>
          {regs.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </select>
      </div>
    </div>
  );
}

/** Mobile number with a country code that follows the chosen country but can be changed (SRS §3.2.1). */
export function PhoneField({ dialCodes, country, name = "mobile", dialName = "dialCode", defaultValue = "", defaultDial = "", required = true, label }: {
  dialCodes: { code: string; name: string; dialCode: string }[]; country: string; name?: string; dialName?: string; defaultValue?: string; defaultDial?: string; required?: boolean; label: string;
}) {
  const t = useT();
  const fromCountry = dialCodes.find((d) => d.code === country)?.dialCode ?? "";
  const [dial, setDial] = useState(defaultDial || fromCountry);
  const [touched, setTouched] = useState(!!defaultDial);
  useEffect(() => { if (!touched && fromCountry) setDial(fromCountry); }, [fromCountry, touched]);
  const codes = [...new Set(dialCodes.map((d) => d.dialCode).filter(Boolean))].sort((a, b) => Number(a) - Number(b));
  return (
    <div>
      <label className="label" htmlFor={`${name}-number`}>{label}</label>
      <div className="flex gap-2">
        <select name={dialName} className="input w-28" value={dial} aria-label={t("emergency.reg.dialCode")} onChange={(e) => { setDial(e.target.value); setTouched(true); }}>
          {codes.map((c) => <option key={c} value={c}>+{c}</option>)}
        </select>
        <input id={`${name}-number`} name={name} className="input flex-1" required={required} inputMode="tel" autoComplete="tel-national" maxLength={20} defaultValue={defaultValue} />
      </div>
      <p className="mt-1 text-xs text-charcoal-500">{t("emergency.reg.mobileHint")}</p>
    </div>
  );
}

/** Registration/address block: country, region, phone code follow each other. */
export function AddressFields({ countries, regions, values = {}, withPhone = false, phoneLabel }: {
  countries: { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean }[]; regions: RegionsByCountry;
  values?: { country?: string; region?: string; city?: string; street?: string; postcode?: string; mobile?: string; dialCode?: string }; withPhone?: boolean; phoneLabel?: string;
}) {
  const t = useT();
  const [country, setCountry] = useState(values.country ?? "");
  const meta = countries.find((c) => c.code === country);
  return (
    <div className="space-y-3" data-testid="address-fields">
      <CountryRegionFields idPrefix="addr" countries={countries} regions={regions} country={values.country} region={values.region} requireRegion suggestion={values.country ? undefined : null} onCountry={setCountry} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="label">{t("emergency.reg.city")}</span><input className="input" name="city" required maxLength={80} autoComplete="address-level2" defaultValue={values.city} /></label>
        <label className="block"><span className="label">{meta && !meta.postcodeRequired ? t("emergency.reg.postcodeOptional") : t("emergency.reg.postcode")}</span>
          <input className="input" name="postcode" required={!!meta?.postcodeRequired} maxLength={12} autoComplete="postal-code" defaultValue={values.postcode} /></label>
        <label className="block sm:col-span-2"><span className="label">{t("emergency.reg.street")}</span><input className="input" name="street" required maxLength={160} autoComplete="street-address" defaultValue={values.street} /></label>
        {withPhone && <div className="sm:col-span-2"><PhoneField dialCodes={countries} country={country} defaultValue={values.mobile} defaultDial={values.dialCode} label={phoneLabel ?? t("emergency.reg.mobile")} /></div>}
      </div>
      <p className="text-xs text-charcoal-500">{t("emergency.reg.addressPrivate")}</p>
    </div>
  );
}

const TZ: Record<string, string> = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB", "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU",
  "Australia/Perth": "AU", "Australia/Adelaide": "AU", "Australia/Hobart": "AU", "Australia/Darwin": "AU", "America/Toronto": "CA", "America/Vancouver": "CA",
  "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA", "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US",
  "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US",
};

/** Nearby hospitals: sorts the verified list by distance on this device. Location is requested only on tap, never stored. */
export function NearbyHospitals({ hospitals }: { hospitals: { id: string; name: string; address: string; city: string; postcode: string; phone: string; tel: string; lat: number | null; lng: number | null; edVerified: boolean }[] }) {
  const t = useT();
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [state, setState] = useState<"idle" | "locating" | "denied">("idle");
  const list = useMemo(() => {
    if (!pos) return hospitals.map((h) => ({ ...h, km: null as number | null }));
    return hospitals.map((h) => ({ ...h, km: h.lat != null && h.lng != null ? dist(pos, { lat: h.lat, lng: h.lng }) : null }))
      .sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9));
  }, [hospitals, pos]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-outline" data-testid="use-location"
          onClick={() => {
            if (!navigator.geolocation) { setState("denied"); return; }
            setState("locating");
            navigator.geolocation.getCurrentPosition((p) => { setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setState("idle"); }, () => setState("denied"), { timeout: 10000, maximumAge: 300000 });
          }}>{t("emergency.hospitals.useLocation")}</button>
        <span className="text-xs text-charcoal-600" aria-live="polite">{state === "locating" ? t("emergency.hospitals.locating") : state === "denied" ? t("emergency.hospitals.denied") : t("emergency.hospitals.privacy")}</span>
      </div>
      <ul className="grid gap-3 md:grid-cols-2" data-testid="hospital-list">
        {list.map((h) => (
          <li key={h.id} className="card space-y-1">
            <div className="font-semibold">{h.name}</div>
            <div className="text-sm text-charcoal-700">{[h.address, h.city, h.postcode].filter(Boolean).join(", ")}</div>
            {h.km != null && <div className="text-sm font-medium text-forest-800">{t("emergency.hospitals.distance", { km: h.km < 10 ? h.km.toFixed(1) : String(Math.round(h.km)) })}</div>}
            {h.edVerified && <div className="text-xs font-semibold text-red-800">{t("emergency.hospitals.edVerified")}</div>}
            <div className="flex flex-wrap gap-2 pt-1">
              {h.phone && <a href={h.tel} className="btn-sm btn border border-red-700 bg-red-700 text-white hover:bg-red-800">{t("emergency.hospitals.call", { number: h.phone })}</a>}
              <a className="btn-outline btn-sm" target="_blank" rel="noopener noreferrer"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([h.name, h.address, h.city, h.postcode].filter(Boolean).join(", "))}`}>{t("emergency.hospitals.directions")}</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function dist(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, rad = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
