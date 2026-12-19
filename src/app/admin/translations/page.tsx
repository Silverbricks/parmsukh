import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { fmtDateTime } from "@/lib/format";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { DEFAULT_LOCALE, LOCALES, LOCALE_CODES, isLocale, type Locale } from "@/i18n/config";
import { FILE_MESSAGES, NAMESPACES } from "@/i18n/messages";
import { coverage, isSafetyKey } from "@/i18n/review";
import { getT } from "@/i18n/server";
import { importTranslations, markTranslationReviewed, reviewTranslationDraft, saveTranslationDraft, setLanguageActive } from "@/app/actions/translations";

export const dynamic = "force-dynamic";
const PAGE = 40;
const FILTERS = ["all", "unreviewed", "safety", "drafts", "edited"] as const;

export default async function Translations({ searchParams }: { searchParams: Promise<{ locale?: string; ns?: string; q?: string; filter?: string; page?: string }> }) {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const sp = await searchParams;
  // English (website wording, 18 Dec 2026): edits of the built-in English text, approved by a second person like translations.
  const locale: Locale = sp.locale === "pa" ? "pa" : sp.locale === "en" ? "en" : "hi";
  const isEn = locale === DEFAULT_LOCALE;
  const ns = NAMESPACES.includes(sp.ns as never) ? sp.ns : "";
  const filter = FILTERS.includes(sp.filter as never) ? sp.filter! : isEn ? "all" : "unreviewed";
  const q = sp.q?.trim().toLowerCase().slice(0, 80) ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const [languages, rows, history, prefs] = await Promise.all([
    db.language.findMany(),
    db.translationEntry.findMany({ where: { locale: { in: ["en", "hi", "pa"] } } }),
    db.translationHistory.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    db.user.groupBy({ by: ["role", "locale"], where: { active: true }, _count: { _all: true } }),
  ]);
  // Users' saved languages (read-only: only the user changes their own preference). None saved yet counts as English.
  const prefCount = (l: Locale, role?: string) => prefs.filter((p) => (isLocale(p.locale) ? p.locale : DEFAULT_LOCALE) === l && (!role || (role === "STAFF" ? !["PATIENT", "DOCTOR"].includes(p.role) : p.role === role))).reduce((n, p) => n + p._count._all, 0);
  const people = new Map((await db.user.findMany({ where: { id: { in: [...new Set([...history.map((h) => h.userId), ...rows.map((r) => r.draftById).filter(Boolean) as string[]])] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const mine = rows.filter((r) => r.locale === locale);
  const byKey = new Map(mine.map((r) => [r.key, r]));
  const file = FILE_MESSAGES[locale];
  const en = FILE_MESSAGES.en;

  const keys = Object.keys(en).filter((k) => {
    if (ns && !k.startsWith(ns + ".")) return false;
    const r = byKey.get(k);
    const cur = r?.value ?? file[k];
    if (q && !(k.toLowerCase().includes(q) || en[k].toLowerCase().includes(q) || (cur ?? "").toLowerCase().includes(q))) return false;
    if (filter === "unreviewed") return isEn || !cur || r?.reviewedValue !== cur;
    if (filter === "safety") return isSafetyKey(k) && (isEn || !cur || r?.reviewedValue !== cur);
    if (filter === "drafts") return !!r?.draft;
    if (filter === "edited") return !!r?.value;
    return true;
  });
  const pages = Math.max(1, Math.ceil(keys.length / PAGE));
  const shown = keys.slice((page - 1) * PAGE, page * PAGE);
  const href = (o: Record<string, string | number>) => `/admin/translations?${new URLSearchParams({ locale, ns: ns ?? "", q, filter, page: "1", ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)])) })}`;
  const pct = (n: number, d: number) => `${Math.floor((n / d) * 100)}%`;

  return (
    <div className="space-y-6" data-testid="admin-translations">
      <PageHeader title={t("i18n.admin.title")} sub={t("i18n.admin.sub")} actions={<Link href="/admin/translations/content" className="btn-outline btn-sm" data-testid="open-content-translations">{t("contentTr.openContent")}</Link>} />
      <Notice tone="warn">{t("i18n.admin.reviewWarning")}</Notice>
      <p className="text-sm text-charcoal-600" data-testid="language-pref-note">{t("i18n.admin.prefNote")}</p>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LOCALE_CODES.map((l) => {
          const c = coverage(l, rows.filter((r) => r.locale === l));
          const on = l === "en" || !!languages.find((x) => x.code === l)?.active;
          return (
            <div key={l} className="card" data-testid={`language-${l}`}>
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold" lang={l}>{LOCALES[l].native} <span className="text-sm text-charcoal-500">{LOCALES[l].name}</span></h2>
                <span className={`badge ${on ? "bg-forest-100 text-forest-800" : "bg-stone-200 text-stone-700"}`}>{l === "en" ? t("i18n.admin.default") : on ? t("i18n.admin.active") : t("i18n.admin.off")}</span>
              </div>
              {l !== "en" && (
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between"><dt>{t("i18n.admin.translated")}</dt><dd data-testid={`translated-${l}`}>{pct(c.translated, c.total)} ({c.translated}/{c.total})</dd></div>
                  <div className="flex justify-between"><dt>{t("i18n.admin.reviewed")}</dt><dd data-testid={`reviewed-${l}`}>{pct(c.reviewed, c.total)} ({c.reviewed}/{c.total})</dd></div>
                  <div className="flex justify-between"><dt>{t("i18n.admin.drafts")}</dt><dd>{c.drafts}</dd></div>
                </dl>
              )}
              {l !== "en" && can(s.role, "languages:manage") && (
                <ActionForm action={setLanguageActive} submit={t("common.save")} className="mt-3 flex items-center justify-between gap-2" submitClass="btn-outline btn-sm">
                  <input type="hidden" name="code" value={l} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={on} /> {t("i18n.admin.showToPublic")}</label>
                </ActionForm>
              )}
              <dl className="mt-3 space-y-1 border-t border-ivory-200 pt-2 text-sm" data-testid={`prefs-${l}`}>
                <div className="flex justify-between font-medium"><dt>{t("i18n.admin.prefUsers")}</dt><dd>{prefCount(l)}</dd></div>
                {(["PATIENT", "DOCTOR", "STAFF"] as const).map((r) => <div key={r} className="flex justify-between text-charcoal-600"><dt>{t(`i18n.admin.prefRole.${r}`)}</dt><dd>{prefCount(l, r)}</dd></div>)}
              </dl>
              {l !== "en" && (
                <a href={`/api/admin/translations/export?locale=${l}`} className="mt-2 inline-block text-sm text-forest-700 underline">{t("i18n.admin.export")}</a>
              )}
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2 className="section-title">{t("i18n.admin.importTitle")}</h2>
        <p className="mt-1 text-sm text-charcoal-600">{t("i18n.admin.importHelp")}</p>
        <ActionForm action={importTranslations} submit={t("i18n.admin.import")} encType="multipart/form-data" className="mt-3 flex flex-wrap items-end gap-3" submitClass="btn-outline">
          <select name="locale" className="input w-40" defaultValue={locale} aria-label={t("i18n.language")}><option value="hi">हिन्दी</option><option value="pa">ਪੰਜਾਬੀ</option></select>
          <input type="file" name="file" accept="application/json,.json" className="text-sm" />
        </ActionForm>
      </div>

      <form className="card flex flex-wrap items-end gap-3" action="/admin/translations">
        <label className="text-sm">{t("i18n.language")}<select name="locale" defaultValue={locale} className="input mt-1 w-36"><option value="en">English</option><option value="hi">हिन्दी</option><option value="pa">ਪੰਜਾਬੀ</option></select></label>
        <label className="text-sm">{t("i18n.admin.area")}<select name="ns" defaultValue={ns} className="input mt-1 w-44"><option value="">{t("i18n.admin.allAreas")}</option>{NAMESPACES.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label className="text-sm">{t("i18n.admin.show")}<select name="filter" defaultValue={filter} className="input mt-1 w-56">{FILTERS.map((f) => <option key={f} value={f}>{t(`i18n.admin.filter.${f}`)}</option>)}</select></label>
        <label className="flex-1 text-sm">{t("common.search")}<input name="q" defaultValue={q} className="input mt-1 w-full" placeholder={t("i18n.admin.searchPlaceholder")} /></label>
        <button className="btn-primary">{t("i18n.admin.apply")}</button>
      </form>

      {isEn && <Notice tone="info">{t("i18n.admin.englishNote")}</Notice>}
      <p className="text-sm text-charcoal-600" data-testid="translation-count">{t("i18n.admin.count", { count: keys.length })}</p>
      <div className="space-y-3">
        {shown.map((k) => {
          const r = byKey.get(k);
          const cur = r?.value ?? file[k] ?? "";
          const reviewed = !!cur && r?.reviewedValue === cur;
          return (
            <div key={k} className="card space-y-2" data-testid={`tr-${k}`}>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <code className="rounded bg-ivory-100 px-1.5 py-0.5">{k}</code>
                {isSafetyKey(k) && <span className="badge bg-red-100 text-red-800">{t("i18n.admin.safety")}</span>}
                {!isEn && <span className={`badge ${reviewed ? "bg-forest-100 text-forest-800" : "bg-gold-100 text-gold-700"}`}>{reviewed ? t("i18n.admin.reviewedBadge") : t("i18n.admin.notReviewed")}</span>}
                {r?.value && <span className="badge bg-ivory-200 text-charcoal-700">{t("i18n.admin.editedBadge")}</span>}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="text-sm"><div className="text-xs text-charcoal-500">{isEn ? t("i18n.admin.builtIn") : "English"}</div><p lang="en" className="whitespace-pre-wrap">{en[k]}</p></div>
                <div className="text-sm"><div className="text-xs text-charcoal-500">{LOCALES[locale].native}</div><p lang={locale} className="whitespace-pre-wrap" data-testid="current">{cur || <em className="text-red-700">{t("i18n.admin.missing")}</em>}</p></div>
              </div>
              {r?.draft && (
                <div className="rounded-lg border border-gold-300 bg-gold-100/40 p-3 text-sm" data-testid="draft">
                  <div className="text-xs text-charcoal-600">{t("i18n.admin.draftBy", { name: people.get(r.draftById ?? "") ?? "?", date: fmtDateTime(r.draftAt) })}</div>
                  <p lang={locale} className="mt-1 whitespace-pre-wrap">{r.draft}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {r.draftById !== s.uid ? (
                      <ActionForm action={reviewTranslationDraft} submit={t("i18n.admin.approve")} className="" submitClass="btn-primary btn-sm">
                        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="key" value={k} /><input type="hidden" name="decision" value="APPROVE" />
                      </ActionForm>
                    ) : <span className="text-xs text-charcoal-600">{t("i18n.admin.ownDraft")}</span>}
                    <ActionForm action={reviewTranslationDraft} submit={t("i18n.admin.reject")} className="" submitClass="btn-ghost btn-sm">
                      <input type="hidden" name="locale" value={locale} /><input type="hidden" name="key" value={k} /><input type="hidden" name="decision" value="REJECT" />
                    </ActionForm>
                  </div>
                </div>
              )}
              <details>
                <summary className="cursor-pointer text-sm text-forest-700">{t("i18n.admin.suggestChange")}</summary>
                <ActionForm action={saveTranslationDraft} submit={t("i18n.admin.saveDraft")} className="mt-2 space-y-2" submitClass="btn-outline btn-sm">
                  <input type="hidden" name="locale" value={locale} /><input type="hidden" name="key" value={k} />
                  <textarea name="value" lang={locale} rows={3} className="input w-full" defaultValue={r?.draft ?? cur} aria-label={t("i18n.admin.newText")} />
                </ActionForm>
              </details>
              {!isEn && cur && !reviewed && !r?.draft && (
                <ActionForm action={markTranslationReviewed} submit={t("i18n.admin.markReviewed")} className="" submitClass="btn-ghost btn-sm">
                  <input type="hidden" name="locale" value={locale} /><input type="hidden" name="key" value={k} />
                </ActionForm>
              )}
            </div>
          );
        })}
      </div>
      {pages > 1 && (
        <nav className="flex items-center gap-2 text-sm" aria-label={t("i18n.admin.pages")}>
          {page > 1 && <Link className="btn-outline btn-sm" href={href({ page: page - 1 })}>{t("common.back")}</Link>}
          <span>{page} / {pages}</span>
          {page < pages && <Link className="btn-outline btn-sm" href={href({ page: page + 1 })}>{t("common.next")}</Link>}
        </nav>
      )}

      <div className="card">
        <h2 className="section-title">{t("i18n.admin.history")}</h2>
        <table className="table mt-2"><tbody>
          {history.map((h) => (
            <tr key={h.id}><td className="whitespace-nowrap">{fmtDateTime(h.createdAt)}</td><td>{h.locale}</td><td><code className="text-xs">{h.key}</code></td><td>{h.action}</td><td>{people.get(h.userId) ?? "?"}</td><td lang={h.locale} className="max-w-xs text-xs line-clamp-2 [overflow-wrap:anywhere]">{h.newValue ?? h.oldValue}</td></tr>
          ))}
        </tbody></table>
      </div>
    </div>
  );
}
