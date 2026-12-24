import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can, type Permission } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import { FILE_MESSAGES, NAMESPACES } from "@/i18n/messages";
import { getT } from "@/i18n/server";
import { MANAGED_PAGES, pageLive, parsePageTexts, type ManagedPageKey } from "@/lib/managed-page-rules";
import { shownStatus, type Texts as AnnTexts } from "@/lib/announcement-rules";
import { CONTENT_ENTITIES, sourceHash } from "@/lib/content-fields";
import { contentItems } from "@/lib/content-sources";
import { announcementLangState, contentLangState, namespaceCoverage, pageLangState, tally, templateLangState, type LangState, type Tally } from "@/lib/language-status";

export const dynamic = "force-dynamic";

// Wording people receive by email, notification or message comes first; the rest of the website follows.
const FIRST = ["serviceEmails", "emails", "notifications", "announcements", "support", "messages", "comms"];
const TONE: Record<LangState, string> = {
  live: "bg-forest-100 text-forest-800", approved: "bg-sky-100 text-sky-800", draft: "bg-gold-100 text-gold-700",
  missing: "bg-stone-100 text-stone-600", outdated: "bg-red-100 text-red-800", ended: "bg-stone-200 text-stone-600",
};

/**
 * Addendum AD phase 7: every language of every kind of managed text, side by side, with the same states everywhere.
 * Each section shows only to people who manage that kind of text; editing stays on each section's own page.
 */
