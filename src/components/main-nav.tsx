"use client";
// Desktop mega menu and mobile expandable menu for the public site.
// Keyboard: Tab reaches each top-level button; Enter/Space opens it; Escape closes and returns focus; links are ordinary links.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, ShieldCheck, X } from "lucide-react";
import type { NavSection } from "@/lib/navigation";
import { NavIcon } from "./nav-icon";
import { useT } from "@/i18n/client";
import { LanguageChoices } from "./language-switcher";

export function DesktopNav({ sections }: { sections: NavSection[] }) {
  const t = useT();
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      (ref.current?.querySelector(`[data-menu-button="${open}"]`) as HTMLElement | null)?.focus();
      setOpen(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const top = "flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm text-charcoal-700 hover:bg-forest-50 hover:text-forest-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-500";
  return (
    <nav ref={ref} aria-label={t("nav.header.mainNav")} className="relative hidden xl:block" data-testid="main-nav">
      <ul className="flex items-center gap-0.5">
        {sections.map((s) => (
          <li key={s.key}>
            {s.groups.length === 0 ? (
              <Link href={s.href} className={top}><NavIcon name={s.icon} size={18} className="text-forest-600" />{s.label}</Link>
            ) : (
              <button type="button" className={`${top} ${open === s.key ? "bg-forest-50 text-forest-800" : ""}`} aria-expanded={open === s.key}
                aria-controls={`menu-${s.key}`} data-menu-button={s.key} onClick={() => setOpen(open === s.key ? null : s.key)}>
                <NavIcon name={s.icon} size={18} className="text-forest-600" />{s.label}
                <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${open === s.key ? "rotate-180" : ""}`} />
              </button>
            )}
            {s.groups.length > 0 && (
        <div id={`menu-${s.key}`} hidden={open !== s.key} data-testid={`mega-${s.key}`}
          className="absolute left-1/2 top-full z-40 mt-1 w-[min(900px,calc(100vw-3rem))] -translate-x-1/2 max-h-[calc(100vh-9rem)] overflow-y-auto overscroll-contain rounded-xl border border-ivory-200 bg-white p-6 shadow-xl">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-ivory-200 pb-3">
            <Link href={s.href} className="font-serif text-xl font-semibold text-forest-800 hover:underline">{s.label}</Link>
            {s.intro && <p className="text-xs text-charcoal-500">{s.intro}</p>}
          </div>
          <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${s.groups.length}, minmax(0, 1fr))` }}>
            {s.groups.map((g) => (
              <div key={g.title}>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-gold-600">{g.title}</div>
                <ul className="space-y-0.5">
                  {g.items.map((i) => (
                    <li key={i.href + i.label}>
                      <Link href={i.href} className="group flex items-start gap-3 rounded-lg px-2 py-2 text-sm text-charcoal-700 hover:bg-forest-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-500">
                        <span className="mt-0.5 rounded-md bg-forest-50 p-1 text-forest-700 group-hover:bg-white"><NavIcon name={i.icon} size={20} /></span>
                        <span><span className="block font-medium text-charcoal-800 group-hover:text-forest-800">{i.label}</span>
                          {i.note && <span className="block text-xs text-charcoal-500">{i.note}</span>}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Phone and tablet: a menu button opening a panel of expandable sections. Book Appointment stays in the header bar. */
export function MobileNav({ sections, account }: { sections: NavSection[]; account: { href: string; label: string } }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className="xl:hidden">
      <button ref={btn} type="button" className="btn-ghost px-2" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} data-testid="mobile-menu-button">
        {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}<span className="sr-only">{open ? t("nav.header.closeMenu") : t("nav.header.openMenu")}</span>
      </button>
      <div id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-full z-40 max-h-[calc(100vh-7rem)] overflow-y-auto border-b border-ivory-200 bg-ivory-50 shadow-lg">
        <nav aria-label={t("nav.header.mainNav")} className="container-p space-y-1 py-3" data-testid="mobile-nav">
          <form action="/search" role="search" className="mb-3 flex gap-2">
            <input className="input min-w-0 flex-1" name="q" maxLength={80} placeholder={t("nav.header.searchPlaceholder")} aria-label={t("nav.header.searchLabel")} />
            <button className="btn-primary px-3" aria-label={t("nav.header.search")}><Search size={18} aria-hidden="true" /></button>
          </form>
          {sections.map((s) => s.groups.length === 0 ? (
            <Link key={s.key} href={s.href} className="flex items-center gap-3 rounded-md px-3 py-3 font-medium text-charcoal-800 hover:bg-forest-50">
              <NavIcon name={s.icon} className="text-forest-600" />{s.label}
            </Link>
          ) : (
            <details key={s.key} className="group rounded-md">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-3 py-3 font-medium text-charcoal-800 hover:bg-forest-50 [&::-webkit-details-marker]:hidden">
                <NavIcon name={s.icon} className="text-forest-600" />{s.label}
                <ChevronDown size={16} aria-hidden="true" className="ml-auto transition-transform group-open:rotate-180" />
              </summary>
              <div className="space-y-3 pb-2 pl-6">
                <Link href={s.href} className="block px-3 pt-1 text-sm font-medium text-forest-700 underline">{t("nav.header.allOf", { section: s.label })}</Link>
                {s.groups.map((g) => (
                  <div key={g.title}>
                    <div className="px-3 text-xs font-semibold uppercase tracking-wider text-gold-600">{g.title}</div>
                    {g.items.map((i) => (
                      <Link key={i.href + i.label} href={i.href} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-charcoal-700 hover:bg-forest-50">
                        <NavIcon name={i.icon} size={20} className="text-forest-600" />{i.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </details>
          ))}
          <div className="mt-2 grid gap-2 border-t border-ivory-200 pt-3 sm:grid-cols-2">
            <Link href={account.href} className="btn-outline">{account.label}</Link>
            <Link href="/privacy" className="btn-ghost"><ShieldCheck size={18} aria-hidden="true" />{t("nav.header.privacyStrip")}</Link>
          </div>
          <div className="border-t border-ivory-200 px-3 pt-3"><LanguageChoices testid="mobile-language" /></div>
        </nav>
      </div>
    </div>
  );
}
