"use client";
import { useEffect } from "react";

/** Tells the server that a blog post was read (P5 content performance). Once per post per browser session. */
export function BlogViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `blog-view:${slug}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* private mode: still count */ }
    fetch("/api/blogs/view", { method: "POST", body: slug, keepalive: true }).catch(() => undefined);
  }, [slug]);
  return null;
}
