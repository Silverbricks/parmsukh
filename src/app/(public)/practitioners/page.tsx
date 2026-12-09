import Link from "next/link";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";
import { SYSTEMS, SYSTEM_LABELS } from "@/lib/constants";
import { BOOKABLE_PRACTITIONER, PRACTICE_TYPES } from "@/lib/practitioners";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { languageNames } from "@/i18n/format";
import { Rich } from "@/i18n/rich";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("practitioners.title") };
}

/** Only verified, approved, active practitioners are listed. */
export default async function Practitioners({ searchParams }: { searchParams: Promise<{ type?: string; system?: string }> }) {
  const sp = await searchParams;
  const t = await getT();
  const locale = await getLocale();
  const type = sp.type === "PHYSIOTHERAPY" || sp.type === "NATURAL" ? sp.type : undefined;
  const system = sp.system && sp.system in SYSTEMS ? sp.system : undefined;
  const all = await db.doctor.findMany({ where: { ...BOOKABLE_PRACTITIONER, ...(type ? { practiceType: type } : {}) }, include: { user: true, locations: { where: { active: true } } }, orderBy: { createdAt: "asc" } });
  const doctors = system ? all.filter((d) => d.systems.split(",").includes(system)) : all;
  const tab = (label: string, href: string, on: boolean) => <Link href={href} className={on ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{label}</Link>;
  return (
    <div className="container-p py-12">
      <h1 className="text-4xl font-semibold">{type === "PHYSIOTHERAPY" ? t("practitioners.physiotherapists") : t("practitioners.title")}</h1>
      <p className="mt-1 max-w-3xl text-sm text-charcoal-500">{t("practitioners.intro")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tab(t("practitioners.all"), "/practitioners", !type && !system)}
        {tab(t("practitioners.natural"), "/practitioners?type=NATURAL", type === "NATURAL" && !system)}
        {tab(t.label("labels.system", "PHYSIOTHERAPY", "Physiotherapy"), "/practitioners?type=PHYSIOTHERAPY", type === "PHYSIOTHERAPY")}
        {(["HOMOEOPATHY", "AYURVEDA", "HERBAL", "WELLNESS"] as const).map((k) => tab(t.label("labels.system", k, SYSTEMS[k]), `/practitioners?system=${k}`, system === k))}
      </div>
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
                <Link href={`/book?doctor=${d.id}${d.practiceType === "PHYSIOTHERAPY" ? "&system=PHYSIOTHERAPY" : system ? `&system=${system}` : ""}`} className="btn-primary btn-sm">{t("practitioners.book")}</Link>
              </div>
            </div>
          </div>
        ))}
        {!doctors.length && <p className="text-sm text-charcoal-500">{t("practitioners.none")}</p>}
      </div>
      <p className="mt-10 text-sm"><Rich text={t("practitioners.joinCta")} tags={{ link: (c) => <Link href="/practitioner-signup" className="text-forest-700 underline">{c}</Link> }} /></p>
    </div>
  );
}
