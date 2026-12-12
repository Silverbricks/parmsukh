"use client";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/i18n/client";
import type { RegionsByCountry } from "@/lib/address-countries";

export type { RegionsByCountry };


/**
 * Country and region pickers that depend on each other. Works without JavaScript too: the region list
 * then shows every region and the server checks that it belongs to the chosen country.
 */
export function CountryRegionFields({ countries, regions, country: c0 = "", region: r0 = "", requireRegion = false, names = { country: "country", region: "region" }, suggestion, onCountry, idPrefix = "loc", required = true }: {
  countries: { code: string; name: string; dialCode?: string; hasRegions?: boolean }[]; regions: RegionsByCountry; country?: string; region?: string;
  requireRegion?: boolean; names?: { country: string; region: string }; suggestion?: string | null; onCountry?: (code: string) => void; idPrefix?: string; required?: boolean;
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
        <label className="label" htmlFor={`${idPrefix}-country`}>{t("address.choose.country")}</label>
        {countries.length > 8 && (
          <input className="input mb-1" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("address.choose.searchCountry")} aria-label={t("address.choose.searchCountry")} />
        )}
        <select id={`${idPrefix}-country`} name={names.country} className="input" required={required} value={country}
          onChange={(e) => { setCountry(e.target.value); setRegion(""); onCountry?.(e.target.value); }}>
          <option value="">{t("address.choose.pick")}</option>
          {list.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${idPrefix}-region`}>{needRegion ? t("address.choose.regionRequired") : t("address.choose.region")}</label>
        <select id={`${idPrefix}-region`} name={names.region} className="input" value={region} required={needRegion} disabled={!country || regs.length === 0}
          onChange={(e) => setRegion(e.target.value)}>
          <option value="">{requireRegion ? t("address.choose.pick") : t("address.choose.wholeCountry")}</option>
          {regs.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </select>
      </div>
    </div>
  );
}

/** Mobile number with a country code that follows the chosen country but can be changed. */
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
        <select name={dialName} className="input w-28" value={dial} aria-label={t("address.reg.dialCode")} onChange={(e) => { setDial(e.target.value); setTouched(true); }}>
          {codes.map((c) => <option key={c} value={c}>+{c}</option>)}
        </select>
        <input id={`${name}-number`} name={name} className="input flex-1" required={required} inputMode="tel" autoComplete="tel-national" maxLength={20} defaultValue={defaultValue} />
      </div>
      <p className="mt-1 text-xs text-charcoal-500">{t("address.reg.mobileHint")}</p>
    </div>
  );
}

/** Registration/address block: country, region, phone code follow each other. */
export function AddressFields({ countries, regions, values = {}, withPhone = false, phoneLabel, optional = false, onCountry }: {
  countries: { code: string; name: string; dialCode: string; hasRegions: boolean; postcodeRequired: boolean }[]; regions: RegionsByCountry;
  values?: { country?: string; region?: string; city?: string; street?: string; postcode?: string; mobile?: string; dialCode?: string }; withPhone?: boolean; phoneLabel?: string;
  /** Patient Registry SRS: the whole address may be left empty; if any part is filled in, the server checks it all. */
  optional?: boolean; onCountry?: (code: string) => void;
}) {
  const t = useT();
  const [country, setCountry] = useState(values.country ?? "");
  const meta = countries.find((c) => c.code === country);
  const req = !optional;
  return (
    <div className="space-y-3" data-testid="address-fields">
      <CountryRegionFields idPrefix="addr" countries={countries} regions={regions} country={values.country} region={values.region} requireRegion={req} required={req} suggestion={values.country ? undefined : null} onCountry={(c) => { setCountry(c); onCountry?.(c); }} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="label">{t("address.reg.city")}</span><input className="input" name="city" required={req} maxLength={80} autoComplete="address-level2" defaultValue={values.city} /></label>
        <label className="block"><span className="label">{meta && !meta.postcodeRequired ? t("address.reg.postcodeOptional") : t("address.reg.postcode")}</span>
          <input className="input" name="postcode" required={req && !!meta?.postcodeRequired} maxLength={12} autoComplete="postal-code" defaultValue={values.postcode} /></label>
        <label className="block sm:col-span-2"><span className="label">{t("address.reg.street")}</span><input className="input" name="street" required={req} maxLength={160} autoComplete="street-address" defaultValue={values.street} /></label>
        {withPhone && <div className="sm:col-span-2"><PhoneField dialCodes={countries} country={country} defaultValue={values.mobile} defaultDial={values.dialCode} label={phoneLabel ?? t("address.reg.mobile")} /></div>}
      </div>
      <p className="text-xs text-charcoal-500">{t("address.reg.addressPrivate")}</p>
    </div>
  );
}

const TZ: Record<string, string> = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB", "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU",
  "Australia/Perth": "AU", "Australia/Adelaide": "AU", "Australia/Hobart": "AU", "Australia/Darwin": "AU", "America/Toronto": "CA", "America/Vancouver": "CA",
  "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA", "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US",
  "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US",
};
