import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { ENTRY_STATUS_BADGE, ENTRY_STATUS_LABELS } from "@/lib/library";
import { CONDITION_CATEGORIES, type ConditionCategory } from "@/lib/conditions";
import { fmtDate, istNow } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("adminContent.conditions.title") };
}

export default async function AdminConditions({ searchParams }: { searchParams: Promise<{ category?: string; status?: string; q?: string }> }) {
  const s = await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const status = (k: string) => t.label("adminContent.status", k, ENTRY_STATUS_LABELS[k] ?? k);
  const sp = await searchParams;
  const today = istNow().date;
  const rows = await db.healthCondition.findMany({
    where: {
      ...(sp.category && sp.category in CONDITION_CATEGORIES ? { category: sp.category } : {}),
      ...(sp.status && sp.status in ENTRY_STATUS_BADGE ? { status: sp.status } : {}),
      ...(sp.q ? { OR: [{ name: { contains: sp.q } }, { altNames: { contains: sp.q } }] } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminContent.conditions.title")} sub={t("adminContent.conditions.sub")} actions={<div className="flex gap-2">{can(s.role, "site:manage") && <Link href="/admin/conditions/groups" className="btn-outline">{t("adminContent.groups.manage")}</Link>}<Link href="/admin/conditions/new" className="btn-primary">{t("adminContent.conditions.newCondition")}</Link></div>} />
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder={t("adminContent.conditions.searchPlaceholder")} />
        <select className="input w-56" name="category" defaultValue={sp.category ?? ""}><option value="">{t("adminContent.conditions.allCategories")}</option>{Object.entries(CONDITION_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{t.label("labels.conditionCategory", k, v)}</option>)}</select>
        <select className="input w-40" name="status" defaultValue={sp.status ?? ""}><option value="">{t("adminContent.common.anyStatus")}</option>{Object.keys(ENTRY_STATUS_BADGE).map((k) => <option key={k} value={k}>{status(k)}</option>)}</select>
        <button className="btn-primary">{t("adminContent.common.filter")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("adminContent.conditions.noRows")}</Empty> : (
        <div className="card overflow-x-auto">
          <table className="table" data-testid="admin-conditions">
            <thead><tr><th>{t("adminContent.conditions.colCondition")}</th><th>{t("adminContent.conditions.colCategory")}</th><th>{t("adminContent.common.status")}</th><th>{t("adminContent.common.version")}</th><th>{t("adminContent.common.reviewDue")}</th><th /></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td className="text-xs">{t.label("labels.conditionCategory", c.category, CONDITION_CATEGORIES[c.category as ConditionCategory] ?? c.category)}</td>
                <td><Badge s={ENTRY_STATUS_BADGE[c.status] ?? "PENDING"} text={status(c.status)} /></td>
                <td>{c.version}</td>
                <td className={`text-xs ${c.reviewDue && c.reviewDue <= today ? "font-semibold text-red-700" : ""}`}>{c.reviewDue ? fmtDate(c.reviewDue, intl) : "—"}{c.reviewDue && c.reviewDue <= today ? t("adminContent.conditions.overdue") : ""}</td>
                <td><Link href={`/admin/conditions/${c.id}`} className="text-forest-700 underline">{t("adminContent.common.open")}</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
