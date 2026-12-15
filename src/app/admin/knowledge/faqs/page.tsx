import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Empty, PageHeader } from "@/components/ui";
import { KnowledgeTabs, adminSystem } from "@/components/knowledge/admin-tabs";
import { KSTATUS_BADGE } from "@/components/knowledge/admin-forms";
import { KNOWLEDGE_STATUSES } from "@/lib/knowledge";
import { getT } from "@/i18n/server";

export default async function AdminKnowledgeFaqs({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; system?: string }> }) {
  const s = await requirePermission("content:edit");
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const system = adminSystem(sp.system);
  const rows = await db.knowledgeFaq.findMany({
    where: {
      system,
      ...(sp.status && (KNOWLEDGE_STATUSES as readonly string[]).includes(sp.status) ? { status: sp.status } : {}),
      ...(sp.q ? { OR: [{ question: { contains: sp.q } }, { answer: { contains: sp.q } }] } : {}),
    },
    orderBy: { sort: "asc" }, select: { id: true, question: true, status: true, sort: true, category: { select: { name: true } } },
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminKnowledge.title")} sub={t("adminKnowledge.sub")} actions={<Link href={`/admin/knowledge/faqs/new?system=${system}`} className="btn-primary">{t("adminKnowledge.newFaq")}</Link>} />
      <KnowledgeTabs t={t} active="faqs" system={system} categories={can(s.role, "site:manage")} />
      <form className="card flex flex-wrap gap-2">
        <input type="hidden" name="system" value={system} />
        <input className="input max-w-xs" name="q" defaultValue={sp.q} placeholder={t("adminKnowledge.search")} />
        <select className="input w-40" name="status" defaultValue={sp.status ?? ""}><option value="">{t("adminContent.common.anyStatus")}</option>{KNOWLEDGE_STATUSES.map((k) => <option key={k} value={k}>{t(`adminKnowledge.status.${k}`)}</option>)}</select>
        <button className="btn-primary">{t("adminContent.common.filter")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("adminKnowledge.none")}</Empty> : (
        <div className="card overflow-x-auto">
          <table className="table" data-testid="knowledge-faqs">
            <thead><tr><th>#</th><th>{t("adminKnowledge.colQuestion")}</th><th>{t("adminKnowledge.colCategory")}</th><th>{t("adminKnowledge.colStatus")}</th><th /></tr></thead>
            <tbody>{rows.map((f) => (
              <tr key={f.id}><td>{f.sort}</td><td>{f.question}</td><td className="text-xs">{f.category?.name ?? "—"}</td>
                <td><Badge s={KSTATUS_BADGE[f.status] ?? "PENDING"} text={t(`adminKnowledge.status.${f.status}`)} /></td>
                <td><Link href={`/admin/knowledge/faqs/${f.id}`} className="text-forest-700 underline">{t("adminKnowledge.open")}</Link></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
