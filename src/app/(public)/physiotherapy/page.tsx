import Link from "next/link";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("systems.physio.title") };
}

/** SRS v1.3 §2: physiotherapy is appointment booking only. */
export default async function Physiotherapy() {
  const t = await getT();
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold">{t("systems.physio.title")}</h1>
      <p className="mt-4 text-charcoal-700">{t("systems.physio.intro")}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/practitioners?type=PHYSIOTHERAPY" className="btn-primary">{t("systems.physio.find")}</Link>
        <Link href="/book?system=PHYSIOTHERAPY" className="btn-outline">{t("systems.physio.book")}</Link>
      </div>
      <div className="mt-8 rounded-xl bg-ivory-100 p-5 text-sm text-charcoal-700">
        <h2 className="font-semibold">{t("systems.physio.doesTitle")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>{t("systems.physio.does1")}</li>
          <li>{t("systems.physio.does2")}</li>
          <li>{t("systems.physio.does3")}</li>
        </ul>
      </div>
      <p className="mt-8 text-sm"><Rich text={t("systems.physio.join")} tags={{ link: (s) => <Link href="/practitioner-signup?type=PHYSIOTHERAPY" className="text-forest-700 underline">{s}</Link> }} /></p>
    </div>
  );
}
