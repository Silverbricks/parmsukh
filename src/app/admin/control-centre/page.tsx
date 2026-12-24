import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can, type Permission } from "@/lib/rbac";
import { PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";
import { emailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

type Card = { key: string; perms: Permission[]; links: { href: string; perm: Permission; label: string }[]; facts: () => Promise<string[]> };

/**
 * /admin/control-centre (Addendum AD P1): the Communication & Content Control Centre home. It links the modules that
 * already exist at their own addresses and shows a few live counts. Each card, link and count appears only for a role
 * that may open that module, so the page reveals nothing a staff member could not already see.
 */
export default async function ControlCentrePage() {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const week = new Date(Date.now() - 7 * 864e5);
  const cards: Card[] = [
    {
      key: "notifications", perms: ["notifications:manage", "announcements:manage"],
      links: [
        { href: "/admin/announcements", perm: "announcements:manage", label: t("announcements.title") },
        { href: "/admin/notifications", perm: "notifications:manage", label: t("notifications.admin.notifTitle") },
        { href: "/admin/notifications/rules", perm: "notifications:manage", label: t("notifications.rules.title") },
        { href: "/admin/notifications/history", perm: "notifications:manage", label: t("notifications.history.title") },
        { href: "/admin/notifications/sms", perm: "notifications:manage", label: t("notifications.sms.title") },
      ],
      facts: async () => [t("controlCentre.fact.failedNotifications", { count: await db.notification.count({ where: { status: "FAILED" } }) })],
    },
    {
      key: "email", perms: ["notifications:manage", "translations:edit"],
      links: [
        { href: "/admin/email", perm: "notifications:manage", label: t("controlCentre.link.emailDelivery") },
        { href: "/admin/service-emails", perm: "translations:edit", label: t("controlCentre.link.serviceEmails") },
      ],
      facts: async () => [
        emailConfigured() ? t("controlCentre.fact.emailOn") : t("controlCentre.fact.emailOff"),
        t("controlCentre.fact.failedEmails", { count: await db.emailDelivery.count({ where: { status: { in: ["FAILED", "BOUNCED", "COMPLAINED"] }, createdAt: { gte: week } } }) }),
      ],
    },
    {
      key: "messages", perms: ["comms:send"],
      links: [{ href: "/admin/communications", perm: "comms:send", label: t("controlCentre.link.communications") }],
      facts: async () => [],
    },
    {
      key: "cms", perms: ["features:manage", "content:edit"],
      links: [
        { href: "/admin/cms", perm: "features:manage", label: t("controlCentre.link.cms") },
        { href: "/admin/knowledge", perm: "content:edit", label: t("controlCentre.link.knowledge") },
      ],
      facts: async () => [t("controlCentre.fact.inReview", { count: await db.knowledgeArticle.count({ where: { status: "IN_REVIEW" } }) })],
    },
    {
      key: "announcements", perms: ["site:manage", "marketing:manage"],
      links: [
        { href: "/admin/banners", perm: "site:manage", label: t("controlCentre.link.banners") },
        { href: "/admin/marketing", perm: "marketing:manage", label: t("controlCentre.link.marketing") },
      ],
      facts: async () => [],
    },
    {
      key: "translations", perms: ["translations:edit"],
      links: [{ href: "/admin/translations", perm: "translations:edit", label: t("controlCentre.link.translations") }],
      facts: async () => [],
    },
  ];
  const visible = cards.filter((c) => c.perms.some((p) => can(s.role, p)));
  const filled = await Promise.all(visible.map(async (c) => {
    const links = c.links.filter((l) => can(s.role, l.perm));
    // A count is shown only to a role that can open every page behind that card's first link.
    const facts = can(s.role, c.links[0].perm) ? await c.facts() : [];
    return { ...c, links, facts };
  }));
  return (
    <div className="space-y-6">
      <PageHeader title={t("controlCentre.title")} sub={t("controlCentre.sub")} />
      {filled.length === 0 ? <p className="text-sm text-stone-600">{t("controlCentre.none")}</p> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="control-centre">
          {filled.map((c) => (
            <section key={c.key} className="card space-y-2" data-testid={`cc-${c.key}`} aria-labelledby={`cc-${c.key}-h`}>
              <h2 id={`cc-${c.key}-h`} className="section-title">{t(`controlCentre.card.${c.key}.title`)}</h2>
              <p className="text-sm text-stone-600">{t(`controlCentre.card.${c.key}.text`)}</p>
              {c.facts.length > 0 && <ul className="text-sm" data-testid={`cc-${c.key}-facts`}>{c.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
              <ul className="flex flex-wrap gap-2 pt-1">
                {c.links.map((l) => <li key={l.href}><Link href={l.href} className="btn-secondary">{l.label}</Link></li>)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
