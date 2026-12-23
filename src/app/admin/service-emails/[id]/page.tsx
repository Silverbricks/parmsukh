import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { reviewTranslationDraft, saveTranslationDraft } from "@/app/actions/translations";
import { restoreServiceEmailWording, sendServiceEmailTest } from "@/app/actions/service-emails";
import { PREVIEW_DEVICES, allowedTokens, isProtectedEmailKey, isSecurityEmailApprover, previewDevice } from "@/lib/email-centre";
import { fmtDateTime } from "@/lib/format";
import { renderServiceEmail, serviceEmail } from "@/lib/service-emails";
import { serviceEmailMessages } from "@/lib/service-emails-server";
import { activeLocales, getLocale, getT } from "@/i18n/server";
import { DEFAULT_LOCALE, LOCALE_CODES, LOCALES, isLocale, type Locale } from "@/i18n/config";

/**
 * One service email in one language: preview (as published, or with pending wording), test send to yourself, and its
 * wording: propose a change (a draft), and approve or reject someone else's draft. Placeholders such as {code} must stay.
 */
export default async function ServiceEmailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string; view?: string; device?: string }> }) {
  const s = await requirePermission("translations:edit");
  const t = await getT();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const def = serviceEmail(id);
  if (!def) notFound();
  const lang: Locale = isLocale(sp.lang) ? sp.lang : DEFAULT_LOCALE;
  const pendingView = sp.view === "pending";
  const device = previewDevice(sp.device);
  const [published, withDrafts, active] = await Promise.all([serviceEmailMessages(lang, false), serviceEmailMessages(lang, true), activeLocales()]);
  const { content, keys } = renderServiceEmail(def, pendingView ? withDrafts : published, lang);
  const english = lang === DEFAULT_LOCALE ? null : await serviceEmailMessages(DEFAULT_LOCALE, false);
  const rows = await db.translationEntry.findMany({ where: { locale: lang, key: { in: keys } } });
  // AD-E4: the published changes to this email's wording in this language, newest first.
  const history = await db.translationHistory.findMany({ where: { locale: lang, key: { in: keys }, action: "APPROVE" }, orderBy: { createdAt: "desc" }, take: 30 });
  const people = new Map((await db.user.findMany({ where: { id: { in: [...rows.map((r) => r.draftById), ...history.map((h) => h.userId)].filter(Boolean) as string[] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const href = (l: string, v: boolean, d: string = device) => `/admin/service-emails/${id}?lang=${l}${v ? "&view=pending" : ""}${d === "mobile" ? "&device=mobile" : ""}`;
  const guarded = keys.some(isProtectedEmailKey);
  const approver = isSecurityEmailApprover(s.role);
  const intl = LOCALES[await getLocale()].intl;
  const pendingCount = rows.filter((r) => r.draft).length;
  return (
    <div className="space-y-6">
      <PageHeader title={t(`serviceEmails.name.${id}`)} sub={t("serviceEmails.detailSub")} actions={<Link href="/admin/service-emails" className="btn-ghost">{t("serviceEmails.back")}</Link>} />
      <nav className="flex flex-wrap gap-2" aria-label={t("serviceEmails.language")} data-testid="service-email-langs">
        {LOCALE_CODES.map((l) => <Link key={l} href={href(l, pendingView)} aria-current={l === lang ? "page" : undefined} className={l === lang ? "btn-primary" : "btn-ghost"}>{l.toUpperCase()}</Link>)}
        <span className="mx-2 border-l border-cream-200" />
        <Link href={href(lang, false)} aria-current={!pendingView ? "page" : undefined} className={!pendingView ? "btn-primary" : "btn-ghost"}>{t("serviceEmails.viewPublished")}</Link>
        <Link href={href(lang, true)} aria-current={pendingView ? "page" : undefined} className={pendingView ? "btn-primary" : "btn-ghost"}>{t("serviceEmails.viewPending", { n: pendingCount })}</Link>
      </nav>
      {lang !== DEFAULT_LOCALE && !active.includes(lang) && <Notice tone="warn">{t("serviceEmails.langOff")}</Notice>}
      {guarded && <Notice tone="info"><span data-testid="guarded-notice">{t("serviceEmails.guardedNote")}</span></Notice>}
      <div className="card space-y-3" data-testid="service-email-preview">
        <p className="text-sm"><strong>{t("serviceEmails.f.subject")}:</strong> <span data-testid="service-email-subject">{content.subject}</span></p>
        <p className="text-xs text-charcoal-600">{t("serviceEmails.sampleNote")}</p>
        <nav className="flex gap-2" aria-label={t("serviceEmails.device")} data-testid="preview-devices">
          {(["desktop", "mobile"] as const).map((d) => <Link key={d} href={href(lang, pendingView, d)} aria-current={d === device ? "page" : undefined} className={d === device ? "btn-primary" : "btn-ghost"}>{t(`serviceEmails.dev.${d}`)}</Link>)}
        </nav>
        <iframe title={t("serviceEmails.preview")} sandbox="" srcDoc={content.html} data-testid={`preview-${device}`} style={{ width: "100%", maxWidth: PREVIEW_DEVICES[device] }} className="h-[560px] rounded border border-cream-200 bg-white" />
        <details><summary className="cursor-pointer text-sm">{t("serviceEmails.plainText")}</summary><pre className="mt-2 whitespace-pre-wrap text-xs">{content.text}</pre></details>
        <ActionForm action={sendServiceEmailTest} submit={t("serviceEmails.testSend")} submitClass="btn-ghost">
          <input type="hidden" name="id" value={id} /><input type="hidden" name="lang" value={lang} /><input type="hidden" name="view" value={pendingView ? "pending" : "published"} />
          <p className="text-xs text-charcoal-600">{t("serviceEmails.testSendHelp")}</p>
        </ActionForm>
      </div>
      <div className="card" data-testid="service-email-wording">
        <h2 className="section-title">{t("serviceEmails.wording")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("serviceEmails.wordingHelp")}</p>
        <ul className="mt-4 space-y-5">{keys.map((k) => {
          const row = rows.find((r) => r.key === k);
          return (
            <li key={k} className="border-t border-cream-200 pt-4" data-testid={`wording-${k}`}>
              <code className="text-xs text-charcoal-500">{k}</code>
              {english && <p className="mt-1 text-xs text-charcoal-600">{t("serviceEmails.english")}: {english[k]}</p>}
              <p className="mt-1 text-sm">{published[k]}</p>
              {allowedTokens(k).length > 0 && <p className="mt-1 text-xs text-charcoal-600" data-testid="wording-tokens">{t("serviceEmails.mustKeep")}: <code>{allowedTokens(k).join(" ")}</code></p>}
              {row?.draft && (
                <div className="mt-2 rounded bg-ivory-100 p-2 text-sm" data-testid="wording-draft">
                  <p><strong>{t("serviceEmails.pendingBy", { name: people.get(row.draftById ?? "") ?? "—" })}:</strong> {row.draft}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {row.draftById !== s.uid && (!isProtectedEmailKey(k) || approver) ? (
                      <ActionForm action={reviewTranslationDraft} submit={t("serviceEmails.approve")} className="inline">
                        <input type="hidden" name="locale" value={lang} /><input type="hidden" name="key" value={k} /><input type="hidden" name="decision" value="APPROVE" />
                      </ActionForm>
                    ) : <span className="self-center text-xs text-charcoal-600">{row.draftById === s.uid ? t("serviceEmails.ownDraft") : t("serviceEmails.adminOnly")}</span>}
                    <ActionForm action={reviewTranslationDraft} submit={t("serviceEmails.reject")} submitClass="btn-ghost" className="inline">
                      <input type="hidden" name="locale" value={lang} /><input type="hidden" name="key" value={k} /><input type="hidden" name="decision" value="REJECT" />
                    </ActionForm>
                  </div>
                </div>
              )}
              <ActionForm action={saveTranslationDraft} submit={t("serviceEmails.propose")} submitClass="btn-ghost" className="mt-2 space-y-2">
                <input type="hidden" name="locale" value={lang} /><input type="hidden" name="key" value={k} />
                <textarea className="input text-sm" name="value" rows={2} required maxLength={5000} defaultValue={row?.draft ?? published[k]} aria-label={`${t("serviceEmails.newWording")} ${k}`} />
              </ActionForm>
            </li>
          );
        })}</ul>
      </div>
      <div className="card overflow-x-auto" data-testid="service-email-history">
        <h2 className="section-title">{t("serviceEmails.history")}</h2>
        <p className="mt-1 text-xs text-charcoal-600">{t("serviceEmails.historyHelp")}</p>
        {history.length ? (
          <table className="table mt-2">
            <thead><tr><th>{t("serviceEmails.h.when")}</th><th>{t("serviceEmails.h.wording")}</th><th>{t("serviceEmails.h.before")}</th><th>{t("serviceEmails.h.after")}</th><th>{t("serviceEmails.h.by")}</th><th /></tr></thead>
            <tbody>{history.map((h) => (
              <tr key={h.id} data-testid={`history-${h.id}`}>
                <td className="text-xs">{fmtDateTime(h.createdAt, intl)}</td>
                <td><code className="text-xs">{h.key}</code></td>
                <td className="text-sm">{h.oldValue ?? "—"}</td>
                <td className="text-sm">{h.newValue ?? "—"}</td>
                <td className="text-xs">{people.get(h.userId) ?? "—"}</td>
                <td>{h.oldValue && h.oldValue !== published[h.key] && (
                  <ActionForm action={restoreServiceEmailWording} submit={t("serviceEmails.restore")} submitClass="btn-ghost" className="inline">
                    <input type="hidden" name="historyId" value={h.id} />
                  </ActionForm>
                )}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("serviceEmails.noHistory")}</p>}
      </div>
    </div>
  );
}
