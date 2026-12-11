import { requirePatient } from "@/lib/auth";
import { PanelShell } from "@/components/panel";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

// SRS v1.2 §5 menu, updated for v1.3: clinical record pages (case history, consultations, practitioner advice,
// reports, follow-ups) are removed. Earlier records stay in the data download on Privacy & Settings.
const NAV = [
  { href: "/dashboard", key: "dashboard", exact: true },
  { href: "/dashboard/guidance", key: "guidance" },
  { href: "/dashboard/private-enquiries", key: "privateEnquiries" },
  { href: "/library?system=HOMOEOPATHY", key: "homoeopathy" },
  { href: "/library?system=AYURVEDA", key: "ayurveda" },
  { href: "/library?system=HERBAL", key: "herbal" },
  { href: "/library/natural-wellness", key: "wellness" },
  { href: "/practitioners", key: "practitioners" },
  { href: "/physiotherapy", key: "physiotherapy" },
  { href: "/dashboard/appointments", key: "appointments" },
  { href: "/store", key: "store" },
  { href: "/equipment", key: "equipment" },
  { href: "/dashboard/family", key: "family" },
  { href: "/dashboard/orders", key: "orders" },
  { href: "/dashboard/profile", key: "profile" },
  { href: "/dashboard/privacy", key: "privacy" },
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
