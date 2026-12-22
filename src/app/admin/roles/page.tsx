import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { StepUpNotice } from "@/components/step-up-notice";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, PageHeader } from "@/components/ui";
import { createRole } from "@/app/actions/roles";
import { BUILT_IN_STAFF_ROLES, LOCKED_ROLES, permissionsOf, roleName, roleState } from "@/lib/rbac";
import { getT } from "@/i18n/server";
import { PermissionList } from "./permission-list";

/** Roles & permissions (owner decision 18 Dec 2026): every role, who holds it, what it may do; new roles. Super Admin only. */
export default async function Roles() {
  const s = await requirePermission("roles:manage");
  const t = await getT();
  const st = roleState();
  const keys = [...BUILT_IN_STAFF_ROLES, "DOCTOR", "PATIENT", ...st.custom];
  const counts = await db.user.groupBy({ by: ["role", "active"], _count: { _all: true } });
  const n = (k: string, active: boolean) => counts.find((c) => c.role === k && c.active === active)?._count._all ?? 0;
  return (
    <div className="space-y-6">
      <PageHeader title={t("roles.title")} sub={t("roles.sub")} />
      <StepUpNotice t={t} s={s} next="/admin/roles" />
      <div className="card overflow-x-auto" data-testid="roles-table">
        <table className="table">
          <thead><tr><th>{t("roles.f.role")}</th><th>{t("roles.f.kind")}</th><th>{t("roles.f.members")}</th><th>{t("roles.f.permissions")}</th><th>{t("roles.f.status")}</th></tr></thead>
          <tbody>{keys.map((k) => (
            <tr key={k} data-testid={`role-${k}`}>
              <td><Link className="text-forest-700 hover:underline" href={`/admin/roles/${k}`}>{roleName(t, k)}</Link></td>
              <td>{t(LOCKED_ROLES.includes(k) ? "roles.kind.locked" : st.custom.includes(k) ? "roles.kind.custom" : "roles.kind.builtIn")}</td>
              <td>{n(k, true)}{n(k, false) ? ` (+${n(k, false)} ${t("roles.inactive")})` : ""}</td>
              <td>{permissionsOf(k).length}</td>
              <td><Badge s={st.retired.has(k) ? "CANCELLED" : "CONFIRMED"} text={t(st.retired.has(k) ? "roles.status.retired" : "roles.status.active")} /></td>
            </tr>))}</tbody>
        </table>
      </div>
      <div className="card" data-testid="new-role">
        <h2 className="section-title">{t("roles.newRole")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("roles.newHelp")}</p>
        <ActionForm action={createRole} submit={t("roles.create")} className="mt-3 space-y-3">
          <Field label={t("roles.f.label")} name="label" required maxLength={60} />
          <Field label={t("roles.f.description")} name="description" maxLength={300} />
          <PermissionList t={t} held={["admin:access"]} editable />
        </ActionForm>
      </div>
    </div>
  );
}
