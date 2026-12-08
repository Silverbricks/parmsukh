import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { ENTRY_STATUS_BADGE as STATUS_BADGE, ENTRY_STATUS_LABELS, EVIDENCE_LABELS, LIBRARY_SYSTEMS, type EvidenceLabel, type LibrarySystem } from "@/lib/library";
import { fmtDate } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";


export default async function AdminLibrary({ searchParams }: { searchParams: Promise<{ system?: string; status?: string; q?: string }> }) {
  await requirePermission("content:edit");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const status = (k: string) => t.label("adminContent.status", k, ENTRY_STATUS_LABELS[k] ?? k);
  const sp = await searchParams;
  const entries = await db.libraryEntry.findMany({
    where: {
      ...(sp.system && sp.system in LIBRARY_SYSTEMS ? { system: sp.system } : {}),
      ...(sp.status && sp.status in STATUS_BADGE ? { status: sp.status } : {}),
      ...(sp.q ? { OR: [{ title: { contains: sp.q } }, { altNames: { contains: sp.q } }] } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminContent.library.title")} sub={t("adminContent.library.sub")} actions={<Link href="/admin/library/new" className="btn-primary">{t("adminContent.library.newEntry")}</Link>} />
      <form className="card flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder={t("adminContent.library.searchPlaceholder")} />
        <select className="input w-48" name="system" defaultValue={sp.system ?? ""}><option value="">{t("adminContent.library.allLibraries")}</option>{Object.entries(LIBRARY_SYSTEMS).map(([k, v]) => <option key={k} value={k}>{t.label("labels.librarySystem", k, v)}</option>)}</select>
        <select className="input w-40" name="status" defaultValue={sp.status ?? ""}><option value="">{t("adminContent.common.anyStatus")}</option>{Object.keys(STATUS_BADGE).map((k) => <option key={k} value={k}>{status(k)}</option>)}</select>
        <button className="btn-primary">{t("adminContent.common.filter")}</button>
      </form>
      {entries.length === 0 ? <Empty>{t("adminContent.library.noEntries")}</Empty> : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr><th>{t("adminContent.library.colTitle")}</th><th>{t("adminContent.library.colLibrary")}</th><th>{t("adminContent.library.colEvidence")}</th><th>{t("adminContent.common.status")}</th><th>{t("adminContent.common.version")}</th><th>{t("adminContent.common.reviewDue")}</th><th /></tr></thead>
            <tbody>{entries.map((e) => (
              <tr key={e.id}>
                <td>{e.title}{e.altNames && <div className="text-xs text-charcoal-500">{e.altNames}</div>}</td>
                <td className="text-xs">{t.label("labels.librarySystem", e.system, LIBRARY_SYSTEMS[e.system as LibrarySystem] ?? e.system)}</td>
                <td className="text-xs">{t.label("labels.evidence", e.evidenceLabel, EVIDENCE_LABELS[e.evidenceLabel as EvidenceLabel]?.title ?? "")}</td>
                <td><Badge s={STATUS_BADGE[e.status] ?? "PENDING"} text={status(e.status)} /></td>
                <td>{e.version}</td><td className="text-xs">{e.reviewDue ? fmtDate(e.reviewDue, intl) : "—"}</td>
                <td><Link href={`/admin/library/${e.id}`} className="text-forest-700 underline">{t("adminContent.common.open")}</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
