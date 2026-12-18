import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { Badge, Field, PageHeader, Select } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { sendPatientAccessLink } from "@/app/actions/admin";
import { recordIdentityCheck, setPatientLogin } from "@/app/actions/registry";
import { inviteAction, invitePatient } from "@/app/actions/users";
import { inviteState } from "@/lib/comm-rules";
import { maskEmail } from "@/lib/email";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { accountStatus, displayName } from "@/lib/registry-rules";
import { RegistryNav } from "../registry-nav";

// Account & access: login status, identity check ("Verify"), secure access link, delivery status. Never shows passwords.
export default async function PatientAccount({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("patients:read");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const p = await db.patient.findUnique({ where: { id }, include: { user: { select: { id: true, email: true, active: true, emailVerifiedAt: true, lastLoginAt: true, createdAt: true } } } });
  if (!p) notFound();
  const deliveries = p.user ? await db.notification.findMany({ where: { userId: p.user.id, channel: "EMAIL" }, select: { id: true, subject: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 10 }) : [];
  // P2/P3: invitations, consent records (types and dates only) and Communication Centre messages to this person.
  const [invites, consents, comms] = await Promise.all([
    db.accountInvite.findMany({ where: { patientId: p.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.consent.findMany({ where: { patientId: p.id }, select: { id: true, type: true, granted: true, source: true, version: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.commRecipient.findMany({ where: { OR: [{ patientId: p.id }, ...(p.user ? [{ userId: p.user.id }] : [])] }, include: { message: { select: { ref: true, kind: true, channel: true, subject: true, category: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const openInvite = invites.find((i) => inviteState(i) === "PENDING");
  await audit(s, "PATIENT_ACCOUNT_VIEW", "Patient", id);
  const status = accountStatus(p.user);
  const canEdit = can(s.role, "patients:create"), canManage = can(s.role, "patients:manage");
  const checker = p.identityCheckedById ? await db.user.findUnique({ where: { id: p.identityCheckedById }, select: { name: true } }) : null;
  return (
    <div className="space-y-6">
      <RegistryNav id={id} active="account" t={t} canEdit={canEdit} />
      <PageHeader title={`${t("registry.action.account")}: ${displayName(p, (c) => t(`registry.title.${c}`))}`} sub={t("registry.account.sub")} />
      <div className="card" data-testid="account-status">
        <table className="table"><tbody>
          <tr><th className="w-1/3 text-left">{t("admin.patients.patientId")}</th><td className="font-mono">{p.patientCode}</td></tr>
          <tr><th className="text-left">{t("registry.admin.status")}</th><td><Badge s={status} text={t(`registry.status.${status}`)} /></td></tr>
          <tr><th className="text-left">{t("registry.account.loginEmail")}</th><td>{p.user?.email ?? t("registry.account.noAccount")}</td></tr>
          <tr><th className="text-left">{t("registry.preview.emailVerification")}</th><td>{p.user?.emailVerifiedAt ? fmtDateTime(p.user.emailVerifiedAt, intl) : "—"}</td></tr>
          <tr><th className="text-left">{t("registry.account.lastLogin")}</th><td>{p.user?.lastLoginAt ? fmtDateTime(p.user.lastLoginAt, intl) : "—"}</td></tr>
          <tr><th className="text-left">{t("registry.preview.identity")}</th><td>{p.identityCheckedAt ? `${t(`registry.identity.${p.identityMethod ?? "IN_PERSON"}`)} · ${fmtDateTime(p.identityCheckedAt, intl)}${checker ? ` · ${checker.name}` : ""}` : t("registry.preview.notChecked")}</td></tr>
          <tr><th className="text-left">{t("registry.account.password")}</th><td>{t("registry.account.passwordNever")}</td></tr>
        </tbody></table>
      </div>
      {canEdit && (
        <div className="card" id="verify">
          <h2 className="section-title">{t("registry.account.verifyTitle")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("registry.account.verifyHelp")}</p>
          <ActionForm action={recordIdentityCheck} submit={t("registry.account.recordCheck")} className="mt-4 grid gap-3 md:grid-cols-2">
            <input type="hidden" name="id" value={p.id} />
            <Select label={t("registry.admin.identityMethod")} name="identityMethod" options={["IN_PERSON", "PHONE", "DOCUMENT"].map((c) => [c, t(`registry.identity.${c}`)] as [string, string])} />
            <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="confirm" required /> {t("admin.patients.identityChecked")}</label>
          </ActionForm>
        </div>
      )}
      {canEdit && (
        <div className="card">
          <h2 className="section-title">{t("admin.patients.access")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("admin.patients.accessHelp")}</p>
          <ActionForm action={sendPatientAccessLink} submit={t("admin.patients.sendLink")} className="mt-4 grid gap-3 md:grid-cols-3">
            <input type="hidden" name="patientCode" value={p.patientCode} />
            <Field label={t("admin.patients.email")} name="email" type="email" required defaultValue={p.user?.email ?? p.email} />
            <label className="flex items-center gap-2 self-end pb-2 text-sm md:col-span-2"><input type="checkbox" name="identityChecked" required /> {t("admin.patients.identityChecked")}</label>
          </ActionForm>
        </div>
      )}
      {canEdit && !p.user && (
        <div className="card" data-testid="patient-invite">
          <h2 className="section-title">{t("users.patient.inviteTitle")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{t("users.patient.inviteHelp")}</p>
          {!p.email ? <p className="mt-3 text-sm text-amber-900">{t("users.msg.invite.noEmail")}</p>
            : !p.identityCheckedAt ? <p className="mt-3 text-sm text-amber-900">{t("users.msg.invite.identityFirst")}</p>
            : (
              <ActionForm action={invitePatient} submit={openInvite ? t("users.patient.inviteAgain") : t("users.patient.invite")} className="mt-4 space-y-3">
                <input type="hidden" name="id" value={p.id} />
                <p className="text-sm">{t("users.patient.inviteTo", { email: maskEmail(p.email) })}</p>
                <p className="text-xs text-charcoal-600">{t("users.patient.whatsappLater")}</p>
              </ActionForm>
            )}
          {invites.length > 0 && (
            <table className="table mt-4" data-testid="invite-history">
              <thead><tr><th>{t("registry.preview.when")}</th><th>{t("users.invite.sentTo")}</th><th>{t("users.invite.delivery")}</th><th>{t("registry.admin.status")}</th><th /></tr></thead>
              <tbody>{invites.map((i) => { const st = inviteState(i); return (
                <tr key={i.id}>
                  <td>{fmtDateTime(i.createdAt, intl)}</td><td>{maskEmail(i.email)}</td>
                  <td>{t(`users.send.${i.sendStatus}`)}</td>
                  <td><Badge s={st === "PENDING" ? "PENDING" : st === "ACCEPTED" ? "CONFIRMED" : "CANCELLED"} text={t(`users.invite.state.${st}`)} /></td>
                  <td>{st === "PENDING" && (
                    <ActionForm action={inviteAction} submit={t("users.invite.revoke")} submitClass="btn-ghost btn-sm text-red-700" className="inline">
                      <input type="hidden" name="inviteId" value={i.id} /><input type="hidden" name="op" value="revoke" />
                    </ActionForm>)}</td>
                </tr>); })}</tbody>
            </table>
          )}
        </div>
      )}
      {canManage && p.user && (
        <div className="card" data-testid="login-toggle">
          <h2 className="section-title">{p.user.active ? t("registry.account.disableTitle") : t("registry.account.enableTitle")}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{p.user.active ? t("registry.account.disableHelp") : t("registry.account.enableHelp")}</p>
          <ActionForm action={setPatientLogin} submit={p.user.active ? t("registry.account.disable") : t("registry.account.enable")} submitClass={p.user.active ? "btn-outline text-red-700" : "btn-primary"} className="mt-4 space-y-3">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="enable" value={p.user.active ? "0" : "1"} />
            <Field label={t("registry.admin.reason")} name="reason" required maxLength={300} />
          </ActionForm>
        </div>
      )}
      <div className="card">
        <h2 className="section-title">{t("registry.account.deliveries")}</h2>
        {deliveries.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("registry.preview.when")}</th><th>{t("registry.account.emailType")}</th><th>{t("registry.admin.status")}</th></tr></thead>
            <tbody>{deliveries.map((d) => <tr key={d.id}><td>{fmtDateTime(d.createdAt, intl)}</td><td>{t.label("registry.emailType", d.subject, d.subject)}</td><td><Badge s={d.status} /></td></tr>)}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("registry.account.noDeliveries")}</p>}
      </div>
      <div className="card" data-testid="patient-comms">
        <h2 className="section-title">{t("users.patient.comms")}</h2>
        {comms.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("registry.preview.when")}</th><th>{t("comms.f.ref")}</th><th>{t("comms.f.channel")}</th><th>{t("comms.f.subject")}</th><th>{t("registry.admin.status")}</th></tr></thead>
            <tbody>{comms.map((c) => <tr key={c.id}><td>{fmtDateTime(c.createdAt, intl)}</td><td className="font-mono text-xs">{c.message.ref}</td><td>{t(`comms.channel.${c.message.channel}`)}</td><td>{c.message.kind === "INVITATION" ? t(`comms.kind.INVITATION`) : c.message.subject}</td><td><Badge s={c.status === "DELIVERED" || c.status === "SENT" ? "CONFIRMED" : c.status === "FAILED" ? "CANCELLED" : "PENDING"} text={t(`comms.rstatus.${c.status}`)} /></td></tr>)}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("users.patient.noComms")}</p>}
      </div>
      <div className="card" data-testid="patient-consents">
        <h2 className="section-title">{t("users.patient.consents")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("users.patient.consentsHelp")}</p>
        {consents.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("registry.preview.when")}</th><th>{t("users.patient.consentType")}</th><th>{t("users.patient.consentChoice")}</th><th>{t("users.patient.consentSource")}</th><th>{t("users.patient.consentVersion")}</th></tr></thead>
            <tbody>{consents.map((c) => <tr key={c.id}><td>{fmtDateTime(c.createdAt, intl)}</td><td>{t.label("users.consentType", c.type, c.type)}</td><td>{c.granted ? t("users.patient.given") : t("users.patient.notGiven")}</td><td>{t.label("users.consentSource", c.source, c.source)}</td><td>{c.version ?? "—"}</td></tr>)}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("users.patient.noConsents")}</p>}
      </div>
    </div>
  );
}
