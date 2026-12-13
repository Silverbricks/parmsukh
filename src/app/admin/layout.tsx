import { db } from "@/lib/db";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { PanelShell, type NavItem } from "@/components/panel";
import { can, ROLE_LABELS, type Permission } from "@/lib/rbac";
import { getT } from "@/i18n/server";
import { staffMfaEnabled } from "@/lib/staff-mfa";

export const dynamic = "force-dynamic";

const NAV: (NavItem & { perm: Permission; key?: string })[] = [
  { href: "/admin", label: "Dashboard", exact: true, perm: "admin:access" },
  { href: "/admin/appointments", label: "Appointments", perm: "appointments:manage" },
  { href: "/admin/enquiries", label: "Enquiries", perm: "appointments:manage" },
  { href: "/admin/private-enquiries", label: "Private enquiries", perm: "private:manage" },
  { href: "/admin/patients", label: "Patient registry", perm: "patients:read" },
  { href: "/admin/practitioners", label: "Practitioners", perm: "doctors:manage" },
  { href: "/admin/practitioners?status=SUBMITTED", label: "Practitioner verification", perm: "practitioners:verify", key: "verification" },
  { href: "/admin/staff", label: "Staff & permissions", perm: "staff:manage" },
  { href: "/admin/approvals", label: "Review queue", perm: "products:approve" },
  { href: "/admin/knowledge", label: "Knowledge Centre", perm: "content:edit" },
  { href: "/admin/library", label: "Knowledge library", perm: "content:edit" },
  { href: "/admin/banners", label: "Banners & posters", perm: "content:edit" },
  { href: "/admin/conditions", label: "Health conditions", perm: "content:edit" },
  { href: "/admin/anatomy", label: "Anatomy & diagrams", perm: "content:edit" },
  { href: "/admin/products", label: "Products & equipment", perm: "products:manage" },
  { href: "/admin/inventory", label: "Inventory & expiry", perm: "products:manage" },
  { href: "/admin/coupons", label: "Coupons", perm: "products:manage" },
  { href: "/admin/orders", label: "Orders & payments", perm: "orders:manage" },
  { href: "/admin/reports", label: "Reports & analytics", perm: "reports:view" },
  { href: "/admin/audit", label: "Audit logs", perm: "audit:view" },
  { href: "/admin/countries", label: "Countries", perm: "countries:manage" },
  { href: "/admin/notifications", label: "Notifications", perm: "notifications:manage" },
  { href: "/admin/translations", label: "Languages & translations", perm: "translations:edit" },
  { href: "/admin/redirects", label: "Web addresses & redirects", perm: "urls:manage" },
  { href: "/admin/settings", label: "Clinic settings", perm: "clinic:manage" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await requirePermission("admin:access");
  const t = await getT();
  // Menu labels in the staff member's language: key admin.nav.<last part of the address>.
  // Email delivery monitoring (release readiness 13 Dec 2026): failed emails in the last 7 days, for those who manage delivery.
  const failedEmails = can(s.role, "notifications:manage") || can(s.role, "clinic:manage")
    ? await db.notification.count({ where: { channel: "EMAIL", status: "FAILED", createdAt: { gte: new Date(Date.now() - 7 * 864e5) } } }) : 0;
  const nav = NAV.filter((n) => can(s.role, n.perm)).map((n) => ({ ...n, label: t.label("admin.nav", n.key ?? n.href.split("/").pop()!, n.label) }));
  return (
    <PanelShell portal={t("admin.portal")} nav={nav} user={{ name: s.name, sub: t.label("admin.role", s.role, ROLE_LABELS[s.role]) }}>
      {!staffMfaEnabled() && (
        <p role="alert" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950" data-testid="mfa-off">{t("auth.staff.mfaOff")}</p>
      )}
      {failedEmails > 0 && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900" data-testid="email-failures">
          {t("admin.emailFailures", { n: String(failedEmails) })} {can(s.role, "notifications:manage") && <Link href="/admin/notifications" className="underline">{t("admin.emailFailuresLink")}</Link>}
        </p>
      )}
      {children}
    </PanelShell>
  );
}
