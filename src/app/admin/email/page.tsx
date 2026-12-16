import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Badge, Notice, PageHeader, Stat } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { checkEmailConfig, emailHash } from "@/lib/email";
import { checkSmsConfig, smsProvider } from "@/lib/sms";
import { sendTestEmail } from "@/app/actions/admin";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

const STATUSES = ["SENT", "DELIVERED", "DELAYED", "FAILED", "BOUNCED", "COMPLAINED"] as const;
const PROBLEM_STATUSES = ["FAILED", "BOUNCED", "COMPLAINED"];
const DAYS = ["7", "30", "90", "all"] as const;
const BADGE: Record<string, string> = { SENT: "COMPLETED", DELIVERED: "COMPLETED", DELAYED: "PENDING" };

/**
 * /admin/email (CMS Phase 0, 15–16 Dec 2026): is email set up, are Resend delivery updates switched on, how many emails went
 * out or failed this week, and the attempts filtered by address, result, type and period. Search by full address uses the
 * keyed hash, so the log never holds the address itself.
 */
export default async function EmailDeliveryPage({ searchParams }: { searchParams: Promise<{ q?: string; failed?: string; status?: string; tag?: string; days?: string }> }) {
  const s = await requirePermission("notifications:manage");
  const [t, sp] = await Promise.all([getT(), searchParams]);
  const intl = LOCALES[await getLocale()].intl;
  const q = (sp.q ?? "").trim().slice(0, 200);
  // ?failed=1 (the alert banner link) means every email that did not arrive.
  const status = sp.failed === "1" ? "PROBLEMS" : (STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status! : "";
  const tag = (sp.tag ?? "").slice(0, 40);
  const days = (DAYS as readonly string[]).includes(sp.days ?? "") ? sp.days! : "30";
  const since = new Date(Date.now() - 7 * 864e5);
  const where = {
    ...(q ? { toHash: emailHash(q) } : {}),
    ...(status === "PROBLEMS" ? { status: { in: PROBLEM_STATUSES } } : status ? { status } : {}),
    ...(tag ? { tag } : {}),
    ...(days !== "all" ? { createdAt: { gte: new Date(Date.now() - Number(days) * 864e5) } } : {}),
  };
  const [problems, sent, failed, rows, tags, lastEvent, latest, lastOk] = await Promise.all([
    checkEmailConfig(),
    db.emailDelivery.count({ where: { status: { in: ["SENT", "DELIVERED", "DELAYED"] }, createdAt: { gte: since } } }),
    db.emailDelivery.count({ where: { status: { in: PROBLEM_STATUSES }, createdAt: { gte: since } } }),
    db.emailDelivery.findMany({ where, orderBy: { createdAt: "desc" }, take: 100 }),
    db.emailDelivery.findMany({ distinct: ["tag"], select: { tag: true }, orderBy: { tag: "asc" } }),
    db.emailDelivery.findFirst({ where: { lastEventAt: { not: null } }, orderBy: { lastEventAt: "desc" }, select: { lastEventAt: true } }),
    db.emailDelivery.findFirst({ orderBy: { createdAt: "desc" }, select: { status: true, error: true, createdAt: true } }),
    db.emailDelivery.findFirst({ where: { sentAt: { not: null } }, orderBy: { sentAt: "desc" }, select: { sentAt: true } }),
  ]);
  // The set-up line follows what really happened, not only the settings (16 Dec 2026): a sending-only key can be accepted
  // while the sender domain is unverified, and then every email is refused. So it is "working" only once Resend has
  // accepted an email and the latest attempt did not fail.
  // Settings problems are listed on their own line above; this is only what the last attempts show.
  const health = latest?.status === "FAILED" ? "failing" : !lastOk ? "unconfirmed" : "ok";
  const webhookOn = !!process.env.RESEND_WEBHOOK_SECRET?.trim();
  // Text messages (Commercial Launch SRS §3): which provider is in use, settings problems, and the latest attempts.
  const provider = smsProvider();
  const smsProblems = checkSmsConfig();
  const [smsSent, smsFailed, smsRows] = await Promise.all([
    db.smsDelivery.count({ where: { status: "SENT", createdAt: { gte: since } } }),
    db.smsDelivery.count({ where: { status: "FAILED", createdAt: { gte: since } } }),
    db.smsDelivery.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const filtered = !!(q || status || tag || days !== "30");
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminCms.email.title")} sub={t("adminCms.email.sub")} />
      <div className="card space-y-3" data-testid="email-config">
        <h2 className="section-title">{t("adminCms.email.setup")}</h2>
        {problems.length > 0 && <ul className="list-disc rounded-lg bg-red-50 py-2 pl-8 pr-3 text-sm text-red-800" data-testid="email-problems">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        <div data-testid="email-health" data-health={health}>
          {health === "failing" && latest && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            <p className="font-medium">{t("adminCms.email.failing", { when: fmtDateTime(latest.createdAt, intl) })}</p>
            {latest.error && <p className="mt-1">{t("adminCms.email.failingReason", { reason: latest.error })}</p>}
            <p className="mt-1">{t("adminCms.email.failingHelp")}</p></div>}
          {health === "unconfirmed" && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{t("adminCms.email.unconfirmed")}</p>}
          {health === "ok" && lastOk?.sentAt && <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">{t("adminCms.email.setupOk", { when: fmtDateTime(lastOk.sentAt, intl) })}</p>}
        </div>
        <p className="text-sm text-charcoal-700" data-testid="email-webhook">
          {webhookOn
            ? t("adminCms.email.webhookOn", { when: lastEvent?.lastEventAt ? fmtDateTime(lastEvent.lastEventAt, intl) : t("adminCms.email.never") })
            : t("adminCms.email.webhookOff")}
        </p>
        {can(s.role, "clinic:manage") && <ActionForm action={sendTestEmail} submit={t("admin.settings.test")} pendingText={t("admin.settings.checking")} submitClass="btn-outline"><span /></ActionForm>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label={t("adminCms.email.sentWeek")} value={sent} />
        <Stat label={t("adminCms.email.failedWeek")} value={failed} tone={failed ? "red" : "forest"} href="/admin/email?failed=1" />
      </div>
      <div className="card space-y-4">
        <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end" role="search">
          <label className="block lg:col-span-2"><span className="label">{t("adminCms.email.search")}</span>
            <input className="input" type="email" name="q" defaultValue={q} placeholder={t("adminCms.email.searchPlaceholder")} /></label>
          <label className="block"><span className="label">{t("adminCms.email.status")}</span>
            <select className="input" name="status" defaultValue={status === "PROBLEMS" ? "" : status}>
              <option value="">{t("adminCms.email.any")}</option>
              {STATUSES.map((x) => <option key={x} value={x}>{t(`adminCms.email.st.${x}`)}</option>)}
            </select></label>
          <label className="block"><span className="label">{t("adminCms.email.type")}</span>
            <select className="input" name="tag" defaultValue={tag}>
              <option value="">{t("adminCms.email.any")}</option>
              {tags.map((x) => <option key={x.tag} value={x.tag}>{t.label("adminCms.email.tag", x.tag, x.tag)}</option>)}
            </select></label>
          <label className="block"><span className="label">{t("adminCms.email.period")}</span>
            <select className="input" name="days" defaultValue={days}>
              {DAYS.map((d) => <option key={d} value={d}>{t(`adminCms.email.days.${d}`)}</option>)}
            </select></label>
          <div className="flex items-center gap-3 lg:col-span-5">
            <button className="btn-primary" type="submit">{t("adminCms.email.searchBtn")}</button>
            <Link href="/admin/email?failed=1" className="text-sm underline">{t("adminCms.email.onlyFailed")}</Link>
            {(filtered || sp.failed === "1") && <Link href="/admin/email" className="text-sm underline">{t("adminCms.email.clear")}</Link>}
          </div>
        </form>
        <Notice tone="info">{t("adminCms.email.privacy")}</Notice>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="email-log">
            <thead><tr className="text-left text-charcoal-500">
              <th className="py-2 pr-3">{t("adminCms.email.when")}</th><th className="pr-3">{t("adminCms.email.type")}</th><th className="pr-3">{t("adminCms.email.to")}</th>
              <th className="pr-3">{t("adminCms.email.status")}</th><th className="pr-3">{t("adminCms.email.tries")}</th><th>{t("adminCms.email.detail")}</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-ivory-200 align-top">
                  <td className="py-2 pr-3 whitespace-nowrap">{fmtDateTime(r.createdAt, intl)}</td>
                  <td className="pr-3">{t.label("adminCms.email.tag", r.tag, r.tag)}</td>
                  <td className="pr-3">{r.toMasked}</td>
                  <td className="pr-3 whitespace-nowrap">
                    <Badge s={BADGE[r.status] ?? "CANCELLED"} text={t.label("adminCms.email.st", r.status, r.status)} />
                    {r.lastEventAt && <div className="mt-1 text-xs text-charcoal-500">{fmtDateTime(r.lastEventAt, intl)}</div>}
                  </td>
                  <td className="pr-3">{r.attempts}</td>
                  <td className="break-words text-charcoal-700">
                    {r.error || r.providerMessageId || "—"}
                    {r.sentAt && <div className="text-xs text-charcoal-500">{t("adminCms.email.sentAt", { when: fmtDateTime(r.sentAt, intl) })}</div>}
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={6} className="py-3 text-charcoal-500">{t("adminCms.email.none")}</td></tr>}
            </tbody>
          </table>
        </div>
        {rows.length === 100 && <p className="text-xs text-charcoal-500">{t("adminCms.email.latest100")}</p>}
      </div>
      <div className="card space-y-3" data-testid="sms-section">
        <h2 className="section-title">{t("adminCms.sms.title")}</h2>
        <p className="text-sm" data-testid="sms-provider">
          {provider ? t("adminCms.sms.provider", { name: provider === "twilio" ? "Twilio" : "MSG91" }) : t("adminCms.sms.none")}
        </p>
        {smsProblems.length > 0 && <ul className="list-disc rounded-lg bg-red-50 py-2 pl-8 pr-3 text-sm text-red-800">{smsProblems.map((p) => <li key={p}>{p}</li>)}</ul>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat label={t("adminCms.sms.sentWeek")} value={smsSent} />
          <Stat label={t("adminCms.sms.failedWeek")} value={smsFailed} tone={smsFailed ? "red" : "forest"} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="sms-log">
            <thead><tr className="border-b border-ivory-200 text-left text-charcoal-500">
              <th className="py-2 pr-3">{t("adminCms.email.when")}</th><th className="pr-3">{t("adminCms.email.type")}</th><th className="pr-3">{t("adminCms.email.to")}</th>
              <th className="pr-3">{t("adminCms.email.status")}</th><th className="pr-3">{t("adminCms.email.tries")}</th><th>{t("adminCms.email.detail")}</th>
            </tr></thead>
            <tbody>
              {smsRows.map((r) => (
                <tr key={r.id} className="border-b border-ivory-100 align-top">
                  <td className="py-2 pr-3 whitespace-nowrap">{fmtDateTime(r.createdAt, intl)}</td>
                  <td className="pr-3">{r.tag} <span className="text-xs text-charcoal-500">({r.provider})</span></td>
                  <td className="pr-3">{r.toMasked}</td>
                  <td className="pr-3"><Badge s={r.status === "SENT" ? "COMPLETED" : "CANCELLED"} text={t.label("adminCms.email.st", r.status, r.status)} /></td>
                  <td className="pr-3">{r.attempts}</td>
                  <td className="break-words text-charcoal-700">{r.error || r.providerMessageId || "—"}</td>
                </tr>
              ))}
              {!smsRows.length && <tr><td colSpan={6} className="py-3 text-charcoal-500">{t("adminCms.sms.empty")}</td></tr>}
            </tbody>
          </table>
        </div>
        <Notice tone="info">{t("adminCms.sms.privacy")}</Notice>
      </div>
    </div>
  );
}
