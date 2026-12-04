import { SystemPage } from "@/components/system-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ayurveda" };

export default function Ayurveda() {
  return (
    <SystemPage
      system="AYURVEDA"
      title="Ayurveda"
      intro="Ayurveda is a traditional system of medicine from India that looks at constitution (Prakriti), digestion (Agni), sleep, diet and daily routine. Some Ayurvedic herbs have been studied in small trials; many uses are traditional only. Ayurvedic products can interact with medicines, and some herbo-mineral preparations need medical supervision, which is why PARMSUKH never sells prescription-only products."
      points={[
        "Book an appointment with a verified Ayurvedic practitioner",
        "Read balanced information with evidence labels in our library",
        "Buy approved, non-prescription Ayurvedic products",
      ]}
    />
  );
}
