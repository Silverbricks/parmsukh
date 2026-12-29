import Link from "next/link";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ALL_ENQUIRY_TOPICS, ENQUIRY_PRIORITIES, ENQUIRY_STATUSES, median, topicLabelNs } from "@/lib/enquiries";
import { getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("admin.enquiries.report") };
}
const PERIODS = [30, 90, 365] as const;

/**
 * Enquiry report (L2): counts by status, source, category and priority, assignment, time to the first reply, and
 * replies per staff member. Counts only: no names, addresses or messages of the people who wrote in.
 */
export default async function EnquiryReport({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const s = await requirePermission("appointments:manage");
  const t = await getT();
  const sp = await searchParams;
  const days = (PERIODS as readonly number[]).includes(Number(sp.days)) ? Number(sp.days) : 30;
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await db.enquiry.findMany({ where: { createdAt: { gte: since } }, select: { status: true, source: true, topic: true, priority: true, assignedToId: true, createdAt: true, firstRepliedAt: true } });
  const replies = await db.enquiryMessage.groupBy({ by: ["authorId"], where: { direction: "OUT", createdAt: { gte: since } }, _count: { _all: true } });
  const staff = await db.user.findMany({ where: { id: { in: replies.map((r) => r.authorId) } }, select: { id: true, name: true } });
  await audit(s, "ENQUIRY_REPORT_VIEW", "Enquiry", undefined, { days });

  const count = (key: "status" | "source" | "topic" | "priority") => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r[key], (m.get(r[key]) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const waits = rows.filter((r) => r.firstRepliedAt).map((r) => r.firstRepliedAt!.getTime() - r.createdAt.getTime());
  const mid = median(waits);
  const hours = (ms: number | null) => (ms === null ? "—" : t("admin.enquiries.hours", { n: (ms / 3_600_000).toFixed(1) }));
  const names = new Map(staff.map((u) => [u.id, u.name]));
  const sourceLabel = (k: string) => (k === "ask" ? t("adminKnowledge.enquiries.ask") : (["knowledge", "lifestyle", "contact"].includes(k) ? t(`adminKnowledge.enquiries.${k}`) : k));
  const topicSource = new Map(rows.map((r) => [r.topic, r.source]));

  const Table = ({ title, rows: list, label, id }: { title: string; rows: [string, number][]; label: (k: string) => string; id: string }) => (
    <div className="card space-y-2" data-testid={`report-${id}`}>
      <h2 className="section-title">{title}</h2>
      {list.length === 0 ? <p className="text-sm text-charcoal-500">—</p> : (
        <table className="w-full text-sm"><tbody>{list.map(([k, n]) => <tr key={k}><td className="py-1">{label(k)}</td><td className="py-1 text-right font-medium">{n}</td></tr>)}</tbody></table>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={t("admin.enquiries.report")} sub={t("admin.enquiries.reportSub")}
        actions={<Link href="/admin/enquiries" className="btn-outline btn-sm">{t("admin.enquiries.back")}</Link>} />
      <form className="card flex flex-wrap items-center gap-2">
        <select className="input w-48" name="days" defaultValue={String(days)} aria-label={t("admin.enquiries.period")}>
          {PERIODS.map((d) => <option key={d} value={d}>{t("admin.enquiries.lastDays", { n: d })}</option>)}
        </select>
        <button className="btn-primary">{t("admin.enquiries.show")}</button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="report-totals">
        <div className="card"><div className="text-xs text-charcoal-500">{t("admin.enquiries.total")}</div><div className="font-serif text-3xl" data-testid="report-total">{rows.length}</div></div>
        <div className="card"><div className="text-xs text-charcoal-500">{t("admin.enquiries.unassigned")}</div><div className="font-serif text-3xl" data-testid="report-unassigned">{rows.filter((r) => !r.assignedToId && r.status !== "CLOSED").length}</div></div>
        <div className="card"><div className="text-xs text-charcoal-500">{t("admin.enquiries.replied")}</div><div className="font-serif text-3xl" data-testid="report-replied">{waits.length}</div></div>
        <div className="card"><div className="text-xs text-charcoal-500">{t("admin.enquiries.medianReply")}</div><div className="font-serif text-3xl" data-testid="report-median">{hours(mid)}</div></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Table id="status" title={t("admin.enquiries.byStatus")} rows={count("status")} label={(k) => t.label("labels.enquiryStatus", k, ENQUIRY_STATUSES[k as keyof typeof ENQUIRY_STATUSES] ?? k)} />
        <Table id="priority" title={t("admin.enquiries.byPriority")} rows={count("priority")} label={(k) => t.label("labels.enquiryPriority", k, ENQUIRY_PRIORITIES[k as keyof typeof ENQUIRY_PRIORITIES] ?? k)} />
        <Table id="source" title={t("admin.enquiries.bySource")} rows={count("source")} label={sourceLabel} />
        <Table id="topic" title={t("admin.enquiries.byTopic")} rows={count("topic")} label={(k) => t.label(topicLabelNs(topicSource.get(k) ?? "ask"), k, ALL_ENQUIRY_TOPICS[k as keyof typeof ALL_ENQUIRY_TOPICS] ?? k)} />
        <Table id="staff" title={t("admin.enquiries.byStaff")} rows={replies.map((r) => [r.authorId, r._count._all] as [string, number]).sort((a, b) => b[1] - a[1])} label={(k) => names.get(k) ?? t("admin.enquiries.formerStaff")} />
      </div>
    </div>
  );
}
