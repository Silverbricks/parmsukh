import { db } from "@/lib/db";
import { pageLive, parsePageTexts, publishedText, toBlocks, type ManagedPageKey } from "@/lib/managed-page-rules";
import { getLocale } from "@/i18n/server";

/** The published text of a managed page, if one is live (Addendum AD phase 6). Text only: no HTML is ever interpreted. */
export async function managedPageText(key: ManagedPageKey) {
  const p = await db.managedPage.findUnique({ where: { key } }).catch(() => null);
  if (!p || !pageLive(p)) return null;
  return publishedText(parsePageTexts(p.publishedJson), await getLocale());
}

export function ManagedBlocks({ body, lang, testid, title }: { body: string; lang: string; testid: string; title?: string }) {
  return (
    <section lang={lang} data-testid={testid} className="space-y-4 text-charcoal-800">
      {title && <h2 className="text-2xl font-semibold text-forest-900">{title}</h2>}
      {toBlocks(body).map((b, i) => b.kind === "h" ? <h3 key={i} className="pt-2 text-xl font-semibold text-forest-900">{b.text}</h3>
        : b.kind === "ul" ? <ul key={i} className="list-disc space-y-1 pl-6">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
        : <p key={i} className="whitespace-pre-line">{b.text}</p>)}
    </section>
  );
}

/** For About and Contact: the managed text above the page's fixed parts, only while a version is published. */
export async function ManagedPageBody({ pageKey }: { pageKey: ManagedPageKey }) {
  const text = await managedPageText(pageKey);
  if (!text) return null;
  return <div className="mt-6"><ManagedBlocks body={text.body} lang={text.lang} testid={`managed-page-${pageKey}`} title={text.title} /></div>;
}
