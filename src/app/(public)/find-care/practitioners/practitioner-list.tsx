import Link from "next/link";
import { db } from "@/lib/db";
import { fmtDate, inr, istNow, addDays } from "@/lib/format";
import { SYSTEMS, SYSTEM_LABELS } from "@/lib/constants";
import { bookableWhere, PRACTICE_TYPES } from "@/lib/practitioners";
import { categoryOf, PRACTITIONER_CATEGORIES, SPECIALTIES, isCategory } from "@/lib/practitioner-rules";
import { fitsSpecialties, matchesPlace, nextAvailable, SERVICES, servicesOf, specialtiesForSymptoms, WITHIN, withinDays } from "@/lib/practitioner-search";
import { evaluateSafety } from "@/lib/safety";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { languageNames } from "@/i18n/format";
import { Rich } from "@/i18n/rich";
import { SafetyAlerts } from "@/components/ui";
import { FilterChip, PAGE_CLASS, PageHero } from "@/components/page-hero";

/** Practitioner search (URL SRS): /find-care/practitioners, and /find-care/physiotherapists with the type fixed. */
export async function practitionersMetadata(physio = false) {
  const t = await getT();
  return { title: physio ? t("practitioners.physiotherapists") : t("practitioners.title") };
}

const MODES = ["online", "in-person", "phone"] as const;
type Mode = (typeof MODES)[number];
export type PractitionerSearch = {
  type?: string; system?: string; q?: string; city?: string; place?: string; language?: string; mode?: string;
  category?: string; specialty?: string; service?: string; symptoms?: string; soon?: string;
};

/**
 * Find a Practitioner SRS (2026-12-13). Only verified, approved, active practitioners with a current registration are
 * listed. Symptom words are screened for red flags first; emergency guidance is shown above any results.
 */
