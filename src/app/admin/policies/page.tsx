import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { getPolicies, policyHistory, POLICY_MAX } from "@/lib/policies";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { savePolicy } from "@/app/actions/policies";
import { getT } from "@/i18n/server";
import { fmtDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Store policies: the owner's wording for Refund & returns, Shipping & delivery and Cancellation. */
export default async function Policies() {
  await requirePermission("clinic:manage");
  const t = await getT();
  const policies = await getPolicies();
  const histories = await Promise.all(policies.map((p) => policyHistory(p.slug)));
  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title={t("policies.admin.title")} sub={t("policies.admin.sub")} />
      <Notice tone="warn">{t("policies.admin.legal")}</Notice>
      {policies.map((p, i) => (
        <div key={p.slug} className="card space-y-3" data-testid={`policy-${p.slug}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">{t(`policies.title.${p.slug}`)}</h2>
            <span className={`badge ${p.published ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`} data-testid={`policy-state-${p.slug}`}>
              {p.published ? t("policies.admin.published") : t("policies.admin.notPublished")}
            </span>
          </div>
          {p.published && <Link href={`/policies/${p.slug}`} target="_blank" className="text-sm underline">/policies/{p.slug}</Link>}
          {p.updatedAt && <p className="text-xs text-charcoal-500">{t("policies.admin.lastSaved", { when: fmtDateTime(new Date(p.updatedAt)), who: p.updatedBy || "—" })}</p>}
          <ActionForm action={savePolicy} submit={t("policies.admin.save")}>
            <input type="hidden" name="slug" value={p.slug} />
            <label className="block text-sm font-medium">{t("policies.admin.text")}
              <textarea name="text" rows={14} maxLength={POLICY_MAX} defaultValue={p.text} className="input mt-1 font-mono text-xs" />
            </label>
            <p className="text-xs text-charcoal-500">{t("policies.admin.format")}</p>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={p.published} /> {t("policies.admin.publish")}</label>
          </ActionForm>
          {histories[i].length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer">{t("policies.admin.history", { count: histories[i].length })}</summary>
              <ul className="mt-2 space-y-2">
                {histories[i].map((v) => (
                  <li key={v.at} className="rounded border border-ivory-200 p-2">
                    <div className="text-xs text-charcoal-500">{fmtDateTime(new Date(v.at))} · {v.by || "—"} · {v.published ? t("policies.admin.published") : t("policies.admin.notPublished")}</div>
                    <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap text-xs">{v.text || "—"}</pre>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      ))}
    </div>
  );
}
