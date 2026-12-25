import { SITE_PERMISSIONS, siteCsp } from "./src/lib/csp.mjs";

const isProd = process.env.NODE_ENV === "production";

/** Security headers (security audit 2026-12-12). The policies themselves are in src/lib/csp.mjs. */
const common = [
  // Browsers only honour this over HTTPS. Subdomains are left out until every one of them serves HTTPS.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

/**
 * Private pages are never indexed (Master Development Command §11). robots.txt only asks crawlers not to visit; it is not
 * access control (every one of these pages checks the session or a secret token itself). This header tells search engines
 * not to index a page even if they reach it through a link.
 */
const NOINDEX_PATHS = ["/admin", "/account", "/practitioner", "/api", "/checkout", "/cart", "/orders/track", "/privacy/case", "/health-stories/consent", "/health-stories/submit",
  "/verify-email", "/reset-password", "/confirm-email-change", "/staff-login", "/login", "/activate", "/staff-invite", "/unsubscribe", "/newsletter/confirm"];
const noindex = ["", "/hi", "/pa"].flatMap((pre) => NOINDEX_PATHS.flatMap((p) => [`${pre}${p}`, `${pre}${p}/:path*`]))
  .map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }));

const FILE_CSP = "default-src 'none'; img-src 'self'; sandbox";
const FILE_ROUTES = ["/api/media/:id", "/api/banners/:id", "/api/anatomy/diagrams/:id", "/api/support/attachments/:id", "/api/admin/enquiries/:id/label", "/api/care-documents/:id"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  async headers() {
    return [
      { source: "/:path*", headers: common },
      ...noindex,
      // Every page except checkout: strict CSP and an isolated window. Checkout gets its own policy (Razorpay's
      // script, frames and payment pop-ups) from middleware – see src/lib/csp.mjs.
      {
        source: "/((?!checkout|hi/checkout|pa/checkout).*)",
        headers: [{ key: "Content-Security-Policy", value: siteCsp(isProd) }, { key: "Cross-Origin-Opener-Policy", value: "same-origin" }, { key: "Permissions-Policy", value: SITE_PERMISSIONS }],
      },
      // Uploaded files (pictures, PDFs, support attachments, enquiry labels): nothing in them may run, even when one is
      // opened on its own. Listed after the page policy so it replaces it (the later header with the same name wins);
      // a policy set inside the route itself would be replaced by the page rule above (24 Dec 2026 audit).
      ...FILE_ROUTES.map((source) => ({ source, headers: [{ key: "Content-Security-Policy", value: FILE_CSP }] })),
    ];
  },
};
export default nextConfig;