export async function PractitionerList({ searchParams }: { searchParams: Promise<PractitionerSearch> }) {
  const sp = await searchParams;
  const t = await getT();
  const locale = await getLocale();
  const intl = LOCALES[locale].intl;
  const now = istNow();
  const type = sp.type === "PHYSIOTHERAPY" || sp.type === "NATURAL" ? sp.type : undefined;
  const system = sp.system && sp.system in SYSTEMS ? sp.system : undefined;
  const all = await db.doctor.findMany({
    where: { ...bookableWhere(now.date), ...(type ? { practiceType: type } : {}) },
    include: {
      user: true, locations: { where: { active: true } }, availability: true,
      leaves: { where: { date: { gte: now.date, lte: addDays(now.date, 21) } } },
      documents: { where: { kind: "REGISTRATION", status: "VERIFIED" }, orderBy: { reviewedAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "asc" },
  });
  const inSystem = system ? all.filter((d) => d.systems.split(",").includes(system)) : all;
  const list = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);

  const q = (sp.q ?? "").trim().toLowerCase().slice(0, 80);
  const place = (sp.place ?? sp.city ?? "").trim().slice(0, 80);
  const language = (sp.language ?? "").slice(0, 40);
  const mode = MODES.includes(sp.mode as Mode) ? (sp.mode as Mode) : "";
  const category = sp.category && isCategory(sp.category) ? sp.category : "";
  const specialty = sp.specialty && sp.specialty in SPECIALTIES ? sp.specialty : "";
  const service = (SERVICES as readonly string[]).includes(sp.service ?? "") ? sp.service! : "";
  const symptoms = (sp.symptoms ?? "").trim().slice(0, 200);
  const soon = sp.soon === "today" || sp.soon === "week" ? sp.soon : "";
  const safety = symptoms ? evaluateSafety({ text: symptoms }) : [];
  const emergency = safety.some((r) => r.urgency === "EMERGENCY");
  const symptomSpecialties = specialtiesForSymptoms(symptoms);

  // Next free appointment: one query for bookings and one for clinic holidays, then worked out per practitioner.
  const ids = inSystem.map((d) => d.id);
  const [booked, holidays] = await Promise.all([
    ids.length ? db.appointment.findMany({ where: { doctorId: { in: ids }, date: { gte: now.date, lte: addDays(now.date, 21) }, slotKey: { not: null } }, select: { doctorId: true, date: true, time: true } }) : [],
    db.clinicSetting.findUnique({ where: { key: "holidays" } }),
  ]);
  const holidaySet = (holidays?.value ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const next = new Map(inSystem.map((d) => [d.id, nextAvailable(d,
    new Set([...holidaySet, ...d.leaves.map((l) => l.date)]),
    new Set(booked.filter((b) => b.doctorId === d.id).map((b) => `${b.date} ${b.time}`)), now)]));

  const languages = [...new Set(inSystem.flatMap((d) => list(d.languages)))].sort();
  const doctors = inSystem.filter((d) =>
    (!q || [d.user.name, d.specialisations, d.qualifications, d.displayName].some((x) => x.toLowerCase().includes(q))) &&
    matchesPlace(d.locations, place) &&
    (!language || list(d.languages).some((l) => l.toLowerCase() === language.toLowerCase())) &&
    (!mode || (mode === "online" ? d.onlineAvailable : mode === "in-person" ? d.inPersonAvailable : d.phoneAvailable)) &&
    (!category || categoryOf(d) === category) &&
    (!specialty || fitsSpecialties(d, [specialty])) &&
    (!service || servicesOf(d, now.date).includes(service as (typeof SERVICES)[number])) &&
    fitsSpecialties(d, symptomSpecialties) &&
    (!soon || withinDays(next.get(d.id) ?? null, now.date, WITHIN[soon])));
  const filtered = Boolean(q || place || language || mode || category || specialty || service || symptoms || soon);
  const base = type === "PHYSIOTHERAPY" ? "/find-care/physiotherapists" : "/find-care/practitioners";
  const clearHref = type === "PHYSIOTHERAPY" ? base : type ? `${base}?type=${type}` : system ? `${base}?system=${system}` : base;
  const tab = (label: string, href: string, on: boolean) => <FilterChip key={href} href={href} on={on}>{label}</FilterChip>;
  const select = (name: string, label: string, value: string, options: [string, string][]) => (
    <label className="text-sm"><span className="label">{label}</span>
      <select className="input mt-1 w-full" name={name} defaultValue={value}><option value="">{t("practitioners.filter.any")}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );
  const categories = Object.keys(PRACTITIONER_CATEGORIES).filter((c) => type !== "PHYSIOTHERAPY" || c === "PHYSIOTHERAPIST");
  return (
    <div className={PAGE_CLASS}>
      <PageHero section="find-care" title={type === "PHYSIOTHERAPY" ? t("practitioners.physiotherapists") : t("practitioners.title")} intro={<p>{t("practitioners.intro")}</p>} />
      <div className="mt-6 flex flex-wrap gap-2">
        {tab(t("practitioners.all"), "/find-care/practitioners", !type && !system)}
        {tab(t("practitioners.natural"), "/find-care/practitioners?type=NATURAL", type === "NATURAL" && !system)}
        {tab(t.label("labels.system", "PHYSIOTHERAPY", "Physiotherapy"), "/find-care/physiotherapists", type === "PHYSIOTHERAPY")}
        {(["HOMOEOPATHY", "AYURVEDA", "HERBAL", "WELLNESS"] as const).map((k) => tab(t.label("labels.system", k, SYSTEMS[k]), `/find-care/practitioners?system=${k}`, system === k))}
      </div>
      <form method="get" action={base} className="card mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end" data-testid="practitioner-search" role="search">
        {type === "NATURAL" && <input type="hidden" name="type" value={type} />}
        {system && <input type="hidden" name="system" value={system} />}
        <label className="text-sm sm:col-span-2"><span className="label">{t("practitioners.filter.q")}</span>
          <input className="input mt-1 w-full" name="q" defaultValue={sp.q ?? ""} maxLength={80} placeholder={t("practitioners.filter.qHint")} /></label>
        <label className="text-sm sm:col-span-2"><span className="label">{t("practitioners.filter.symptoms")}</span>
          <input className="input mt-1 w-full" name="symptoms" defaultValue={symptoms} maxLength={200} placeholder={t("practitioners.filter.symptomsHint")} /></label>
        <label className="text-sm"><span className="label">{t("practitioners.filter.place")}</span>
          <input className="input mt-1 w-full" name="place" defaultValue={place} maxLength={80} placeholder={t("practitioners.filter.placeHint")} /></label>
        {select("category", t("practitioners.filter.category"), category, categories.map((c) => [c, t(`practMgmt.category.${c}`)]))}
        {select("specialty", t("practitioners.filter.specialty"), specialty, Object.keys(SPECIALTIES).map((c) => [c, t(`practMgmt.specialty.${c}`)]))}
        {select("service", t("practitioners.filter.service"), service, SERVICES.map((s) => [s, t(`practMgmt.perm.${s}`)]))}
        {select("mode", t("practitioners.filter.mode"), mode, MODES.map((m) => [m, t(`practitioners.filter.modes.${m}`)]))}
        {select("language", t("practitioners.filter.language"), language, languages.map((l) => [l, languageNames(l, intl)]))}
        {select("soon", t("practitioners.filter.soon"), soon, [["today", t("practitioners.filter.soonToday")], ["week", t("practitioners.filter.soonWeek")]])}
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><button className="btn-primary btn-sm">{t("practitioners.filter.apply")}</button>{filtered && <Link href={clearHref} className="btn-outline btn-sm">{t("practitioners.filter.clear")}</Link>}</div>
      </form>
      {safety.length > 0 && <div className="mt-6" data-testid="practitioner-safety"><SafetyAlerts rules={safety} t={t} /></div>}
      {symptoms && !safety.length && <p className="mt-3 text-xs text-charcoal-600" data-testid="symptom-note">{t("practitioners.filter.symptomNote")}</p>}
      {filtered && <p className="mt-3 text-sm text-charcoal-600" aria-live="polite" data-testid="practitioner-count">{emergency ? t("practitioners.filter.emergencyFirst") : t("practitioners.filter.count", { n: doctors.length })}</p>}
      <div className="mt-8 grid gap-6 md:grid-cols-2" data-testid="practitioner-list">
        {doctors.map((d) => {
          const slot = next.get(d.id) ?? null;
          const verifiedOn = d.documents[0]?.reviewedAt ?? d.reviewedAt;
          const services = servicesOf(d, now.date);
          return (
            <div key={d.id} className="card" data-testid={`practitioner-${d.slug}`}>
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest-100 font-serif text-2xl text-forest-800" aria-hidden>
                  {d.user.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 3)}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-semibold">{d.user.name}</h2>
                  <div className="text-sm text-charcoal-500">{isCategory(d.category) ? t(`practMgmt.category.${d.category}`) : t.label("labels.practiceType", d.practiceType, PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES])} · {d.systems.split(",").map((s) => t.label("labels.system", s, SYSTEM_LABELS[s] ?? s)).join(" · ")}</div>
                  {(d.specialtyCodes || d.specialisations) && <div className="mt-1 text-xs text-charcoal-600">{(d.specialtyCodes ? list(d.specialtyCodes).map((c) => t(`practMgmt.specialty.${c}`)) : list(d.specialisations)).join(" · ")}</div>}
                  <div className="mt-1 text-xs text-charcoal-500">{d.qualifications} · {t("practitioners.languages")}: {languageNames(d.languages, intl)}</div>
                  {d.locations.length > 0 && <div className="mt-1 text-xs text-charcoal-500">{[...new Set(d.locations.map((l) => l.city))].join(", ")}</div>}
                  <span className="badge mt-2 bg-forest-100 text-forest-800" data-testid="verified-badge">{verifiedOn ? t("practitioners.verifiedOn", { date: fmtDate(verifiedOn, intl) }) : t("practitioners.verified")}</span>
                </div>
              </div>
              {services.length > 0 && <p className="mt-3 text-xs text-charcoal-600"><b>{t("practitioners.services")}:</b> {services.map((s) => t(`practMgmt.perm.${s}`)).join(" · ")}</p>}
              <p className="mt-3 line-clamp-3 text-sm text-charcoal-700">{d.bio}</p>
              <p className="mt-3 text-sm" data-testid="next-available">{slot ? t("practitioners.nextAvailable", { date: fmtDate(slot.date, intl), time: slot.time }) : t("practitioners.noSlots")}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm">{t("practitioners.fee")} <b>{inr(d.fee)}</b>{d.onlineFee ? <> · {t("practitioners.onlineFee")} {inr(d.onlineFee)}</> : null}{d.followUpFee ? <> · {t("practitioners.followUp")} {inr(d.followUpFee)}</> : null}</span>
                <div className="flex gap-2">
                  <Link href={`/practitioners/${d.slug}`} className="btn-outline btn-sm">{t("practitioners.profile")}</Link>
                  <Link href={`/appointments/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : system ? `&system=${system}` : ""}`} className="btn-primary btn-sm">{t("practitioners.book")}</Link>
                </div>
              </div>
            </div>
          );
        })}
        {!doctors.length && <p className="text-sm text-charcoal-500">{filtered ? t("practitioners.filter.noMatch") : t("practitioners.none")}</p>}
      </div>
      <p className="mt-10 text-sm"><Rich text={t("practitioners.joinCta")} tags={{ link: (c) => <Link href="/practitioners/join" className="text-forest-700 underline">{c}</Link> }} /></p>
    </div>
  );
}
