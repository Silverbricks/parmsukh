import Link from "next/link";
import type { T } from "@/i18n/format";

export function KnowledgeTabs({ t, active }: { t: T; active: "articles" | "faqs" | "categories" }) {
  const tabs = [["articles", "/admin/knowledge", t("adminKnowledge.tabArticles")], ["faqs", "/admin/knowledge/faqs", t("adminKnowledge.tabFaqs")], ["categories", "/admin/knowledge/categories", t("adminKnowledge.tabCategories")]] as const;
  return (
    <nav className="flex gap-1 border-b border-ivory-200" aria-label={t("adminKnowledge.title")}>
      {tabs.map(([k, href, label]) => <Link key={k} href={href} aria-current={k === active ? "page" : undefined} className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${k === active ? "border-forest-700 text-forest-800" : "border-transparent text-charcoal-600 hover:text-forest-700"}`}>{label}</Link>)}
    </nav>
  );
}
