import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDateTime, parseJson } from "@/lib/format";
import { CONCERNS, type ConcernKey } from "@/lib/library";
import { AGE_BAND_LABELS, FOR_WHOM, OUTCOME_TEXT, type AgeBand, type Outcome } from "@/lib/guidance";

export default async function MyGuidance() {
  const { session } = await requirePatient();
  const sessions = await db.guidanceSession.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "desc" }, take: 50 });
  const entryIds = [...new Set(sessions.flatMap((g) => parseJson<string[]>(g.entryIds, [])))];
  const entries = await db.libraryEntry.findMany({ where: { id: { in: entryIds }, status: "PUBLISHED" }, select: { id: true, slug: true, title: true } });
  return (
    <div className="space-y-6">
      <PageHeader title="Health Guidance" sub="Your past guidance. Only your choices are saved – never names or what you typed." actions={<Link href="/guidance" className="btn-primary">New guidance</Link>} />
      {sessions.length === 0 ? <Empty>No guidance yet. <Link href="/guidance" className="underline">Start now</Link>.</Empty> : (
        <div className="space-y-3">
          {sessions.map((g) => (
            <div key={g.id} className="card">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <b>{CONCERNS[g.concern as ConcernKey] ?? g.concern}</b>
                <span className="text-charcoal-500">{fmtDateTime(g.createdAt)}</span>
              </div>
              <div className="text-xs text-charcoal-500">{FOR_WHOM[g.forWhom as keyof typeof FOR_WHOM]} · {AGE_BAND_LABELS[g.ageBand as AgeBand]}</div>
              <p className="mt-1 text-sm">{OUTCOME_TEXT[g.outcome as Outcome]?.title}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {parseJson<string[]>(g.entryIds, []).map((id) => entries.find((e) => e.id === id)).filter(Boolean).map((e) => <Link key={e!.id} href={`/library/${e!.slug}`} className="badge bg-ivory-200 text-charcoal-700">{e!.title}</Link>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
