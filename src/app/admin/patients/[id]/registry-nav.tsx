import Link from "next/link";
import type { T } from "@/i18n/format";

/** Tabs shared by the registry pages of one patient (Preview, Edit, Account, History) – plus Manage. */
export function RegistryNav({ id, active, t, canEdit }: { id: string; active: "preview" | "edit" | "account" | "history" | "manage"; t: T; canEdit: boolean }) {
  const tabs: [string, string, string][] = [
    ["preview", `/admin/patients/${id}`, t("registry.action.preview")],
    ...(canEdit ? [["edit", `/admin/patients/${id}/edit`, t("registry.action.edit")] as [string, string, string]] : []),
    ["account", `/admin/patients/${id}/account`, t("registry.action.account")],
    ["history", `/admin/patients/${id}/history`, t("registry.action.history")],
  ];
  return (
    <nav className="no-print flex flex-wrap gap-2 border-b border-ivory-200 pb-3 text-sm" aria-label={t("registry.admin.recordNav")}>
      <Link href="/admin/patients" className="btn-ghost">← {t("admin.nav.patients")}</Link>
      {tabs.map(([k, href, label]) => (
        <Link key={k} href={href} className={k === active ? "btn-primary" : "btn-outline"} aria-current={k === active ? "page" : undefined}>{label}</Link>
      ))}
      <Link href={`/admin/manage-patients/${id}`} className={active === "manage" ? "btn-primary" : "btn-outline"} aria-current={active === "manage" ? "page" : undefined}>{t("registry.action.manage")}</Link>
    </nav>
  );
}
