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

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  async headers() {
    return [
      { source: "/:path*", headers: common },
      // Every page except checkout: strict CSP and an isolated window. Checkout gets its own policy (Razorpay's
      // script, frames and payment pop-ups) from middleware – see src/lib/csp.mjs.
      {
        source: "/((?!checkout|hi/checkout|pa/checkout).*)",
        headers: [{ key: "Content-Security-Policy", value: siteCsp(isProd) }, { key: "Cross-Origin-Opener-Policy", value: "same-origin" }, { key: "Permissions-Policy", value: SITE_PERMISSIONS }],
      },
    ];
  },
};
export default nextConfig;
