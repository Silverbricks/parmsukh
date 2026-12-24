import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { MANAGED_PAGES, pageLive, parsePageTexts, type ManagedPageKey } from "@/lib/managed-page-rules";
import { fmtDateTime } from "@/lib/format";
import { LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** Admin → CMS → Pages (Addendum AD phase 6): the managed fixed pages, their status and languages side by side (AD-T1). */
export default async function ManagedPages() {
  await requireAnyPermission(["content:edit", "content:review"]);
  const [t, rows] = await Promise.all([getT(), db.managedPage.findMany()]);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return (
    <div className="space-y-6" data-testid="managed-pages">
      <PageHeader title={t("adminCms.pages.title")} sub={t("adminCms.pages.sub")} />
      <Notice tone="info">{t("adminCms.pages.rules")}</Notice>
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
    </div>
  );
}
