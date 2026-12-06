import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { LibraryEntryView } from "@/components/library-entry";
import { fmtDate } from "@/lib/format";

import { DEFAULT_COUNTRY, featureLive } from "@/lib/countries";
import { FeatureOff } from "@/components/feature-off";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = await db.libraryEntry.findUnique({ where: { slug: (await params).slug }, select: { slug: true, title: true, summary: true, status: true } });
  if (!e || e.status !== "PUBLISHED") return { title: "Not found" };
  return { title: e.title, description: e.summary.slice(0, 155), alternates: { canonical: `/library/${e.slug}` } };
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await featureLive(DEFAULT_COUNTRY, "libraryEnabled"))) return <FeatureOff title="Health Library" what="The health library" />;
  const { slug } = await params;
  const e = await db.libraryEntry.findUnique({ where: { slug } });
  if (!e || e.status !== "PUBLISHED") notFound();
  return (
    <div className="container-p max-w-3xl py-10">
      <nav className="mb-4 text-sm text-charcoal-500"><Link href="/library" className="hover:underline">Health Library</Link> / <Link href={`/library?system=${e.system}`} className="hover:underline">{e.system.charAt(0) + e.system.slice(1).toLowerCase()}</Link></nav>
      <LibraryEntryView e={e} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/guidance" className="btn-outline">Get health guidance</Link>
        <Link href="/practitioners" className="btn-primary">Find a practitioner</Link>
      </div>
      <p className="mt-6 text-xs text-charcoal-500">Reviewed {e.publishedAt ? fmtDate(e.publishedAt) : ""} · version {e.version}{e.reviewDue ? ` · next review by ${fmtDate(e.reviewDue)}` : ""}. Educational information only – not a diagnosis or prescription.</p>
    </div>
  );
}
