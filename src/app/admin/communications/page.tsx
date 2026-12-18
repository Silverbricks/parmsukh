import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Empty, PageHeader, Stat } from "@/components/ui";
import { can } from "@/lib/rbac";
import { CHANNELS, MESSAGE_STATUSES, statusTone } from "@/lib/comm-rules";
import { emailConfigured } from "@/lib/email";
import { whatsappConfigured } from "@/lib/whatsapp";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { Compose } from "./compose";

const PAGE = 50;

/** Communication Centre (P3): every message with its status; filters, pages, and a compose form. */
export default async function Communications({ searchParams }: { searchParams: Promise<{ status?: string; channel?: string; kind?: string; page?: string }> }) {
  const sp = await searchParams;
  const s = await requirePermission("comms:send");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const status = (MESSAGE_STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status : undefined;
  const channel = (CHANNELS as readonly string[]).includes(sp.channel ?? "") ? sp.channel : undefined;
  const kind = ["INDIVIDUAL", "BULK", "INVITATION", "CAMPAIGN"].includes(sp.kind ?? "") ? sp.kind : undefined;
  const page = Math.max(1, Math.min(1000, Number(sp.page) || 1));
  const where = { ...(status ? { status } : {}), ...(channel ? { channel } : {}), ...(kind ? { kind } : {}) };
  const since = new Date(Date.now() - 30 * 864e5);
  const [rows, total, byStatus] = await Promise.all([
    db.commMessage.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { _count: { select: { recipients: true } } } }),
    db.commMessage.count({ where }),
    db.commRecipient.groupBy({ by: ["status"], _count: true, where: { createdAt: { gte: since } } }),
  ]);
  const count = (st: string) => byStatus.find((b) => b.status === st)?._count ?? 0;
  const q = (o: Record<string, string | undefined>) => `?${new URLSearchParams(Object.entries({ status, channel, kind, ...o }).filter(([, v]) => v) as [string, string][]).toString()}`;
  return (
    <div className="space-y-6">
      <PageHeader title={t("comms.title")} sub={t("comms.sub")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="comms-stats">
        <Stat label={t("comms.stat.sent")} value={count("SENT") + count("DELIVERED")} />
        <Stat label={t("comms.stat.delivered")} value={count("DELIVERED")} />
        <Stat label={t("comms.stat.failed")} value={count("FAILED")} tone="gold" />
        <Stat label={t("comms.stat.skipped")} value={count("SKIPPED")} />
      </div>
      <form className="card flex flex-wrap gap-2" aria-label={t("comms.filter")}>
        <select name="status" className="input w-44" defaultValue={status ?? ""} aria-label={t("comms.f.status")}>
          <option value="">{t("comms.allStatuses")}</option>
          {MESSAGE_STATUSES.map((x) => <option key={x} value={x}>{t(`comms.status.${x}`)}</option>)}
        </select>
        <select name="channel" className="input w-40" defaultValue={channel ?? ""} aria-label={t("comms.f.channel")}>
          <option value="">{t("comms.allChannels")}</option>
          {CHANNELS.map((x) => <option key={x} value={x}>{t(`comms.channel.${x}`)}</option>)}
        </select>
        <select name="kind" className="input w-44" defaultValue={kind ?? ""} aria-label={t("comms.f.kind")}>
          <option value="">{t("comms.allKinds")}</option>
          {["INDIVIDUAL", "BULK", "INVITATION", "CAMPAIGN"].map((x) => <option key={x} value={x}>{t(`comms.kind.${x}`)}</option>)}
        </select>
        <button className="btn-primary">{t("comms.filterButton")}</button>
      </form>
      <div className="card overflow-x-auto">
        {rows.length ? (
          <table className="table" data-testid="comms-table">
            <thead><tr><th>{t("comms.f.ref")}</th><th>{t("registry.preview.when")}</th><th>{t("comms.f.kind")}</th><th>{t("comms.f.channel")}</th><th>{t("comms.f.subject")}</th><th>{t("comms.f.recipients")}</th><th>{t("comms.f.status")}</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} data-testid={`msg-${r.ref}`}>
                <td className="font-mono text-xs"><Link href={`/admin/communications/${r.id}`} className="text-forest-700 hover:underline">{r.ref}</Link></td>
                <td>{fmtDateTime(r.createdAt, intl)}</td><td>{t(`comms.kind.${r.kind}`)}</td><td>{t(`comms.channel.${r.channel}`)}</td>
                <td>{r.kind === "INVITATION" ? t.label("comms.subjectCode", r.subject, r.subject) : r.subject}</td><td>{r._count.recipients}</td>
                <td><Badge s={statusTone(r.status)} text={t(`comms.status.${r.status}`)} /></td>
              </tr>))}</tbody>
          </table>
        ) : <Empty>{t("comms.none")}</Empty>}
        {total > PAGE && (
          <nav className="mt-4 flex items-center gap-3 text-sm" aria-label={t("comms.pages")}>
            {page > 1 && <Link className="btn-ghost btn-sm" href={q({ page: String(page - 1) })}>{t("comms.prev")}</Link>}
            <span>{t("comms.pageOf", { page, pages: Math.ceil(total / PAGE) })}</span>
            {page * PAGE < total && <Link className="btn-ghost btn-sm" href={q({ page: String(page + 1) })}>{t("comms.next")}</Link>}
          </nav>
        )}
      </div>
      <div className="card" data-testid="compose">
        <h2 className="section-title">{t("comms.compose.title")}</h2>
        <div className="mt-3"><Compose t={t} draft={null} canPatients={can(s.role, "patients:read")} canAllPatients={can(s.role, "notifications:manage")} emailOn={emailConfigured()} whatsappOn={whatsappConfigured()} /></div>
      </div>
    </div>
  );
}
