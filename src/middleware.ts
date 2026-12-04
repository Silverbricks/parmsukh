import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession, ADMIN_PORTAL_ROLES } from "@/lib/session";

// SRS v1.3: old addresses of renamed pages. Removed clinical pages (consultations, prescriptions, case history,
// follow-ups, the doctor portal's patient records) are not redirected: they no longer exist.
const MOVED: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^\/doctor(\/appointments)?\/?$/, (m) => `/practitioner${m[1] ?? ""}`],
  [/^\/book-consultation\/?$/, () => "/book"],
  [/^\/doctors\/?$/, () => "/practitioners"],
  [/^\/doctors\/([\w-]+)\/?$/, (m) => `/practitioners/${m[1]}`],
  [/^\/dashboard\/consultations\/?$/, () => "/dashboard/appointments"],
];

// Portal gatekeeping. Fine-grained permission checks happen again on every page and action.
// Subdomains (practitioner./doctor. and admin.parmsukh.com) are rewritten onto /practitioner and /admin.
export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const host = req.headers.get("host") ?? "";
  for (const [re, to] of MOVED) {
    const m = url.pathname.match(re);
    if (m) { url.pathname = to(m); return NextResponse.redirect(url, 308); }
  }
  if ((host.startsWith("doctor.") || host.startsWith("practitioner.")) && !/^\/practitioner(\/|$)/.test(url.pathname) && !url.pathname.startsWith("/_next")) {
    url.pathname = url.pathname === "/" ? "/practitioner" : `/practitioner${url.pathname}`;
    return NextResponse.rewrite(url);
  }
  if (host.startsWith("admin.") && !url.pathname.startsWith("/admin") && !url.pathname.startsWith("/_next")) {
    url.pathname = url.pathname === "/" ? "/admin" : `/admin${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const p = url.pathname;
  const deny = (to: string) => { url.pathname = to; url.search = `?next=${encodeURIComponent(p)}`; return NextResponse.redirect(url); };

  const under = (root: string) => p === root || p.startsWith(root + "/");
  if (under("/practitioner") && s?.role !== "DOCTOR") return deny("/staff-login");
  if (under("/admin") && !(s && ADMIN_PORTAL_ROLES.includes(s.role))) return deny("/staff-login");
  if (under("/dashboard") && s?.role !== "PATIENT") return deny("/login");
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"] };
