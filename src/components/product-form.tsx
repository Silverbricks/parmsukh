import { ActionForm } from "./action-form";
import { Area, Field, Select } from "./ui";
import { saveProduct } from "@/app/actions/admin";
import { AGE_SUITABILITY, HANDLE_TYPES, SUPPORT_LEVELS } from "@/lib/catalog";
import { getT } from "@/i18n/server";
import type { T } from "@/i18n/format";

const SYSTEMS = ["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS", "OTHER"];
const opts = (t: T, prefix: string, m: Record<string, string>) => Object.entries(m).map(([k, v]) => [k, t.label(prefix, k, v)] as [string, string]);

type P = {
  id: string; sku: string; name: string; brand: string; manufacturer: string; categoryId: string; system: string; description: string; ingredients: string;
  packSize: string; mrp: number; price: number; gstPercent: number; usage: string; warnings: string; regulatoryInfo: string;
  requiresPrescription: boolean; restricted: boolean; returnEligible: boolean; active: boolean; ownBrand: boolean;
  kind: string; permittedClaims: string; ageSuitability: string; countryOfOrigin: string;
  heightMinCm: number | null; heightMaxCm: number | null; weightCapacityKg: number | null; productWeightKg: number | null;
  dimensions: string; material: string; foldable: boolean; handleType: string; supportLevel: string; intendedUse: string; warranty: string; assembly: string;
};