export default async function LanguageStatus() {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const may = (...p: Permission[]) => p.some((x) => can(s.role, x));
  const locales = LOCALE_CODES;
  const others = locales.filter((l) => l !== "en");
  const now = new Date();
  const State = ({ st, testid }: { st: LangState; testid: string }) => <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${TONE[st]}`} data-testid={testid} data-state={st}>{t(`adminCms.lang.state.${st}`)}</span>;
  const Head = ({ first }: { first: string }) => <thead><tr className="text-left text-xs uppercase text-charcoal-500"><th className="p-2">{first}</th>{locales.map((l) => <th key={l} className="p-2">{LOCALES[l].native}</th>)}</tr></thead>;
  const Counts = ({ c, testid }: { c: Tally; testid: string }) => (
    <span className="text-xs" data-testid={testid}>
      {t("adminCms.lang.ofTotal", { n: c.live, total: c.total })}
      {c.draft > 0 && <> · <span className="text-gold-700">{t("adminCms.lang.nDraft", { n: c.draft })}</span></>}
      {c.outdated > 0 && <> · <span className="text-red-700">{t("adminCms.lang.nOutdated", { n: c.outdated })}</span></>}
      {c.missing > 0 && <> · {t("adminCms.lang.nMissing", { n: c.missing })}</>}
    </span>
  );

  const showPages = may("content:edit", "content:review");
  const showAnn = may("announcements:manage", "content:review");
  const showTpl = may("marketing:manage");
  const showText = may("translations:edit");

  const [pages, anns, tpls, entries] = await Promise.all([
    showPages ? db.managedPage.findMany() : [],
    showAnn ? db.scheduledAnnouncement.findMany({ where: { status: { not: "WITHDRAWN" } }, orderBy: { updatedAt: "desc" }, take: 30 }) : [],
    showTpl ? db.messageTemplate.findMany({ orderBy: [{ channel: "asc" }, { key: "asc" }] }) : [],
    showText ? db.translationEntry.findMany({ where: { locale: { in: [...locales] } } }) : [],
  ]);
  const content = showText ? await Promise.all(CONTENT_ENTITIES.map(async (entity) => {
    const [items, trs] = await Promise.all([contentItems(entity), db.contentTranslation.findMany({ where: { entity } })]);
    const by = new Map(trs.map((r) => [`${r.entityId}:${r.locale}`, r]));
    const hashes = new Map(items.map((i) => [i.id, sourceHash(entity, i.row)]));
    return { entity, per: Object.fromEntries(others.map((l) => [l, tally(items.map((i) => contentLangState(by.get(`${i.id}:${l}`), hashes.get(i.id)!)))])) as Record<string, Tally>, total: items.length };
  })) : [];
  const templates = new Map<string, typeof tpls>();
  for (const r of tpls) { const k = `${r.channel}:${r.key}`; templates.set(k, [...(templates.get(k) ?? []), r]); }
  const enKeys = Object.keys(FILE_MESSAGES.en);
  const namespaces = [...FIRST.filter((n) => (NAMESPACES as readonly string[]).includes(n)), ...NAMESPACES.filter((n) => !FIRST.includes(n))];

  return (
    <div className="space-y-6" data-testid="language-status">
      <PageHeader title={t("adminCms.lang.title")} sub={t("adminCms.lang.sub")} />
      <div className="card text-sm" data-testid="lang-legend">
        <p className="mb-2">{t("adminCms.lang.rule")}</p>
        <div className="flex flex-wrap gap-3">{(["live", "approved", "draft", "missing", "outdated", "ended"] as LangState[]).map((st) => <span key={st} className="flex items-center gap-1"><State st={st} testid={`legend-${st}`} /> <span className="text-xs text-charcoal-600">{t(`adminCms.lang.means.${st}`)}</span></span>)}</div>
      </div>

      {showPages && (
        <section className="card overflow-x-auto" data-testid="lang-pages">
          <h2 className="section-title mb-2">{t("adminCms.lang.pages")}</h2>
          <table className="w-full text-sm"><Head first={t("adminCms.pages.col.page")} />
            <tbody>{(Object.keys(MANAGED_PAGES) as ManagedPageKey[]).map((k) => {
              const p = pages.find((x) => x.key === k);
              const texts = parsePageTexts(p?.textsJson), pub = parsePageTexts(p?.publishedJson), live = !!p && pageLive(p, now);
              return (
                <tr key={k} className="border-t border-stone-200">
                  <td className="p-2"><Link href={`/admin/cms/pages/${k}`} className="underline">{t(`adminCms.pages.key.${k}`)}</Link></td>
                  {locales.map((l) => <td key={l} className="p-2"><State st={pageLangState(texts, pub, l, live, p?.status === "ARCHIVED")} testid={`lang-page-${k}-${l}`} /></td>)}
                </tr>
              );
            })}</tbody>
          </table>
        </section>
      )}

      {showAnn && (
        <section className="card overflow-x-auto" data-testid="lang-announcements">
          <h2 className="section-title mb-2">{t("adminCms.lang.announcements")}</h2>
          {anns.length === 0 ? <p className="text-sm text-charcoal-600">{t("adminCms.lang.none")}</p> : (
            <table className="w-full text-sm"><Head first={t("adminCms.lang.item")} />
              <tbody>{anns.map((a) => {
                let texts: AnnTexts = {};
                try { texts = JSON.parse(a.textsJson) as AnnTexts; } catch { /* shown as missing */ }
                const shown = shownStatus(a, now);
                return (
                  <tr key={a.id} className="border-t border-stone-200">
                    <td className="p-2"><Link href={`/admin/announcements/${a.id}`} className="underline">{texts.en?.heading || a.id}</Link></td>
                    {locales.map((l) => <td key={l} className="p-2"><State st={announcementLangState(texts, shown, l)} testid={`lang-ann-${a.id}-${l}`} /></td>)}
                  </tr>
                );
              })}</tbody>
            </table>
          )}
        </section>
      )}

      {showTpl && (
        <section className="card overflow-x-auto" data-testid="lang-templates">
          <h2 className="section-title mb-2">{t("adminCms.lang.templates")}</h2>
          {templates.size === 0 ? <p className="text-sm text-charcoal-600">{t("adminCms.lang.none")}</p> : (
            <table className="w-full text-sm"><Head first={t("adminCms.lang.item")} />
              <tbody>{[...templates.entries()].map(([k, rows]) => (
                <tr key={k} className="border-t border-stone-200">
                  <td className="p-2">{rows.find((r) => r.locale === "en")?.name ?? rows[0].name} <span className="text-xs text-charcoal-500">· {rows[0].channel}</span></td>
                  {locales.map((l) => { const r = rows.find((x) => x.locale === l); return <td key={l} className="p-2">{r ? <Link href={`/admin/marketing/templates/${r.id}`}><State st={templateLangState(r)} testid={`lang-tpl-${rows[0].key}-${l}`} /></Link> : <State st="missing" testid={`lang-tpl-${rows[0].key}-${l}`} />}</td>; })}
                </tr>
              ))}</tbody>
            </table>
          )}
        </section>
      )}

      {showText && (
        <>
          <section className="card overflow-x-auto" data-testid="lang-content">
            <h2 className="section-title mb-1">{t("adminCms.lang.content")}</h2>
            <p className="mb-2 text-xs text-charcoal-600">{t("adminCms.lang.contentHelp")}</p>
            <table className="w-full text-sm"><Head first={t("adminCms.lang.kind")} />
              <tbody>{content.map((c) => (
                <tr key={c.entity} className="border-t border-stone-200">
                  <td className="p-2">{t(`adminCms.lang.entity.${c.entity}`)}</td>
                  <td className="p-2 text-xs">{t("adminCms.lang.base", { n: c.total })}</td>
                  {others.map((l) => <td key={l} className="p-2"><Link href={`/admin/translations/content?entity=${c.entity}&locale=${l}`} className="hover:underline"><Counts c={c.per[l]} testid={`lang-content-${c.entity}-${l}`} /></Link></td>)}
                </tr>
              ))}</tbody>
            </table>
          </section>
          <section className="card overflow-x-auto" data-testid="lang-text">
            <h2 className="section-title mb-1">{t("adminCms.lang.text")}</h2>
            <p className="mb-2 text-xs text-charcoal-600">{t("adminCms.lang.textHelp")}</p>
            <table className="w-full text-sm"><Head first={t("adminCms.lang.area")} />
              <tbody>{namespaces.map((ns) => (
                <tr key={ns} className="border-t border-stone-200">
                  <td className="p-2 font-mono text-xs">{ns}</td>
                  {locales.map((l) => {
                    const c = namespaceCoverage(ns, l, enKeys, FILE_MESSAGES[l] as Record<string, string | undefined>, entries.filter((e) => e.locale === l));
                    return (
                      <td key={l} className="p-2 text-xs" data-testid={`lang-text-${ns}-${l}`}>
                        <Link href={`/admin/translations?locale=${l}&ns=${ns}`} className="hover:underline">
                          {l === "en" ? t("adminCms.lang.base", { n: c.total }) : t("adminCms.lang.reviewed", { n: c.reviewed, total: c.total })}
                          {c.drafts > 0 && <span className="text-gold-700"> · {t("adminCms.lang.nDraft", { n: c.drafts })}</span>}
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              ))}</tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
