import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("legal.policy.title") };
}

export default async function Privacy() {
  const t = await getT();
  const p = (k: string) => t(`legal.policy.${k}`);
  return (
    <div className="container-p max-w-3xl py-12 text-sm leading-relaxed text-charcoal-700">
      <h1 className="text-4xl font-semibold">{p("title")}</h1>
      <p className="mt-2 text-xs text-charcoal-500">{p("draft")}</p>
      <h2 className="mt-6 text-xl font-semibold">{p("collectTitle")}</h2>
      <p>{p("collect")}</p>
      <h2 className="mt-6 text-xl font-semibold">{p("useTitle")}</h2>
      <p>{p("use")}</p>
      <h2 className="mt-6 text-xl font-semibold">{p("whoTitle")}</h2>
      <p>{p("who")}</p>
      <h2 className="mt-6 text-xl font-semibold">{p("rightsTitle")}</h2>
      <p><Rich text={p("rights")} tags={{ link: (s) => <a href="/privacy-centre" className="underline">{s}</a> }} /></p>
    </div>
  );
}
