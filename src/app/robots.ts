import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Built per request so the Sitemap line uses the live APP_URL (16 Dec 2026: rendered at image build time it said
// http://localhost:3000, because APP_URL is only set when the container runs).
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/practitioner/", "/api/", "/cart", "/checkout", "/verify-email", "/reset-password", "/confirm-email-change", "/orders/track", "/search", "/privacy/case", "/health-stories/consent", "/health-stories/submit", "/activate/", "/staff-invite/", "/unsubscribe", "/newsletter/confirm/"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
