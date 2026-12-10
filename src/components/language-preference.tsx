import { Languages } from "lucide-react";
import { db } from "@/lib/db";
import { ActionForm } from "@/components/action-form";
import { savePreferredLanguage } from "@/app/actions/language";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "@/i18n/config";
import { activeLocales, getLocale, getT } from "@/i18n/server";

/**
 * My Account → Profile → Language preferences (SRS "Language Preference & Default Settings" §4). The saved choice is
 * used at every sign-in, on every device, and for emails and notifications. Switching in the header does not change it.
 */
export async function LanguagePreference({ userId }: { userId: string }) {
  const [t, locales, showing, me] = await Promise.all([
    getT(), activeLocales(), getLocale(), db.user.findUnique({ where: { id: userId }, select: { locale: true } }),
  ]);
  const saved = isLocale(me?.locale) ? me.locale : DEFAULT_LOCALE;
  return (
    <div className="card space-y-3" data-testid="language-preference">
      <h2 className="section-title flex items-center gap-2"><Languages size={18} aria-hidden="true" />{t("i18n.pref.title")}</h2>
      <p className="text-sm text-charcoal-700">{t("i18n.pref.text")}</p>
      {showing !== saved && <p className="rounded-lg bg-gold-100 px-3 py-2 text-sm text-forest-900" data-testid="language-temporary">{t("i18n.pref.temporary", { showing: LOCALES[showing].native, saved: LOCALES[saved].native })}</p>}
      <ActionForm action={savePreferredLanguage} submit={t("i18n.pref.save")} className="space-y-3">
        <fieldset className="space-y-2">
          <legend className="sr-only">{t("i18n.pref.title")}</legend>
          {locales.map((l) => (
            <label key={l} className="flex items-center gap-2 text-sm">
              <input type="radio" name="preferredLanguage" value={l} defaultChecked={l === saved} />
              <span lang={l}>{LOCALES[l].native}</span>
              {l !== showing && l !== "en" && <span className="text-charcoal-500">({LOCALES[l].name})</span>}
              {l === DEFAULT_LOCALE && <span className="text-xs text-charcoal-500">{t("i18n.pref.default")}</span>}
            </label>
          ))}
        </fieldset>
        <p className="text-xs text-charcoal-500" data-testid="language-saved">{t("i18n.pref.current", { language: LOCALES[saved].native })}</p>
      </ActionForm>
    </div>
  );
}
