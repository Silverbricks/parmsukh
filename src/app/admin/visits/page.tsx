import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { PageHeader, Stat } from "@/components/ui";
import { visitReport } from "@/lib/visits";
import { VISIT_KEEP_DAYS, VISIT_RANGES } from "@/lib/visit-rules";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

/**
 * Overview › Visits (Growth Centre phase 6): first-party daily visit totals per public page. No cookie, visitor ID or
 * IP address is kept, private pages are never counted, and Do Not Track / Global Privacy Control are honoured.
 */
export default async function Visits({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requirePermission("reports:view");
  const [{ days: d }, t, locale] = await Promise.all([searchParams, getT(), getLocale()]);
  const days = VISIT_RANGES.find((x) => String(x) === d) ?? 30;
  const intl = LOCALES[locale].intl;
  const r = await visitReport(days);
  const max = Math.max(1, ...r.series.map((x) => x.count));
  const nf = new Intl.NumberFormat(intl);
  const n = (v: number) => nf.format(v);
  return (
    <div className="space-y-6">
      <PageHeader title={t("growth.visits.title")} sub={t("growth.visits.sub", { keep: String(Math.round(VISIT_KEEP_DAYS / 30)) })} />
      <nav className="flex flex-wrap gap-2 text-sm" aria-label={t("growth.visits.range")}>
        {VISIT_RANGES.map((x) => <Link key={x} href={`/admin/visits?days=${x}`} aria-current={x === days ? "page" : undefined} className={`rounded-full px-3 py-1 ${x === days ? "bg-forest-700 text-white" : "bg-ivory-100"}`}>{t("growth.visits.days", { n: String(x) })}</Link>)}
      </nav>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t("growth.visits.total", { n: String(days) })} value={<span data-testid="visits-total">{n(r.total)}</span>} />
        <Stat label={t("growth.visits.previous", { n: String(days) })} value={<span data-testid="visits-previous">{n(r.previous)}</span>} />
        <Stat label={t("growth.visits.perDay")} value={n(Math.round(r.total / days))} />
      </div>
      <section className="card" aria-labelledby="visits-daily">
        <h2 id="visits-daily" className="font-semibold">{t("growth.visits.daily")}</h2>
        <ol className="mt-3 flex h-32 items-end gap-px" data-testid="visits-chart">
          {r.series.map((x) => (
            <li key={x.day} className="flex h-full flex-1 items-end" title={`${x.day}: ${n(x.count)}`}>
              <span className="block w-full rounded-t bg-forest-600" style={{ height: `${Math.max(x.count ? 2 : 0, (x.count / max) * 100)}%` }} />
              <span className="sr-only">{x.day}: {n(x.count)}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="card overflow-x-auto" aria-labelledby="visits-top">
        <h2 id="visits-top" className="font-semibold">{t("growth.visits.top")}</h2>
        {r.top.length === 0 ? <p className="mt-2 text-sm" data-testid="visits-none">{t("growth.visits.none")}</p> : (
          <table className="table mt-2 text-sm" data-testid="visits-top-table">
            <thead><tr><th>{t("growth.visits.page")}</th><th className="text-right">{t("growth.visits.count")}</th></tr></thead>
            <tbody>{r.top.map((x) => <tr key={x.path} data-testid={`visit-row-${x.path}`}><td><a href={x.path} className="text-forest-700 underline" target="_blank" rel="noopener">{x.path}</a></td><td className="text-right">{n(x.count)}</td></tr>)}</tbody>
          </table>
        )}
      </section>
      <p className="text-xs text-charcoal-600" data-testid="visits-privacy">{t("growth.visits.privacy")}</p>
    </div>
  );
}
