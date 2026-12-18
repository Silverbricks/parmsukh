import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { Badge, Empty, Field, PageHeader, Stat } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { sendPatientAccessLink } from "@/app/actions/admin";
import { bulkInvitePatients } from "@/app/actions/users";
import { can } from "@/lib/rbac";
import { fmtDate } from "@/lib/format";
import { maskEmail } from "@/lib/email";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { accountStatus, displayName, type AccountStatus } from "@/lib/registry-rules";
import { pendingRegistrations, registryStats, STATUS_FILTERS } from "@/lib/registry";

// Patient Registry: administrative details only. No clinical data is loaded here.
export default async function PatientRegistry({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status: st } = await searchParams;
  const s = await requirePermission("patients:read");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const term = q?.trim().slice(0, 60);
  const status = st && st in STATUS_FILTERS ? (st as AccountStatus) : undefined;
  // P2: patients with an open invitation to activate their online account.
  const invited = st === "INVITED";
  const openInvite = { invites: { some: { acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } } } };
  const [stats, invitedCount, waiting, patients] = await Promise.all([
    registryStats(),
    db.patient.count({ where: { userId: null, ...openInvite } }),
    pendingRegistrations(),
    db.patient.findMany({
      where: {
        AND: [
          term ? { OR: [{ patientCode: { contains: term } }, { firstName: { contains: term } }, { lastName: { contains: term } }, { mobile: { contains: term } }, { email: { contains: term } }] } : {},
          status ? STATUS_FILTERS[status] : {},
          invited ? { userId: null, ...openInvite } : {},
        ],
      },
      select: {
        id: true, patientCode: true, title: true, firstName: true, middleName: true, lastName: true, mobile: true, email: true, gender: true, createdAt: true,
        registrationMethod: true, identityCheckedAt: true, userId: true, user: { select: { active: true, emailVerifiedAt: true } },
        invites: { where: { acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } }, select: { id: true }, take: 1 },
      },
      orderBy: { createdAt: "desc" }, take: 100,
    }),
  ]);
  // Audited without the search words themselves (they are often a name or phone number): kind of search + result count.
  await audit(s, term ? "PATIENT_REGISTRY_SEARCH" : "PATIENT_REGISTRY_VIEW", "Patient", undefined, { kind: term ? (/^[0-9+ ]+$/.test(term) ? "number" : term.includes("@") ? "email" : "text") : "list", status, results: patients.length });
  const tl = (c: string) => t(`registry.title.${c}`);
  const canEdit = can(s.role, "patients:create");
  const filterLink = (code?: AccountStatus | "INVITED") => `/admin/patients${code ? `?status=${code}` : ""}`;
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.patients")} sub={t("admin.patients.sub")}
        actions={canEdit ? <Link href="/admin/patients/new" className="btn-primary" data-testid="add-patient">{t("registry.admin.add")}</Link> : undefined} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-testid="registry-stats">
        <Stat label={t("registry.admin.total")} value={stats.total} href={filterLink()} />
        <Stat label={t("registry.admin.pending")} value={stats.pending} tone="gold" href={filterLink("PENDING")} />
        <Stat label={t("registry.admin.active")} value={stats.active} href={filterLink("ACTIVE")} />
        <Stat label={t("registry.admin.guest")} value={stats.guest} href={filterLink("GUEST")} />
        <Stat label={t("users.patient.invited")} value={invitedCount} tone="gold" href={filterLink("INVITED")} />
      </div>
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-md" name="q" defaultValue={term} placeholder={t("admin.patients.searchPlaceholder")} aria-label={t("admin.patients.search")} />
        <select name="status" className="input w-48" defaultValue={invited ? "INVITED" : status ?? ""} aria-label={t("registry.admin.status")}>
          <option value="">{t("registry.admin.allStatuses")}</option>
          {(Object.keys(STATUS_FILTERS) as AccountStatus[]).map((c) => <option key={c} value={c}>{t(`registry.status.${c}`)}</option>)}
          <option value="INVITED">{t("users.patient.invited")}</option>
        </select>
        <button className="btn-primary">{t("admin.patients.search")}</button>
      </form>
      <div className="card overflow-x-auto">
        <h2 className="section-title mb-3">{t("registry.admin.records")}</h2>
        {patients.length ? (
          <table className="table" data-testid="registry-table">
            <thead><tr>
              {canEdit && <th><span className="sr-only">{t("users.patient.select")}</span></th>}
              <th>{t("admin.patients.patientId")}</th><th>{t("admin.patients.name")}</th><th>{t("admin.patients.emailCol")}</th><th>{t("admin.patients.mobile")}</th>
              <th>{t("registry.form.gender")}</th><th>{t("admin.patients.registered")}</th><th>{t("registry.admin.status")}</th><th>{t("registry.admin.verified")}</th><th>{t("registry.admin.actions")}</th>
            </tr></thead>
            <tbody>{patients.map((p) => {
              const ac = accountStatus(p.user);
              const verified = !!p.user?.emailVerifiedAt || !!p.identityCheckedAt;
              return (
                <tr key={p.id} data-testid={`patient-${p.patientCode}`}>
                  {canEdit && <td>{!p.userId && p.email && p.identityCheckedAt
                    ? <input type="checkbox" name="ids" value={p.id} form="bulk-invite" aria-label={t("users.patient.selectOne", { code: p.patientCode })} data-testid={`select-${p.patientCode}`} /> : null}</td>}
                  <td className="font-mono text-xs">{p.patientCode}</td>
                  <td>{displayName(p, tl)}</td>
                  <td>{p.email ?? "—"}</td>
                  <td>{p.mobile}</td>
                  <td>{p.gender ? t(`registry.gender.${p.gender}`) : "—"}</td>
                  <td>{fmtDate(p.createdAt, intl)}</td>
                  <td><Badge s={ac} text={t(`registry.status.${ac}`)} />{!p.userId && p.invites.length > 0 && <span className="ml-1"><Badge s="PENDING" text={t("users.patient.invited")} /></span>}</td>
                  <td>{verified ? t("registry.admin.yesVerified") : t("registry.admin.notVerified")}</td>
                  <td>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-forest-700">
                      <Link href={`/admin/patients/${p.id}`} className="hover:underline">{t("registry.action.preview")}</Link>
                      {canEdit && <Link href={`/admin/patients/${p.id}/edit`} className="hover:underline">{t("registry.action.edit")}</Link>}
                      {canEdit && <Link href={`/admin/patients/${p.id}/account#verify`} className="hover:underline">{t("registry.action.verify")}</Link>}
                      <Link href={`/admin/manage-patients/${p.id}`} className="hover:underline">{t("registry.action.manage")}</Link>
                      <Link href={`/admin/patients/${p.id}/account`} className="hover:underline">{t("registry.action.account")}</Link>
                      <Link href={`/admin/patients/${p.id}/history`} className="hover:underline">{t("registry.action.history")}</Link>
                    </div>
                  </td>
                </tr>
              );
            })}</tbody>
          </table>
        ) : <Empty>{t("admin.patients.none")} {t("registry.admin.noneHelp")}</Empty>}
        {canEdit && patients.some((p) => !p.userId && p.email && p.identityCheckedAt) && (
          <div className="mt-4 border-t border-ivory-200 pt-4" data-testid="bulk-invite-box">
            <h3 className="font-semibold">{t("users.patient.bulkTitle")}</h3>
            <p className="mt-1 text-xs text-charcoal-600">{t("users.patient.bulkHelp")}</p>
            <ActionForm id="bulk-invite" action={bulkInvitePatients} submit={t("users.patient.bulkButton")} className="mt-2 space-y-2"><span /></ActionForm>
          </div>
        )}
      </div>
      {waiting.length > 0 && (
        <div className="card" data-testid="waiting-registrations">
          <h2 className="section-title">{t("registry.admin.waiting", { count: waiting.length })}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("registry.admin.waitingHelp")}</p>
          <ul className="mt-3 space-y-1 text-sm">{waiting.map((w) => <li key={w.id}>{w.email ? maskEmail(w.email) : "—"} · {fmtDate(w.createdAt, intl)}</li>)}</ul>
        </div>
      )}
      {canEdit && (
        <div className="card">
          <h2 className="section-title">{t("admin.patients.access")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("admin.patients.accessHelp")}</p>
          <ActionForm action={sendPatientAccessLink} submit={t("admin.patients.sendLink")} className="mt-4 grid gap-3 md:grid-cols-3" resetOnSuccess>
            <Field label={t("admin.patients.patientId")} name="patientCode" required placeholder="PAR-000001" />
            <Field label={t("admin.patients.email")} name="email" type="email" required />
            <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="identityChecked" required /> {t("admin.patients.identityChecked")}</label>
          </ActionForm>
        </div>
      )}
    </div>
  );
}
