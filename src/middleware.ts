import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession, isAdminPortalRole } from "@/lib/session";
import { LOCALE_COOKIE, LOCALE_HEADER, PATH_HEADER, localePath, splitLocalePath, type Locale } from "@/i18n/config";
import { countHit, resolveRedirect } from "@/lib/redirects";
import { featureAt } from "@/lib/features";
import { gate } from "@/lib/modules";
import { CHECKOUT_PATH, CHECKOUT_PERMISSIONS, checkoutCsp } from "@/lib/csp.mjs";

// URL standardisation (URL SRS): every old public address answers with one permanent (301) redirect to its
// canonical address: the fixed migration map in url-map.ts plus redirects managed in the CMS (slug changes, Super
// Admin). Runs on the Node.js runtime so it can read the CMS redirects. Removed clinical pages are not redirected.
//
// Portal gatekeeping. Fine-grained permission checks happen again on every page and action.
// Subdomains (practitioner./doctor. and admin.parmsukh.com) are rewritten onto /practitioner and /admin.
export async function middleware(req: NextRequest) {
  // Languages (SRS LANG-011): /hi/... and /pa/... serve the same pages in Hindi or Punjabi. The prefix is removed
  // here, the language travels in a request header, and visiting such an address also remembers the choice.
  const { locale, path } = splitLocalePath(req.nextUrl.pathname);
  const res = await route(req, path, locale);
  // Checkout has its own security policy (Razorpay Checkout), set here at request time; see src/lib/csp.mjs.
  if (CHECKOUT_PATH.test(req.nextUrl.pathname)) {
    res.headers.set("Content-Security-Policy", checkoutCsp(process.env.NODE_ENV === "production", { RAZORPAY_CHECKOUT_JS: process.env.RAZORPAY_CHECKOUT_JS }));
    res.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.headers.set("Permissions-Policy", CHECKOUT_PERMISSIONS);
  }
  if (locale && req.cookies.get(LOCALE_COOKIE)?.value !== locale) res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
  return res;
}

async function route(req: NextRequest, path: string, locale: Locale | null) {
  const url = req.nextUrl.clone();
  url.pathname = path;
  const headers = new Headers(req.headers);
  headers.delete(LOCALE_HEADER); // never trust a client-supplied value
  if (locale) headers.set(LOCALE_HEADER, locale);
  headers.set(PATH_HEADER, path);
  const pass = () => (locale ? NextResponse.rewrite(url, { request: { headers } }) : NextResponse.next({ request: { headers } }));
  const host = req.headers.get("host") ?? "";
  if (!host.startsWith("admin.") && !host.startsWith("doctor.") && !host.startsWith("practitioner.") && (req.method === "GET" || req.method === "HEAD")) {
    const moved = await resolveRedirect(path, req.nextUrl.search);
    if (moved) {
      for (const p of moved.used) countHit(p);
      const q = moved.to.indexOf("?");
      const to = new URL(req.nextUrl.href);
      const target = q < 0 ? moved.to : moved.to.slice(0, q);
      to.pathname = locale ? localePath(locale, target) : target;
      to.search = q < 0 ? "" : moved.to.slice(q);
      return NextResponse.redirect(to, 301);
    }
  }
  if ((host.startsWith("doctor.") || host.startsWith("practitioner.")) && !/^\/practitioner(\/|$)/.test(url.pathname) && !url.pathname.startsWith("/_next")) {
    url.pathname = url.pathname === "/" ? "/practitioner" : `/practitioner${url.pathname}`;
    return NextResponse.rewrite(url, { request: { headers } });
  }
  if (host.startsWith("admin.") && !url.pathname.startsWith("/admin") && !url.pathname.startsWith("/_next")) {
    url.pathname = url.pathname === "/" ? "/admin" : `/admin${url.pathname}`;
    return NextResponse.rewrite(url, { request: { headers } });
  }

  const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const p = url.pathname;
  const deny = (to: string) => { url.pathname = to; url.search = `?next=${encodeURIComponent(p)}`; return NextResponse.redirect(url); };

  const under = (root: string) => p === root || p.startsWith(root + "/");
  // Feature Control Centre (Master CMS V2): a module that is not live answers with its notice page instead, for every
  // method (so its forms and actions stop too), not only by hiding menu links. Staff still see it, to check it in production.
  if (!under("/admin") && !under("/unavailable") && !host.startsWith("admin.")) {
    const hit = await featureAt(p).catch(() => null);
    const viewer = !s ? "GUEST" : isAdminPortalRole(s.role) ? "STAFF" : "MEMBER";
    const blocked = hit && gate(hit.module, hit.state, viewer);
    if (hit && blocked) {
      if (blocked.status === "MEMBERS_ONLY") return deny("/login");
      url.pathname = `/unavailable/${hit.module.key}`;
      url.search = "";
      return NextResponse.rewrite(url, { request: { headers }, status: blocked.status === "MAINTENANCE" || blocked.status === "UNAVAILABLE" ? 503 : blocked.status === "COMING_SOON" ? 200 : 404 });
    }
  }
  if (under("/practitioner") && s?.role !== "DOCTOR") return deny("/staff-login");
  if (under("/admin") && !isAdminPortalRole(s?.role)) return deny("/staff-login");
  if (under("/account") && s?.role !== "PATIENT") return deny("/login");
  return pass();
}

export const config = { runtime: "nodejs", matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"] };
