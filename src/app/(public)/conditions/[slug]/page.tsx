import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { BOOKABLE_PRACTITIONER } from "@/lib/practitioners";
import { SYSTEM_LABELS } from "@/lib/constants";
import { splitCsv } from "@/lib/conditions";
import { siteUrl } from "@/lib/site";
import { fmtDate } from "@/lib/format";
import { ConditionView } from "@/components/condition-view";
import { FeatureOff } from "@/components/feature-off";

export const dynamic = "force-dynamic";

const published = (slug: string) => db.healthCondition.findFirst({ where: { slug, status: "PUBLISHED" } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await published((await params).slug);
  if (!c) return { title: "Not found" };
  const description = c.seoDescription || c.summary.slice(0, 155);
  return { title: c.seoTitle || c.name, description, alternates: { canonical: `/conditions/${c.slug}` }, openGraph: { title: c.seoTitle || c.name, description, type: "article" } };
}

export default async function ConditionPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title="Health conditions" what="Health information" />;
  const c = await published((await params).slug);
  if (!c) notFound();
  const systems = splitCsv(c.practitionerSystems);
  const slugs = splitCsv(c.relatedEntries);
  const [country, practitioners, entries] = await Promise.all([
    db.country.findUnique({ where: { code: DEFAULT_COUNTRY } }),
    systems.length ? db.doctor.findMany({ where: { ...BOOKABLE_PRACTITIONER }, include: { user: { select: { name: true } } }, take: 20 }) : Promise.resolve([]),
    slugs.length ? db.libraryEntry.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED" }, select: { slug: true, title: true } }) : Promise.resolve([]),
  ]);
  const matching = practitioners.filter((d) => d.systems.split(",").some((s) => systems.includes(s))).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MedicalWebPage", name: c.name, url: `${siteUrl()}/conditions/${c.slug}`,
    description: c.seoDescription || c.summary.slice(0, 155), lastReviewed: (c.publishedAt ?? c.updatedAt).toISOString().slice(0, 10),
    about: { "@type": "MedicalCondition", name: c.name }, audience: { "@type": "Patient" },
  };
  return (
    <div className="container-p grid gap-8 py-10 lg:grid-cols-[1fr_300px]">
      <div className="max-w-3xl">
        <Link href={`/conditions?category=${c.category}`} className="text-sm text-forest-700 underline">← Health conditions</Link>
        <div className="mt-4"><ConditionView c={c} emergencyNumber={country?.emergencyNumber || "112"} /></div>
        <p className="mt-6 text-xs text-charcoal-500">Reviewed {fmtDate((c.publishedAt ?? c.updatedAt).toISOString().slice(0, 10))}{c.reviewDue ? ` · next review by ${fmtDate(c.reviewDue)}` : ""} · version {c.version}. This page is general information, not a diagnosis or personal advice.</p>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </div>
      <aside className="space-y-4">
        {matching.length > 0 && (
          <div className="card space-y-3" data-testid="condition-practitioners">
            <h2 className="font-semibold">Find a practitioner</h2>
            {matching.map((d) => (
              <Link key={d.id} href={`/practitioners/${d.slug}`} className="block rounded-lg border border-ivory-200 p-3 hover:border-forest-400">
                <div className="font-medium">{d.user.name}</div>
                <div className="text-xs text-charcoal-500">{d.systems.split(",").map((s) => SYSTEM_LABELS[s] ?? s).join(" · ")}</div>
              </Link>
            ))}
            <Link href={`/book?system=${systems[0]}`} className="btn-primary w-full">Book an appointment</Link>
          </div>
        )}
        {entries.length > 0 && (
          <div className="card space-y-2">
            <h2 className="font-semibold">In the health library</h2>
            <ul className="space-y-1 text-sm">{entries.map((e) => <li key={e.slug}><Link className="text-forest-700 underline" href={`/library/${e.slug}`}>{e.title}</Link></li>)}</ul>
          </div>
        )}
        <div className="card space-y-2 text-sm">
          <h2 className="font-semibold">Questions?</h2>
          <p className="text-charcoal-600">We can help you find the right practitioner or book an appointment.</p>
          <Link href="/ask" className="btn-outline w-full">Ask Parmsukh</Link>
        </div>
      </aside>
    </div>
  );
}
