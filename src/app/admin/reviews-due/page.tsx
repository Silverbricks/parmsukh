import Link from "next/link";
import { requireAnyPermission } from "@/lib/auth";
import { PageHeader, Stat } from "@/components/ui";
import { reviewsDue } from "@/lib/review-due";
import { REVIEW_KINDS, REVIEW_SOON_DAYS, daysUntil, type ReviewKind } from "@/lib/review-due-rules";
import { fmtDate } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

/**
 * Knowledge › Reviews due (Growth Centre phase 3): every published health page whose review date has passed or is
 * within 60 days — conditions, library entries, formulas and articles — with a link to its editor.
 */
export default async function ReviewsDue({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requireAnyPermission(["content:review", "content:edit"]);
  const [{ kind }, t, locale] = await Promise.all([searchParams, getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const all = await reviewsDue();
  const filter = REVIEW_KINDS.find((k) => k === kind);
  const rows = filter ? all.filter((r) => r.kind === filter) : all;
  const today = new Date().toISOString().slice(0, 10);
  const n = (k: ReviewKind) => all.filter((r) => r.kind === k).length;
  return (
    <div className="space-y-6">
      <PageHeader title={t("growth.reviews.title")} sub={t("growth.reviews.sub", { days: String(REVIEW_SOON_DAYS) })} />
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label={t("growth.reviews.overdue")} value={<span data-testid="reviews-overdue">{all.filter((r) => r.state === "overdue").length}</span>} tone="red" href="/admin/reviews-due" />
        <Stat label={t("growth.reviews.soon")} value={<span data-testid="reviews-soon">{all.filter((r) => r.state === "soon").length}</span>} tone="gold" href="/admin/reviews-due" />
        {REVIEW_KINDS.map((k) => <Stat key={k} label={t(`growth.reviews.kind.${k}`)} value={n(k)} href={`/admin/reviews-due?kind=${k}`} />)}
      </div>
      {rows.length === 0 ? <p className="card text-sm text-forest-800" data-testid="reviews-none">{t("growth.reviews.none")}</p> : (
        <div className="card overflow-x-auto">
          <table className="table text-sm" data-testid="reviews-table">
            <thead><tr><th>{t("growth.reviews.col.page")}</th><th>{t("growth.reviews.col.kind")}</th><th>{t("growth.reviews.col.due")}</th><th>{t("growth.reviews.col.state")}</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => {
                const d = daysUntil(r.due, today);
                return (
                  <tr key={r.kind + r.id} data-testid={`review-${r.kind}-${r.id}`}>
                    <td>{r.name}</td>
                    <td>{t(`growth.reviews.kind.${r.kind}`)}</td>
                    <td>{fmtDate(r.due, intl)}</td>
                    <td>{r.state === "overdue"
                      ? <span className="badge bg-red-100 text-red-800">{t("growth.reviews.daysOver", { n: String(-d) })}</span>
                      : <span className="badge bg-gold-100 text-gold-700">{t("growth.reviews.daysLeft", { n: String(d) })}</span>}</td>
                    <td><Link href={r.editHref} className="btn-outline btn-sm">{t("growth.reviews.open")}</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-charcoal-600">{t("growth.reviews.note")}</p>
    </div>
  );
}
