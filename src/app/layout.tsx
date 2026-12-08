import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { LOCALES, LOCALE_CODES, localePath } from "@/i18n/config";
import { activeLocales, getLocale, getMessages, getPathname, getT } from "@/i18n/server";
import { I18nProvider } from "@/i18n/client";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale, path, active] = await Promise.all([getT(), getLocale(), getPathname(), activeLocales()]);
  return {
    // Absolute base for canonical and social links (APP_URL in production).
    metadataBase: new URL(siteUrl()),
    title: { default: t("common.siteTitle"), template: `%s · ${t("common.brand")}` },
    description: t("common.siteDescription"),
    // SRS LANG-011: each page's address in every public language, so search engines show the right one.
    alternates: {
      canonical: localePath(locale, path),
      languages: Object.fromEntries([...active.map((l) => [LOCALES[l].hreflang, localePath(l, path)]), ["x-default", path]]),
    },
    openGraph: { locale: LOCALES[locale].intl.replace("-", "_") },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, active, s] = await Promise.all([getLocale(), activeLocales(), getSession()]);
  // Translation staff can preview languages that are not yet switched on for the public.
  const choices = s && can(s.role, "translations:edit") ? LOCALE_CODES : active;
  const messages = await getMessages(locale);
  return (
    <html lang={LOCALES[locale].hreflang} dir={LOCALES[locale].dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Latin brand fonts plus Noto for Devanagari (Hindi) and Gurmukhi (Punjabi). The browser downloads a script's font only when that script appears. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600&family=Noto+Sans+Gurmukhi:wght@400;500;600&family=Noto+Serif+Devanagari:wght@500;600;700&family=Noto+Serif+Gurmukhi:wght@500;600;700&display=swap" />
      </head>
      <body>
        <I18nProvider locale={locale} messages={messages} active={choices}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
