/**
 * Content-Security-Policy (security audit 2026-12-12; checkout added 17 Dec 2026).
 * Every page: the only outside resources are Google Fonts. script-src still allows inline scripts because Next.js
 * inlines its hydration data (a nonce-based policy is a planned follow-up); development adds 'unsafe-eval'.
 * Checkout only (/checkout, /hi/checkout, /pa/checkout): Razorpay Checkout needs its script, its frames and its API.
 * The checkout policy is built per request in middleware, so a test stand-in for Razorpay (RAZORPAY_CHECKOUT_JS on
 * staging and in the browser tests) can be allowed without loosening any other page. Stripe Checkout is a full-page
 * redirect to checkout.stripe.com and needs nothing here.
 */
const base = (isProd, extra = {}) => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}${extra.script ? ` ${extra.script}` : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  `img-src 'self' data: blob:${extra.img ? ` ${extra.img}` : ""}`,
  `connect-src 'self'${extra.connect ? ` ${extra.connect}` : ""}`,
  "media-src 'self'",
  `frame-src ${extra.frame ?? "'none'"}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
].join("; ");

export const siteCsp = (isProd) => base(isProd);

/** No page needs the camera, microphone, location or payment features; checkout lets Razorpay's window offer
 * browser payment methods (Payment Request API: UPI apps, Google Pay). */
export const SITE_PERMISSIONS = "camera=(), microphone=(), geolocation=(), payment=(), usb=()";
export const CHECKOUT_PERMISSIONS = 'camera=(), microphone=(), geolocation=(), payment=(self "https://api.razorpay.com" "https://checkout.razorpay.com"), usb=()';

/** Paths that get the checkout policy instead (kept in one place for next.config.mjs and middleware). */
export const CHECKOUT_PATH = /^\/(?:(?:hi|pa)\/)?checkout(?:\/|$)/;

export function checkoutCsp(isProd, env = {}) {
  const extraOrigin = (() => { try { return env.RAZORPAY_CHECKOUT_JS ? new URL(env.RAZORPAY_CHECKOUT_JS).origin : ""; } catch { return ""; } })();
  const rzp = "https://checkout.razorpay.com";
  return base(isProd, {
    script: [rzp, extraOrigin].filter(Boolean).join(" "),
    frame: ["https://api.razorpay.com", rzp, extraOrigin].filter(Boolean).join(" "),
    connect: ["https://api.razorpay.com", "https://lumberjack.razorpay.com", extraOrigin].filter(Boolean).join(" "),
    img: "https://*.razorpay.com",
  });
}
