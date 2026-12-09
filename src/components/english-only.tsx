import { Languages } from "lucide-react";
import { getLocale, getT } from "@/i18n/server";

/**
 * Shown on database content (condition pages, library articles, products) when the visitor chose another
 * language and no approved, up-to-date translation exists (`translated` false).
 */
export async function EnglishOnlyNote({ translated = false }: { translated?: boolean } = {}) {
  if (translated || (await getLocale()) === "en") return null;
  const t = await getT();
  return (
    <p className="mb-4 flex items-center gap-2 rounded-lg bg-ivory-100 px-3 py-2 text-sm text-charcoal-700" data-testid="english-only">
      <Languages size={16} aria-hidden="true" />{t("i18n.englishOnly")}
    </p>
  );
}
