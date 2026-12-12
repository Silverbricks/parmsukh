import Link from "next/link";
import { getT } from "@/i18n/server";
import { POLICY_VERSIONS } from "@/lib/registry-rules";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("legal.terms.title") };
}

// Terms of use for patient accounts. Draft wording: it must be reviewed by a legal adviser before launch, like the Privacy Policy.
export default async function Terms() {
  const t = await getT();
  const p = (k: string) => t(`legal.terms.${k}`);
  const sections = ["about", "notEmergency", "noAdvice", "account", "practitioners", "records", "store", "changes"];
  return (
    <div className="container-p max-w-3xl py-12 text-sm leading-relaxed text-charcoal-700">
      <h1 className="text-4xl font-semibold">{p("title")}</h1>
      <p className="mt-2 text-xs text-charcoal-500">{t("legal.terms.version", { version: POLICY_VERSIONS.terms })}</p>
      <p className="mt-1 text-xs text-charcoal-500">{p("draft")}</p>
      {sections.map((s) => (
        <section key={s}>
          <h2 className="mt-6 text-xl font-semibold">{p(`${s}Title`)}</h2>
          <p>{p(s)}</p>
        </section>
      ))}
      <p className="mt-6"><Link href="/privacy/policy" className="underline">{p("privacyLink")}</Link></p>
    </div>
  );
}
