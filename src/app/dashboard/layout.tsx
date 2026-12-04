import { requirePatient } from "@/lib/auth";
import { PanelShell } from "@/components/panel";

export const dynamic = "force-dynamic";

// SRS v1.2 §5 menu. Clinical record pages from v3.0 (case history, consultations, practitioner advice,
// reports, follow-ups) are kept: they are the patient's own records with PARMSUKH practitioners.
const NAV = [
  { href: "/dashboard", label: "Dashboard", exact: true },
  { href: "/dashboard/guidance", label: "Health Guidance" },
  { href: "/library?system=HOMOEOPATHY", label: "Homoeopathy" },
  { href: "/library?system=AYURVEDA", label: "Ayurveda" },
  { href: "/library?system=HERBAL", label: "Herbal & Natural" },
  { href: "/library?system=WELLNESS", label: "Natural Wellness" },
  { href: "/doctors", label: "Find Practitioners" },
  { href: "/dashboard/consultations", label: "Appointments & Consultations" },
  { href: "/dashboard/case-history", label: "My Case History" },
  { href: "/dashboard/prescriptions", label: "Practitioner Advice" },
  { href: "/dashboard/documents", label: "My Reports" },
  { href: "/dashboard/follow-ups", label: "Follow-up Reminders" },
  { href: "/store", label: "Natural Products Store" },
  { href: "/equipment", label: "Equipment Store" },
  { href: "/dashboard/orders", label: "My Orders" },
  { href: "/dashboard/profile", label: "My Profile" },
  { href: "/dashboard/privacy", label: "Privacy & Settings" },
  { href: "/contact", label: "Help & Support" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { patient } = await requirePatient();
  return (
    <PanelShell portal="Patient Portal" nav={NAV} user={{ name: `${patient.firstName} ${patient.lastName}`.trim(), sub: patient.patientCode }}>
      {children}
    </PanelShell>
  );
}
