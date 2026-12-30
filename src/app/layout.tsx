import type { Metadata } from "next";
import { Inter, Lora, Noto_Sans_Devanagari, Noto_Sans_Gurmukhi } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { LOCALES, LOCALE_CODES, localePath } from "@/i18n/config";
import { activeLocales, getLocale, getMessages, getPathname, getT } from "@/i18n/server";
import { needsAllMessages, publicMessages } from "@/i18n/public-filter";
import { I18nProvider } from "@/i18n/client";
import { getSiteSettings, getVerification } from "@/lib/site-settings";
import { pickLang } from "@/lib/site-settings-rules";

// Brand fonts served from this site (next/font downloads them when the site is built): no request to Google from a
// visitor's browser, and no outside stylesheet in the page, which React sometimes failed to hydrate (error #418, about
// 1 page load in 50 on staging, 19 Dec 2026). Hindi and Punjabi fonts load only when a page shows those scripts.
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--nf-inter" });
const lora = Lora({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap", variable: "--nf-lora" });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--nf-deva", preload: false });
const gurmukhi = Noto_Sans_Gurmukhi({ subsets: ["gurmukhi"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--nf-guru", preload: false });
const FONT_VARS = [inter.variable, lora.variable, devanagari.variable, gurmukhi.variable].join(" ");

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale, path, active, site, verify] = await Promise.all([getT(), getLocale(), getPathname(), activeLocales(), getSiteSettings(), getVerification()]);
  return {
    // Absolute base for canonical and social links (APP_URL in production).
    metadataBase: new URL(siteUrl()),
    title: { default: t("common.siteTitle"), template: `%s · ${t("common.brand")}` },
    // Admin → Site settings can replace the default description (per language; English is the fallback).
    description: pickLang(site.seoDescription, locale) || t("common.siteDescription"),
    // SRS LANG-011: each page's address in every public language, so search engines show the right one.
    alternates: {
      canonical: localePath(locale, path),
      languages: Object.fromEntries([...active.map((l) => [LOCALES[l].hreflang, localePath(l, path)]), ["x-default", path]]),
    },
    openGraph: { locale: LOCALES[locale].intl.replace("-", "_") },
    // SEO Centre: ownership proof for Google Search Console and Bing (meta tags only; no tracking script).
    verification: { ...(verify.google ? { google: verify.google } : {}), ...(verify.bing ? { other: { "msvalidate.01": verify.bing } } : {}) },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, active, s, path] = await Promise.all([getLocale(), activeLocales(), getSession(), getPathname()]);
  // Translation staff can preview languages that are not yet switched on for the public.
  const choices = s && can(s.role, "translations:edit") ? LOCALE_CODES : active;
  // Public pages hand the browser only the messages they can use (about half); staff areas get everything.
  const all = await getMessages(locale);
  const messages = needsAllMessages(path) ? all : publicMessages(all);
  return (
    <html lang={LOCALES[locale].hreflang} dir={LOCALES[locale].dir} className={FONT_VARS}>
      <body>
        <I18nProvider locale={locale} messages={messages} active={choices}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
