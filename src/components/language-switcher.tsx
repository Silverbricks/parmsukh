"use client";
// Language selector (SRS LANG-001, Global Multilingual SRS §2). Shows each language in its own script with a small
// flag (drawn as SVG: Windows does not render flag emoji). Changes this browser only (a cookie); a signed-in user saves
// a lasting preference on their profile page (components/language-preference.tsx)
// and reloads the page in the new language.
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Languages } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, detectLocale, localePath, splitLocalePath, type Locale } from "@/i18n/config";
import { useActiveLocales, useLocale, useT } from "@/i18n/client";
import { setLanguage } from "@/app/actions/language";

/** Small flag next to the language name (decorative; the name is the label). */
export function LanguageFlag({ locale, className = "h-3.5 w-5" }: { locale: Locale; className?: string }) {
  if (locale === "en") {
    return (
      <svg viewBox="0 0 60 30" className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/10`} aria-hidden="true">
        <rect width="60" height="30" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2.5" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 30 20" className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/10`} aria-hidden="true">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth="0.8" />
    </svg>
  );
}

function useSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const go = (l: Locale) => start(async () => {
    const r = await setLanguage(l);
    if (!r.ok) return;
    // On a /hi or /pa address, move to the same page's address in the new language; otherwise just re-render.
    if (splitLocalePath(pathname).locale) router.push(localePath(l, pathname) + window.location.search);
    else router.refresh();
  });
  return { go, pending };
}

/** Compact dropdown for headers and sidebars. */
export function LanguageMenu({ tone = "light", testid = "language-menu" }: { tone?: "light" | "dark"; testid?: string }) {
  const t = useT();
  const locale = useLocale();
  const active = useActiveLocales();
  const { go, pending } = useSwitch();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  if (active.length < 2) return null;
  return (
    <div ref={ref} className="relative" data-testid={testid}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true" disabled={pending}
        aria-label={t("i18n.chooseLanguage")}
        className={`flex items-center gap-1.5 rounded-md px-2 py-1 ${tone === "dark" ? "text-gold-300 hover:text-ivory-50" : "text-charcoal-700 hover:bg-forest-50"}`}>
        <LanguageFlag locale={locale} /><span lang={locale}>{LOCALES[locale].native}</span><ChevronDown size={12} aria-hidden="true" />
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 top-full z-50 mt-1 min-w-48 rounded-lg border border-ivory-200 bg-white py-1 text-sm text-charcoal-800 shadow-lg">
          {active.map((l) => (
            <li key={l} role="none">
              <button type="button" role="menuitemradio" aria-checked={l === locale} lang={l} onClick={() => { setOpen(false); if (l !== locale) go(l); }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-forest-50" data-locale={l}>
                <span className="w-4">{l === locale && <Check size={14} aria-hidden="true" />}</span>
                <LanguageFlag locale={l} /><span>{LOCALES[l].native}</span>{l !== "en" && locale === "en" && <span className="text-xs text-charcoal-500">– {LOCALES[l].name}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Full list of choices, for login/registration pages and profile settings. */
/** `compact`: the pill row only (the "Choose language" legend stays for screen readers), as on the sign-in pages. */
export function LanguageChoices({ testid = "language-choices", compact = false }: { testid?: string; compact?: boolean }) {
  const t = useT();
  const locale = useLocale();
  const active = useActiveLocales();
  const { go, pending } = useSwitch();
  if (active.length < 2) return null;
  return (
    <fieldset className="space-y-2" data-testid={testid} disabled={pending}>
      <legend className={compact ? "sr-only" : "flex items-center gap-1.5 text-sm font-medium text-charcoal-700"}><Languages size={16} aria-hidden="true" />{t("i18n.chooseLanguage")}</legend>
      <div className="flex flex-wrap gap-2">
        {active.map((l) => (
          <button key={l} type="button" lang={l} aria-pressed={l === locale} onClick={() => l !== locale && go(l)} data-locale={l}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${l === locale ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 bg-white hover:border-forest-500"}`}>
            <LanguageFlag locale={l} />{LOCALES[l].native}{!compact && l !== "en" && locale === "en" && <span className="opacity-70">({LOCALES[l].name})</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** First visit only (SRS LANG-007): if the browser prefers Hindi or Punjabi, offer it. Never switches by itself. */
export function LanguageSuggestion() {
  const t = useT();
  const locale = useLocale();
  const active = useActiveLocales();
  const { go } = useSwitch();
  const [suggest, setSuggest] = useState<Locale | null>(null);
  useEffect(() => {
    if (document.cookie.split("; ").some((c) => c.startsWith(`${LOCALE_COOKIE}=`)) || sessionStorage.getItem("ps_lang_dismissed")) return;
    const l = detectLocale(navigator.languages ?? [navigator.language]);
    if (l && l !== locale && active.includes(l)) setSuggest(l);
  }, [locale, active]);
  if (!suggest) return null;
  const dismiss = () => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${365 * 86400}; samesite=lax`;
    setSuggest(null);
  };
  return (
    <div role="region" aria-label={t("i18n.chooseLanguage")} className="border-b border-gold-300 bg-gold-100 text-sm text-forest-900" data-testid="language-suggestion">
      <div className="container-p flex flex-wrap items-center justify-between gap-2 py-2">
        <span>{t("i18n.suggest", { language: LOCALES[suggest].native })}</span>
        <span className="flex gap-2">
          <button type="button" className="btn-primary btn-sm" lang={suggest} onClick={() => { setSuggest(null); go(suggest); }}>{LOCALES[suggest].native}</button>
          <button type="button" className="btn-ghost btn-sm" onClick={dismiss}>{t("i18n.keep", { language: LOCALES[locale].native })}</button>
        </span>
      </div>
    </div>
  );
}
