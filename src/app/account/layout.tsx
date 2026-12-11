import { requirePatient } from "@/lib/auth";
import { PanelShell } from "@/components/panel";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

// SRS v1.2 §5 menu, updated for v1.3: clinical record pages (case history, consultations, practitioner advice,
// reports, follow-ups) are removed. Earlier records stay in the data download on Privacy & Settings.
const NAV = [
  { href: "/account", key: "dashboard", exact: true },
  { href: "/account/emergency", key: "emergency" },
  { href: "/account/notifications", key: "notifications" },
  { href: "/account/guidance", key: "guidance" },
  { href: "/account/private-enquiries", key: "privateEnquiries" },
  { href: "/knowledge/homoeopathy", key: "homoeopathy" },
  { href: "/treatments/ayurveda", key: "ayurveda" },
  { href: "/treatments/herbal-care", key: "herbal" },
  { href: "/treatments/natural-wellness", key: "wellness" },
  { href: "/find-care/practitioners", key: "practitioners" },
  { href: "/treatments/physiotherapy", key: "physiotherapy" },
  { href: "/account/appointments", key: "appointments" },
  { href: "/shop", key: "store" },
  { href: "/shop/health-equipment", key: "equipment" },
  { href: "/account/family", key: "family" },
  { href: "/account/orders", key: "orders" },
  { href: "/account/profile", key: "profile" },
  { href: "/account/privacy", key: "privacy" },
  { href: "/contact", key: "help" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { patient } = await requirePatient();
  const t = await getT();
  const nav = NAV.map(({ key, ...n }) => ({ ...n, label: t(`dashboard.nav.${key}`) }));
  return (
    <PanelShell portal={t("dashboard.portal")} nav={nav} user={{ name: `${patient.firstName} ${patient.lastName}`.trim(), sub: patient.patientCode }}>
      {children}
    </PanelShell>
  );
}
