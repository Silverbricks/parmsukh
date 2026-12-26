import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { NavIcon } from "@/components/nav-icon";
import { discardMenuDraft, publishMenuDraft, restoreMenuVersion, saveMenuDraft } from "@/app/actions/site-settings";
import { getMenuDraft, getMenuHistory, getMenuLive } from "@/lib/site-settings";
import { MENU_ICONS, applyMenu, groupId, menuStamp, type MenuOverrides } from "@/lib/menu-rules";
import { navFor, type NavSection } from "@/lib/navigation";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

const changes = (m: MenuOverrides) => m.hidden.length + Object.keys(m.labels).length + Object.keys(m.order).length + m.extra.length + (m.sections.length ? 1 : 0);

function Preview({ sections, testid }: { sections: NavSection[]; testid: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid={testid}>
      {sections.map((s) => (
        <div key={s.key} className="rounded-lg border border-ivory-200 p-3" data-testid={`${testid}-${s.key}`}>
          <p className="flex items-center gap-2 font-semibold text-forest-800"><NavIcon name={s.icon} size={16} />{s.label}</p>
          {s.groups.map((g) => (
            <div key={g.title} className="mt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">{g.title}</p>
              <ul className="text-sm">{g.items.map((i) => <li key={i.id ?? i.href}>{i.label} <span className="text-xs text-charcoal-500">{i.href}</span></li>)}</ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Website › Menus (Growth Centre phase 1): hide, rename (per language), reorder and add links in the main menu.
 * Changes are a draft until published; each added link must open a public page on this site. Earlier menus can be
 * restored. Links behind a country switch or a switched-off module still hide themselves for visitors.
 */
const DONE = ["published", "discarded", "restored"] as const;

export default async function MenusPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { done } = await searchParams;
  await requirePermission("site:manage");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [live, draft, history] = await Promise.all([getMenuLive(), getMenuDraft(), getMenuHistory()]);
  const current = draft ?? live;
  const base = navFor(() => true);
  const groups = base.flatMap((s) => s.groups.map((g) => [g.id ?? groupId(s.key, g.title), `${s.label} › ${g.title}`] as const));
  const movable = base.filter((s) => s.key !== "home");
  return (
    <div className="space-y-6">
      <PageHeader title={t("growth.menu.title")} sub={t("growth.menu.sub")} actions={<Link href="/" target="_blank" className="btn-outline">{t("growth.menu.view")}</Link>} />
      {DONE.find((d) => d === done) && <div role="status" data-testid="menu-done"><Notice tone="ok">{t(`growth.menu.${done}`)}</Notice></div>}
      <div className={`card ${draft ? "border-gold-300 bg-gold-50" : ""}`} data-testid="menu-draft-status">
        {draft ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="flex-1 text-sm"><b>{t("growth.menu.draftPending")}</b> {t("growth.menu.changeCount", { n: String(changes(draft)) })}</p>
            <ActionForm action={publishMenuDraft} submit={t("growth.menu.publish")}><input type="hidden" name="stamp" value={menuStamp(draft)} /></ActionForm>
            <ActionForm action={discardMenuDraft} submit={t("growth.menu.discard")} submitClass="btn-outline text-red-700">{null}</ActionForm>
          </div>
        ) : <p className="text-sm">{t("growth.menu.noDraft")} {t("growth.menu.changeCount", { n: String(changes(live)) })}</p>}
      </div>

      {draft && (
        <section className="card space-y-3">
          <h2 className="section-title">{t("growth.menu.previewTitle")}</h2>
          <p className="text-sm text-charcoal-600">{t("growth.menu.previewHelp")}</p>
          <Preview sections={applyMenu(base, draft, "en")} testid="menu-preview" />
        </section>
      )}

      <ActionForm action={saveMenuDraft} submit={t("growth.menu.save")} className="space-y-6">
        <input type="hidden" name="stamp" value={menuStamp(draft)} />
        <section className="card space-y-3" data-testid="menu-sections">
          <h2 className="section-title">{t("growth.menu.sectionOrder")}</h2>
          <p className="text-sm text-charcoal-600">{t("growth.menu.sectionOrderHelp")}</p>
          <div className="flex flex-wrap gap-3">
            {movable.map((s, i) => {
              const at = current.sections.indexOf(s.key);
              return (
                <label key={s.key} className="flex items-center gap-2 text-sm">
                  <input className="input w-16" type="number" min={1} max={99} name={`sec:${s.key}`} defaultValue={(at === -1 ? i : at) + 1} aria-label={`${t("growth.menu.position")}: ${s.label}`} />{s.label}
                </label>
              );
            })}
          </div>
        </section>

        {base.filter((s) => s.groups.length).map((s) => (
          <section key={s.key} className="card space-y-3" data-testid={`menu-edit-${s.key}`}>
            <h2 className="section-title flex items-center gap-2"><NavIcon name={s.icon} size={18} />{s.label}</h2>
            {s.groups.map((g) => (
              <div key={g.title} className="overflow-x-auto">
                <p className="mb-1 text-sm font-semibold text-charcoal-700">{g.title}</p>
                <table className="table text-sm">
                  <thead><tr><th>{t("growth.menu.shown")}</th><th>{t("growth.menu.link")}</th><th>{t("growth.menu.wordingEn")}</th><th>{t("growth.menu.wordingHi")}</th><th>{t("growth.menu.wordingPa")}</th><th>{t("growth.menu.position")}</th></tr></thead>
                  <tbody>
                    {g.items.map((i, n) => {
                      const id = i.id!; const l = current.labels[id];
                      return (
                        <tr key={id} data-testid={`menu-row-${id}`}>
                          <td><input type="checkbox" name={`show:${id}`} defaultChecked={!current.hidden.includes(id)} aria-label={`${t("growth.menu.shown")}: ${i.label}`} /></td>
                          <td><b>{i.label}</b><br /><span className="text-xs text-charcoal-500">{i.href}</span></td>
                          <td><input className="input w-40" name={`label_en:${id}`} defaultValue={l?.en ?? ""} placeholder={i.label} maxLength={60} aria-label={`${t("growth.menu.wordingEn")}: ${i.label}`} /></td>
                          <td><input className="input w-40" name={`label_hi:${id}`} defaultValue={l?.hi ?? ""} maxLength={60} aria-label={`${t("growth.menu.wordingHi")}: ${i.label}`} /></td>
                          <td><input className="input w-40" name={`label_pa:${id}`} defaultValue={l?.pa ?? ""} maxLength={60} aria-label={`${t("growth.menu.wordingPa")}: ${i.label}`} /></td>
                          <td><input className="input w-20" type="number" min={-999} max={999} name={`order:${id}`} defaultValue={current.order[id] ?? n * 10} aria-label={`${t("growth.menu.position")}: ${i.label}`} /></td>
                        </tr>
                      );
                    })}
                    {current.extra.filter((e) => e.section === s.key && e.group === (g.id ?? groupId(s.key, g.title))).map((e) => (
                      <tr key={e.id} className="bg-forest-50" data-testid={`menu-extra-${e.id}`}>
                        <td><input type="checkbox" name={`keep:${e.id}`} defaultChecked aria-label={`${t("growth.menu.keepAdded")}: ${e.label.en}`} /></td>
                        <td><b>{e.label.en}</b> <span className="badge">{t("growth.menu.added")}</span><br /><span className="text-xs text-charcoal-500">{e.href}</span></td>
                        <td colSpan={3} className="text-xs text-charcoal-600">{[e.label.hi, e.label.pa].filter(Boolean).join(" · ") || t("growth.menu.englishEverywhere")}</td>
                        <td><input className="input w-20" type="number" min={-999} max={999} name={`xorder:${e.id}`} defaultValue={e.order} aria-label={`${t("growth.menu.position")}: ${e.label.en}`} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </section>
        ))}

        <section className="card space-y-3" data-testid="menu-add-link">
          <h2 className="section-title">{t("growth.menu.addTitle")}</h2>
          <p className="text-sm text-charcoal-600">{t("growth.menu.addHelp")}</p>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm"><span className="label">{t("growth.menu.addWhere")}</span>
              <select className="input" name="new_where" defaultValue="">{[["", "—"] as const, ...groups].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label className="block text-sm"><span className="label">{t("growth.menu.addHref")}</span>
              <input className="input" name="new_href" placeholder="/about" maxLength={200} /></label>
            <label className="block text-sm"><span className="label">{t("growth.menu.wordingEn")}</span><input className="input" name="new_label_en" maxLength={60} /></label>
            <label className="block text-sm"><span className="label">{t("growth.menu.wordingHi")}</span><input className="input" name="new_label_hi" maxLength={60} /></label>
            <label className="block text-sm"><span className="label">{t("growth.menu.wordingPa")}</span><input className="input" name="new_label_pa" maxLength={60} /></label>
            <label className="block text-sm"><span className="label">{t("growth.menu.icon")}</span>
              <select className="input" name="new_icon" defaultValue="file-text">{MENU_ICONS.map((i) => <option key={i} value={i}>{i}</option>)}</select></label>
            <label className="block text-sm"><span className="label">{t("growth.menu.position")}</span><input className="input w-24" type="number" name="new_order" defaultValue={999} /></label>
          </div>
        </section>
      </ActionForm>

      <section className="card" data-testid="menu-history">
        <h2 className="section-title mb-2">{t("growth.menu.history")}</h2>
        {history.length === 0 ? <p className="text-sm text-charcoal-500">{t("growth.menu.noHistory")}</p> : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li key={h.at} className="flex flex-wrap items-center gap-3 border-b border-ivory-200 pb-2 text-sm last:border-0">
                <span className="flex-1 text-charcoal-600">{t("growth.menu.replacedOn", { date: fmtDateTime(new Date(h.at), intl), name: h.by || "—" })} · {t("growth.menu.changeCount", { n: String(changes(h.menu)) })}</span>
                <ActionForm action={restoreMenuVersion} submit={t("growth.menu.restore")} submitClass="btn-outline btn-sm"><input type="hidden" name="at" value={h.at} /></ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
