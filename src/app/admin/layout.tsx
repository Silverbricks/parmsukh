import { db } from "@/lib/db";
import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { PanelShell, type NavItem } from "@/components/panel";
import { can, roleName, type Permission } from "@/lib/rbac";
import { getT } from "@/i18n/server";
import { overdueReviewCount } from "@/lib/review-due";
import { staffMfaEnabled } from "@/lib/staff-mfa";
import { emailHealth } from "@/lib/email-health";

export const dynamic = "force-dynamic";

// Menu grouped like the Super Admin dashboard reference (owner, 15 Dec 2026). Groups only list pages that exist; Pages,
// Homepage, Menus, Blog, Media, Social media and the SEO manager join their groups as the CMS phases deliver them.
const GROUPS = ["overview", "website", "store", "knowledge", "customers", "privacy", "practitioners", "seo", "users", "settings"] as const;
// perms: shown when the role holds any of them (perm alone otherwise).
const NAV: (NavItem & { perm: Permission; perms?: Permission[]; key?: string; group: (typeof GROUPS)[number] })[] = [
  { href: "/admin", label: "Dashboard", exact: true, perm: "admin:access", group: "overview" },
  // Addendum AD P1: the Communication & Content Control Centre home (cards only for modules the role may open).
  { href: "/admin/control-centre", label: "Control Centre", perm: "notifications:manage", perms: ["notifications:manage", "announcements:manage", "translations:edit", "comms:send", "features:manage", "content:edit", "site:manage", "marketing:manage"], group: "overview" },
  { href: "/admin/cms", label: "CMS control centre", perm: "features:manage", group: "overview" },
  // Addendum AD phase 6: managed fixed pages and the central content search.
  { href: "/admin/cms/pages", label: "Managed pages", key: "cmsPages", perm: "content:edit", perms: ["content:edit", "content:review", "seo:manage"], group: "website" },
  { href: "/admin/cms/languages", label: "Language status", key: "cmsLanguages", perm: "admin:access", perms: ["content:edit", "content:review", "announcements:manage", "marketing:manage", "translations:edit"], group: "website" },
  { href: "/admin/cms/search", label: "Search all content", key: "cmsSearch", perm: "admin:access", perms: ["content:edit", "content:review", "products:manage", "media:manage", "site:manage", "marketing:manage", "announcements:manage"], group: "overview" },
  { href: "/admin/approvals", label: "Review queue", perm: "products:approve", group: "overview" },
  { href: "/admin/reports", label: "Reports & analytics", perm: "reports:view", group: "overview" },
  // Growth Centre phase 6: first-party visit counts (no cookies, no outside tracker, private pages never counted).
  { href: "/admin/visits", label: "Visits", perm: "reports:view", group: "overview" },
  { href: "/admin/notifications", label: "Notifications", perm: "notifications:manage", group: "overview" },
  // Addendum AD P4: scheduled announcements (clinical reviewers open it to approve health announcements).
  { href: "/admin/announcements", label: "Announcements", perm: "announcements:manage", perms: ["announcements:manage", "content:review"], group: "overview" },
  { href: "/admin/homepage", label: "Homepage", perm: "site:manage", group: "website" },
  // Growth Centre phase 1: global site settings and the editable main menu.
  { href: "/admin/site-settings", label: "Site settings", key: "siteSettings", perm: "site:manage", group: "website" },
  { href: "/admin/menus", label: "Menus", perm: "site:manage", group: "website" },
  { href: "/admin/banners", label: "Banners & posters", perm: "site:manage", group: "website" },
  { href: "/admin/media", label: "Media library", perm: "media:manage", group: "website" },
  { href: "/admin/products", label: "Products & equipment", perm: "products:manage", group: "store" },
  { href: "/admin/inventory", label: "Inventory & expiry", perm: "products:manage", group: "store" },
  { href: "/admin/coupons", label: "Coupons", perm: "products:manage", group: "store" },
  { href: "/admin/orders", label: "Orders & payments", perm: "orders:manage", group: "store" },
  { href: "/admin/payments", label: "Online payments", perm: "orders:manage", group: "store" },
  { href: "/admin/knowledge", label: "Knowledge Centre", perm: "content:edit", group: "knowledge" },
  { href: "/admin/blog", label: "Blog desk", perm: "content:edit", group: "knowledge" },
  { href: "/admin/sexual-health", label: "Sexual Health desk", perm: "content:edit", group: "knowledge" },
  { href: "/admin/library", label: "Knowledge library", perm: "content:edit", group: "knowledge" },
  { href: "/admin/conditions", label: "Health conditions", perm: "content:edit", group: "knowledge" },
  { href: "/admin/health-library", label: "Health library & formulas", perm: "content:edit", perms: ["content:edit", "content:review", "formulas:approve", "library:premium"], group: "knowledge" },
  { href: "/admin/anatomy", label: "Anatomy & diagrams", perm: "content:edit", group: "knowledge" },
  // Growth Centre phase 3: review dates across all published health content.
  { href: "/admin/reviews-due", label: "Reviews due", key: "reviewsDue", perm: "content:edit", perms: ["content:edit", "content:review"], group: "knowledge" },
  { href: "/admin/patients", label: "Patient registry", perm: "patients:read", group: "customers" },
  // Growth Centre phase 4: premium library members, with expiry and reminder status.
  { href: "/admin/members", label: "Members", perm: "library:premium", group: "customers" },
  // Addendum AD P5: support conversations (encrypted; Super Admin and Customer Support only).
  { href: "/admin/support", label: "Support conversations", perm: "support:manage", group: "customers" },
  { href: "/admin/appointments", label: "Appointments", perm: "appointments:manage", group: "customers" },
  { href: "/admin/enquiries", label: "Enquiries", perm: "appointments:manage", group: "customers" },
  { href: "/admin/private-enquiries", label: "Private enquiries", perm: "private:manage", group: "customers" },
  // P3: Communication Centre (individual and group messages, invitations, delivery status).
  { href: "/admin/communications", label: "Communication Centre", perm: "comms:send", group: "customers" },
  // Privacy release P1: patient stories (writers, reviewers, privacy officer), Privacy Centre cases and incidents.
  { href: "/admin/stories", label: "Patient stories", perm: "stories:edit", perms: ["stories:edit", "stories:source", "stories:privacy", "stories:clinical", "stories:publish"], group: "privacy" },
  { href: "/admin/privacy", label: "Privacy Centre cases", perm: "privacy:cases", group: "privacy" },
  { href: "/admin/privacy/incidents", label: "Privacy incidents", perm: "privacy:incidents", group: "privacy" },
  { href: "/admin/support/retention", label: "Support retention & legal holds", perm: "privacy:cases", group: "privacy" },
  { href: "/admin/practitioners", label: "Practitioners", perm: "doctors:manage", group: "practitioners" },
  { href: "/admin/practitioners?status=SUBMITTED", label: "Practitioner verification", perm: "practitioners:verify", key: "verification", group: "practitioners" },
  // Growth Centre phase 2: SEO Centre (verification codes, page check, broken-link check).
  { href: "/admin/seo", label: "SEO Centre", perm: "seo:manage", group: "seo" },
  { href: "/admin/redirects", label: "Web addresses & redirects", perm: "urls:manage", group: "seo" },
  { href: "/admin/marketing", label: "Marketing Centre", perm: "marketing:manage", group: "seo" },
  { href: "/admin/staff", label: "Staff & permissions", perm: "staff:manage", group: "users" },
  { href: "/admin/roles", label: "Roles & permissions", perm: "roles:manage", group: "users" },
  { href: "/admin/audit", label: "Audit logs", perm: "audit:view", group: "users" },
  { href: "/admin/settings", label: "Clinic settings", perm: "clinic:manage", group: "settings" },
  { href: "/admin/policies", label: "Store policies", perm: "clinic:manage", group: "settings" },
  { href: "/admin/email", label: "Email delivery", perm: "notifications:manage", group: "settings" },
  { href: "/admin/notifications/analytics", label: "Delivery analytics", key: "deliveryAnalytics", perm: "notifications:manage", group: "settings" },
  { href: "/admin/service-emails", label: "Service emails", perm: "translations:edit", group: "settings" },
  { href: "/admin/countries", label: "Countries", perm: "countries:manage", group: "settings" },
  { href: "/admin/translations", label: "Languages & translations", perm: "translations:edit", group: "settings" },
  { href: "/admin/account", label: "My account", perm: "admin:access", group: "settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await requirePermission("admin:access");
  const t = await getT();
  // Menu labels in the staff member's language: key admin.nav.<last part of the address>.
  // Email delivery monitoring (release readiness 13 Dec 2026): failed emails in the last 7 days, for those who manage delivery.
  const failedEmails = can(s.role, "notifications:manage") || can(s.role, "clinic:manage")
    ? await db.emailDelivery.count({ where: { status: { in: ["FAILED", "BOUNCED", "COMPLAINED"] }, createdAt: { gte: new Date(Date.now() - 7 * 864e5) } } }) : 0;
  // Email health (owner, 29 Dec 2026): every staff member sees when email is down, because patients then cannot receive
  // sign-in or registration codes. Never holds up the page: no answer within 1.5 s means no banner this time. The likely
  // cause (key, sender, provider outage…) is shown only to those who manage email delivery; nobody sees error texts.
  const OK = { health: "ok", reason: "" } as const;
  const mail = await Promise.race([emailHealth().catch(() => OK), new Promise<typeof OK>((ok) => setTimeout(() => ok(OK), 1500))]);
  const manageMail = can(s.role, "notifications:manage");
  // Growth Centre phase 3: clinical reviewers see how many published health pages are past their review date.
  const overdueReviews = can(s.role, "content:review") ? await overdueReviewCount() : 0;
  const nav = NAV.filter((n) => (n.perms ?? [n.perm]).some((p) => can(s.role, p))).map((n) => ({ ...n, label: t.label("admin.nav", n.key ?? n.href.split("/").pop()!, n.label) }));
  return (
    <PanelShell portal={t("admin.portal")} nav={nav} groups={GROUPS.map((key) => ({ key, label: t(`admin.navGroup.${key}`) }))} user={{ name: s.name, sub: roleName(t, s.role) }}>
      {!staffMfaEnabled() && (
        <p role="alert" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950" data-testid="mfa-off">{t("auth.staff.mfaOff")}</p>
      )}
      {mail.health !== "ok" && (
        <div role="alert" className="mb-4 rounded-lg border border-red-400 bg-red-100 px-3 py-2 text-sm text-red-950" data-testid="email-down">
          <p className="font-medium">{t(mail.health === "not_configured" ? "admin.emailDownNotConfigured" : "admin.emailDown")}</p>
          {manageMail && mail.reason && (
            <p className="mt-1" data-testid="email-down-reason">
              {t(`admin.emailDownReason.${mail.reason}`)} <Link href="/admin/email?failed=1" className="underline">{t("admin.emailFailuresLink")}</Link>
            </p>
          )}
        </div>
      )}
      {failedEmails > 0 && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900" data-testid="email-failures">
          {t("admin.emailFailures", { n: String(failedEmails) })} {can(s.role, "notifications:manage") && <Link href="/admin/email?failed=1" className="underline">{t("admin.emailFailuresLink")}</Link>}
        </p>
      )}
      {overdueReviews > 0 && (
        <p role="status" className="mb-4 rounded-lg border border-gold-300 bg-gold-50 px-3 py-2 text-sm text-charcoal-900" data-testid="reviews-overdue-banner">
          {t("growth.reviews.banner", { n: String(overdueReviews) })} <Link href="/admin/reviews-due" className="underline">{t("growth.reviews.bannerLink")}</Link>
        </p>
      )}
      {children}
    </PanelShell>
  );
}
