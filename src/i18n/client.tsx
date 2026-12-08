"use client";
// Client side of the language engine. The root layout passes this request's merged messages (with English fallback).
import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { makeT, richParts, type Messages, type T } from "./format";

const Ctx = createContext<{ locale: Locale; t: T; active: Locale[] }>({ locale: DEFAULT_LOCALE, t: makeT({}), active: [DEFAULT_LOCALE] });

export function I18nProvider({ locale, messages, active, children }: { locale: Locale; messages: Messages; active: Locale[]; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, t: makeT(messages), active }), [locale, messages, active]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** const t = useT(); t("nav.home") */
export const useT = () => useContext(Ctx).t;
export const useLocale = () => useContext(Ctx).locale;
export const useActiveLocales = () => useContext(Ctx).active;

/** <Rich text={t("x")} tags={{ link: (s) => <Link href="/privacy">{s}</Link> }} /> */
export function Rich({ text, tags }: { text: string; tags: Record<string, (chunk: string) => React.ReactNode> }) {
  return <>{richParts(text, tags).map((p, i) => (typeof p === "string" ? p : <span key={i} className="contents">{p}</span>))}</>;
}
