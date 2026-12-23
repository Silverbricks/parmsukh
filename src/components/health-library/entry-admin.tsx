import Link from "next/link";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import type { SessionPayload } from "@/lib/session";
import { ActionForm } from "@/components/action-form";
import { Badge } from "@/components/ui";
import { emergencyWithdraw, saveEntrySettings } from "@/app/actions/health-library";
import { FORMULA_STATUS_BADGE, FORMULA_STATUS_LABELS } from "@/lib/health-library";
import { entryHref } from "@/lib/url-map";
import { getT } from "@/i18n/server";

/**
 * Library controls on a condition's admin page (Natural Health & Treatment Library, 23 Dec 2026): free or premium,
 * homepage feature, coming soon, the entry's formulas and emergency withdrawal. These never change reviewed text.
 */
export async function EntryLibraryAdmin({ c, s }: { c: { id: string; slug: string; name: string; status: string; access: string; featured: boolean; comingSoon: boolean; linkTo: string }; s: SessionPayload }) {
  const t = await getT();
  const formulas = await db.healthFormula.findMany({ where: { conditionId: c.id }, orderBy: { code: "asc" } });
  const premium = can(s.role, "library:premium"), site = can(s.role, "site:manage");
  return (
    <div className="card space-y-4" data-testid="entry-library-admin">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">{t("healthLibrary.admin.entryTitle")}</h2>
        {c.linkTo && <span className="text-sm text-charcoal-600">{t("healthLibrary.admin.linkedTo")} <Link className="underline" href={entryHref(c)} target="_blank">{c.linkTo}</Link></span>}
      </div>
      {(premium || site) && (
        <ActionForm action={saveEntrySettings} submit={t("healthLibrary.admin.saveSettings")} className="flex flex-wrap items-end gap-4" id="entry-settings">
          <input type="hidden" name="id" value={c.id} />
          {premium && (
            <label className="text-sm">{t("healthLibrary.admin.access")}
              <select name="access" className="input mt-1 w-48" defaultValue={c.access} data-testid="entry-access">
                <option value="FREE">{t("healthLibrary.admin.accessFree")}</option>
                <option value="PREMIUM">{t("healthLibrary.admin.accessPremium")}</option>
              </select>
            </label>
          )}
          {site && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={c.featured} /> {t("healthLibrary.admin.featured")}</label>}
          {site && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="comingSoon" defaultChecked={c.comingSoon} /> {t("healthLibrary.admin.comingSoon")}</label>}
        </ActionForm>
      )}
      <div>
        <div className="flex items-center justify-between"><h3 className="font-semibold">{t("healthLibrary.admin.formulas")}</h3>
          {can(s.role, "content:edit") && <Link className="btn-outline text-sm" href={`/admin/health-library/formulas/new?condition=${c.id}`}>{t("healthLibrary.admin.newFormula")}</Link>}</div>
        {formulas.length === 0 ? <p className="text-sm text-charcoal-500">{t("healthLibrary.admin.noFormulas")}</p> : (
          <ul className="mt-2 space-y-1 text-sm" data-testid="entry-formulas">{formulas.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-2"><Link className="underline" href={`/admin/health-library/formulas/${f.id}`}>{f.code} · {f.name}</Link>
              <Badge s={FORMULA_STATUS_BADGE[f.status] ?? "PENDING"} text={t.label("healthLibrary.formulaStatus", f.status, FORMULA_STATUS_LABELS[f.status] ?? f.status)} />{!f.enabled && <span className="text-xs text-red-700">{t("healthLibrary.admin.switchedOff")}</span>}</li>
          ))}</ul>
        )}
      </div>
      {can(s.role, "content:publish") && c.status !== "WITHDRAWN" && (
        <ActionForm action={emergencyWithdraw} submit={t("healthLibrary.admin.withdrawNow")} submitClass="btn-outline text-red-700" className="space-y-2 rounded-lg border border-red-200 bg-red-50/40 p-3" id="emergency-withdraw">
          <p className="text-sm font-medium text-red-800">{t("healthLibrary.admin.withdrawTitle")}</p>
          <p className="text-xs text-charcoal-600">{t("healthLibrary.admin.withdrawHelp")}</p>
          <input type="hidden" name="id" value={c.id} />
          <textarea name="reason" className="textarea text-sm" rows={2} required minLength={3} placeholder={t("adminContent.common.reasonRequired")} />
        </ActionForm>
      )}
    </div>
  );
}
