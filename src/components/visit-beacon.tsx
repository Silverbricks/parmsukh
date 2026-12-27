"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { countablePath, optedOut } from "@/lib/visit-rules";

/**
 * Growth Centre phase 6: counts a visit to a public page (first-party only: no cookie, no ID, no outside script).
 * Private pages are skipped before anything is sent, Do Not Track and Global Privacy Control are honoured, and each
 * page is counted once per browser tab session.
 */
export function VisitBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    const path = countablePath(pathname ?? "");
    if (!path) return;
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string | null };
    if (optedOut({ dnt: nav.doNotTrack ?? (window as unknown as { doNotTrack?: string }).doNotTrack, gpc: nav.globalPrivacyControl })) return;
    const key = `visit:${path}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* storage blocked: still count once per load */ }
    fetch("/api/visit", { method: "POST", body: path, keepalive: true, credentials: "omit" }).catch(() => undefined);
  }, [pathname]);
  return null;
}
