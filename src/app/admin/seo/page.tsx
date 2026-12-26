import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, Notice, PageHeader, Stat } from "@/components/ui";
import { saveVerification, startLinkCheck } from "@/app/actions/seo";
import { getLinkReport, getVerification, pageCheck } from "@/lib/seo";
import { DESCRIPTION_IDEAL, SEO_ISSUES, TITLE_IDEAL, linkCheckRunning, type SeoIssue } from "@/lib/seo-rules";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

/**
 * SEO & marketing › SEO Centre (Growth Centre phase 2): search engine verification, a check of every published page's
 * search title and description, and a broken-link check of the public site. Edits happen in each page's own editor.
 */
export default async function SeoCentre({ searchParams }: { searchParams: Promise<{ issue?: string; done?: string }> }) {
  await requirePermission("seo:manage");
  const [{ issue, done }, t, locale] = await Promise.all([searchParams, getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [verification, rows, report] = await Promise.all([getVerification(), pageCheck(), getLinkReport()]);
  const filter = SEO_ISSUES.find((i) => i === issue);
  const count = (i: SeoIssue) => rows.filter((r) => r.issues.includes(i)).length;
  const shown = rows.filter((r) => (filter ? r.issues.includes(filter) : r.issues.length > 0));
  const running = linkCheckRunning(report, Date.now());
  return (
    <div className="space-y-6">
      <PageHeader title={t("growth.seo.title")} sub={t("growth.seo.sub")} actions={<Link href="/sitemap.xml" target="_blank" className="btn-outline">{t("growth.seo.sitemap")}</Link>} />
      {done === "started" && <div role="status"><Notice tone="ok">{t("growth.seo.started")}</Notice></div>}

      <section className="card space-y-3" data-testid="seo-verification">
        <h2 className="section-title">{t("growth.seo.verifyTitle")}</h2>
        <p className="text-sm text-charcoal-700">{t("growth.seo.verifyHelp")}</p>
        <ActionForm action={saveVerification} submit={t("growth.seo.verifySave")}>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label={t("growth.seo.google")} name="google" defaultValue={verification.google} hint={t("growth.seo.codeHint")} />
            <Field label={t("growth.seo.bing")} name="bing" defaultValue={verification.bing} hint={t("growth.seo.codeHint")} />
          </div>
        </ActionForm>
      </section>

      <section className="card space-y-3" data-testid="seo-page-check">
        <h2 className="section-title">{t("growth.seo.checkTitle")}</h2>
        <p className="text-sm text-charcoal-700">{t("growth.seo.checkHelp", { title: String(TITLE_IDEAL), desc: String(DESCRIPTION_IDEAL) })}</p>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label={t("growth.seo.pages")} value={rows.length} href="/admin/seo" />
          {SEO_ISSUES.map((i) => <Stat key={i} label={t(`growth.seo.issue.${i}`)} value={<span data-testid={`seo-count-${i}`}>{count(i)}</span>} href={`/admin/seo?issue=${i}`} tone={count(i) ? "gold" : "forest"} />)}
        </div>
        {shown.length === 0 ? <p className="rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800" data-testid="seo-all-good">{t("growth.seo.allGood")}</p> : (
          <div className="overflow-x-auto">
            <table className="table text-sm" data-testid="seo-issues">
              <thead><tr><th>{t("growth.seo.col.page")}</th><th>{t("growth.seo.col.kind")}</th><th>{t("growth.seo.col.issues")}</th><th /></tr></thead>
              <tbody>
                {shown.slice(0, 300).map((r) => (
                  <tr key={r.kind + r.publicHref}>
                    <td><a href={r.publicHref} target="_blank" className="text-forest-700 underline">{r.name}</a><br /><span className="text-xs text-charcoal-500">{r.publicHref}</span></td>
                    <td>{t(`growth.seo.kind.${r.kind}`)}</td>
                    <td>{r.issues.map((i) => <span key={i} className="badge mr-1 bg-gold-100 text-gold-700">{t(`growth.seo.issue.${i}`)}</span>)}</td>
                    <td><Link href={r.editHref} className="btn-outline btn-sm">{t("growth.seo.edit")}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length > 300 && <p className="mt-2 text-xs text-charcoal-600">{t("growth.seo.more", { n: String(shown.length - 300) })}</p>}
          </div>
        )}
      </section>

      <section className="card space-y-3" data-testid="seo-link-check" data-state={running ? "running" : report.state}>
        <h2 className="section-title">{t("growth.seo.linksTitle")}</h2>
        <p className="text-sm text-charcoal-700">{t("growth.seo.linksHelp")}</p>
        {running ? <p className="text-sm" data-testid="seo-link-running">{t("growth.seo.running", { date: fmtDateTime(new Date(report.startedAt), intl) })} <Link href="/admin/seo" className="underline">{t("growth.seo.refresh")}</Link></p>
          : <ActionForm action={startLinkCheck} submit={t("growth.seo.runCheck")} submitClass="btn-outline"><span /></ActionForm>}
        {report.state === "done" && !running && (
          <div className="space-y-2" data-testid="seo-link-result">
            <p className="text-sm">{t("growth.seo.result", { date: fmtDateTime(new Date(report.finishedAt), intl), pages: String(report.pages), links: String(report.links), broken: String(report.broken.length) })}</p>
            {report.broken.length > 0 && (
              <table className="table text-sm" data-testid="seo-broken">
                <thead><tr><th>{t("growth.seo.col.link")}</th><th>{t("growth.seo.col.foundOn")}</th><th>{t("growth.seo.col.answer")}</th></tr></thead>
                <tbody>{report.broken.map((b, n) => <tr key={n}><td>{b.href}</td><td>{b.from === "sitemap" ? t("growth.seo.inSitemap") : <a className="underline" href={b.from} target="_blank">{b.from}</a>}</td><td>{b.status || t("growth.seo.noAnswer")}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        )}
        {report.state === "failed" && !running && <Notice tone="error">{t("growth.seo.failed")}</Notice>}
      </section>
      <p className="text-sm text-charcoal-600">{t("growth.seo.redirectsNote")} <Link className="text-forest-700 hover:underline" href="/admin/redirects">{t("growth.seo.redirectsLink")}</Link></p>
    </div>
  );
}
