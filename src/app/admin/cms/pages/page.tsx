import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/ui";
import { createBuilderPage } from "@/app/actions/managed-pages";
import { customPath } from "@/lib/page-blocks";
import { Notice, PageHeader } from "@/components/ui";
import { MANAGED_PAGES, pageLive, parsePageTexts, type ManagedPageKey } from "@/lib/managed-page-rules";
import { fmtDateTime } from "@/lib/format";
import { LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** Admin → CMS → Pages (Addendum AD phase 6): the managed fixed pages, their status and languages side by side (AD-T1). */
export default async function ManagedPages({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const s = await requireAnyPermission(["content:edit", "content:review", "seo:manage"]);
  const [t, rows, sp] = await Promise.all([getT(), db.managedPage.findMany({ orderBy: { createdAt: "asc" } }), searchParams]);
  const builder = rows.filter((r) => r.slug);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return (
    <div className="space-y-6" data-testid="managed-pages">
      <PageHeader title={t("adminCms.pages.title")} sub={t("adminCms.pages.sub")} />
      <Notice tone="info">{t("adminCms.pages.rules")}</Notice>
      {sp.done === "deleted" && <div role="status" data-testid="pages-done"><Notice tone="ok">{t("adminCms.pages.msg.deleted")}</Notice></div>}
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-ivory-100 text-left text-xs uppercase text-charcoal-600"><tr><th className="p-3">{t("adminCms.pages.col.page")}</th><th className="p-3">{t("adminCms.pages.col.status")}</th><th className="p-3">{t("adminCms.pages.col.live")}</th>{LOCALE_CODES.map((l) => <th key={l} className="p-3">{l.toUpperCase()}</th>)}</tr></thead>
          <tbody>
            {(Object.keys(MANAGED_PAGES) as ManagedPageKey[]).map((k) => {
              const p = byKey.get(k), texts = parsePageTexts(p?.textsJson), pub = parsePageTexts(p?.publishedJson);
              return (
                <tr key={k} className="border-t border-stone-200" data-testid={`managed-page-row-${k}`}>
                  <td className="p-3"><Link href={`/admin/cms/pages/${k}`} className="font-medium text-forest-700 underline">{t(`adminCms.pages.key.${k}`)}</Link><div className="text-xs text-charcoal-600">{MANAGED_PAGES[k].path}{MANAGED_PAGES[k].health && ` · ${t("adminCms.pages.health")}`}</div></td>
                  <td className="p-3">{t(`adminCms.pages.status.${p?.status ?? "EMPTY"}`)}</td>
                  <td className="p-3 text-xs">{p && pageLive(p) ? t("adminCms.pages.liveSince", { when: fmtDateTime(p.publishAt ?? p.publishedAt) }) : p?.publishAt && p.publishedJson ? t("adminCms.pages.scheduled", { when: fmtDateTime(p.publishAt) }) : t("adminCms.pages.notLive")}</td>
                  {LOCALE_CODES.map((l) => (
                    <td key={l} className="p-3 text-xs" data-testid={`lang-${k}-${l}`}>{pub[l] ? t("adminCms.pages.lang.live") : texts[l]?.approved ? t("adminCms.pages.lang.approved") : texts[l] ? t("adminCms.pages.lang.draft") : t("adminCms.pages.lang.missing")}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Growth Centre phase 9: pages made with the block builder, at /pages/{address}. */}
      <section className="card space-y-4" data-testid="builder-pages">
        <h2 className="section-title">{t("adminCms.builder.title")}</h2>
        <p className="text-sm text-charcoal-600">{t("adminCms.builder.sub")}</p>
        {builder.length === 0 ? <p className="text-sm" data-testid="builder-none">{t("adminCms.builder.none")}</p> : (
          <table className="w-full text-sm">
            <thead className="bg-ivory-100 text-left text-xs uppercase text-charcoal-600"><tr><th className="p-3">{t("adminCms.pages.col.page")}</th><th className="p-3">{t("adminCms.pages.col.status")}</th><th className="p-3">{t("adminCms.pages.col.live")}</th></tr></thead>
            <tbody>
              {builder.map((p) => (
                <tr key={p.id} className="border-t border-stone-200" data-testid={`builder-row-${p.slug}`}>
                  <td className="p-3"><Link href={`/admin/cms/pages/${p.key}`} className="font-medium text-forest-700 underline">{parsePageTexts(p.textsJson).en?.title || p.slug}</Link><div className="text-xs text-charcoal-600">{customPath(p.slug!)}{p.health && ` · ${t("adminCms.pages.health")}`}{p.audience !== "PUBLIC" && ` · ${t(`adminCms.features.audience_.${p.audience}`)}`}</div></td>
                  <td className="p-3">{t(`adminCms.pages.status.${p.status}`)}</td>
                  <td className="p-3 text-xs">{pageLive(p) ? t("adminCms.pages.liveSince", { when: fmtDateTime(p.publishAt ?? p.publishedAt) }) : p.publishAt && p.publishedJson ? t("adminCms.pages.scheduled", { when: fmtDateTime(p.publishAt) }) : t("adminCms.pages.notLive")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {can(s.role, "content:edit") && (
          <ActionForm action={createBuilderPage} submit={t("adminCms.builder.create")} className="grid gap-3 border-t border-stone-200 pt-4 md:grid-cols-2">
            <Field label={t("adminCms.builder.newTitle")} name="title" required maxLength={120} />
            <Field label={t("adminCms.builder.newAddress")} name="slug" required maxLength={60} hint={t("adminCms.builder.slugHint")} />
            <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="health" className="mt-1" /> <span>{t("adminCms.builder.healthBox")}</span></label>
          </ActionForm>
        )}
      </section>
    </div>
  );
}
