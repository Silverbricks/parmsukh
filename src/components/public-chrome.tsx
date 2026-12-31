import Link from "next/link";
import { listKnowledgeArticles } from "@/lib/knowledge-data";
import { contactDetails } from "@/lib/contact-details";
import { publicRegistrationOpen } from "@/lib/registration";
import { PrivacyPromise } from "./privacy-note";
import { storiesPublic } from "@/lib/stories";
import { CalendarDays, Search, ShieldCheck, ShoppingCart, User } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { localizeNav, navFor, withoutHidden } from "@/lib/navigation";
import { featureStates } from "@/lib/features";
import { defaultState, gate, moduleForPath } from "@/lib/modules";
import { isAdminPortalRole } from "@/lib/session";
import { getLocale, getT } from "@/i18n/server";
import { applyMenu } from "@/lib/menu-rules";
import { getMenuLive, getSiteSettings, logoSrc } from "@/lib/site-settings";
import { pickLang, socialLinks } from "@/lib/site-settings-rules";
import { Rich } from "@/i18n/rich";
import { LanguageMenu, LanguageSuggestion } from "./language-switcher";
import { BrandBlock, Logo } from "./brand";
import { CartCount } from "./cart";
import { publishedPolicies } from "@/lib/policies";
import { DesktopNav, MobileNav } from "./main-nav";

export async function PublicHeader() {
  const [s, country, t, locale, menu, logo] = await Promise.all([getSession(), db.country.findUnique({ where: { code: DEFAULT_COUNTRY } }), getT(), getLocale(), getMenuLive(), logoSrc()]);
  const states = await featureStates();
  const viewer = !s ? "GUEST" : isAdminPortalRole(s.role) ? "STAFF" : "MEMBER";
  const hidden = (href: string) => {
    const m = moduleForPath(href);
    const g = m && gate(m, states.get(m.key) ?? defaultState(m), viewer);
    return !!g && (g.status === "INACTIVE" || g.status === "ARCHIVED" || g.status === "STAFF_ONLY");
  };
  // Admin → Menus changes on top of the base menu; the feature filter runs again for links the admin added.
  const sections = withoutHidden(applyMenu(localizeNav(withoutHidden(navFor((f) => !!country?.enabled && !!country[f]), hidden), t), menu, locale), hidden);
  const account = !s ? { href: "/login", label: t("nav.header.login") }
    : s.role === "PATIENT" ? { href: "/account", label: t("nav.header.myAccount") }
    : s.role === "DOCTOR" ? { href: "/practitioner", label: t("nav.header.practitionerPortal") } : { href: "/admin", label: t("nav.header.adminPanel") };
  return (
    <header className="sticky top-0 z-30 border-b border-ivory-200 bg-ivory-50 shadow-sm">
      <LanguageSuggestion />
      <div className="bg-forest-800 text-xs tracking-wide text-gold-300">
        <div className="container-p flex items-center justify-between gap-4 py-0.5">
          <span className="ml-auto" data-testid="top-bar"><LanguageMenu tone="dark" /></span>
        </div>
      </div>
      <div className="container-p relative flex items-center justify-between gap-2 py-2 sm:gap-4">
        <Logo src={logo} />
        <form action="/search" role="search" className="hidden max-w-md flex-1 lg:flex" data-testid="site-search">
          <label className="relative w-full">
            <span className="sr-only">{t("nav.header.searchLabel")}</span>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-500" />
            <input className="input w-full pl-10" name="q" maxLength={80} placeholder={t("nav.header.searchPlaceholder")} />
          </label>
        </form>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/cart" className="btn-ghost px-2 sm:px-3" aria-label={t("nav.header.cart")}><ShoppingCart size={20} aria-hidden="true" /><span className="hidden md:inline">{t("nav.header.cart")}</span><CartCount /></Link>
          <Link href={account.href} className="btn-outline hidden sm:inline-flex"><User size={18} aria-hidden="true" />{account.label}</Link>
          <Link href="/appointments/book" className="btn-gold px-3 sm:px-4"><CalendarDays size={18} aria-hidden="true" className="hidden sm:inline" /><span className="sm:hidden">{t("nav.header.book")}</span><span className="hidden sm:inline">{t("nav.header.bookAppointment")}</span></Link>
          <MobileNav sections={sections} account={account} />
        </div>
      </div>
      <div className="hidden border-t border-ivory-200 xl:block">
        <div className="container-p flex justify-center"><DesktopNav sections={sections} /></div>
      </div>
    </header>
  );
}

