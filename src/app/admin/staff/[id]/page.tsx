import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { StepUpNotice } from "@/components/step-up-notice";
import { audit } from "@/lib/audit";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, PageHeader, Select } from "@/components/ui";
import { updateStaff } from "@/app/actions/users";
import { assignableRoles, canManageRole, permissionsOf, roleName } from "@/lib/rbac";
import { INVITED_PASSWORD, inviteState } from "@/lib/comm-rules";
import type { Role } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

const LOGIN_ACTIONS = ["LOGIN", "LOGIN_CODE_SENT", "LOGIN_CODE_FAILED", "LOGIN_TOTP_FAILED", "USER_SIGNED_OUT_EVERYWHERE", "STAFF_INVITE_ACCEPTED", "PASSWORD_RESET"];

/**
 * P2 staff detail (Users & roles): profile, edit name/role, permissions, login history, recent activity (action names
 * only, never the data), messages sent to them and invitations. No password or authenticator secret is ever shown.
 */
export default async function StaffMember({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("staff:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const u = await db.user.findUnique({ where: { id } });
  if (!u || u.role === "PATIENT") notFound();
  const role = (r: string) => roleName(t, r);
  const [logins, activity, comms, invites] = await Promise.all([
    db.auditLog.findMany({ where: { OR: [{ userId: u.id }, { entity: "User", entityId: u.id }], action: { in: LOGIN_ACTIONS } }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.auditLog.findMany({ where: { userId: u.id, action: { notIn: LOGIN_ACTIONS } }, select: { id: true, action: true, entity: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.commRecipient.findMany({ where: { userId: u.id }, include: { message: { select: { ref: true, kind: true, channel: true, subject: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.accountInvite.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  await audit(s, "STAFF_PROFILE_VIEW", "User", u.id);
  const invited = u.passwordHash === INVITED_PASSWORD;
  const manageable = u.id !== s.uid && canManageRole(s.role, u.role as Role);
  const roles = assignableRoles().filter((r) => canManageRole(s.role, r));
  return (
    <div className="space-y-6">
      <p className="text-sm"><Link href="/admin/staff" className="text-forest-700 hover:underline">← {t("admin.nav.staff")}</Link></p>
      <PageHeader title={u.name} sub={role(u.role)} />
      <StepUpNotice t={t} s={s} next={`/admin/staff/${u.id}`} />
      <div className="card" data-testid="staff-profile">
        <table className="table"><tbody>
          <tr><th className="w-1/3 text-left">{t("admin.staff.email")}</th><td>{u.email}</td></tr>
          <tr><th className="text-left">{t("admin.staff.status")}</th><td data-testid="staff-status">{invited ? <Badge s="PENDING" text={t("users.staff.invited")} /> : u.active ? <Badge s="CONFIRMED" text={t("admin.staff.active")} /> : <Badge s="CANCELLED" text={t("users.staff.suspended")} />}</td></tr>
          <tr><th className="text-left">{t("users.staff.created")}</th><td>{fmtDateTime(u.createdAt, intl)}</td></tr>
          <tr><th className="text-left">{t("admin.staff.lastLogin")}</th><td>{fmtDateTime(u.lastLoginAt, intl)}</td></tr>
          <tr><th className="text-left">{t("admin.staff.authenticator")}</th><td>{u.totpEnabledAt ? t("admin.staff.totpOn") : t("admin.staff.totpOff")}</td></tr>
          <tr><th className="text-left">{t("registry.account.password")}</th><td>{t("registry.account.passwordNever")}</td></tr>
        </tbody></table>
      </div>
      {manageable && u.role !== "DOCTOR" && (
        <div className="card" data-testid="staff-edit">
          <h2 className="section-title">{t("users.staff.edit")}</h2>
          <p className="mt-1 text-xs text-charcoal-600">{t("users.staff.editHelp")}</p>
          <ActionForm action={updateStaff} submit={t("common.save")} className="mt-3 grid gap-3 md:grid-cols-2">
            <input type="hidden" name="id" value={u.id} />
            <Field label={t("admin.staff.name")} name="name" required maxLength={80} defaultValue={u.name} />
            <Select label={t("admin.staff.role")} name="role" required defaultValue={u.role} options={roles.map((r) => [r, role(r)] as [string, string])} />
          </ActionForm>
        </div>
      )}
      <div className="card">
        <h2 className="section-title">{t("admin.staff.permissions")}</h2>
        <ul className="mt-2 flex flex-wrap gap-2 text-xs" data-testid="staff-permissions">{permissionsOf(u.role).map((p) => <li key={p} title={p} className="rounded bg-ivory-100 px-2 py-1">{t(`roles.perm.${p}`)}</li>)}</ul>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-x-auto" data-testid="login-history">
          <h2 className="section-title">{t("users.staff.logins")}</h2>
          {logins.length ? <table className="table mt-2"><tbody>{logins.map((l) => <tr key={l.id}><td>{fmtDateTime(l.createdAt, intl)}</td><td>{t.label("users.auditAction", l.action, l.action)}</td></tr>)}</tbody></table>
            : <p className="mt-2 text-sm text-charcoal-600">{t("users.staff.none")}</p>}
        </div>
        <div className="card overflow-x-auto" data-testid="staff-activity">
          <h2 className="section-title">{t("users.staff.activity")}</h2>
          {activity.length ? <table className="table mt-2"><tbody>{activity.map((a) => <tr key={a.id}><td>{fmtDateTime(a.createdAt, intl)}</td><td className="font-mono text-xs">{a.action}</td><td className="text-xs">{a.entity ?? ""}</td></tr>)}</tbody></table>
            : <p className="mt-2 text-sm text-charcoal-600">{t("users.staff.none")}</p>}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-x-auto">
          <h2 className="section-title">{t("users.staff.comms")}</h2>
          {comms.length ? <table className="table mt-2"><tbody>{comms.map((c) => <tr key={c.id}><td>{fmtDateTime(c.createdAt, intl)}</td><td className="font-mono text-xs">{c.message.ref}</td><td>{c.message.kind === "INVITATION" ? t("comms.kind.INVITATION") : c.message.subject}</td><td>{t(`comms.rstatus.${c.status}`)}</td></tr>)}</tbody></table>
            : <p className="mt-2 text-sm text-charcoal-600">{t("users.staff.none")}</p>}
        </div>
        <div className="card overflow-x-auto">
          <h2 className="section-title">{t("users.staff.invitations")}</h2>
          {invites.length ? <table className="table mt-2"><tbody>{invites.map((i) => <tr key={i.id}><td>{fmtDateTime(i.createdAt, intl)}</td><td>{role(i.role ?? "")}</td><td>{t(`users.invite.state.${inviteState(i)}`)}</td></tr>)}</tbody></table>
            : <p className="mt-2 text-sm text-charcoal-600">{t("users.staff.none")}</p>}
        </div>
      </div>
    </div>
  );
}
