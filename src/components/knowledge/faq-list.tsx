"use client";
import { useMemo, useState } from "react";
import { useT } from "@/i18n/client";

export type FaqItem = { id: string; sort: number; question: string; plain: string; answer: React.ReactNode };

/** Searchable, expandable FAQ list. Answers are rendered on the server and passed in. */
export function FaqList({ items }: { items: FaqItem[] }) {
  const t = useT();
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const words = q.toLocaleLowerCase().split(/\s+/).filter((w) => w.length >= 2);
    if (!words.length) return items;
    // Questions that contain the words come first, then answers that mention them.
    const inQuestion = (f: FaqItem) => words.every((w) => f.question.toLocaleLowerCase().includes(w));
    const matches = items.filter((f) => { const s = `${f.question} ${f.plain}`.toLocaleLowerCase(); return words.every((w) => s.includes(w)); });
    return [...matches.filter(inQuestion), ...matches.filter((f) => !inQuestion(f))];
  }, [q, items]);
  return (
    <div>
      <label className="block max-w-xl" htmlFor="faq-q">
        <span className="text-sm font-medium">{t("knowledge.faqs.searchLabel")}</span>
        <input id="faq-q" type="search" className="input mt-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("knowledge.faqs.searchPlaceholder")} maxLength={80} />
      </label>
      <p className="mt-2 text-sm text-charcoal-600" aria-live="polite" data-testid="faq-count">{t("knowledge.faqs.count", { n: shown.length, total: items.length })}</p>
      {shown.length === 0 && <p className="mt-4 text-charcoal-700">{t("knowledge.faqs.none")}</p>}
      <div className="mt-4 divide-y divide-ivory-200 rounded-xl border border-ivory-200 bg-white" data-testid="faq-list">
        {shown.map((f) => (
          <details key={f.id} id={`faq-${f.sort}`} className="group p-4" open={shown.length <= 3 || undefined}>
            <summary className="cursor-pointer list-none font-medium text-forest-900 marker:hidden">
              <span className="mr-2 text-gold-600 group-open:hidden" aria-hidden="true">+</span><span className="mr-2 hidden text-gold-600 group-open:inline" aria-hidden="true">–</span>{f.question}
            </summary>
            <div className="mt-3 pl-5">{f.answer}</div>
          </details>
        ))}
      </div>
    </div>
  );
}
