import Link from "next/link";
import { NAV_SECTIONS, navId } from "@/lib/navigation";
import { getT } from "@/i18n/server";
import { NavIcon } from "./nav-icon";

const GRID_GROUPS = new Set(["People", "Body & mind"]);

/** Health Hub topic cards with icons, taken from the same menu settings as the header so the two never disagree. */
export async function HealthHubGrid({ dark = false, withAll = false }: { dark?: boolean; withAll?: boolean }) {
  const t = await getT();
  const hub = NAV_SECTIONS.find((s) => s.key === "health-hub")!;
  // People and Body & mind: 11 topics plus "All" fill 2, 3 and 4 columns evenly; the other groups stay in the menu.
  const topics = hub.groups.filter((g) => GRID_GROUPS.has(g.title)).flatMap((g) => g.items);
  if (withAll) {
    const all = hub.groups.flatMap((g) => g.items).find((i) => i.href === "/health-library");
    if (all) topics.push(all);
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-testid="health-hub-grid">
      {topics.map((topic) => (
        <li key={topic.href}>
          <Link href={topic.href} className={`group flex h-full items-center gap-3 rounded-xl border p-3 text-sm font-medium transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-500 ${dark ? "border-forest-600 bg-forest-700/40 text-ivory-50 hover:bg-forest-700" : "border-ivory-200 bg-white text-charcoal-800 hover:border-forest-400"}`}>
            <span className={`shrink-0 rounded-lg p-2 ${dark ? "bg-forest-900/60 text-gold-300" : "bg-forest-50 text-forest-700"}`}><NavIcon name={topic.icon} size={30} /></span>
            {t.label("nav.item", navId(topic.label), topic.label)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