export async function PublicFooter() {
  const [t, locale, site, logo, contact] = await Promise.all([getT(), getLocale(), getSiteSettings(), logoSrc(), contactDetails()]);
  const footerText = pickLang(site.footerText, locale);
  const social = socialLinks(site);
  // The blog link appears once a post is published (no empty page is advertised).
  const [policies, storiesOn, blogPosts] = await Promise.all([publishedPolicies(), storiesPublic(), listKnowledgeArticles({ system: "BLOG" }).then((r) => r.length).catch(() => 0)]);
  const col1: [string, string][] = [["/health-guidance", "healthGuidance"], ["/knowledge/health-library", "healthLibrary"], ["/find-care/practitioners", "findPractitioner"], ["/treatments/physiotherapy", "physioAppointments"],
    ["/appointments/book", "bookAppointment"], ["/shop/natural-products", "naturalProducts"], ["/shop/health-equipment", "equipmentStore"], ["/orders/track", "trackOrder"], ...(publicRegistrationOpen() ? [["/register", "createAccount"] as [string, string]] : [])];
  const col2: [string, string][] = [["/practitioners/join", "joinPractitioner"], ["/staff-login", "staffLogin"], ["/about", "about"], ["/contact", "contact"],
    ["/health-library", "conditions"], ["/about/our-approach", "ourApproach"], ["/help/faqs", "faqs"]];
  return (
    <footer className="mt-16 bg-forest-900 text-ivory-100">
      <div className="container-p grid gap-8 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <BrandBlock light src={logo} />
          {footerText && <p className="mt-3 whitespace-pre-line text-sm text-ivory-100/90" data-testid="footer-text">{footerText}</p>}
          {/* No street address in public (SRS-PAR-BOOK-001 §2): the contact email and office hours instead. */}
          <div className="mt-4 space-y-1 text-sm text-ivory-100/90" data-testid="footer-contact">
            <p>{t("common.clinicName")}</p>
            <p>{t("contact.footerEmail")} <a href={`mailto:${contact.email}`} className="underline">{contact.email}</a></p>
            <p className="whitespace-pre-line">{t("contact.footerHours")} {contact.hours || t("contact.hoursDefault")}</p>
          </div>
          <div className="mt-4"><PrivacyPromise compact tone="dark" /></div>
          {social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2 text-sm" data-testid="footer-social" aria-label={t("growth.site.followUs")}>
              {social.map((x) => <li key={x.network}><a href={x.url} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center rounded-full border border-ivory-100/40 px-3 hover:bg-forest-800" data-testid={`footer-social-${x.network}`}>{x.name}<span className="sr-only"> {t("growth.site.newTab")}</span></a></li>)}
            </ul>
          )}
          <div className="mt-4 text-sm" data-testid="footer-language"><LanguageMenu tone="dark" testid="footer-language-menu" /></div>
        </div>
        <div className="text-sm">
          <div className="mb-2 font-semibold text-gold-300">{t("nav.footer.services")}</div>
          <ul className="space-y-1 text-ivory-100/90">
            {col1.map(([h, k]) => <li key={h}><Link href={h}>{t("nav.footer." + k)}</Link></li>)}
          </ul>
        </div>
        <div className="text-sm">
          <div className="mb-2 font-semibold text-gold-300">{t("nav.footer.practitionersStaff")}</div>
          <ul className="space-y-1 text-ivory-100/90">
            {col2.map(([h, k]) => <li key={h}><Link href={h}>{t("nav.footer." + k)}</Link></li>)}
            <li><Link href="/privacy" className="inline-flex items-center gap-1.5"><ShieldCheck size={14} aria-hidden="true" /> {t("nav.footer.privacyCentre")}</Link></li>
            <li><Link href="/privacy/policy">{t("nav.footer.privacyPolicy")}</Link></li>
            <li><Link href="/newsletter" data-testid="footer-newsletter">{t("marketing.public.nlTitle")}</Link></li>
            {blogPosts > 0 && <li><Link href="/blogs" data-testid="footer-blog">{t("blog.title")}</Link></li>}
            {storiesOn && <li><Link href="/health-stories" data-testid="footer-stories">{t("stories.footer")}</Link></li>}
            <li><Link href="/terms">{t("knowledge.pages.termsTitle")}</Link></li>
            <li><Link href="/medical-disclaimer">{t("knowledge.pages.disclaimerTitle")}</Link></li>
            {policies.map((p) => <li key={p}><Link href={`/policies/${p}`} data-testid={`footer-policy-${p}`}>{t(`policies.title.${p}`)}</Link></li>)}
            <li><Link href="/knowledge/homoeopathy">{t("nav.homoeopathy-knowledge-centre")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-forest-700 py-4">
        <p className="container-p text-xs leading-relaxed text-ivory-100/90">
          {t("nav.footer.disclaimer")}{" "}
          <Rich text={t("nav.footer.emergency")} tags={{ b: (c) => <b>{c}</b> }} />
        </p>
      </div>
    </footer>
  );
}
