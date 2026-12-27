import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BuilderBlocks } from "@/components/cms/builder-blocks";
import { builderPageFor } from "@/lib/builder-pages";
import { customPath } from "@/lib/page-blocks";
import { mediaPath } from "@/lib/media-rules";
import { getLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const r = await builderPageFor(slug, locale);
  if (!r || r.blocked) return { robots: { index: false, follow: false } };
  const { text, settings, audience } = r;
  const title = text.seoTitle || text.title;
  return {
    title, description: text.description || undefined,
    alternates: { canonical: settings.canonical || customPath(slug) },
    // Pages for members or staff, and pages set to noindex, are kept out of search engines.
    ...(settings.noindex || audience !== "PUBLIC" ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "website", title, description: text.description || undefined, url: customPath(slug), ...(settings.ogImage ? { images: [mediaPath(settings.ogImage)] } : {}) },
  };
}

/**
 * /pages/{address} (Growth Centre phase 9): a page made with the block builder. Only the published version shows, from
 * its publish time, to its audience; members-only pages ask guests to sign in; anything else answers "not found".
 */
export default async function BuilderPage({ params }: P) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const r = await builderPageFor(slug, locale);
  if (!r) notFound();
  if (r.blocked) {
    if (r.audience === "MEMBERS") redirect(`/login?next=${encodeURIComponent(customPath(slug))}`);
    notFound();
  }
  const { text } = r;
  const jsonLd = { "@context": "https://schema.org", "@type": "WebPage", name: text.title, ...(text.description ? { description: text.description } : {}), inLanguage: text.lang, url: `https://www.parmsukh.com${customPath(slug)}` };
  return (
    <div className="container-p max-w-3xl py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <BuilderBlocks blocks={text.blocks} lang={text.lang} testid="builder-page" title={text.title} />
    </div>
  );
}
