import Link from "next/link";
import { db } from "@/lib/db";
import { publicRegistrationOpen } from "@/lib/registration";
import { listProducts } from "@/lib/store";
import { contentSelect, localizeRows } from "@/lib/content-i18n";
import { SYSTEM_LABELS } from "@/lib/constants";
import { bookableWhere } from "@/lib/practitioners";
import { inr } from "@/lib/format";
import { ProductCard } from "@/components/product-card";
import { LotusMark } from "@/components/brand";
import { HomeLibrary } from "@/components/health-library/home-library";
import { ConditionFinder } from "@/components/condition-finder";
import { HealthHubGrid } from "@/components/health-hub-grid";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

import { mediaPicture } from "@/lib/media";
import { mediaPath } from "@/lib/media-rules";
import type { HomeLayout, HomeSection } from "@/lib/homepage-rules";


const CARDS = [["account", "/register"], ["existing", "/login"], ["guest", "/appointments/book"]] as const;
const WHAT = [
  ["conditions", "/health-library"], ["guidance", "/health-guidance"], ["library", "/knowledge/health-library"], ["practitioners", "/find-care/practitioners"],
  ["physio", "/treatments/physiotherapy"], ["store", "/shop"], ["equipment", "/shop/health-equipment"], ["ask", "/ask-parmsukh"],
] as const;

/**
 * The homepage sections in a given layout (Admin › Homepage): section order, which are shown, and the hero picture. Data
 * is loaded only for shown sections. Used by the public homepage (published layout) and the admin preview (draft).
 */
