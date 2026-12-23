import { getSession } from "@/lib/auth";
import { entryForPage, publicFormulas, unlockFor } from "@/lib/health-library-data";
import { showsPremium } from "@/lib/health-library";
import { getT } from "@/i18n/server";
import { localizeRow } from "@/lib/content-i18n";
import { EvidenceBadge } from "../library-entry";
import { FormulaDetails, FormulaSafety } from "./formulas";
import { LockedPreview } from "./locked";

const para = (s: string) => s.split(/\n{2,}|\n/).filter(Boolean).map((p, i) => <p key={i} className="text-charcoal-800">{p}</p>);

/**
 * A Sexual Health page that a library entry stands for (owner decision 23 Dec 2026: link, do not duplicate) shows the
 * entry's premium guide and approved formulas here, under the same server-side access rule. Formula safety is free.
 * Nothing shows until the library entry itself is published.
 */
export async function LinkedPremium({ href }: { href: string }) {
  const raw = await entryForPage(href);
  if (!raw) return null;
  const [t, session, formulas, c] = await Promise.all([getT(), getSession(), publicFormulas(raw.id), localizeRow("condition", raw)]);
  const unlock = await unlockFor(c, session);
  if (unlock === "HIDDEN" && formulas.length === 0) return null;
  const premium = showsPremium(unlock);
  const v = (k: string) => t(`conditions.view.${k}`);
  const natural = ([["homoeopathy", c.homoeopathyInfo], ["ayurveda", c.ayurvedaInfo], ["herbal", c.herbalInfo]] as const).filter(([, x]) => x);
  const sections = [c.premiumGuide && t("healthLibrary.completeGuide"), ...natural.map(([k]) => v(k)), formulas.length > 0 && t("healthLibrary.formulas.title")].filter((x): x is string => !!x);
  if (sections.length === 0) return null;
  return (
    <section className="mt-8 space-y-6 border-t border-ivory-200 pt-6" data-testid="linked-premium">
      <h2 className="text-2xl font-semibold">{t("healthLibrary.linked.title")}</h2>
      {premium ? (
        <div className="space-y-6" id="premium" data-testid="premium-content">
          {c.premiumGuide && <div className="space-y-2"><h3 className="text-xl font-semibold">{t("healthLibrary.completeGuide")}</h3>{para(c.premiumGuide)}</div>}
          {natural.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-sm"><EvidenceBadge label={c.evidenceLabel} /> <span className="text-charcoal-600">{c.evidenceNote}</span></div>
              {natural.map(([k, x]) => <div key={k} className="space-y-1"><h3 className="font-semibold">{v(k)}</h3>{para(x)}</div>)}
            </div>
          )}
          {formulas.length > 0 && <FormulaDetails formulas={formulas} />}
        </div>
      ) : unlock === "LOCKED" && sections.length > 0 ? <LockedPreview c={c} sections={sections} session={session} path={href} /> : null}
      {formulas.length > 0 && <FormulaSafety formulas={formulas} />}
    </section>
  );
}
