import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { Notice, PageHeader, Stat } from "@/components/ui";
import { sendMemberRemindersNow } from "@/app/actions/members";
import { listMembers } from "@/lib/members";
import { EXPIRY_REMINDER_DAYS, EXPIRING_SOON_DAYS, MEMBER_FILTERS } from "@/lib/member-rules";
import { fmtDate } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

const TONE: Record<string, string> = { active: "bg-forest-100 text-forest-800", expiring: "bg-gold-100 text-gold-700", expired: "bg-ivory-200 text-charcoal-700", revoked: "bg-red-100 text-red-800", scheduled: "bg-ivory-200 text-charcoal-700" };

/**
 * Customers › Members (Growth Centre phase 4): everyone with premium health library access, by state, with expiry
 * and reminder status. Granting, renewing and revoking stay on the premium access page. Email addresses are masked.
 */
export default async function Members({ searchParams }: { searchParams: Promise<{ f?: string; q?: string; sent?: string }> }) {
  await requirePermission("library:premium");
  const [{ f, q = "", sent }, t, locale] = await Promise.all([searchParams, getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const filter = MEMBER_FILTERS.find((x) => x === f) ?? "active";
  const { rows, counts } = await listMembers(filter, q.slice(0, 80));
  const href = (x: string) => `/admin/members?f=${x}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  return (
    <div className="space-y-6">
      <PageHeader title={t("growth.members.title")} sub={t("growth.members.sub", { soon: String(EXPIRING_SOON_DAYS), remind: String(EXPIRY_REMINDER_DAYS) })}
        actions={<div className="flex flex-wrap gap-2"><form action={sendMemberRemindersNow}><button className="btn-outline" data-testid="members-remind-now">{t("growth.members.remindNow")}</button></form><Link href="/admin/health-library/access" className="btn-outline">{t("growth.members.manage")}</Link></div>} />
      {sent !== undefined && /^\d{1,5}$/.test(sent) && <div role="status" data-testid="members-sent"><Notice tone="ok">{t("growth.members.sent", { n: sent })}</Notice></div>}
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label={t("growth.members.f.active")} value={<span data-testid="members-count-active">{counts.active + counts.expiring}</span>} href={href("active")} />
        <Stat label={t("growth.members.f.expiring")} value={<span data-testid="members-count-expiring">{counts.expiring}</span>} tone="gold" href={href("expiring")} />
        <Stat label={t("growth.members.f.expired")} value={<span data-testid="members-count-expired">{counts.expired}</span>} href={href("expired")} />
        <Stat label={t("growth.members.f.revoked")} value={<span data-testid="members-count-revoked">{counts.revoked}</span>} tone="red" href={href("revoked")} />
      </div>
      <form className="card flex flex-wrap items-end gap-3" action="/admin/members">
        <input type="hidden" name="f" value={filter} />
        <label className="block flex-1 text-sm"><span className="label">{t("growth.members.search")}</span><input className="input" name="q" defaultValue={q} maxLength={80} /></label>
        <button className="btn-primary">{t("growth.members.searchButton")}</button>
        <nav className="flex flex-wrap gap-2 text-sm" aria-label={t("growth.members.filters")}>
          {MEMBER_FILTERS.map((x) => <Link key={x} href={href(x)} aria-current={x === filter ? "page" : undefined} className={`rounded-full px-3 py-1 ${x === filter ? "bg-forest-700 text-white" : "bg-ivory-100"}`}>{t(`growth.members.f.${x}`)}</Link>)}
        </nav>
      </form>
      {rows.length === 0 ? <p className="card text-sm" data-testid="members-none">{t("growth.members.none")}</p> : (
        <div className="card overflow-x-auto">
          <table className="table text-sm" data-testid="members-table">
            <thead><tr><th>{t("growth.members.col.member")}</th><th>{t("growth.members.col.access")}</th><th>{t("growth.members.col.source")}</th><th>{t("growth.members.col.period")}</th><th>{t("growth.members.col.state")}</th><th>{t("growth.members.col.reminder")}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} data-testid={`member-${r.id}`}>
                  <td><b>{r.name}</b>{r.patientCode && <span className="ml-1 text-xs text-charcoal-500">{r.patientCode}</span>}<br /><span className="text-xs text-charcoal-500">{r.email}</span></td>
                  <td>{r.scope === "ALL" ? t("growth.members.all") : r.condition || t("growth.members.oneGuide")}</td>
                  <td>{t(`growth.members.src.${r.source}`)}</td>
                  <td className="text-xs">{fmtDate(r.startsAt, intl)} → {r.expiresAt ? fmtDate(r.expiresAt, intl) : t("growth.members.noEnd")}</td>
                  <td><span className={`badge ${TONE[r.state]}`}>{t(`growth.members.state.${r.state}`)}</span>{r.daysLeft !== null && (r.state === "active" || r.state === "expiring") && <span className="ml-1 text-xs">{t("growth.members.daysLeft", { n: String(r.daysLeft) })}</span>}</td>
                  <td className="text-xs">{r.reminded ? t("growth.members.reminded") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
