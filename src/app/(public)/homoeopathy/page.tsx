import { SystemPage } from "@/components/system-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homoeopathy" };

export default function Homoeopathy() {
  return (
    <SystemPage
      system="HOMOEOPATHY"
      title="Homoeopathy"
      intro="Homoeopathy is a traditional system of medicine developed in the 18th century. Practitioners take a detailed history before choosing a remedy. Reliable scientific evidence does not show homoeopathic remedies work better than placebo for any health condition, so they must never replace medical assessment or prescribed treatment."
      points={[
        "Book an appointment with a verified homoeopathic practitioner",
        "Read balanced information with evidence labels in our library",
        "Buy approved, non-prescription homoeopathic products",
      ]}
    />
  );
}
