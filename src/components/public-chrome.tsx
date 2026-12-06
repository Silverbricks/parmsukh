import Link from "next/link";
import { CalendarDays, Search, ShieldCheck, ShoppingCart, User } from "lucide-react";
import { getSession } from "@/lib/auth";
import { CLINIC } from "@/lib/constants";
import { db } from "@/lib/db";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { navFor } from "@/lib/navigation";
import { Logo } from "./brand";
import { CartCount } from "./cart";
import { DesktopNav, MobileNav } from "./main-nav";

export async function PublicHeader() {
  const [s, country] = await Promise.all([getSession(), db.country.findUnique({ where: { code: DEFAULT_COUNTRY } })]);
  const sections = navFor((f) => !!country?.enabled && !!country[f]);
  const account = !s ? { href: "/login", label: "Login" }
    : s.role === "PATIENT" ? { href: "/dashboard", label: "My Account" }
    : s.role === "DOCTOR" ? { href: "/practitioner", label: "Practitioner Portal" } : { href: "/admin", label: "Admin Panel" };
  return (
    <header className="sticky top-0 z-30 border-b border-ivory-200 bg-ivory-50/95 backdrop-blur">
      <div className="bg-forest-800 text-xs tracking-wide text-gold-300">
        <div className="container-p flex items-center justify-between gap-4 py-1.5">
          <span className="hidden truncate md:block">{CLINIC.tagline} &nbsp;·&nbsp; {CLINIC.address}</span>
          <Link href="/privacy-centre" className="ml-auto flex items-center gap-1.5 whitespace-nowrap hover:text-ivory-50" data-testid="privacy-strip">
            <ShieldCheck size={14} aria-hidden="true" /> Your privacy matters
          </Link>
        </div>
      </div>
      <div className="container-p relative flex items-center justify-between gap-2 py-3 sm:gap-4">
        <Logo />
        <form action="/search" role="search" className="hidden max-w-md flex-1 lg:flex" data-testid="site-search">
          <label className="relative w-full">
            <span className="sr-only">Search the site</span>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-500" />
            <input className="input w-full pl-10" name="q" maxLength={80} placeholder="Search health conditions, treatments or products" />
          </label>
        </form>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/cart" className="btn-ghost px-2 sm:px-3" aria-label="Cart"><ShoppingCart size={20} aria-hidden="true" /><span className="hidden md:inline">Cart</span><CartCount /></Link>
          <Link href={account.href} className="btn-outline hidden sm:inline-flex"><User size={18} aria-hidden="true" />{account.label}</Link>
          <Link href="/book" className="btn-gold px-3 sm:px-4"><CalendarDays size={18} aria-hidden="true" className="hidden sm:inline" /><span className="sm:hidden">Book</span><span className="hidden sm:inline">Book Appointment</span></Link>
          <MobileNav sections={sections} account={account} />
        </div>
      </div>
      <div className="hidden border-t border-ivory-200 xl:block">
        <div className="container-p flex justify-center py-1"><DesktopNav sections={sections} /></div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-16 bg-forest-900 text-ivory-100">
      <div className="container-p grid gap-8 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm text-ivory-100/80">{CLINIC.tagline}</p>
          <p className="mt-2 text-sm text-ivory-100/80">{CLINIC.name}<br />{CLINIC.address}</p>
        </div>
        <div className="text-sm">
          <div className="mb-2 font-semibold text-gold-300">Services</div>
          <ul className="space-y-1 text-ivory-100/80">
            <li><Link href="/guidance">Health guidance</Link></li>
            <li><Link href="/library">Health library</Link></li>
            <li><Link href="/practitioners">Find a practitioner</Link></li>
            <li><Link href="/physiotherapy">Physiotherapy appointments</Link></li>
            <li><Link href="/book">Book an appointment</Link></li>
            <li><Link href="/store">Natural products</Link></li>
            <li><Link href="/equipment">Equipment store</Link></li>
            <li><Link href="/track-order">Track your order</Link></li>
            <li><Link href="/register">Create an account</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="mb-2 font-semibold text-gold-300">Practitioners & staff</div>
          <ul className="space-y-1 text-ivory-100/80">
            <li><Link href="/practitioner-signup">Join as a practitioner</Link></li>
            <li><Link href="/staff-login">Practitioner / staff login</Link></li>
            <li><Link href="/about">About PARMSUKH</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
            <li><Link href="/conditions">Health conditions</Link></li>
            <li><Link href="/about#our-approach">Our approach</Link></li>
            <li><Link href="/faqs">FAQs</Link></li>
            <li><Link href="/privacy-centre" className="inline-flex items-center gap-1.5"><ShieldCheck size={14} aria-hidden="true" /> Privacy Centre</Link></li>
            <li><Link href="/privacy">Privacy policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-forest-700 py-4">
        <p className="container-p text-xs leading-relaxed text-ivory-100/60">
          PARMSUKH is a natural healthcare and wellness platform for Homoeopathy, Ayurveda, herbal and natural wellness, with non-prescription equipment and physiotherapy appointment booking. It is not a modern medicine or prescription service: it does not diagnose, prescribe or guarantee outcomes, and traditional use is not the same as scientific evidence.
          Complementary therapies must not delay necessary medical treatment. In an emergency call <b>112</b>.
        </p>
      </div>
    </footer>
  );
}
