import { requirePatient } from "@/lib/auth";
import { PanelShell } from "@/components/panel";

export const dynamic = "force-dynamic";

// SRS v1.2 §5 menu, updated for v1.3: clinical record pages (case history, consultations, practitioner advice,
// reports, follow-ups) are removed. Earlier records stay in the data download on Privacy & Settings.
const NAV = [
  { href: "/dashboard", label: "Dashboard", exact: true },
  { href: "/dashboard/guidance", label: "Health Guidance" },
  { href: "/library?system=HOMOEOPATHY", label: "Homoeopathy" },
  { href: "/library?system=AYURVEDA", label: "Ayurveda" },
  { href: "/library?system=HERBAL", label: "Herbal & Natural" },
  { href: "/library?system=WELLNESS", label: "Natural Wellness" },
  { href: "/practitioners", label: "Find Practitioners" },
  { href: "/physiotherapy", label: "Physiotherapy" },
  { href: "/dashboard/appointments", label: "Appointments" },
  { href: "/store", label: "Natural Products Store" },
  { href: "/equipment", label: "Equipment Store" },
  { href: "/dashboard/family", label: "My Family" },
  { href: "/dashboard/orders", label: "My Orders" },
  { href: "/dashboard/profile", label: "My Profile" },
  { href: "/dashboard/privacy", label: "Privacy & Settings" },
  { href: "/contact", label: "Help & Support" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { patient } = await requirePatient();
  return (
    <PanelShell portal="My PARMSUKH" nav={NAV} user={{ name: `${patient.firstName} ${patient.lastName}`.trim(), sub: patient.patientCode }}>
      {children}
    </PanelShell>
  );
}
