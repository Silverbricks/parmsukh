import Link from "next/link";
import { db } from "@/lib/db";
import { listProducts } from "@/lib/store";
import { CLINIC, SYSTEM_LABELS } from "@/lib/constants";
import { BOOKABLE_PRACTITIONER } from "@/lib/practitioners";
import { inr } from "@/lib/format";
import { ProductCard } from "@/components/product-card";
import { LotusMark } from "@/components/brand";
import { ConditionFinder } from "@/components/condition-finder";
import { HealthHubGrid } from "@/components/health-hub-grid";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [doctors, products, tips] = await Promise.all([
    db.doctor.findMany({ where: BOOKABLE_PRACTITIONER, include: { user: true }, take: 3 }),
    listProducts(),
    // Daily wellness: the latest published General Wellness Education entries.
    db.libraryEntry.findMany({ where: { status: "PUBLISHED", system: "EDUCATION" }, orderBy: { publishedAt: "desc" }, take: 3, select: { slug: true, title: true, summary: true } }),
  ]);
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 text-ivory-50">
        <div className="container-p grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gold-300">{CLINIC.name}</p>
            <h1 className="mt-4 font-serif text-5xl font-semibold leading-tight text-ivory-50 md:text-6xl">{CLINIC.tagline}</h1>
            <p className="mt-5 max-w-lg text-ivory-100/85">
              Homoeopathy, Ayurveda, herbal and natural wellness: verified practitioners, physiotherapy appointments, balanced information
              with evidence labels, approved natural products and everyday equipment. Natural care alongside – never instead of – medical care.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-gold px-6 py-3 text-base">Book an appointment</Link>
              <Link href="/guidance" className="btn border border-ivory-100/40 px-6 py-3 text-base text-ivory-50 hover:bg-forest-600">Health guidance</Link>
              <Link href="/store" className="btn border border-ivory-100/40 px-6 py-3 text-base text-ivory-50 hover:bg-forest-600">Natural products</Link>
            </div>
            <p className="mt-4 text-xs text-ivory-100/70">No account needed – book or shop as a guest with email verification.</p>
          </div>
          <div className="hidden justify-center md:flex"><LotusMark className="h-72 w-72 opacity-90" /></div>
        </div>
      </section>

      <section className="container-p -mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["Create an account", "Manage appointments for you and your family, and keep track of your orders.", "/register", "Register"],
          ["Existing customer", "Log in with your email and password to see your dashboard.", "/login", "Login"],
          ["Continue as guest", "Book an appointment or buy products without registering.", "/book", "Book as guest"],
        ].map(([t, d, h, c]) => (
          <div key={t} className="card relative z-10">
            <h3 className="text-xl font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-charcoal-500">{d}</p>
            <Link href={h} className="btn-outline btn-sm mt-4">{c}</Link>
          </div>
        ))}
      </section>

      <section className="container-p mt-12">
        <div className="card space-y-6 bg-forest-800 p-6 text-ivory-50 sm:p-8" data-testid="home-health-hub">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">PARMSUKH Health Hub</div>
            <p className="mt-1 text-sm text-ivory-100/80">Your health information and natural wellness directory – reviewed, plain-language and private to read.</p>
          </div>
          <ConditionFinder dark />
          <HealthHubGrid dark />
          <Link href="/conditions" className="inline-block text-sm text-gold-300 underline">All health conditions A–Z</Link>
        </div>
      </section>

      <section className="container-p mt-16">
        <h2 className="text-3xl font-semibold">What you can do on PARMSUKH</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Health conditions", "Plain-language pages on common health concerns, with when to see a doctor.", "/conditions"],
            ["Health guidance", "Answer a few questions for safe next steps. Emergencies first; no diagnosis or prescriptions.", "/guidance"],
            ["Knowledge library", "Homoeopathy, Ayurveda, herbal and wellness information, each with an evidence label.", "/library"],
            ["Find a practitioner", "Book verified Homoeopathy, Ayurveda and natural wellness practitioners.", "/practitioners"],
            ["Physiotherapy", "Book an appointment with a verified physiotherapist.", "/physiotherapy"],
            ["Natural products", "Approved Homoeopathic, Ayurvedic, herbal and wellness products. Never prescription-only.", "/store"],
            ["Everyday equipment", "Walking aids, bathroom and daily-living aids and other non-prescription equipment.", "/equipment"],
            ["Ask Parmsukh", "Questions about appointments, practitioners or orders? Send us a message.", "/ask"],
          ].map(([t, d, h]) => (
            <Link key={t} href={h} className="card hover:shadow-md">
              <div className="font-serif text-lg font-semibold text-forest-800">{t}</div>
              <p className="mt-1 text-sm text-charcoal-500">{d}</p>
            </Link>
          ))}
        </div>
      </section>

      {tips.length > 0 && (
        <section className="container-p mt-16" data-testid="daily-wellness">
          <div className="flex items-end justify-between">
            <h2 className="text-3xl font-semibold">Daily wellness</h2>
            <Link href="/library?system=EDUCATION" className="text-sm text-forest-700 hover:underline">More wellness education →</Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tips.map((t) => (
              <Link key={t.slug} href={`/library/${t.slug}`} className="card hover:shadow-md">
                <div className="font-serif text-lg font-semibold text-forest-800">{t.title}</div>
                <p className="mt-1 line-clamp-3 text-sm text-charcoal-500">{t.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-p mt-16">
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-semibold">Our practitioners</h2>
          <Link href="/practitioners" className="text-sm text-forest-700 hover:underline">All practitioners →</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {doctors.map((d) => (
            <Link key={d.id} href={`/practitioners/${d.slug}`} className="card hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-100 font-serif text-xl text-forest-800">{d.user.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("")}</div>
                <div>
                  <div className="font-serif text-lg font-semibold">{d.user.name}</div>
                  <div className="text-xs text-charcoal-500">{d.systems.split(",").map((x) => SYSTEM_LABELS[x] ?? x).join(" · ")}</div>
                </div>
              </div>
              <div className="mt-3 text-sm">Appointments from <b>{inr(d.fee)}</b></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-p mt-16">
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-semibold">From the PARMSUKH store</h2>
          <Link href="/store" className="text-sm text-forest-700 hover:underline">Visit store →</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
        </div>
      </section>
    </>
  );
}
