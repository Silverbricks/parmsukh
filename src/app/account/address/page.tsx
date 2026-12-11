import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { emergencyCountries } from "@/lib/emergency";
import { loadAddress } from "@/lib/user-address";
import { saveMyAddress } from "@/app/actions/emergency-account";
import { regionsByCountry } from "@/components/emergency/card";
import { AddressFields } from "@/components/emergency/client";

export async function generateMetadata() {
  return { title: (await getT())("emergency.address.title") };
}

/** /account/address (SRS §3.2.6 "/profile/address"): the member's own residential address, encrypted at rest. */
export default async function AddressPage() {
  const { session } = await requirePatient();
  const [t, a, countries, regions] = await Promise.all([getT(), loadAddress(session.uid), emergencyCountries(), regionsByCountry()]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("emergency.address.title")} sub={t("emergency.address.sub")} />
      <div className="card">
        <ActionForm action={saveMyAddress}>
          <AddressFields countries={countries} regions={regions} values={a ? { country: a.country, region: a.region, city: a.city, street: a.street, postcode: a.postcode } : {}} />
        </ActionForm>
      </div>
    </div>
  );
}
