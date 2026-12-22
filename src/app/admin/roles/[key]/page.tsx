import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { StepUpNotice } from "@/components/step-up-notice";
import { ActionForm } from "@/components/action-form";
import { Badge, Field, Notice, PageHeader } from "@/components/ui";
import { deleteRole, retireRole, updateRole } from "@/app/actions/roles";
import { LOCKED_ROLES, isBuiltInRole, permissionsOf, roleLabel, roleName, roleState } from "@/lib/rbac";
import { isCustomRole } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { PermissionList } from "../permission-list";

/** One role: rename, change its editable permissions, retire or restore, delete (custom, unused), and its history. */
export default async function RolePage({ params }: { params: Promise<{ key: string }> }) {
  const s = await requirePermission("roles:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const { key } = await params;
  const st = roleState();
  if (!isBuiltInRole(key) && !st.custom.includes(key)) notFound();
  const [row, members, inactive, history] = await Promise.all([
    db.roleDefinition.findUnique({ where: { key } }),
    db.user.count({ where: { role: key, active: true } }),
    db.user.count({ where: { role: key, active: false } }),
    db.roleChange.findMany({ where: { roleKey: key }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const people = await db.user.findMany({ where: { id: { in: history.map((h: { byId: string }) => h.byId) } }, select: { id: true, name: true } });
  const locked = LOCKED_ROLES.includes(key);
  const retired = st.retired.has(key);
  const held = permissionsOf(key);
  return (
    <div className="space-y-6">
      <PageHeader title={roleName(t, key)} sub={`${key} · ${t(locked ? "roles.kind.locked" : isCustomRole(key) ? "roles.kind.custom" : "roles.kind.builtIn")}`}
        actions={<Link href="/admin/roles" className="btn-ghost">{t("roles.back")}</Link>} />
      <StepUpNotice t={t} s={s} next={`/admin/roles/${key}`} />
      <div className="card flex flex-wrap gap-4 text-sm" data-testid="role-summary">
        <span><Badge s={retired ? "CANCELLED" : "CONFIRMED"} text={t(retired ? "roles.status.retired" : "roles.status.active")} /></span>
        <span>{t("roles.membersCount", { n: members, inactive })}</span>
        <span>{t("roles.permCount", { n: held.length })}</span>
      </div>
      {locked && <Notice tone="info">{t(`roles.lockedRoleNote.${key}`)}</Notice>}
      <div className="card" data-testid="role-edit">
        <h2 className="section-title">{t("roles.permissions")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("roles.liveNote")}</p>
        {locked ? <div className="mt-3"><PermissionList t={t} held={held} editable={false} /></div> : (
          <ActionForm action={updateRole} submit={t("roles.save")} className="mt-3 space-y-3">
            <input type="hidden" name="key" value={key} />
            <Field label={t("roles.f.label")} name="label" required maxLength={60} defaultValue={row?.label || roleLabel(key)} />
            <Field label={t("roles.f.description")} name="description" maxLength={300} defaultValue={row?.description ?? ""} />
            <PermissionList t={t} held={held} editable />
          </ActionForm>
        )}
      </div>
      {!locked && (
        <div className="card space-y-4" data-testid="role-actions">
          <h2 className="section-title">{t("roles.actions")}</h2>
          <ActionForm action={retireRole} submit={t(retired ? "roles.restore" : "roles.retire")} submitClass="btn-ghost">
            <input type="hidden" name="key" value={key} /><input type="hidden" name="op" value={retired ? "restore" : "retire"} />
            <p className="text-xs text-charcoal-600">{t(retired ? "roles.restoreHelp" : "roles.retireHelp")}</p>
          </ActionForm>
          {isCustomRole(key) && (
            <ActionForm action={deleteRole} submit={t("roles.delete")} submitClass="btn-ghost">
              <input type="hidden" name="key" value={key} />
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1" /> {t("roles.deleteConfirm")}</label>
              <p className="text-xs text-charcoal-600">{t("roles.deleteHelp")}</p>
            </ActionForm>
          )}
        </div>
      )}
      <div className="card overflow-x-auto" data-testid="role-history">
        <h2 className="section-title">{t("roles.history")}</h2>
        {history.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("roles.f.when")}</th><th>{t("roles.f.by")}</th><th>{t("roles.f.change")}</th><th>{t("roles.f.detail")}</th></tr></thead>
            <tbody>{history.map((h) => {
              const b: string[] = h.before ? JSON.parse(h.before) : [], a: string[] = h.after ? JSON.parse(h.after) : [];
              const added = a.filter((p) => !b.includes(p)), removed = b.filter((p) => !a.includes(p));
              return (
                <tr key={h.id}><td>{fmtDateTime(h.createdAt, intl)}</td><td>{people.find((p) => p.id === h.byId)?.name ?? "—"}</td><td>{t(`roles.change.${h.action}`)}</td>
                  <td className="text-xs">{added.length ? `+ ${added.join(", ")}` : ""}{added.length && removed.length ? " · " : ""}{removed.length ? `− ${removed.join(", ")}` : ""}</td></tr>
              );
            })}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("roles.noHistory")}</p>}
      </div>
    </div>
  );
}
