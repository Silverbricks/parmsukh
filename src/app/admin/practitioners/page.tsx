import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, PageHeader, Stat } from "@/components/ui";
import { effectiveStatus, PRACTITIONER_STATUSES } from "@/lib/practitioners";
import { accountState, categoryOf, daysToExpiry, EXPIRY_ALERT_DAYS, PRACTITIONER_CATEGORIES, profileCompletion, verificationStatus } from "@/lib/practitioner-rules";
import { getT } from "@/i18n/server";

const STATUS_TONE: Record<string, string> = { APPROVED: "CONFIRMED", SUBMITTED: "REQUESTED", DRAFT: "PENDING" };
const ACCOUNT_TONE: Record<string, string> = { ACTIVE: "ACTIVE", INVITATION_PENDING: "PENDING", INVITATION_EXPIRED: "CANCELLED", NOT_INVITED: "GUEST", SUSPENDED: "DISABLED", DEACTIVATED: "DISABLED" };

// Practitioner management dashboard (Manage Practitioners SRS §6). Administrative details only.
export default async function AdminPractitioners({ searchParams }: { searchParams: Promise<{ status?: string; category?: string; account?: string; q?: string }> }) {
  const sp = await searchParams;
  const session = await requireAnyPermission(["doctors:manage", "practitioners:verify"]);
  const manage = can(session.role, "doctors:manage");
  const t = await getT();
  const now = new Date(), today = now.toISOString().slice(0, 10);
  const all = await db.doctor.findMany({
    include: {
      user: { select: { name: true, email: true, mobile: true, active: true, passwordHash: true } },
      documents: { select: { kind: true, status: true, expiresAt: true } },
      invites: { select: { kind: true, expiresAt: true, revokedAt: true, acceptedAt: true } },
      _count: { select: { availability: true, locations: { where: { active: true } } } },
    },
    orderBy: { createdAt: "asc" },
  });
  const rows = all.map((d) => ({
    d, status: effectiveStatus(d), category: categoryOf(d), account: accountState(d.user, d, d.invites, now),
    verification: verificationStatus(d.documents, d.registrationExpiry, today), expiry: daysToExpiry(d.registrationExpiry, today),
    completion: profileCompletion({ ...d, mobile: d.user.mobile }, d.documents, d._count.availability, d._count.locations).percent,
  }));
  const q = sp.q?.trim().toLowerCase().slice(0, 60);
  const list = rows.filter((r) => (!sp.status || r.status === sp.status) && (!sp.category || r.category === sp.category) && (!sp.account || r.account === sp.account)
    && (!q || [r.d.user.name, r.d.user.email, r.d.practitionerNo, r.d.code, r.d.registrationNo, r.d.username].some((v) => v?.toLowerCase().includes(q))));
  const tiles = {
    total: rows.length, verified: rows.filter((r) => r.status === "APPROVED" && r.d.verified).length,
    pending: rows.filter((r) => r.status === "SUBMITTED").length, invites: rows.filter((r) => r.account === "INVITATION_PENDING").length,
  };
  const expiring = rows.filter((r) => r.expiry !== null && r.expiry <= EXPIRY_ALERT_DAYS && r.d.active);
  const f = (k: string, v: string) => { const p = new URLSearchParams(Object.entries(sp).filter(([, x]) => x) as [string, string][]); if (v) p.set(k, v); else p.delete(k); return `/admin/practitioners?${p}`; };
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.practitioners")} sub={t("practMgmt.admin.sub")}
        actions={manage && <><Link href="/admin/practitioners/new" className="btn-primary" data-testid="add-practitioner">{t("practMgmt.admin.add")}</Link><Link href="/admin/practitioners/new?invite=1" className="btn-outline">{t("practMgmt.admin.invite")}</Link></>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="practitioner-stats">
        <Stat label={t("practMgmt.admin.total")} value={tiles.total} href="/admin/practitioners" />
        <Stat label={t("practMgmt.admin.verified")} value={tiles.verified} href={f("status", "APPROVED")} />
        <Stat label={t("practMgmt.admin.pending")} value={tiles.pending} tone="gold" href={f("status", "SUBMITTED")} />
        <Stat label={t("practMgmt.admin.invites")} value={tiles.invites} tone="gold" href={f("account", "INVITATION_PENDING")} />
      </div>
      {expiring.length > 0 && (
        <div className="card border-amber-300 bg-amber-50" data-testid="expiring">
          <h2 className="section-title">{t("practMgmt.admin.expiring")}</h2>
          <ul className="mt-2 space-y-1 text-sm">{expiring.map((r) => (
            <li key={r.d.id}><Link className="underline" href={`/admin/practitioners/${r.d.id}?tab=qualifications`}>{r.d.user.name}</Link> – {r.expiry! < 0 ? t("practMgmt.admin.expiredOn", { date: r.d.registrationExpiry! }) : t("practMgmt.admin.expiresIn", { days: r.expiry!, date: r.d.registrationExpiry! })}</li>
          ))}</ul>
        </div>
      )}
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder={t("practMgmt.admin.search")} aria-label={t("practMgmt.admin.search")} />
        <select name="status" className="input w-48" defaultValue={sp.status ?? ""} aria-label={t("admin.practitioners.status")}>
          <option value="">{t("admin.practitioners.all")}</option>
          {Object.entries(PRACTITIONER_STATUSES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.practitionerStatus", k, v)}</option>)}
        </select>
        <select name="category" className="input w-56" defaultValue={sp.category ?? ""} aria-label={t("practMgmt.form.category")}>
          <option value="">{t("practMgmt.admin.allCategories")}</option>
          {Object.keys(PRACTITIONER_CATEGORIES).map((k) => <option key={k} value={k}>{t(`practMgmt.category.${k}`)}</option>)}
        </select>
        <select name="account" className="input w-56" defaultValue={sp.account ?? ""} aria-label={t("practMgmt.admin.account")}>
          <option value="">{t("practMgmt.admin.allAccounts")}</option>
          {Object.keys(ACCOUNT_TONE).map((k) => <option key={k} value={k}>{t(`practMgmt.account.${k}`)}</option>)}
        </select>
        <button className="btn-primary">{t("admin.patients.search")}</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table" data-testid="admin-practitioners">
          <thead><tr>
            <th>{t("practMgmt.admin.id")}</th><th>{t("admin.practitioners.practitioner")}</th><th>{t("practMgmt.form.category")}</th><th>{t("practMgmt.admin.documents")}</th>
            <th>{t("admin.practitioners.status")}</th><th>{t("practMgmt.admin.account")}</th><th>{t("practMgmt.admin.profile")}</th><th>{t("registry.admin.actions")}</th>
          </tr></thead>
          <tbody>{list.map(({ d, status, category, account, verification, completion }) => (
            <tr key={d.id} data-testid={`pr-${d.practitionerNo ?? d.code}`}>
              <td className="font-mono text-xs">{d.practitionerNo ?? d.code}</td>
              <td>{d.user.name}<div className="text-xs text-charcoal-500">{d.user.email}{d.username && <> · <span className="font-mono">{d.username}</span></>}</div></td>
              <td className="text-xs">{t(`practMgmt.category.${category}`)}{d.categoryOther && ` (${d.categoryOther})`}</td>
              <td><Badge s={verification === "VERIFIED" ? "CONFIRMED" : verification === "REJECTED" || verification === "EXPIRED" ? "CANCELLED" : "PENDING"} text={t(`practMgmt.verification.${verification}`)} /></td>
              <td><Badge s={STATUS_TONE[status] ?? "CANCELLED"} text={t.label("labels.practitionerStatus", status, PRACTITIONER_STATUSES[status as keyof typeof PRACTITIONER_STATUSES] ?? status)} /></td>
              <td><Badge s={ACCOUNT_TONE[account]} text={t(`practMgmt.account.${account}`)} /></td>
              <td>{completion}%</td>
              <td>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-forest-700">
                  <Link href={`/admin/practitioners/${d.id}`} className="hover:underline">{t("practMgmt.action.view")}</Link>
                  {manage && <Link href={`/admin/practitioners/${d.id}?tab=profile`} className="hover:underline">{t("practMgmt.action.edit")}</Link>}
                  <Link href={`/admin/practitioners/${d.id}?tab=documents`} className="hover:underline">{t("practMgmt.action.verify")}</Link>
                  {manage && <Link href={`/admin/practitioners/${d.id}?tab=account`} className="hover:underline">{t("practMgmt.action.account")}</Link>}
                </div>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
