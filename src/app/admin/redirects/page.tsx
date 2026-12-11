import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { resolveRedirect } from "@/lib/redirects";
import { MIGRATION_ROWS } from "@/lib/url-migration-rows";
import { RedirectForm, ToggleRedirect } from "./forms";

export const dynamic = "force-dynamic";
type SP = { q?: string; test?: string };

/**
 * Super Admin: review and manage redirects (URL SRS §CMS). Shows the CMS redirects (address changes and manual
 * ones), a tester for any address, the fixed migration map and the complete address-change history.
 */
export default async function RedirectsAdmin({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("urls:manage");
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const intl = LOCALES[locale].intl;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const [rows, history] = await Promise.all([
    db.urlRedirect.findMany({ where: q ? { OR: [{ fromPath: { contains: q } }, { toPath: { contains: q } }] } : {}, orderBy: { createdAt: "desc" }, take: 500 }),
    db.urlChange.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  const test = (sp.test ?? "").trim().slice(0, 300);
  let tested: { from: string; to: string | null } | null = null;
  if (test.startsWith("/")) {
    const i = test.indexOf("?");
    const r = await resolveRedirect(i < 0 ? test : test.slice(0, i), i < 0 ? "" : test.slice(i));
    tested = { from: test, to: r?.to ?? null };
  }
  const when = (d: Date) => d.toLocaleString(intl, { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminUrls.title")} sub={t("adminUrls.sub")} />

      <section className="card space-y-3" data-testid="redirect-tester">
        <h2 className="section-title">{t("adminUrls.test")}</h2>
        <form method="get" className="flex flex-wrap gap-2">
          <input className="input max-w-lg flex-1" name="test" defaultValue={test} placeholder="/knowledge-centre/potencies-explained" aria-label={t("adminUrls.testHelp")} />
          <button className="btn-primary">{t("adminUrls.testButton")}</button>
        </form>
        <p className="text-xs text-charcoal-600">{t("adminUrls.testHelp")}</p>
        {tested && <p className="font-mono text-sm" data-testid="redirect-test-result">{tested.to ? t("adminUrls.testResult", { from: tested.from, to: tested.to }) : t("adminUrls.testNone", { from: tested.from })}</p>}
      </section>

      <section className="card space-y-3">
        <h2 className="section-title">{t("adminUrls.add")}</h2>
        <RedirectForm />
      </section>

      <section className="card overflow-x-auto" data-testid="redirect-list">
        <form method="get" className="mb-3 flex gap-2"><input className="input max-w-sm" name="q" defaultValue={q} placeholder={t("adminUrls.search")} aria-label={t("adminUrls.search")} /><button className="btn-outline">{t("common.search")}</button></form>
        {rows.length === 0 ? <p className="text-sm text-charcoal-600">{t("adminUrls.none")}</p> : (
          <table className="table">
            <thead><tr><th>{t("adminUrls.from")}</th><th>{t("adminUrls.to")}</th><th>{t("adminUrls.source")}</th><th>{t("adminUrls.hits")}</th><th>{t("adminUrls.active")}</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.active ? "" : "opacity-60"}>
                  <td className="font-mono text-xs">{r.fromPath}</td>
                  <td className="font-mono text-xs">{r.toPath}{r.note && <div className="font-sans text-charcoal-500">{r.note}</div>}</td>
                  <td className="text-xs">{t(`adminUrls.source${r.source}`)}</td>
                  <td>{r.hits}</td>
                  <td>{r.active ? t("adminUrls.active") : t("adminUrls.off")}</td>
                  <td className="space-y-2">
                    <ToggleRedirect r={r} />
                    <details><summary className="cursor-pointer text-sm text-forest-700 underline">{t("adminUrls.edit")}</summary><div className="mt-2 min-w-[40rem]"><RedirectForm r={r} /></div></details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card overflow-x-auto" data-testid="url-history">
        <h2 className="section-title mb-2">{t("adminUrls.history")}</h2>
        {history.length === 0 ? <p className="text-sm text-charcoal-600">{t("adminUrls.historyNone")}</p> : (
          <table className="table">
            <thead><tr><th>{t("adminUrls.when")}</th><th>{t("adminUrls.who")}</th><th>{t("adminUrls.what")}</th><th>{t("adminUrls.from")}</th><th>{t("adminUrls.to")}</th></tr></thead>
            <tbody>{history.map((h) => <tr key={h.id}><td className="text-xs">{when(h.createdAt)}</td><td className="text-xs">{h.userName || "—"}</td><td className="text-xs">{t.label("adminUrls.action", h.action, h.action)} · {h.entity}</td><td className="font-mono text-xs">{h.oldPath}</td><td className="font-mono text-xs">{h.newPath}</td></tr>)}</tbody>
          </table>
        )}
      </section>

      <section className="card overflow-x-auto">
        <h2 className="section-title">{t("adminUrls.fixedTitle")}</h2>
        <p className="mb-3 text-sm text-charcoal-600">{t("adminUrls.fixedSub")}</p>
        <table className="table">
          <thead><tr><th>#</th><th>{t("adminUrls.from")}</th><th>{t("adminUrls.to")}</th></tr></thead>
          <tbody>{MIGRATION_ROWS.filter((r) => r.to).map((r, i) => <tr key={i}><td>{r.row}</td><td className="font-mono text-xs">{r.from}</td><td className="font-mono text-xs">{r.to}</td></tr>)}</tbody>
        </table>
      </section>
    </div>
  );
}
