"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { LiveAnnouncement } from "@/lib/announcements";

const DEVICE: Record<string, string> = { BOTH: "", DESKTOP: "hidden md:block", MOBILE: "md:hidden" };
const key = (id: string) => `parmsukh-announcement-${id}`;

/**
 * One announcement. "Always" can be closed for this page view; "Once a session" stays closed until the browser closes;
 * "Once" stays closed on this device. Only the announcement id is remembered in the browser, nothing about the person.
 */
export function AnnouncementItem({ a, where, dismiss }: { a: LiveAnnouncement; where: string; dismiss: string }) {
  const [hidden, setHidden] = useState(a.frequency !== "ALWAYS"); // hidden until the browser says it was not closed
  useEffect(() => {
    try {
      const store = a.frequency === "ONCE" ? window.localStorage : a.frequency === "SESSION" ? window.sessionStorage : null;
      setHidden(store ? store.getItem(key(a.id)) === "1" : false);
    } catch { setHidden(false); }
  }, [a.id, a.frequency]);
  if (hidden) return null;
  const close = () => {
    try { (a.frequency === "ONCE" ? window.localStorage : a.frequency === "SESSION" ? window.sessionStorage : null)?.setItem(key(a.id), "1"); } catch { /* private mode: closes for this view */ }
    setHidden(true);
  };
  const external = /^https:/.test(a.href);
  return (
    <div role="region" aria-label={a.heading} lang={a.lang} data-testid={`announcement-${a.id}`} data-device={a.device}
      className={`${DEVICE[a.device] ?? ""} border-b border-forest-200 bg-forest-50 text-sm text-charcoal-800 ${where === "account" ? "mb-4 rounded-lg border" : ""}`}>
      <div className={`${where === "public" ? "container-p" : "px-4"} flex items-start gap-3 py-2`}>
        <div className="min-w-0 flex-1 break-words">
          <strong className="font-semibold">{a.heading}</strong>
          {a.body && <span className="ml-2 whitespace-pre-line">{a.body}</span>}
          {a.href && a.linkLabel && (external
            ? <a href={a.href} rel="noopener noreferrer" target="_blank" className="ml-2 font-medium text-forest-700 underline">{a.linkLabel}</a>
            : <Link href={a.href} className="ml-2 font-medium text-forest-700 underline">{a.linkLabel}</Link>)}
        </div>
        <button type="button" onClick={close} className="shrink-0 rounded px-2 text-charcoal-700 hover:bg-forest-100" aria-label={dismiss} data-testid="announcement-dismiss">×</button>
      </div>
    </div>
  );
}
