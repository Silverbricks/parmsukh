import { requirePatient } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { getT } from "@/i18n/server";
import { addressCountries, regionsByCountry } from "@/lib/address-countries";
import { loadAddress } from "@/lib/user-address";
import { saveMyAddress } from "@/app/actions/address";
import { AddressFields } from "@/components/address-fields";

export async function generateMetadata() {
  return { title: (await getT())("address.page.title") };
}

/** /account/address: the member's own residential address, encrypted at rest. */
export default async function AddressPage() {
  const { session } = await requirePatient();
  const [t, a, countries, regions] = await Promise.all([getT(), loadAddress(session.uid), addressCountries(), regionsByCountry()]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("address.page.title")} sub={t("address.page.sub")} />
      <div className="card">
        <ActionForm action={saveMyAddress}>
          <AddressFields countries={countries} regions={regions} values={a ? { country: a.country, region: a.region, city: a.city, street: a.street, postcode: a.postcode } : {}} />
        </ActionForm>
      </div>
    </div>
  );
}
