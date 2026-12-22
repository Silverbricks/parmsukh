import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader } from "@/components/ui";
import { StepUpNotice } from "@/components/step-up-notice";
import { changeOwnStaffPassword, signOutOwnEverywhere } from "@/app/actions/staff-account";
import { MIN_PASSWORD } from "@/lib/constants";
import { roleName } from "@/lib/rbac";
import { getT } from "@/i18n/server";

/** My account (staff): own password and signing out on every device. Other details are changed by a staff manager. */
export default async function StaffAccount() {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const u = await db.user.findUniqueOrThrow({ where: { id: s.uid }, select: { name: true, email: true, role: true } });
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={t("admin.myAccount.title")} sub={`${u.name} · ${u.email ?? ""} · ${roleName(t, u.role)}`} />
      <StepUpNotice t={t} s={s} next="/admin/account" />
      <section className="card" data-testid="own-password">
        <h2 className="section-title mb-2">{t("admin.myAccount.password")}</h2>
        <p className="mb-3 text-sm text-charcoal-600">{t("admin.myAccount.passwordHelp", { min: MIN_PASSWORD })}</p>
        <ActionForm action={changeOwnStaffPassword} submit={t("admin.myAccount.change")} resetOnSuccess>
          <Field label={t("admin.myAccount.current")} name="currentPassword" type="password" required autoComplete="current-password" />
          <Field label={t("admin.myAccount.new")} name="password" type="password" required minLength={MIN_PASSWORD} maxLength={128} autoComplete="new-password" />
          <Field label={t("admin.myAccount.confirm")} name="confirmPassword" type="password" required autoComplete="new-password" />
        </ActionForm>
      </section>
      <section className="card" data-testid="own-signout">
        <h2 className="section-title mb-2">{t("admin.myAccount.signOutTitle")}</h2>
        <p className="mb-3 text-sm text-charcoal-600">{t("admin.myAccount.signOutHelp")}</p>
        <ActionForm action={signOutOwnEverywhere} submit={t("admin.myAccount.signOut")} submitClass="btn-outline"><span /></ActionForm>
      </section>
    </div>
  );
}
