import { redirect } from "next/navigation";

/** SRS §6 names the member area /account/mens-health; the member pages live in the dashboard. */
export default function AccountMensHealth() {
  redirect("/dashboard/private-enquiries");
}