export async function HomeSections({ layout }: { layout: HomeLayout }) {
  const on = (x: HomeSection) => !layout.hidden.includes(x);
  const [t, doctors, products, tips, hero] = await Promise.all([
    getT(),
    on("team") ? db.doctor.findMany({ where: bookableWhere(), include: { user: true }, take: 3 }) : [],
    on("shop") ? listProducts() : [],
    // Daily wellness: the latest published General Wellness Education entries.
    on("daily") ? db.libraryEntry.findMany({ where: { status: "PUBLISHED", system: "EDUCATION" }, orderBy: { publishedAt: "desc" }, take: 3, select: contentSelect("library", { slug: true }) }).then((r) => localizeRows("library", r)) : [],
    mediaPicture(layout.heroImage),
  ]);
  const sections: Record<HomeSection, React.ReactNode> = {
    hero: (
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 text-ivory-50">
        <div className="container-p grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-300">{t("common.clinicName")}</p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-ivory-50 sm:text-5xl lg:text-[3.25rem]">{t("common.tagline")}</h1>
            <p className="mt-3 text-xs font-semibold tracking-[0.12em] text-gold-300">{t("common.brandLine")}</p>
            <p className="mt-5 max-w-lg text-lg text-ivory-50">{t("home.heroText")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/appointments/book" className="btn-gold px-6 py-3 text-base">{t("home.ctaBook")}</Link>
              <Link href="/health-guidance" className="btn border border-ivory-100/40 px-6 py-3 text-base text-ivory-50 hover:bg-forest-600">{t("home.ctaGuidance")}</Link>
              <Link href="/shop" className="btn border border-ivory-100/40 px-6 py-3 text-base text-ivory-50 hover:bg-forest-600">{t("home.ctaStore")}</Link>
            </div>
            <p className="mt-4 text-xs text-ivory-100/90">{t("home.guestNote")}</p>
          </div>
          <div className="hidden justify-center md:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {hero ? <img src={`${mediaPath(hero.id)}?v=${hero.version}`} alt={hero.alt} className="max-h-96 w-full rounded-2xl object-cover shadow-lg" data-testid="home-hero-image" /> : <LotusMark className="h-72 w-72 opacity-90" />}
          </div>
        </div>
      </section>
    ),
    cards: (

      <section className={`container-p -mt-8 grid gap-4 ${publicRegistrationOpen() ? "md:grid-cols-3" : "md:grid-cols-2"}`} data-testid="home-cards">
        {CARDS.filter(([k]) => k !== "account" || publicRegistrationOpen()).map(([k, h]) => (
          <div key={k} className="card relative z-10">
            <h3 className="text-xl font-semibold">{t(`home.cards.${k}.title`)}</h3>
            <p className="mt-1 text-sm text-charcoal-500">{t(`home.cards.${k}.text`)}</p>
            <Link href={h} className="btn-outline btn-sm mt-4">{t(`home.cards.${k}.cta`)}</Link>
          </div>
        ))}
      </section>
    ),
    hub: (
      <section className="container-p mt-12">
        <div className="card space-y-6 bg-forest-800 p-6 text-ivory-50 sm:p-8" data-testid="home-health-hub">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{t("home.hub.eyebrow")}</div>
            <p className="mt-1 text-sm text-ivory-100/90">{t("home.hub.text")}</p>
          </div>
          <ConditionFinder dark />
          <HomeLibrary />
          <HealthHubGrid dark withAll />
        </div>
      </section>
    ),
    what: (
      <section className="container-p mt-16">
        <h2 className="text-3xl font-semibold">{t("home.whatTitle")}</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-testid="home-what">
          {WHAT.map(([k, h]) => (
            <Link key={k} href={h} className="card group flex flex-col transition hover:border-forest-400 hover:shadow-md">
              <div className="font-serif text-lg font-semibold text-forest-800 group-hover:underline">{t(`home.what.${k}.title`)}</div>
              <p className="mt-1 flex-1 text-sm text-charcoal-500">{t(`home.what.${k}.text`)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest-700" aria-hidden="true">{t("home.whatOpen")} <span className="transition group-hover:translate-x-0.5">→</span></span>
            </Link>
          ))}
        </div>
      </section>
    ),
    daily: tips.length > 0 && (
        <section className="container-p mt-16" data-testid="daily-wellness">
          <div className="flex items-end justify-between">
            <h2 className="text-3xl font-semibold">{t("home.daily.title")}</h2>
            <Link href="/knowledge/articles" className="text-sm text-forest-700 hover:underline">{t("home.daily.more")}</Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tips.map((tip) => (
              <Link key={tip.slug} href={`/knowledge/${tip.slug}`} className="card hover:shadow-md">
                <div className="font-serif text-lg font-semibold text-forest-800">{tip.title}</div>
                <p className="mt-1 line-clamp-3 text-sm text-charcoal-500">{tip.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ),
    team: doctors.length > 0 && (<section className="container-p mt-16" data-testid="home-team">
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-semibold">{t("home.team.title")}</h2>
          <Link href="/find-care/practitioners" className="text-sm text-forest-700 hover:underline">{t("home.team.all")}</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {doctors.map((d) => (
            <Link key={d.id} href={`/practitioners/${d.slug}`} className="card hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-100 font-serif text-xl text-forest-800">{d.user.name.replace(/^Dr\.?\s*/, "").split(" ").map((w) => w[0]).join("")}</div>
                <div>
                  <div className="font-serif text-lg font-semibold">{d.user.name}</div>
                  <div className="text-xs text-charcoal-500">{d.systems.split(",").map((x) => t.label("labels.system", x, SYSTEM_LABELS[x] ?? x)).join(" · ")}</div>
                </div>
              </div>
              <div className="mt-3 text-sm"><Rich text={t("home.team.from", { fee: inr(d.fee) })} tags={{ b: (s) => <b>{s}</b> }} /></div>
            </Link>
          ))}
        </div>
      </section>),
    shop: products.length > 0 && (<section className="container-p mt-16" data-testid="home-shop">
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-semibold">{t("home.shop.title")}</h2>
          <Link href="/shop" className="text-sm text-forest-700 hover:underline">{t("home.shop.visit")}</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} inStock={p.stock > 0} />)}
        </div>
      </section>),
  };
  return <>{layout.order.filter((x) => on(x) && sections[x]).map((x) => <div key={x} data-home-section={x}>{sections[x]}</div>)}</>;
}
