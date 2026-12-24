import { ALL_PERMISSIONS, isLockedPermission, type Permission } from "@/lib/rbac";
import type { T } from "@/i18n/format";

/**
 * The permission checklist of the roles editor. Locked permissions are shown with their state but cannot be ticked or
 * unticked (the server refuses them anyway). Grouped by area so a role is easy to read.
 */
export const PERMISSION_GROUPS: { key: string; perms: Permission[] }[] = [
  { key: "portal", perms: ["admin:access", "doctor:panel", "patient:portal"] },
  { key: "patients", perms: ["patients:read", "patients:create", "patients:manage", "appointments:manage", "comms:send", "support:manage"] },
  { key: "privacy", perms: ["private:manage", "private:identity", "privacy:cases", "privacy:incidents", "stories:source", "stories:privacy", "stories:clinical", "stories:edit", "stories:publish"] },
  { key: "content", perms: ["content:edit", "content:editAll", "content:editorial", "content:review", "content:publish", "site:manage", "translations:edit", "languages:manage", "seo:manage", "urls:manage", "media:manage", "formulas:approve", "library:premium"] },
  { key: "store", perms: ["products:manage", "products:approve", "orders:manage", "countries:manage"] },
  { key: "marketing", perms: ["marketing:manage", "marketing:approve", "notifications:manage", "announcements:manage"] },
  { key: "practitioners", perms: ["doctors:manage", "practitioners:verify"] },
  { key: "administration", perms: ["clinic:manage", "staff:manage", "roles:manage", "features:manage", "reports:view", "audit:view", "audit:export"] },
];
// Every permission must be in exactly one group (checked by a unit test).
export const GROUPED = PERMISSION_GROUPS.flatMap((g) => g.perms);

export function PermissionList({ t, held, editable }: { t: T; held: Permission[]; editable: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-2" data-testid="permission-list">
      {PERMISSION_GROUPS.map((g) => (
        <fieldset key={g.key} className="rounded-lg border border-cream-200 p-3">
          <legend className="px-1 text-sm font-semibold">{t(`roles.group.${g.key}`)}</legend>
          <ul className="space-y-2">
            {g.perms.filter((p) => ALL_PERMISSIONS.includes(p)).map((p) => {
              const locked = isLockedPermission(p) || p === "admin:access";
              return (
                <li key={p}>
                  <label className={`flex items-start gap-2 text-sm ${locked || !editable ? "text-charcoal-500" : ""}`}>
                    <input type="checkbox" name={locked || !editable ? undefined : "perm"} value={p} defaultChecked={held.includes(p)} disabled={locked || !editable} className="mt-1" data-perm={p} />
                    <span>
                      <span className="font-medium">{t(`roles.perm.${p}`)}</span>
                      {locked && <span className="ml-1 rounded bg-ivory-100 px-1 text-xs" title={t("roles.lockedHint")}>🔒 {t("roles.locked")}</span>}
                      <span className="block font-mono text-xs text-charcoal-500">{p}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );
}
