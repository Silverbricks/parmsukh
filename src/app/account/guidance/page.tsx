import Link from "next/link";
import { db } from "@/lib/db";
import { contentSelect, localizeRows } from "@/lib/content-i18n";
import { requirePatient } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDateTime, parseJson } from "@/lib/format";
import { CONCERNS, type ConcernKey } from "@/lib/library";
import { AGE_BAND_LABELS, FOR_WHOM, OUTCOME_TEXT, type AgeBand, type Outcome } from "@/lib/guidance";
import { getLocale, getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";
import { LOCALES } from "@/i18n/config";

export default async function MyGuidance() {
  const { session } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const sessions = await db.guidanceSession.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "desc" }, take: 50 });
  const entryIds = [...new Set(sessions.flatMap((g) => parseJson<string[]>(g.entryIds, [])))];
  const entries = await localizeRows("library", await db.libraryEntry.findMany({ where: { id: { in: entryIds }, status: "PUBLISHED" }, select: contentSelect("library", { slug: true }) }));
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.guidance.title")} sub={t("dashboard.guidance.sub")} actions={<Link href="/health-guidance" className="btn-primary">{t("dashboard.guidance.new")}</Link>} />
      {sessions.length === 0 ? <Empty><Rich text={t("dashboard.guidance.none")} tags={{ link: (s) => <Link href="/health-guidance" className="underline">{s}</Link> }} /></Empty> : (
        <div className="space-y-3">
          {sessions.map((g) => (
            <div key={g.id} className="card">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <b>{t.label("labels.concern", g.concern, CONCERNS[g.concern as ConcernKey] ?? g.concern)}</b>
                <span className="text-charcoal-500">{fmtDateTime(g.createdAt, intl)}</span>
              </div>
              <div className="text-xs text-charcoal-500">{t.label("labels.forWhom", g.forWhom, FOR_WHOM[g.forWhom as keyof typeof FOR_WHOM])} · {t.label("messages.ageBand", g.ageBand, AGE_BAND_LABELS[g.ageBand as AgeBand])}</div>
              <p className="mt-1 text-sm">{t.label("guidance.outcome", `${g.outcome}.title`, OUTCOME_TEXT[g.outcome as Outcome]?.title ?? g.outcome)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {parseJson<string[]>(g.entryIds, []).map((id) => entries.find((e) => e.id === id)).filter(Boolean).map((e) => <Link key={e!.id} href={`/knowledge/${e!.slug}`} className="badge bg-ivory-200 text-charcoal-700">{e!.title}</Link>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
