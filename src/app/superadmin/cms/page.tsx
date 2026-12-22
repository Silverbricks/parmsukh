import { redirect } from "next/navigation";

/** The address named in the Master CMS command; the control centre lives in the admin portal. */
export default function SuperAdminCms() {
  redirect("/admin/cms");
}
