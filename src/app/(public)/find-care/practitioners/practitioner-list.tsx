import Link from "next/link";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";
import { SYSTEMS, SYSTEM_LABELS } from "@/lib/constants";
import { BOOKABLE_PRACTITIONER, PRACTICE_TYPES } from "@/lib/practitioners";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { languageNames } from "@/i18n/format";
import { Rich } from "@/i18n/rich";

/** Practitioner search (URL SRS): /find-care/practitioners, and /find-care/physiotherapists with the type fixed. */
export async function practitionersMetadata(physio = false) {
  const t = await getT();
  return { title: physio ? t("practitioners.physiotherapists") : t("practitioners.title") };
}

const MODES = ["online", "in-person", "phone"] as const;
type Mode = (typeof MODES)[number];

/** Only verified, approved, active practitioners are listed. */
export async function PractitionerList({ searchParams }: { searchParams: Promise<{ type?: string; system?: string; q?: string; city?: string; language?: string; mode?: string }> }) {
  const sp = await searchParams;
  const t = await getT();
  const locale = await getLocale();
  const type = sp.type === "PHYSIOTHERAPY" || sp.type === "NATURAL" ? sp.type : undefined;
  const system = sp.system && sp.system in SYSTEMS ? sp.system : undefined;
  const all = await db.doctor.findMany({ where: { ...BOOKABLE_PRACTITIONER, ...(type ? { practiceType: type } : {}) }, include: { user: true, locations: { where: { active: true } } }, orderBy: { createdAt: "asc" } });
  const inSystem = system ? all.filter((d) => d.systems.split(",").includes(system)) : all;
  // Search (SRS Physiotherapy §13): name or specialisation, city, language and how they consult. Lists are short, so filter here.
  const list = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);
  const q = (sp.q ?? "").trim().toLowerCase().slice(0, 80);
  const city = (sp.city ?? "").slice(0, 80);
  const language = (sp.language ?? "").slice(0, 40);
  const mode = MODES.includes(sp.mode as Mode) ? (sp.mode as Mode) : "";
  const cities = [...new Set(inSystem.flatMap((d) => d.locations.map((l) => l.city.trim())).filter(Boolean))].sort();
  const languages = [...new Set(inSystem.flatMap((d) => list(d.languages)))].sort();
  const doctors = inSystem.filter((d) =>
    (!q || [d.user.name, d.specialisations, d.qualifications].some((x) => x.toLowerCase().includes(q))) &&
    (!city || d.locations.some((l) => l.city.trim().toLowerCase() === city.toLowerCase())) &&
    (!language || list(d.languages).some((l) => l.toLowerCase() === language.toLowerCase())) &&
    (!mode || (mode === "online" ? d.onlineAvailable : mode === "in-person" ? d.inPersonAvailable : d.phoneAvailable)));
  const filtered = Boolean(q || city || language || mode);
  const clearHref = type === "PHYSIOTHERAPY" ? "/find-care/physiotherapists" : type ? `/find-care/practitioners?type=${type}` : system ? `/find-care/practitioners?system=${system}` : "/find-care/practitioners";
  const tab = (label: string, href: string, on: boolean) => <Link href={href} className={on ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{label}</Link>;
  return (
    <div className="container-p py-12">
      <h1 className="text-4xl font-semibold">{type === "PHYSIOTHERAPY" ? t("practitioners.physiotherapists") : t("practitioners.title")}</h1>
      <p className="mt-1 max-w-3xl text-sm text-charcoal-500">{t("practitioners.intro")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tab(t("practitioners.all"), "/find-care/practitioners", !type && !system)}
        {tab(t("practitioners.natural"), "/find-care/practitioners?type=NATURAL", type === "NATURAL" && !system)}
        {tab(t.label("labels.system", "PHYSIOTHERAPY", "Physiotherapy"), "/find-care/physiotherapists", type === "PHYSIOTHERAPY")}
        {(["HOMOEOPATHY", "AYURVEDA", "HERBAL", "WELLNESS"] as const).map((k) => tab(t.label("labels.system", k, SYSTEMS[k]), `/find-care/practitioners?system=${k}`, system === k))}
      </div>
      <form method="get" action={type === "PHYSIOTHERAPY" ? "/find-care/physiotherapists" : "/find-care/practitioners"} className="card mt-6 grid gap-3 md:grid-cols-5 md:items-end" data-testid="practitioner-search" role="search">
        {type === "NATURAL" && <input type="hidden" name="type" value={type} />}
        {system && <input type="hidden" name="system" value={system} />}
        <label className="text-sm md:col-span-2"><span className="label">{t("practitioners.filter.q")}</span>
          <input className="input mt-1 w-full" name="q" defaultValue={sp.q ?? ""} maxLength={80} placeholder={t("practitioners.filter.qHint")} /></label>
        <label className="text-sm"><span className="label">{t("practitioners.filter.city")}</span>
          <select className="input mt-1 w-full" name="city" defaultValue={city}><option value="">{t("practitioners.filter.any")}</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="text-sm"><span className="label">{t("practitioners.filter.language")}</span>
          <select className="input mt-1 w-full" name="language" defaultValue={language}><option value="">{t("practitioners.filter.any")}</option>{languages.map((l) => <option key={l} value={l}>{languageNames(l, LOCALES[locale].intl)}</option>)}</select></label>
        <label className="text-sm"><span className="label">{t("practitioners.filter.mode")}</span>
          <select className="input mt-1 w-full" name="mode" defaultValue={mode}><option value="">{t("practitioners.filter.any")}</option>{MODES.map((m) => <option key={m} value={m}>{t(`practitioners.filter.modes.${m}`)}</option>)}</select></label>
        <div className="flex gap-2 md:col-span-5"><button className="btn-primary btn-sm">{t("practitioners.filter.apply")}</button>{filtered && <Link href={clearHref} className="btn-outline btn-sm">{t("practitioners.filter.clear")}</Link>}</div>
      </form>
      {filtered && <p className="mt-3 text-sm text-charcoal-600" aria-live="polite" data-testid="practitioner-count">{t("practitioners.filter.count", { n: doctors.length })}</p>}
      <div className="mt-8 grid gap-6 md:grid-cols-2" data-testid="practitioner-list">
        {doctors.map((d) => (
          <div key={d.id} className="card">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest-100 font-serif text-2xl text-forest-800">
                {d.user.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 3)}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-semibold">{d.user.name}</h2>
                <div className="text-sm text-charcoal-500">{t.label("labels.practiceType", d.practiceType, PRACTICE_TYPES[d.practiceType as keyof typeof PRACTICE_TYPES])} · {d.systems.split(",").map((s) => t.label("labels.system", s, SYSTEM_LABELS[s] ?? s)).join(" · ")}</div>
                {d.specialisations && <div className="mt-1 text-xs text-charcoal-600">{list(d.specialisations).join(" · ")}</div>}
                <div className="mt-1 text-xs text-charcoal-500">{d.qualifications} · {t("practitioners.languages")}: {languageNames(d.languages, LOCALES[locale].intl)}</div>
                {d.locations.length > 0 && <div className="mt-1 text-xs text-charcoal-500">{[...new Set(d.locations.map((l) => l.city))].join(", ")}</div>}
                <span className="badge mt-2 bg-forest-100 text-forest-800">{t("practitioners.verified")}</span>
              </div>
            </div>
            <p className="mt-4 line-clamp-3 text-sm text-charcoal-700">{d.bio}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm">{t("practitioners.fee")} <b>{inr(d.fee)}</b>{d.followUpFee ? <> · {t("practitioners.followUp")} {inr(d.followUpFee)}</> : null}</span>
              <div className="flex gap-2">
                <Link href={`/practitioners/${d.slug}`} className="btn-outline btn-sm">{t("practitioners.profile")}</Link>
                <Link href={`/appointments/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : system ? `&system=${system}` : ""}`} className="btn-primary btn-sm">{t("practitioners.book")}</Link>
              </div>
            </div>
          </div>
        ))}
        {!doctors.length && <p className="text-sm text-charcoal-500">{filtered ? t("practitioners.filter.noMatch") : t("practitioners.none")}</p>}
      </div>
      <p className="mt-10 text-sm"><Rich text={t("practitioners.joinCta")} tags={{ link: (c) => <Link href="/practitioners/join" className="text-forest-700 underline">{c}</Link> }} /></p>
    </div>
  );
}
