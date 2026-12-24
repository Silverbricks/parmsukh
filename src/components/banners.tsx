import Link from "next/link";
import { db } from "@/lib/db";
import { bannerLive, type BannerPlacement } from "@/lib/banners";
import { getLocale } from "@/i18n/server";

/** Banners managed in Admin → Banners for one page area, in the visitor's language, within their dates. */
export async function Banners({ placement }: { placement: BannerPlacement }) {
  const [locale, rows] = await Promise.all([getLocale(), db.banner.findMany({ where: { placement, active: true }, orderBy: [{ sort: "asc" }, { createdAt: "desc" }] }).catch(() => [])]);
  const live = rows.filter((b) => bannerLive(b, locale)).slice(0, 3);
  if (!live.length) return null;
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2" data-testid={`banners-${placement}`}>
      {live.map((b) => (
        <section key={b.id} data-device={b.device} className={`${b.device === "DESKTOP" ? "hidden md:block " : b.device === "MOBILE" ? "md:hidden " : ""}overflow-hidden rounded-2xl border border-gold-200 bg-gradient-to-br from-ivory-50 to-forest-50 ${live.length === 1 ? "md:col-span-2" : ""}`} data-testid="banner">
          {/* Uploaded banner pictures come from an API route, not the image optimiser. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {b.imageFile && <img src={`/api/banners/${b.id}`} alt={b.imageAlt} className="h-44 w-full object-cover" loading="lazy" />}
          <div className="p-5">
            <h2 className="text-xl font-semibold text-forest-900">{b.heading}</h2>
            {b.description && <p className="mt-1 text-charcoal-700">{b.description}</p>}
            {b.buttonLabel && b.href && (b.href.startsWith("/")
              ? <Link href={b.href} className="btn-primary mt-3 inline-flex">{b.buttonLabel}</Link>
              : <a href={b.href} target="_blank" rel="noopener noreferrer" className="btn-primary mt-3 inline-flex">{b.buttonLabel}</a>)}
          </div>
        </section>
      ))}
    </div>
  );
}
