import { notFound } from "next/navigation";
import { getPolicy, isPolicySlug, policyBlocks } from "@/lib/policies";
import { getT } from "@/i18n/server";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isPolicySlug(slug)) return {};
  const t = await getT();
  return { title: t(`policies.title.${slug}`), alternates: { canonical: `/policies/${slug}` } };
}

/** A store policy in the owner's own words; 404 until it is published in Admin › Store policies. */
export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isPolicySlug(slug)) notFound();
  const p = await getPolicy(slug);
  if (!p.published) notFound();
  const t = await getT();
  return (
    <div className="container-p max-w-3xl py-12 text-sm leading-relaxed text-charcoal-700" data-testid="policy-page">
      <h1 className="text-4xl font-semibold">{t(`policies.title.${slug}`)}</h1>
      {p.updatedAt && <p className="mt-2 text-xs text-charcoal-500">{t("policies.updated", { date: fmtDate(new Date(p.updatedAt)) })}</p>}
      {policyBlocks(p.text).map((b, i) => (b.type === "h"
        ? <h2 key={i} className="mt-6 text-xl font-semibold">{b.text}</h2>
        : <p key={i} className="mt-3 whitespace-pre-line">{b.text}</p>))}
    </div>
  );
}
