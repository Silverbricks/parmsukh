import Link from "next/link";
import { db } from "@/lib/db";
import { LIBRARY_SYSTEMS, type LibrarySystem } from "@/lib/library";
import { EvidenceBadge } from "@/components/library-entry";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";

export const dynamic = "force-dynamic";
export const metadata = { title: "Health Library" };

const INTRO: Record<LibrarySystem, string> = {
  HOMOEOPATHY: "Remedy references with their historical descriptions. Reliable scientific evidence does not show homoeopathy to be an effective treatment for disease; it is not a substitute for medical care.",
  AYURVEDA: "Ayurvedic principles, practices, herbs and preparations, with their traditional use and safety information.",
  HERBAL: "Herbal ingredients and natural products: what they are, how they have been used, and what to watch out for.",
  WELLNESS: "Natural wellness practices and lifestyle, with their traditional use and safety information.",
  EDUCATION: "General wellness education: sleep, activity, diet and everyday wellbeing. Information only, not personal advice.",
};

export default async function Library({ searchParams }: { searchParams: Promise<{ system?: string; q?: string }> }) {
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title="Health Library" what="The health library" />;
  const sp = await searchParams;
  const system = sp.system && sp.system in LIBRARY_SYSTEMS ? (sp.system as LibrarySystem) : undefined;
  const q = sp.q?.slice(0, 80);
  const entries = await db.libraryEntry.findMany({
    where: { status: "PUBLISHED", ...(system ? { system } : {}), ...(q ? { OR: [{ title: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }] } : {}) },
    orderBy: { title: "asc" },
  });
  return (
    <div className="container-p py-10">
      <h1 className="text-4xl font-semibold">{system ? LIBRARY_SYSTEMS[system] : "Health Library"}</h1>
      <p className="mt-2 max-w-3xl text-sm text-charcoal-600">{system ? INTRO[system] : "Reviewed education on Homoeopathy, Ayurveda, herbal and natural wellness. Each entry shows how strong the evidence is, kept apart from its traditional use."}</p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link href="/library" className={`rounded-full px-4 py-1.5 text-sm ${!system ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>All</Link>
        {Object.entries(LIBRARY_SYSTEMS).map(([k, v]) => (
          <Link key={k} href={`/library?system=${k}`} className={`rounded-full px-4 py-1.5 text-sm ${system === k ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{v}</Link>
        ))}
        <form action="/library" className="ml-auto flex gap-2">
          {system && <input type="hidden" name="system" value={system} />}
          <input className="input w-56" name="q" defaultValue={q} placeholder="Search the library" aria-label="Search the library" />
          <button className="btn-primary">Search</button>
        </form>
      </div>
      {entries.length === 0 ? <p className="mt-8 text-sm text-charcoal-500">No published entries{q ? " match your search" : " yet"}.</p> : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((e) => (
            <Link key={e.id} href={`/library/${e.slug}`} className="card block transition hover:shadow-md">
              <div className="text-xs uppercase tracking-wide text-charcoal-500">{LIBRARY_SYSTEMS[e.system as LibrarySystem]}</div>
              <div className="mt-1 text-lg font-semibold">{e.title}</div>
              {e.altNames && <div className="text-xs text-charcoal-500">{e.altNames}</div>}
              <p className="mt-2 line-clamp-3 text-sm text-charcoal-700">{e.summary}</p>
              <div className="mt-3"><EvidenceBadge label={e.evidenceLabel} /></div>
            </Link>
          ))}
        </div>
      )}
      <p className="mt-10 text-xs text-charcoal-500">Educational information only, not a diagnosis or prescription. Do not stop or delay medical treatment. In an emergency call your local emergency number (India: 112).</p>
    </div>
  );
}
