import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Empty, Notice, PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";
import { sweepExpired } from "@/lib/emergency";
import { RECORD_KINDS, RECORD_STATUSES, todayYmd } from "@/lib/emergency-rules";

const TONE: Record<string, string> = {
  DRAFT: "bg-stone-200 text-stone-800", VERIFIED: "bg-forest-100 text-forest-800", EXPIRED: "bg-red-100 text-red-800", ARCHIVED: "bg-stone-100 text-stone-500",
};

/** /admin/emergency-services (SRS §10): every emergency record with its verification state. Super Admin only. */
export default async function AdminEmergency({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission("emergency:manage");
  const sp = await searchParams;
  const t = await getT();
  const expiredNow = await sweepExpired();
  const where = {
    ...(sp.country ? { countryCode: sp.country.toUpperCase() } : {}),
    ...(sp.kind ? { kind: sp.kind } : {}),
    ...(sp.status ? { status: sp.status } : { status: { not: "ARCHIVED" } }),
  };
  const soon = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  const [rows, countries, expired, dueSoon] = await Promise.all([
    db.emergencyRecord.findMany({ where, orderBy: [{ countryCode: "asc" }, { kind: "asc" }, { sort: "asc" }], take: 500 }),
    db.country.findMany({ where: { emergencyActive: true }, orderBy: { name: "asc" }, select: { code: true, name: true } }),
    db.emergencyRecord.count({ where: { status: "EXPIRED" } }),
    db.emergencyRecord.count({ where: { status: "VERIFIED", nextReview: { gte: todayYmd(), lte: soon } } }),
  ]);
  const filter = (k: string, value: string, options: [string, string][]) => (
    <select name={k} defaultValue={value} className="input w-auto">
      <option value="">{t(`emergency.admin.all.${k}`)}</option>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.admin.title")} sub={t("emergency.admin.sub")} actions={<>
        <Link href="/admin/emergency-services/new" className="btn-primary" data-testid="em-new">{t("emergency.admin.new")}</Link>
        <Link href="/admin/emergency-services/countries" className="btn-outline">{t("emergency.admin.countries")}</Link>
      </>} />
      <Notice tone="warn">{t("emergency.admin.rule")}</Notice>
      {(expired > 0 || expiredNow > 0) && <Notice tone="error"><span data-testid="em-expired-flag">{t("emergency.admin.expiredFlag", { count: expired })}</span></Notice>}
      {dueSoon > 0 && <Notice tone="info">{t("emergency.admin.dueSoon", { count: dueSoon })}</Notice>}
      <form className="flex flex-wrap items-end gap-2">
        {filter("country", sp.country ?? "", countries.map((c) => [c.code, c.name]))}
        {filter("kind", sp.kind ?? "", RECORD_KINDS.map((k) => [k, t.label("emergency.admin.kind", k, k)]))}
        {filter("status", sp.status ?? "", RECORD_STATUSES.map((k) => [k, t.label("emergency.admin.status", k, k)]))}
        <button className="btn-outline">{t("emergency.admin.filter")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("emergency.admin.none")}</Empty> : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm" data-testid="em-records">
            <thead className="bg-stone-50 text-left"><tr>
              {["country", "kind", "name", "number", "status", "nextReview", "approvedBy"].map((h) => <th key={h} className="px-3 py-2">{t(`emergency.admin.col.${h}`)}</th>)}
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-stone-200" data-testid={`em-row-${r.countryCode}-${r.status}`}>
                  <td className="px-3 py-2">{r.countryCode}{r.regionCode ? ` · ${r.regionCode}` : ""}</td>
                  <td className="px-3 py-2">{t.label("emergency.admin.kind", r.kind, r.kind)}{r.serviceType ? ` · ${t.label("emergency.types", r.serviceType, r.serviceType)}` : ""}{r.kind === "INSTRUCTION" ? ` · ${r.locale}` : ""}</td>
                  <td className="px-3 py-2"><Link className="text-forest-800 underline" href={`/admin/emergency-services/${r.id}`}>{r.name}</Link></td>
                  <td className="px-3 py-2 font-mono">{r.number || "—"}</td>
                  <td className="px-3 py-2"><span className={`badge ${TONE[r.status] ?? ""}`}>{t.label("emergency.admin.status", r.status, r.status)}</span></td>
                  <td className="px-3 py-2">{r.nextReview ?? "—"}</td>
                  <td className="px-3 py-2">{r.approvedBy || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
