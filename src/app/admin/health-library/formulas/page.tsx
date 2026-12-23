import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { FORMULA_STATUS_BADGE, FORMULA_STATUS_LABELS, FORMULA_SYSTEMS } from "@/lib/health-library";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("healthLibrary.formulaAdmin.title") };
}

/** Formula CMS (owner request §3–4): every formula, its status and whether it is switched on. */
export default async function Formulas({ searchParams }: { searchParams: Promise<{ status?: string; system?: string; q?: string }> }) {
  const s = await requireAnyPermission(["content:edit", "formulas:approve", "content:review"]);
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const rows = await db.healthFormula.findMany({
    where: {
      ...(sp.status && sp.status in FORMULA_STATUS_LABELS ? { status: sp.status } : {}),
      ...(sp.system && sp.system in FORMULA_SYSTEMS ? { system: sp.system } : {}),
      ...(sp.q ? { OR: [{ name: { contains: sp.q } }, { ingredients: { contains: sp.q } }, { code: { contains: sp.q.toUpperCase() } }] } : {}),
    },
    orderBy: { code: "asc" },
  });
  const conds = new Map((await db.healthCondition.findMany({ where: { id: { in: rows.map((r) => r.conditionId) } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));
  return (
    <div className="space-y-6">
      <PageHeader title={t("healthLibrary.formulaAdmin.title")} sub={t("healthLibrary.formulaAdmin.sub")}
        actions={can(s.role, "content:edit") ? <Link href="/admin/health-library/formulas/new" className="btn-primary">{t("healthLibrary.admin.newFormula")}</Link> : undefined} />
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder={t("healthLibrary.formulaAdmin.search")} />
        <select className="input w-44" name="system" defaultValue={sp.system ?? ""}><option value="">{t("healthLibrary.anySystem")}</option>{Object.keys(FORMULA_SYSTEMS).map((k) => <option key={k} value={k}>{t(`healthLibrary.system.${k}`)}</option>)}</select>
        <select className="input w-44" name="status" defaultValue={sp.status ?? ""}><option value="">{t("adminContent.common.anyStatus")}</option>{Object.entries(FORMULA_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{t.label("healthLibrary.formulaStatus", k, v)}</option>)}</select>
        <button className="btn-primary">{t("adminContent.common.filter")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("healthLibrary.formulaAdmin.none")}</Empty> : (
        <div className="card overflow-x-auto">
          <table className="table" data-testid="admin-formulas">
            <thead><tr><th>{t("healthLibrary.formulaAdmin.colCode")}</th><th>{t("healthLibrary.formulaForm.name")}</th><th>{t("healthLibrary.formulaForm.condition")}</th><th>{t("healthLibrary.formulaForm.system")}</th><th>{t("adminContent.common.status")}</th><th /></tr></thead>
            <tbody>{rows.map((f) => (
              <tr key={f.id}>
                <td className="font-mono text-xs">{f.code}</td><td>{f.name}</td><td className="text-xs">{conds.get(f.conditionId) ?? "—"}</td><td className="text-xs">{t(`healthLibrary.system.${f.system}`)}</td>
                <td><Badge s={FORMULA_STATUS_BADGE[f.status] ?? "PENDING"} text={t.label("healthLibrary.formulaStatus", f.status, FORMULA_STATUS_LABELS[f.status] ?? f.status)} />{!f.enabled && <span className="ml-1 text-xs text-red-700">{t("healthLibrary.admin.switchedOff")}</span>}</td>
                <td><Link href={`/admin/health-library/formulas/${f.id}`} className="text-forest-700 underline">{t("adminContent.common.open")}</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
