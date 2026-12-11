"use client";
import { ActionForm } from "./action-form";
import { changeAddress } from "@/app/actions/urls";
import { useT } from "@/i18n/client";

/**
 * Change an item's web address (slug). The old address keeps working with a 301 redirect, related-content links
 * are updated and the change is recorded in the URL history (URL SRS §CMS).
 */
export function AddressEditor({ entity, id, slug, path }: { entity: string; id: string; slug: string; path: string | null }) {
  const t = useT();
  return (
    <details className="card" data-testid="address-editor">
      <summary className="cursor-pointer font-semibold">{t("adminUrls.addressTitle")}{path ? <span className="ml-2 font-normal text-charcoal-600">{path}</span> : null}</summary>
      <ActionForm action={changeAddress} submit={t("adminUrls.changeAddress")} className="mt-3 space-y-3">
        <input type="hidden" name="entity" value={entity} />
        <input type="hidden" name="id" value={id} />
        <label className="block"><span className="label">{t("adminUrls.slug")}</span>
          <input className="input max-w-md" name="slug" defaultValue={slug} required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>
        <p className="text-xs text-charcoal-600">{t("adminUrls.addressHelp")}</p>
      </ActionForm>
    </details>
  );
}
