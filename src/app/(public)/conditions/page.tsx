import Link from "next/link";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";
import { ConditionFinder } from "@/components/condition-finder";
import { HealthHubGrid } from "@/components/health-hub-grid";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Health Hub – health conditions A–Z",
  description: "Plain-language information on common health concerns: causes, signs, self-care, natural approaches with evidence labels, and when to see a doctor.",
};

export default async function Conditions({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title="Health conditions" what="Health information" />;
  const sp = await searchParams;
  const category = sp.category && sp.category in CONDITION_CATEGORIES ? (sp.category as ConditionCategory) : undefined;
  const q = sp.q?.trim().slice(0, 80);
  const rows = await db.healthCondition.findMany({
    where: { status: "PUBLISHED", ...(category ? { category } : {}), ...(q ? { OR: [{ name: { contains: q } }, { altNames: { contains: q } }, { summary: { contains: q } }, { symptoms: { contains: q } }] } : {}) },
    select: { slug: true, name: true, category: true, summary: true },
    orderBy: { name: "asc" },
  });
  return (
    <div className="container-p py-10">
      <h1 className="text-4xl font-semibold">{category ? CONDITION_CATEGORIES[category] : "PARMSUKH Health Hub"}</h1>
      <p className="mt-1 max-w-3xl text-sm text-charcoal-500">General information reviewed by our content team: what a condition is, common causes and signs, everyday self-care, what Ayurveda, Homoeopathy and herbal traditions say (with the strength of the evidence), and when to see a doctor.</p>
      <div className="card mt-6"><ConditionFinder category={category} q={q} /></div>
      {!category && !q && <div className="mt-6"><HealthHubGrid /></div>}
      <h2 className="mt-8 text-2xl font-semibold">{category || q ? "Results" : "Health conditions A–Z"}</h2>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {Object.entries(CONDITION_CATEGORIES).map(([k, v]) => (
          <Link key={k} href={`/conditions?category=${k}`} className={`rounded-full border px-3 py-1 ${category === k ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 hover:border-forest-500"}`}>{v}</Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="condition-list">
        {rows.map((c) => (
          <Link key={c.slug} href={`/conditions/${c.slug}`} className="card block hover:border-forest-400">
            <div className="text-xs uppercase tracking-wide text-charcoal-500">{CONDITION_CATEGORIES[c.category as ConditionCategory]}</div>
            <div className="mt-1 text-lg font-semibold text-forest-800">{c.name}</div>
            <p className="mt-1 line-clamp-3 text-sm text-charcoal-600">{c.summary}</p>
          </Link>
        ))}
      </div>
      {rows.length === 0 && (
        <div className="card mt-6 space-y-2 text-sm" data-testid="no-conditions">
          <p>We don&apos;t have a page on that yet.</p>
          <p>You can <Link href="/guidance" className="underline">use health guidance</Link>, <Link href="/library" className="underline">browse the health library</Link>, <Link href="/book" className="underline">book an appointment</Link> or <Link href="/ask" className="underline">ask us</Link>.</p>
        </div>
      )}
    </div>
  );
}
