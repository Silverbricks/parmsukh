import Link from "next/link";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { localizeNav, navFor } from "@/lib/navigation";
import { getT } from "@/i18n/server";
import { NavIcon } from "./nav-icon";

/** Title and intro of a menu section, for a hub page's metadata. */
export async function navHubMetadata(key: string) {
  const t = await getT();
  const s = localizeNav(navFor(() => true), t).find((x) => x.key === key);
  return s ? { title: s.label, description: s.intro } : {};
}

/**
 * A section hub (/treatments, /find-care, /knowledge, /shop – URL SRS): the menu section's groups as cards. Built
 * from the same menu settings as the header, so the two never disagree; items behind a switched-off feature are hidden.
 */
export async function NavHub({ sectionKey, children }: { sectionKey: string; children?: React.ReactNode }) {
  const [t, country] = await Promise.all([getT(), db.country.findUnique({ where: { code: DEFAULT_COUNTRY } })]);
  const s = localizeNav(navFor((f) => !!country?.enabled && !!country[f]), t).find((x) => x.key === sectionKey);
  if (!s) return null;
  return (
    <div className="container-p max-w-6xl py-10">
      <h1 className="text-4xl font-semibold">{s.label}</h1>
      {s.intro && <p className="mt-3 max-w-3xl text-lg text-charcoal-700">{s.intro}</p>}
      {children}
      <div className="mt-8 space-y-10" data-testid="nav-hub">
        {s.groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <h2 className="text-2xl font-semibold">{g.title}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="card flex h-full items-start gap-3 hover:border-forest-400">
                    <span className="shrink-0 rounded-lg bg-forest-50 p-2 text-forest-700" aria-hidden="true"><NavIcon name={i.icon} size={26} /></span>
                    <span><span className="block font-semibold text-forest-900">{i.label}</span>{i.note && <span className="mt-1 block text-sm text-charcoal-600">{i.note}</span>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