export async function ProductForm({ p, categories, kind }: { p?: P; categories: { id: string; name: string; kind: string }[]; kind?: "NATURAL" | "EQUIPMENT" }) {
  const k = (p?.kind ?? kind ?? "NATURAL") as "NATURAL" | "EQUIPMENT";
  const equipment = k === "EQUIPMENT";
  const cats = categories.filter((c) => c.kind === k);
  const t = await getT();
  return (
    <ActionForm action={saveProduct} submit={p ? t("adminContent.product.saveProduct") : t("adminContent.common.createDraft")}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="kind" value={k} />
      <p className="text-sm text-charcoal-500">{t("adminContent.product.formIntro", { store: equipment ? t("adminContent.product.storeEquipment") : t("adminContent.product.storeNatural") })}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("adminContent.product.fName")} name="name" required defaultValue={p?.name} />
        <Field label={t("adminContent.product.fSku")} name="sku" defaultValue={p?.sku} disabled={!!p} hint={p ? undefined : t("adminContent.product.fSkuHint")} />
        <Select label={t("adminContent.product.fCategory")} name="categoryId" required options={cats.map((c) => [c.id, c.name] as [string, string])} defaultValue={p?.categoryId} />
        <Field label={t("adminContent.product.fBrand")} name="brand" required defaultValue={p?.brand ?? "PARMSUKH"} />
        <Field label={t("adminContent.product.fManufacturer")} name="manufacturer" required defaultValue={p?.manufacturer} />
        {!equipment && <Select label={t("adminContent.product.fSystem")} name="system" required options={SYSTEMS.map((s) => [s, t.label("adminContent.product.systemOpt", s, s)] as [string, string])} defaultValue={p?.system} />}
        <Field label={t("adminContent.product.fPackSize")} name="packSize" required defaultValue={p?.packSize} />
        <Field label={t("adminContent.product.fMrp")} name="mrp" type="number" required defaultValue={p?.mrp} />
        <Field label={t("adminContent.product.fPrice")} name="price" type="number" required defaultValue={p?.price} />
        <Field label={t("adminContent.product.fGst")} name="gstPercent" type="number" defaultValue={p?.gstPercent ?? (equipment ? 12 : 12)} />
        <Field label={t("adminContent.product.fOrigin")} name="countryOfOrigin" defaultValue={p?.countryOfOrigin} />
        <Select label={t("adminContent.product.fSuitable")} name="ageSuitability" required options={opts(t, "labels.ageSuitability", AGE_SUITABILITY)} defaultValue={p?.ageSuitability ?? "ALL"} />
        <Field label={t("adminContent.product.fRegulatory")} name="regulatoryInfo" defaultValue={p?.regulatoryInfo} className="md:col-span-3" hint={t("adminContent.product.fRegulatoryHint")} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Area label={t("adminContent.product.fDescription")} name="description" defaultValue={p?.description} />
        <Area label={t("adminContent.product.fClaims")} name="permittedClaims" defaultValue={p?.permittedClaims} placeholder={t("adminContent.product.fClaimsPlaceholder")} />
        {!equipment && <Area label={t("adminContent.product.fIngredients")} name="ingredients" defaultValue={p?.ingredients} />}
        <Area label={equipment ? t("adminContent.product.fInstructions") : t("adminContent.product.fUsage")} name="usage" defaultValue={p?.usage} />
        <Area label={t("adminContent.product.fWarnings")} name="warnings" defaultValue={p?.warnings} />
      </div>
      {equipment && (
        <fieldset className="grid gap-4 rounded-lg border border-ivory-200 p-4 md:grid-cols-3">
          <legend className="px-1 text-sm font-medium">{t("adminContent.product.fSpecs")}</legend>
          <Field label={t("adminContent.product.fWeight")} name="weightCapacityKg" type="number" min={1} defaultValue={p?.weightCapacityKg} hint={t("adminContent.product.fWeightHint")} />
          <Field label={t("adminContent.product.fHeightFrom")} name="heightMinCm" type="number" min={1} defaultValue={p?.heightMinCm} />
          <Field label={t("adminContent.product.fHeightTo")} name="heightMaxCm" type="number" min={1} defaultValue={p?.heightMaxCm} />
          <Select label={t("adminContent.product.fSupport")} name="supportLevel" options={opts(t, "labels.supportLevel", SUPPORT_LEVELS)} defaultValue={p?.supportLevel} />
          <Select label={t("adminContent.product.fHandle")} name="handleType" options={opts(t, "labels.handleType", HANDLE_TYPES)} defaultValue={p?.handleType} />
          <Field label={t("adminContent.product.fProductWeight")} name="productWeightKg" type="number" step="0.01" min={0} defaultValue={p?.productWeightKg} />
          <Field label={t("adminContent.product.fDimensions")} name="dimensions" defaultValue={p?.dimensions} />
          <Field label={t("adminContent.product.fMaterial")} name="material" defaultValue={p?.material} />
          <Field label={t("adminContent.product.fWarranty")} name="warranty" defaultValue={p?.warranty} />
          <Area label={t("adminContent.product.fIntendedUse")} name="intendedUse" defaultValue={p?.intendedUse} className="md:col-span-2" />
          <Area label={t("adminContent.product.fAssembly")} name="assembly" defaultValue={p?.assembly} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="foldable" defaultChecked={p?.foldable} /> {t("adminContent.product.fFolding")}</label>
        </fieldset>
      )}
      <div className="flex flex-wrap gap-5 text-sm">
        <label className="flex items-center gap-1"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> {t("adminContent.product.fActive")}</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="restricted" defaultChecked={p?.restricted} /> {t("adminContent.product.fRestricted")}</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="returnEligible" defaultChecked={p?.returnEligible ?? true} /> {t("adminContent.product.fReturn")}</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="ownBrand" defaultChecked={p?.ownBrand} /> {t("adminContent.product.fOwnBrand")}</label>
        {p?.requiresPrescription
          ? <><input type="hidden" name="requiresPrescription" value="on" /><span className="font-medium text-red-800">{t("adminContent.product.rxPermanent")}</span></>
          : <label className="flex items-center gap-1 text-red-800"><input type="checkbox" name="requiresPrescription" /> {t("adminContent.product.fRx")}</label>}
      </div>
      <p className="text-xs text-charcoal-500">{t("adminContent.product.complianceNote")}</p>
    </ActionForm>
  );
}
