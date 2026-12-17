import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { getT } from "@/i18n/server";

type T = Awaited<ReturnType<typeof getT>>;

/** Visible classification on every story (Master Development Command §3): a fictional story is never shown as genuine. */
const TONE: Record<string, string> = {
  GENUINE_REAL_NAME: "bg-forest-100 text-forest-800", GENUINE_ANONYMOUS: "bg-forest-100 text-forest-800", GENUINE_FICTIONAL_NAME: "bg-forest-100 text-forest-800",
  RECONSTRUCTED: "bg-gold-100 text-gold-700", ILLUSTRATIVE: "bg-ivory-200 text-charcoal-800",
};
export function ClassBadge({ t, c }: { t: T; c: string }) {
  return <span className={`badge ${TONE[c] ?? "bg-ivory-200"}`} data-testid="story-class" data-class={c}>{t(`stories.class.${c}`)}</span>;
}

/** "Our Patient Stories – Real Experiences, Protected Privacy" (owner wording, addendum §7; legal review pending). */
export function Statement({ t }: { t: T }) {
  return (
    <section className="card mt-8" data-testid="stories-statement">
      <h2 className="flex items-center gap-2 text-2xl font-semibold"><ShieldCheck aria-hidden="true" className="text-forest-600" />{t("stories.statement.title")}</h2>
      <p className="mt-3 text-charcoal-700">{t("stories.statement.p1")}</p>
      <p className="mt-2 text-charcoal-700">{t("stories.statement.p2")}</p>
      <p className="mt-2 text-charcoal-700">{t("stories.statement.p3")}</p>
      <ul className="mt-3 list-disc space-y-1 pl-6 text-charcoal-700">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => <li key={i}>{t(`stories.statement.i${i}`)}</li>)}
      </ul>
      <p className="mt-3 text-charcoal-700">{t("stories.statement.fictional")}</p>
      <p className="mt-2 text-sm text-charcoal-600">{t("stories.statement.limits")}</p>
      <p className="mt-3 font-medium text-forest-800">{t("stories.statement.commit")}</p>
    </section>
  );
}

export function StoryButtons({ t }: { t: T }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link href="/health-stories/submit" className="btn-gold btn-sm" data-testid="stories-share">{t("stories.hero.share")}</Link>
      <Link href="/health-stories/privacy" className="btn-outline btn-sm border-ivory-100 text-ivory-50" data-testid="stories-privacy">{t("stories.hero.promise")}</Link>
      <Link href="/health-stories/consent" className="btn-outline btn-sm border-ivory-100 text-ivory-50" data-testid="stories-manage">{t("stories.hero.manage")}</Link>
    </div>
  );
}

/** Splits plain text into paragraphs (stories are stored as text, never HTML). */
export const paragraphs = (s: string) => s.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
