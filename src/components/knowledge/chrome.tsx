import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { T } from "@/i18n/format";

/** Breadcrumb trail (Home › Knowledge Centre › …) with BreadcrumbList structured data. */
type Crumb = { name: string; href?: string };
/** root replaces the default "Knowledge Centre" step, e.g. Library › Natural Wellness. */
export function Breadcrumbs({ t, items, base, root }: { t: T; items: Crumb[]; base: string; root?: Crumb[] }) {
  const all = [{ name: t("knowledge.article.home"), href: "/" }, ...(root ?? [{ name: t("knowledge.centre"), href: "/knowledge/homoeopathy" }]), ...items];
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, ...(c.href ? { item: `${base}${c.href === "/" ? "" : c.href}` } : {}) })),
  };
  return (
    <nav aria-label={t("knowledge.article.breadcrumb")} className="no-print mb-4 text-sm text-charcoal-600" data-testid="breadcrumbs">
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((c, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {c.href && i < all.length - 1 ? <Link href={c.href} className="hover:underline">{c.name}</Link> : <span aria-current={i === all.length - 1 ? "page" : undefined} className="font-medium text-charcoal-800">{c.name}</span>}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </nav>
  );
}

/** "Safety Before Everything" banner: emergency number and the never-stop-prescribed-medicines warning. */
export function SafetyBanner({ t, number, textKey = "knowledge.article.safetyBanner" }: { t: T; number?: string; textKey?: string }) {
  return (
    <p role="note" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900" data-testid="safety-banner">
      {t(textKey, { number: number || t("common.localEmergencyNumber") })}
    </p>
  );
}

export const jsonLdScript = (data: unknown) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
