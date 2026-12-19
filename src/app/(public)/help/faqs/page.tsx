import Link from "next/link";
import { CircleHelp } from "lucide-react";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("faqs.metaTitle"), description: t("faqs.metaDescription") };
}

const link = (href: string) => function RichLink(s: string) { return <Link href={href} className="underline">{s}</Link>; };
/** Links used inside each answer (faqs.a1 … faqs.a10). */
const TAGS: Record<number, Record<string, (s: string) => React.ReactNode>> = {
  2: { b: (s) => <b>{s}</b> },
  4: { practitioners: link("/find-care/practitioners"), book: link("/appointments/book") },
  5: { link: link("/about/practitioner-standards") },
  6: { link: link("/knowledge/evidence-guide") },
  8: { link: link("/orders/track") },
  9: { link: link("/privacy") },
  10: { link: link("/ask-parmsukh") },
};

export default async function Faqs() {
  const t = await getT();
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="flex items-center gap-3 text-4xl font-semibold"><CircleHelp size={34} aria-hidden="true" className="text-forest-600" />{t("faqs.title")}</h1>
      <div className="mt-8 space-y-3" data-testid="faq-list">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <details key={n} className="card group">
            <summary className="cursor-pointer list-none font-semibold text-forest-800 [&::-webkit-details-marker]:hidden">{t(`faqs.q${n}`)}</summary>
            <div className="mt-2 text-sm leading-relaxed text-charcoal-700"><Rich text={t(`faqs.a${n}`)} tags={TAGS[n] ?? {}} /></div>
          </details>
        ))}
      </div>
    </div>
  );
}
