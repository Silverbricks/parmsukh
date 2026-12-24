import { requirePatient } from "@/lib/auth";
import { PanelShell } from "@/components/panel";
import { getT } from "@/i18n/server";
import { AnnouncementBar } from "@/components/announcements/announcement-bar";

export const dynamic = "force-dynamic";

// SRS v1.2 §5 menu. Clinical Management (2026-12-13) adds "My care": the patient's own consultations, shared
// recommendations, plan, follow-ups, documents and record-access history. (v1.3 had removed clinical record pages:
// earlier v1.2 records stay in the data download on Privacy & Settings.)
const NAV = [
  { href: "/account", key: "dashboard", exact: true },
  { href: "/account/care", key: "care" },
  { href: "/account/notifications", key: "notifications" },
  { href: "/account/support", key: "support" },
  { href: "/account/guidance", key: "guidance" },
  { href: "/account/health-library", key: "healthLibrary" },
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
      <AnnouncementBar where="account" />
      {children}
    </PanelShell>
  );
}
