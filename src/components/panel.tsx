import { Suspense } from "react";
import { Logo } from "./brand";
import { NavLinks } from "./nav-links";
import { logout } from "@/app/actions/auth";
import { getT } from "@/i18n/server";
import { LanguageMenu } from "./language-switcher";

export type NavItem = { href: string; label: string; exact?: boolean; group?: string };
export type NavGroup = { key: string; label: string };

export async function PanelShell({ portal, nav, groups, user, children }: { portal: string; nav: NavItem[]; groups?: NavGroup[]; user: { name: string; sub?: string }; children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="no-print bg-forest-800 text-ivory-50 md:sticky md:top-0 md:h-screen md:overflow-y-auto">
        <div className="flex items-center justify-between p-4 md:block">
          <Logo href="/" light className="h-8" />
          <div className="mt-0 text-xs uppercase tracking-[0.2em] text-gold-300 md:mt-2">{portal}</div>
        </div>
        <Suspense><NavLinks items={nav} groups={groups} /></Suspense>
        <div className="border-t border-forest-700 p-4 text-sm">
          <div className="font-medium">{user.name}</div>
          {user.sub && <div className="text-xs text-ivory-100/90">{user.sub}</div>}
          <div className="mt-3 flex items-center justify-between gap-2">
            <form action={logout}><button className="text-xs text-gold-300 hover:underline">{t("admin.signOut")}</button></form>
            <div className="text-xs"><LanguageMenu tone="dark" testid="panel-language-menu" /></div>
          </div>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
