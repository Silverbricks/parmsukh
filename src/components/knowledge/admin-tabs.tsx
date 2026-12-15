import Link from "next/link";
import type { T } from "@/i18n/format";
import { KNOWLEDGE_SYSTEM_KEYS, isKnowledgeSystem, type KnowledgeSystem } from "@/lib/knowledge-systems";

/** The admin works on one knowledge system at a time; ?system= picks it (Homoeopathy by default). */
export const adminSystem = (v: unknown): KnowledgeSystem => (isKnowledgeSystem(v) ? v : "HOMOEOPATHY");

/** categories: false hides the Categories tab from people without site:manage (categories change the live site at once). */
export function KnowledgeTabs({ t, active, system, categories = true }: { t: T; active: "articles" | "faqs" | "categories"; system: KnowledgeSystem; categories?: boolean }) {
  const q = `?system=${system}`;
  const tabs = [["articles", "/admin/knowledge", t("adminKnowledge.tabArticles")], ["faqs", "/admin/knowledge/faqs", t("adminKnowledge.tabFaqs")], ["categories", "/admin/knowledge/categories", t("adminKnowledge.tabCategories")]] as const;
  const here = tabs.find(([k]) => k === active)![1];
  return (
    <div className="space-y-3">
      <nav className="flex flex-wrap gap-2" aria-label={t("adminKnowledge.systemLabel")} data-testid="knowledge-systems">
        {KNOWLEDGE_SYSTEM_KEYS.map((k) => (
          <Link key={k} href={`${here}?system=${k}`} aria-current={k === system ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm ${k === system ? "bg-forest-700 text-white" : "bg-ivory-200 hover:bg-forest-50"}`}>{t(`adminKnowledge.system.${k}`)}</Link>
        ))}
      </nav>
      <nav className="flex gap-1 border-b border-ivory-200" aria-label={t("adminKnowledge.title")}>
        {tabs.filter(([k]) => categories || k !== "categories").map(([k, href, label]) => <Link key={k} href={`${href}${q}`} aria-current={k === active ? "page" : undefined} className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${k === active ? "border-forest-700 text-forest-800" : "border-transparent text-charcoal-600 hover:text-forest-700"}`}>{label}</Link>)}
      </nav>
    </div>
  );
}
