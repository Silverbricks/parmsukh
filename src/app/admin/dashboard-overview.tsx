import Link from "next/link";
import { BookOpen, CheckCircle2, CircleAlert, Clock3, FilePlus2, HelpCircle, Megaphone, Package, PackagePlus, ShoppingCart, Stethoscope, UserPlus, Users, type LucideIcon } from "lucide-react";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { SELLABLE_PRODUCT } from "@/lib/catalog";
import type { SessionPayload } from "@/lib/session";
import type { T } from "@/i18n/format";
import { fmtDateTime, label } from "@/lib/format";

/**
 * Super Admin control centre (owner's dashboard reference, 15 Dec 2026): key totals, quick actions, content workflow,
 * recent content and store activity, and website health. Every figure is counted live from the database; tiles and
 * actions appear only for people allowed to open them. Patient and clinical activity is never shown here.
 */
const WORKFLOW = ["DRAFT", "IN_REVIEW", "CHANGES_REQUESTED", "APPROVED", "PUBLISHED"] as const;
// Audit actions shown as recent activity: content, site parts and the store (never patient or clinical actions).
export const ACTIVITY_PREFIXES = ["KNOWLEDGE_", "PRODUCT_", "STOCK_", "BANNER", "CONDITION_", "LIBRARY_", "ENTRY_", "ANATOMY_", "URL_", "REDIRECT", "COUPON", "CONTENT_TRANSLATION", "TRANSLATION_"];

