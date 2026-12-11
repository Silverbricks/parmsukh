import { requireDoctor } from "@/lib/auth";
import { PanelShell } from "@/components/panel";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

// SRS v1.3: booking management only. No patient records, consultation notes or prescriptions.
const NAV = [
  { href: "/practitioner", key: "dashboard", exact: true },
  { href: "/practitioner/appointments", key: "appointments" },
  { href: "/practitioner/private-enquiries", key: "privateEnquiries" },
  { href: "/practitioner/availability", key: "availability" },
  { href: "/practitioner/locations", key: "locations" },
  { href: "/practitioner/profile", key: "profile" },
];

export default async function PractitionerLayout({ children }: { children: React.ReactNode }) {
  const { session, doctor } = await requireDoctor();
  const t = await getT();
  const nav = NAV.map(({ key, ...n }) => ({ ...n, label: t(`practitionerPortal.nav.${key}`) }));
  return <PanelShell portal={doctor.practiceType === "PHYSIOTHERAPY" ? t("practitionerPortal.physioPortal") : t("practitionerPortal.portal")} nav={nav} user={{ name: session.name, sub: doctor.code }}>{children}</PanelShell>;
}
