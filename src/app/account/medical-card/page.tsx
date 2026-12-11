import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { openText } from "@/lib/secure-data";
import { BLOOD_GROUPS } from "@/lib/emergency-rules";
import { deleteMedicalCard, saveMedicalCard } from "@/app/actions/emergency-account";

export async function generateMetadata() {
  return { title: (await getT())("emergency.card.title") };
}

type Card = { bloodGroup: string; allergies: string; conditions: string; medications: string; notes: string };

/** /account/medical-card (SRS §9.2): optional, self-reported, private and encrypted. */
export default async function MedicalCardPage() {
  const { session } = await requirePatient();
  const [t, row] = await Promise.all([getT(), db.medicalCard.findUnique({ where: { userId: session.uid } })]);
  let card: Partial<Card> = {};
  try { card = row ? (JSON.parse(openText(row.dataEnc) ?? "{}") as Card) : {}; } catch { card = {}; }
  const area = (k: keyof Card) => (
    <label className="block"><span className="label">{t(`emergency.card.${k}`)}</span><textarea className="input min-h-20" name={k} maxLength={1000} defaultValue={card[k]} /></label>
  );
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.card.title")} sub={t("emergency.card.sub")} />
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" data-testid="self-reported">{t("emergency.card.selfReported")}</p>
      <div className="card">
        <ActionForm action={saveMedicalCard}>
          <label className="block max-w-xs"><span className="label">{t("emergency.card.bloodGroup")}</span>
            <select className="input" name="bloodGroup" defaultValue={card.bloodGroup ?? ""}>
              {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b === "" ? t("emergency.card.notGiven") : b === "UNKNOWN" ? t("emergency.card.unknown") : b}</option>)}
            </select></label>
          {area("allergies")}{area("conditions")}{area("medications")}{area("notes")}
        </ActionForm>
      </div>
      {row && <form action={deleteMedicalCard}><button className="text-sm text-red-700 underline">{t("emergency.card.delete")}</button></form>}
    </div>
  );
}