export async function DashboardOverview({ s, t, intl }: { s: SessionPayload; t: T; intl: string }) {
  const content = can(s.role, "content:edit"), store = can(s.role, "products:manage"), orders = can(s.role, "orders:manage");
  const people = can(s.role, "patients:read"), reviewer = can(s.role, "content:review") || can(s.role, "products:approve");
  const inReview = { status: "IN_REVIEW" };
  const weekAgo = new Date(Date.now() - 7 * 864e5);
  const [medicines, articles, orderCount, customers, pending, workflow, activity, seo, failedEmails, redirects, overdue] = await Promise.all([
    store ? db.product.count({ where: { ...SELLABLE_PRODUCT, kind: "NATURAL" } }) : null, // what the public store lists
    content ? db.knowledgeArticle.count({ where: { status: "PUBLISHED" } }) : null,
    orders ? db.order.count() : null,
    people ? db.patient.count() : null,
    reviewer ? Promise.all([
      db.knowledgeArticle.count({ where: inReview }), db.knowledgeFaq.count({ where: inReview }), db.libraryEntry.count({ where: inReview }),
      db.healthCondition.count({ where: inReview }), db.anatomyPage.count({ where: inReview }), db.anatomyDiagram.count({ where: inReview }),
      db.product.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    ]).then((n) => n.reduce((a, b) => a + b, 0)) : null,
    content ? db.knowledgeArticle.groupBy({ by: ["status"], _count: true }) : [],
    can(s.role, "audit:view") ? db.auditLog.findMany({ where: { OR: ACTIVITY_PREFIXES.map((p) => ({ action: { startsWith: p } })) }, orderBy: { createdAt: "desc" }, take: 6, include: { user: { select: { name: true } } } }) : [],
    content ? db.knowledgeArticle.findMany({ where: { status: "PUBLISHED" }, select: { seoTitle: true, seoDescription: true } }) : [],
    can(s.role, "notifications:manage") ? db.emailDelivery.count({ where: { status: { in: ["FAILED", "BOUNCED", "COMPLAINED"] }, createdAt: { gte: weekAgo } } }) : null,
    can(s.role, "urls:manage") ? db.urlRedirect.count() : null,
    content ? db.knowledgeArticle.count({ where: { status: "PUBLISHED", reviewDue: { lt: new Date().toISOString().slice(0, 10) } } }) : null,
  ]);

  const tiles: { icon: LucideIcon; value: number | null; label: string; href: string; tone?: string }[] = [
    { icon: Package, value: medicines, label: t("adminCms.dash.medicines"), href: "/admin/products" },
    { icon: BookOpen, value: articles, label: t("adminCms.dash.articles"), href: "/admin/knowledge" },
    { icon: ShoppingCart, value: orderCount, label: t("adminCms.dash.orders"), href: "/admin/orders" },
    { icon: Users, value: customers, label: t("adminCms.dash.customers"), href: "/admin/patients" },
    { icon: Clock3, value: pending, label: t("adminCms.dash.pending"), href: "/admin/approvals", tone: "text-red-700" },
  ];
  const actions: { icon: LucideIcon; label: string; href: string; show: boolean }[] = [
    { icon: PackagePlus, label: t("adminCms.dash.qMedicine"), href: "/admin/products/new", show: store },
    { icon: FilePlus2, label: t("adminCms.dash.qArticle"), href: "/admin/knowledge/new", show: content },
    { icon: HelpCircle, label: t("adminCms.dash.qFaq"), href: "/admin/knowledge/faqs/new", show: content },
    { icon: Stethoscope, label: t("adminCms.dash.qCondition"), href: "/admin/conditions/new", show: content },
    { icon: Megaphone, label: t("adminCms.dash.qPromotion"), href: "/admin/banners", show: can(s.role, "site:manage") },
    { icon: UserPlus, label: t("adminCms.dash.qStaff"), href: "/admin/staff", show: can(s.role, "staff:manage") },
  ];
  const wf = new Map(workflow.map((w) => [w.status, w._count]));
  const seoDone = seo.filter((a) => a.seoTitle.trim() && a.seoTitle.length <= 60 && a.seoDescription.trim() && a.seoDescription.length <= 160).length;
  const seoPct = seo.length ? Math.round((seoDone / seo.length) * 100) : 100;
  const checks: { ok: boolean; text: string }[] = [
    ...(content ? [{ ok: seoPct === 100, text: t("adminCms.dash.hSeo", { pct: seoPct, done: seoDone, total: seo.length }) }] : []),
    ...(content ? [{ ok: true, text: t("adminCms.dash.hSitemap") }] : []),
    ...(overdue !== null ? [{ ok: overdue === 0, text: t("adminCms.dash.hOverdue", { n: overdue }) }] : []),
    ...(failedEmails !== null ? [{ ok: failedEmails === 0, text: t("adminCms.dash.hEmail", { n: failedEmails }) }] : []),
    ...(redirects !== null ? [{ ok: true, text: t("adminCms.dash.hRedirects", { n: redirects }) }] : []),
  ];
  const ago = (d: Date) => {
    const m = Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
    return m < 60 ? t("adminCms.dash.minAgo", { n: m }) : m < 1440 ? t("adminCms.dash.hAgo", { n: Math.round(m / 60) }) : fmtDateTime(d, intl);
  };
  const what = (meta: string | null) => { try { const m = JSON.parse(meta ?? "{}"); return String(m.slug ?? m.title ?? m.name ?? m.code ?? ""); } catch { return ""; } };

  return (
    <div className="space-y-6" data-testid="dash-overview">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-900">{t("adminCms.dash.welcome", { name: s.name })}</h1>
        <p className="text-charcoal-600">{t("adminCms.dash.control")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-testid="dash-tiles">
        {tiles.filter((x) => x.value !== null).map((x) => (
          <Link key={x.href} href={x.href} className="card flex items-center gap-4 transition hover:shadow-md" data-testid={`tile-${x.href.split("/").pop()}`}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest-50 text-forest-700"><x.icon size={24} strokeWidth={1.75} aria-hidden="true" /></span>
            <span><span data-testid="tile-value" className={`block font-serif text-2xl font-semibold ${x.tone && x.value ? x.tone : "text-forest-900"}`}>{x.value!.toLocaleString(intl)}</span><span className="text-sm text-charcoal-600">{x.label}</span></span>
          </Link>
        ))}
      </div>
      {actions.some((a) => a.show) && (
        <section aria-labelledby="dash-quick">
          <h2 id="dash-quick" className="section-title">{t("adminCms.dash.quick")}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-6" data-testid="dash-quick">
            {actions.filter((a) => a.show).map((a) => (
              <Link key={a.href} href={a.href} className="card flex flex-col items-center gap-2 py-5 text-center text-sm font-medium text-forest-900 transition hover:border-forest-300 hover:shadow-md">
                <a.icon size={28} strokeWidth={1.6} aria-hidden="true" className="text-forest-700" />{a.label}
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        {content && (
          <section className="card" data-testid="dash-workflow">
            <h2 className="section-title">{t("adminCms.dash.workflow")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {WORKFLOW.map((st) => (
                <li key={st} className="flex items-center justify-between">
                  <span>{t(`adminKnowledge.status.${st}`)}</span><span className="rounded-full bg-ivory-200 px-2.5 py-0.5 font-medium">{(wf.get(st) ?? 0).toLocaleString(intl)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {can(s.role, "audit:view") && (
          <section className="card" data-testid="dash-activity">
            <h2 className="section-title">{t("adminCms.dash.activity")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {activity.map((a) => (
                <li key={a.id} className="flex justify-between gap-3"><span className="min-w-0">{label(a.action)}{what(a.meta) && <> · <b className="break-words">{what(a.meta)}</b></>}{a.user?.name && <span className="text-charcoal-500"> · {a.user.name}</span>}</span><span className="shrink-0 text-xs text-charcoal-500">{ago(a.createdAt)}</span></li>
              ))}
              {!activity.length && <li className="text-charcoal-500">{t("adminCms.dash.noActivity")}</li>}
            </ul>
          </section>
        )}
        {checks.length > 0 && (
          <section className="card" data-testid="dash-health">
            <h2 className="section-title">{t("adminCms.dash.health")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {checks.map((c) => (
                <li key={c.text} className="flex items-start gap-2">
                  {c.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-forest-600" aria-label={t("adminCms.dash.ok")} /> : <CircleAlert size={18} className="mt-0.5 shrink-0 text-gold-700" aria-label={t("adminCms.dash.attention")} />}
                  <span>{c.text}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
