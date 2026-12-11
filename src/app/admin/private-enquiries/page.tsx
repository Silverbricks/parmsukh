import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { PrivateStatusBadge } from "@/components/private-thread";
import { OPEN_STATUSES, PRIVATE_STATUSES, isPrivateStatus } from "@/lib/private-enquiries";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("mens.admin.title") };
}

/** Private enquiries (Men's Health SRS §7). The list shows no identities and no health details: opening one is audited. */
export default async function PrivateEnquiries({ searchParams }: { searchParams: Promise<{ status?: string; priority?: string }> }) {
  await requirePermission("private:manage");
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const intl = LOCALES[locale].intl;
  const status = isPrivateStatus(sp.status) ? sp.status : undefined;
  const priority = sp.priority === "PROMPT" ? "PROMPT" : undefined;
  const where = { ...(status ? { status } : { status: { in: OPEN_STATUSES } }), ...(priority ? { priority } : {}) };
  const [rows, counts] = await Promise.all([
    db.privateEnquiry.findMany({ where, orderBy: [{ priority: "desc" }, { lastActivityAt: "desc" }], take: 200, select: { id: true, ref: true, status: true, priority: true, displayName: true, userId: true, assignedDoctorId: true, deletionRequestedAt: true, erasedAt: true, lastActivityAt: true, createdAt: true, country: true } }),
    db.privateEnquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  return (
    <div className="space-y-6">
      <PageHeader title={t("mens.admin.title")} sub={t("mens.admin.sub")} />
      <div className="flex flex-wrap gap-2 text-xs" data-testid="private-counts">
        {Object.keys(PRIVATE_STATUSES).map((k) => <span key={k} className="badge bg-ivory-200 text-charcoal-700">{t.label("mens.status", k, k)}: {count[k] ?? 0}</span>)}
      </div>
      <form className="card flex flex-wrap gap-2">
        <select className="input w-56" name="status" defaultValue={sp.status ?? ""}><option value="">{t("mens.admin.open")}</option>{Object.entries(PRIVATE_STATUSES).map(([k, v]) => <option key={k} value={k}>{t.label("mens.status", k, v)}</option>)}</select>
        <select className="input w-48" name="priority" defaultValue={sp.priority ?? ""}><option value="">{t("mens.admin.anyPriority")}</option><option value="PROMPT">{t("mens.priority.PROMPT")}</option></select>
        <button className="btn-primary">{t("admin.enquiries.show")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("mens.admin.none")}</Empty> : (
        <div className="space-y-2" data-testid="private-list">
          {rows.map((e) => (
            <Link key={e.id} href={`/admin/private-enquiries/${e.ref}`} className="card flex flex-wrap items-center gap-3 hover:bg-ivory-50" data-testid={`private-${e.ref}`}>
              <b>{e.ref}</b><PrivateStatusBadge t={t} status={e.status} />
              {e.priority === "PROMPT" && <span className="badge bg-amber-100 text-amber-900">{t("mens.priority.PROMPT")}</span>}
              {e.deletionRequestedAt && !e.erasedAt && <span className="badge bg-red-100 text-red-800">{t("mens.admin.deletionRequested")}</span>}
              <span className="text-sm">{e.displayName}</span>
              <span className="text-xs text-charcoal-500">{e.userId ? t("admin.enquiries.registered") : t("admin.enquiries.guest")} · {e.country} · {e.assignedDoctorId ? t("mens.admin.assigned") : t("mens.admin.unassigned")} · {fmtDateTime(e.lastActivityAt, intl)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
