"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen, ChevronDown, Globe, LayoutDashboard, Megaphone, Settings, ShoppingCart, Stethoscope, UserCog, Users, type LucideIcon,
} from "lucide-react";
import type { NavGroup, NavItem } from "./panel";

/** Icons for the admin menu groups (Super Admin dashboard reference, 15 Dec 2026). */
const GROUP_ICONS: Record<string, LucideIcon> = {
  overview: LayoutDashboard, website: Globe, store: ShoppingCart, knowledge: BookOpen, customers: Users, practitioners: Stethoscope,
  seo: Megaphone, users: UserCog, settings: Settings,
};

function isActive(i: NavItem, path: string, query: string) {
  const [base, q] = i.href.split("?");
  if (q) return path === base && query === q;
  return i.exact ? path === base : path === base || path.startsWith(base + "/");
}

export function NavLinks({ items, groups }: { items: NavItem[]; groups?: NavGroup[] }) {
  const path = usePathname();
  const query = useSearchParams()?.toString() ?? "";
  const link = (i: NavItem, inGroup = false) => {
    const active = isActive(i, path, query);
    return <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} className={`nav-link whitespace-nowrap ${inGroup ? "md:pl-9" : ""} ${active ? "nav-link-active" : ""}`}>{i.label}</Link>;
  };
  if (!groups?.length) {
    return <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">{items.map((i) => link(i))}</nav>;
  }
  // Grouped menu: each group folds open and shut; the group holding the current page starts open.
  const shown = groups.map((g) => ({ ...g, items: items.filter((i) => i.group === g.key) })).filter((g) => g.items.length);
  return (
    <nav className="space-y-1 px-3 pb-3" data-testid="admin-nav">
      {shown.map((g) => {
        const Icon = GROUP_ICONS[g.key] ?? LayoutDashboard;
        const open = g.key === "overview" || g.items.some((i) => isActive(i, path, query));
        return (
          <details key={g.key} open={open} className="group/nav">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-ivory-50 hover:bg-forest-700 [&::-webkit-details-marker]:hidden">
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="text-gold-300" />
              <span className="flex-1">{g.label}</span>
              <ChevronDown size={16} aria-hidden="true" className="transition group-open/nav:rotate-180" />
            </summary>
            <div className="mt-1 flex flex-col gap-0.5">{g.items.map((i) => link(i, true))}</div>
          </details>
        );
      })}
    </nav>
  );
}
