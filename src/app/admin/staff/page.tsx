import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, PageHeader, Select } from "@/components/ui";
import Link from "next/link";
import { createStaff, resetStaffPassword, staffSecurity, toggleUser } from "@/app/actions/admin";
import { bulkInviteStaff, inviteAction, inviteStaff } from "@/app/actions/users";
import { INVITED_PASSWORD, inviteState } from "@/lib/comm-rules";
import { ROLE_LABELS, ROLE_PERMISSIONS, canManageRole } from "@/lib/rbac";
import type { Role } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function Staff() {
  const s = await requirePermission("staff:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const role = (r: string) => t.label("admin.role", r, ROLE_LABELS[r as Role]);
  const users = await db.user.findMany({ where: { role: { not: "PATIENT" } }, orderBy: [{ role: "asc" }, { name: "asc" }] });
  // Only roles this staff member may hand out (never more access than they hold themselves).
  const roles = (["DOCTOR_ADMIN", "RECEPTIONIST", "STORE_MANAGER", "ORDER_MANAGER", "CONTENT_REVIEWER", "ENQUIRY_COORDINATOR", "PLATFORM_ADMIN", "VERIFICATION_TEAM", "CONTENT_WRITER", "CONTENT_ADMIN", "SEO_MANAGER", "PRIVACY_OFFICER", "CUSTOMER_SUPPORT", "MARKETING_MANAGER", "SUPER_ADMIN"] as Role[]).filter((r) => canManageRole(s.role, r));
  const invites = await db.accountInvite.findMany({ where: { kind: "STAFF", acceptedAt: null }, orderBy: { createdAt: "desc" }, take: 50 });
  const openInvites = invites.filter((i) => inviteState(i) !== "ACCEPTED" && users.some((u) => u.id === i.userId && u.passwordHash === INVITED_PASSWORD));
  // One row per waiting account: its latest invitation.
  const waiting = [...new Map(openInvites.map((i) => [i.userId, i])).values()];
  const activity = await db.auditLog.groupBy({ by: ["userId"], _max: { createdAt: true }, _count: true, where: { userId: { in: users.map((u) => u.id) } } });
  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.nav.staff")} sub={t("admin.staff.sub")} />
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>{t("admin.staff.name")}</th><th>{t("admin.staff.role")}</th><th>{t("admin.staff.email")}</th><th>{t("admin.staff.lastLogin")}</th><th>{t("admin.staff.actionsLogged")}</th><th>{t("admin.staff.authenticator")}</th><th>{t("admin.staff.status")}</th><th /></tr></thead>
          <tbody>{users.map((u) => {
            const a = activity.find((x) => x.userId === u.id);
            return (
              <tr key={u.id}>
                <td><Link href={`/admin/staff/${u.id}`} className="font-medium text-forest-700 hover:underline">{u.name}</Link></td><td>{role(u.role)}</td><td>{u.email}</td><td>{fmtDateTime(u.lastLoginAt, intl)}</td><td>{a?._count ?? 0}</td>
                <td data-testid={`totp-${u.email}`}>{u.totpEnabledAt ? <Badge s="CONFIRMED" text={`${t("admin.staff.totpOn")} · ${fmtDateTime(u.totpEnabledAt, intl)}`} /> : <Badge s="PENDING" text={t("admin.staff.totpOff")} />}</td>
                <td>{u.passwordHash === INVITED_PASSWORD ? <Badge s="PENDING" text={t("users.staff.invited")} /> : u.active ? <Badge s="CONFIRMED" text={t("admin.staff.active")} /> : <Badge s="CANCELLED" text={t("users.staff.suspended")} />}</td>
                <td>{u.id !== s.uid && u.passwordHash !== INVITED_PASSWORD && <form action={toggleUser}><input type="hidden" name="id" value={u.id} /><button className="btn-ghost btn-sm">{u.active ? t("users.staff.suspend") : t("users.staff.reactivate")}</button></form>}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      {waiting.length > 0 && (
        <div className="card overflow-x-auto" data-testid="staff-invites">
          <h2 className="section-title">{t("users.staff.pending")}</h2>
          <table className="table mt-2">
            <thead><tr><th>{t("admin.staff.name")}</th><th>{t("admin.staff.role")}</th><th>{t("admin.staff.email")}</th><th>{t("users.invite.delivery")}</th><th>{t("registry.admin.status")}</th><th /></tr></thead>
            <tbody>{waiting.map((i) => { const u = users.find((x) => x.id === i.userId)!; const st = inviteState(i); const mine = canManageRole(s.role, u.role as Role); return (
              <tr key={i.id} data-testid={`invite-${u.email}`}>
                <td>{u.name}</td><td>{role(u.role)}</td><td>{u.email}</td><td>{t(`users.send.${i.sendStatus}`)}</td>
                <td><Badge s={st === "PENDING" ? "PENDING" : "CANCELLED"} text={t(`users.invite.state.${st}`)} /> <span className="text-xs text-charcoal-500">{t("users.invite.until", { date: fmtDateTime(i.expiresAt, intl) })}</span></td>
                <td className="flex flex-wrap gap-2">{mine && <>
                  <ActionForm action={inviteAction} submit={t("users.invite.resend")} submitClass="btn-ghost btn-sm" className="inline"><input type="hidden" name="inviteId" value={i.id} /><input type="hidden" name="op" value="resend" /></ActionForm>
                  {st === "PENDING" && <ActionForm action={inviteAction} submit={t("users.invite.revoke")} submitClass="btn-ghost btn-sm text-red-700" className="inline"><input type="hidden" name="inviteId" value={i.id} /><input type="hidden" name="op" value="revoke" /></ActionForm>}
                </>}</td>
              </tr>); })}</tbody>
          </table>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card" data-testid="invite-staff">
          <h2 className="section-title">{t("users.staff.inviteTitle")}</h2>
          <p className="mt-1 text-xs text-charcoal-600">{t("users.staff.inviteHelp")}</p>
          <ActionForm action={inviteStaff} submit={t("users.staff.inviteButton")} resetOnSuccess className="mt-3 space-y-3">
            <Field label={t("admin.staff.name")} name="name" required maxLength={80} />
            <Field label={t("admin.staff.email")} name="email" type="email" required />
            <Select label={t("admin.staff.role")} name="role" required options={roles.map((r) => [r, role(r)] as [string, string])} />
          </ActionForm>
        </div>
        <div className="card" data-testid="bulk-invite-staff">
          <h2 className="section-title">{t("users.staff.bulkTitle")}</h2>
          <p className="mt-1 text-xs text-charcoal-600">{t("users.staff.bulkHelp")}</p>
          <ActionForm action={bulkInviteStaff} submit={t("users.staff.bulkButton")} resetOnSuccess className="mt-3 space-y-3">
            <label className="block"><span className="label">{t("users.staff.bulkPeople")}</span>
              <textarea name="people" required rows={5} className="input font-mono text-xs" placeholder={"Asha Sharma, asha@example.com\nRavi Kumar, ravi@example.com"} /></label>
            <Select label={t("admin.staff.role")} name="role" required options={roles.map((r) => [r, role(r)] as [string, string])} />
          </ActionForm>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="section-title">{t("admin.staff.add")}</h2>
          <p className="mt-1 text-xs text-charcoal-600">{t("users.staff.addHelp")}</p>
          <ActionForm action={createStaff} submit={t("admin.staff.create")} resetOnSuccess className="mt-3 space-y-3">
            <Field label={t("admin.staff.name")} name="name" required />
            <Field label={t("admin.staff.email")} name="email" type="email" required />
            <Select label={t("admin.staff.role")} name="role" required options={roles.map((r) => [r, role(r)] as [string, string])} />
            <Field label={t("admin.staff.initialPassword")} name="password" type="password" required minLength={8} />
          </ActionForm>
        </div>
        <div className="card">
          <h2 className="section-title">{t("admin.staff.reset")}</h2>
          <ActionForm action={resetStaffPassword} submit={t("admin.staff.resetBtn")} resetOnSuccess className="mt-3 space-y-3">
            <Select label={t("admin.staff.account")} name="id" required options={users.map((u) => [u.id, `${u.name} (${role(u.role)})`] as [string, string])} />
            <Field label={t("admin.staff.newPassword")} name="password" type="password" required minLength={8} />
          </ActionForm>
          <h2 className="section-title mt-6">{t("admin.staff.security")}</h2>
          <p className="mt-1 text-xs text-charcoal-600">{t("admin.staff.securityHelp")}</p>
          <div data-testid="staff-security"><ActionForm action={staffSecurity} submit={t("admin.staff.apply")} resetOnSuccess className="mt-3 space-y-3">
            <Select label={t("admin.staff.account")} name="id" required options={users.filter((u) => u.id === s.uid || canManageRole(s.role, u.role as Role)).map((u) => [u.id, `${u.name} (${role(u.role)})`] as [string, string])} />
            <Select label={t("admin.staff.op")} name="op" required options={[["signout", t("admin.staff.opSignout")], ...(s.role === "SUPER_ADMIN" ? [["resetTotp", t("admin.staff.opResetTotp")] as [string, string]] : [])]} />
            <Field label={t("admin.staff.reason")} name="reason" />
          </ActionForm></div>
          <h3 className="mt-6 font-semibold">{t("admin.staff.permissions")}</h3>
          <ul className="mt-2 space-y-1 text-xs">
            {(Object.keys(ROLE_PERMISSIONS) as Role[]).filter((r) => r !== "PATIENT").map((r) => <li key={r}><b>{role(r)}:</b> {ROLE_PERMISSIONS[r].join(", ")}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
