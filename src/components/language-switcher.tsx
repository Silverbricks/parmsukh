"use client";
// Language selector (SRS LANG-001). Shows each language in its own script. Saves the choice (cookie, and the
// profile when signed in) and reloads the page in the new language. Flags are not used: a flag is a country, not a language.
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Languages } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, detectLocale, localePath, splitLocalePath, type Locale } from "@/i18n/config";
import { useActiveLocales, useLocale, useT } from "@/i18n/client";
import { setLanguage } from "@/app/actions/language";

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
        <Languages size={16} aria-hidden="true" /><span lang={locale}>{LOCALES[locale].native}</span><ChevronDown size={12} aria-hidden="true" />
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 top-full z-50 mt-1 min-w-48 rounded-lg border border-ivory-200 bg-white py-1 text-sm text-charcoal-800 shadow-lg">
          {active.map((l) => (
            <li key={l} role="none">
              <button type="button" role="menuitemradio" aria-checked={l === locale} lang={l} onClick={() => { setOpen(false); if (l !== locale) go(l); }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-forest-50" data-locale={l}>
                <span className="w-4">{l === locale && <Check size={14} aria-hidden="true" />}</span>
                <span>{LOCALES[l].native}</span>{l !== "en" && <span className="text-xs text-charcoal-500">– {LOCALES[l].name}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Full list of choices, for login/registration pages and profile settings. */
export function LanguageChoices({ testid = "language-choices" }: { testid?: string }) {
  const t = useT();
  const locale = useLocale();
  const active = useActiveLocales();
  const { go, pending } = useSwitch();
  if (active.length < 2) return null;
  return (
    <fieldset className="space-y-2" data-testid={testid} disabled={pending}>
      <legend className="flex items-center gap-1.5 text-sm font-medium text-charcoal-700"><Languages size={16} aria-hidden="true" />{t("i18n.chooseLanguage")}</legend>
      <div className="flex flex-wrap gap-2">
        {active.map((l) => (
          <button key={l} type="button" lang={l} aria-pressed={l === locale} onClick={() => l !== locale && go(l)} data-locale={l}
            className={`rounded-full border px-3 py-1.5 text-sm ${l === locale ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 bg-white hover:border-forest-500"}`}>
            {LOCALES[l].native}{l !== "en" && <span className="ml-1 opacity-70">({LOCALES[l].name})</span>}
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
