import { redirect } from "next/navigation";

// Emailed links were replaced by 6-digit codes on 16 Dec 2026. An old link (never usable now) leads to the code page.
export const dynamic = "force-dynamic";
export default function Page() {
  redirect("/account/profile");
}
