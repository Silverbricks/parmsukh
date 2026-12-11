import Link from "next/link";
import type { ReactNode } from "react";
import { NAV_SECTIONS } from "@/lib/navigation";
import { siteUrl } from "@/lib/site";
import { getT } from "@/i18n/server";
import { Breadcrumbs } from "./knowledge/chrome";

/** The width every listing and hub page uses, so the content edge does not jump between pages. */
export const PAGE_CLASS = "container-p max-w-6xl py-8";

type SectionKey = "health-hub" | "treatments" | "find-care" | "knowledge" | "shop";

/**
 * The shared page header: breadcrumbs (Home › menu section › page, with BreadcrumbList data) and the dark green hero
 * card the knowledge hubs use. `section` names the main-menu section the page belongs to (none when the page is that
 * section's own landing page); `trail` adds steps between
 * it and the page (e.g. Health conditions on a category page). `children` go under the intro (buttons, search).
 */
export async function PageHero({ section, trail = [], title, intro, eyebrow, children, testid }: {
  section?: SectionKey; trail?: { name: string; href?: string }[]; title: string; intro?: ReactNode; eyebrow?: string; children?: ReactNode; testid?: string;
}) {
  const t = await getT();
  const s = section ? NAV_SECTIONS.find((x) => x.key === section) : undefined;
  const root = [...(s ? [{ name: t.label("nav.section", s.key, s.label), href: s.href }] : []), ...trail];
  return (
    <>
      <Breadcrumbs t={t} base={siteUrl()} root={root} items={[{ name: title }]} />
      <section className="rounded-2xl bg-forest-800 px-5 py-8 text-ivory-50 sm:px-10" data-testid={testid ?? "page-hero"}>
        {eyebrow && <div className="text-sm font-medium uppercase tracking-wide text-gold-300">{eyebrow}</div>}
        <h1 className="text-3xl font-semibold text-ivory-50 sm:text-4xl">{title}</h1>
        {intro && <div className="mt-3 max-w-3xl text-ivory-100 [&_a]:text-gold-300">{intro}</div>}
        {children && <div className="mt-5">{children}</div>}
      </section>
    </>
  );
}

/** One filter-chip style for every listing (conditions, library, practitioners). */
export function FilterChip({ href, on, children }: { href: string; on: boolean; children: ReactNode }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined}
      className={`rounded-full border px-3 py-1 text-sm transition ${on ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 bg-white text-charcoal-800 hover:border-forest-500"}`}>
      {children}
    </Link>
  );
}

/** Shown instead of filters and an empty grid when a catalogue has nothing published yet. */
export function ComingSoon({ title, text, links, testid = "coming-soon" }: { title: string; text: string; links: { href: string; label: string }[]; testid?: string }) {
  return (
    <section className="card mt-6 text-center" data-testid={testid}>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal-600">{text}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {links.map((l, i) => <Link key={l.href} href={l.href} className={i === 0 ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{l.label}</Link>)}
      </div>
    </section>
  );
}
