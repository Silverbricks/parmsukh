import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/practitioner/", "/api/", "/cart", "/checkout", "/verify-email", "/reset-password", "/confirm-email-change", "/orders/track", "/search"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
