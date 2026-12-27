import Link from "next/link";
import { db } from "@/lib/db";
import { mediaPath } from "@/lib/media-rules";
import { toBlocks } from "@/lib/managed-page-rules";
import type { PageBlock } from "@/lib/page-blocks";

/**
 * Growth Centre phase 9: renders builder-page blocks. Everything is plain text in React elements: no HTML from the
 * editor is ever interpreted. Pictures come only from the media library; outside links open in a new tab and are marked.
 */
export async function BuilderBlocks({ blocks, lang, testid, title }: { blocks: PageBlock[]; lang: string; testid: string; title?: string }) {
  const ids = blocks.flatMap((b) => (b.type === "image" && b.media ? [b.media] : []));
  const pics = new Map(ids.length ? (await db.mediaAsset.findMany({ where: { id: { in: ids }, mime: { startsWith: "image/" } }, select: { id: true, version: true, width: true, height: true } })).map((m) => [m.id, m]) : []);
  return (
    <div className="pb-root space-y-5 text-charcoal-800" lang={lang} data-testid={testid}>
      {title && <h1 className="pb-title font-semibold text-forest-900">{title}</h1>}
      {blocks.map((b, i) => {
        switch (b.type) {
          case "heading": return b.text ? <h2 key={i} className="pt-2 text-2xl font-semibold text-forest-900" data-block="heading">{b.text}</h2> : null;
          case "text": return b.text ? (
            <div key={i} className="space-y-3" data-block="text">
              {toBlocks(b.text).map((x, j) => x.kind === "h" ? <h3 key={j} className="text-xl font-semibold text-forest-900">{x.text}</h3>
                : x.kind === "ul" ? <ul key={j} className="list-disc space-y-1 pl-6">{x.items.map((y, k) => <li key={k}>{y}</li>)}</ul>
                : <p key={j} className="whitespace-pre-line">{x.text}</p>)}
            </div>
          ) : null;
          case "image": {
            const m = pics.get(b.media);
            if (!m) return null;
            return (
              <figure key={i} data-block="image">
                {/* Media library pictures come from an API route, not the image optimiser. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${mediaPath(m.id)}?v=${m.version}`} alt={b.alt} width={m.width || undefined} height={m.height || undefined} loading="lazy" decoding="async" className="h-auto w-full rounded-xl" />
                {b.caption && <figcaption className="mt-2 text-sm text-charcoal-600">{b.caption}</figcaption>}
              </figure>
            );
          }
          case "button": {
            if (!b.label || !b.href) return null;
            const outside = !b.href.startsWith("/");
            return (
              <p key={i} data-block="button">
                {outside
                  ? <a href={b.href} target="_blank" rel="noopener noreferrer" className="btn-primary pb-button">{b.label} <span aria-hidden="true">↗</span></a>
                  : <Link href={b.href} className="btn-primary pb-button">{b.label}</Link>}
              </p>
            );
          }
          case "notice": return b.text ? (
            <div key={i} role={b.tone === "safety" ? "note" : undefined} data-block="notice" data-tone={b.tone}
              className={`whitespace-pre-line rounded-xl border p-4 text-sm ${b.tone === "safety" ? "border-red-200 bg-red-50 text-red-900" : "border-forest-200 bg-forest-50 text-forest-900"}`}>{b.text}</div>
          ) : null;
        }
      })}
    </div>
  );
}
