import { ActionForm } from "./action-form";
import { Area, Field, Select } from "./ui";
import { saveProduct } from "@/app/actions/admin";
import { AGE_SUITABILITY, HANDLE_TYPES, SUPPORT_LEVELS } from "@/lib/catalog";

type P = {
  id: string; sku: string; name: string; brand: string; manufacturer: string; categoryId: string; system: string; description: string; ingredients: string;
  packSize: string; mrp: number; price: number; gstPercent: number; usage: string; warnings: string; regulatoryInfo: string;
  requiresPrescription: boolean; restricted: boolean; returnEligible: boolean; active: boolean; ownBrand: boolean;
  kind: string; permittedClaims: string; ageSuitability: string; countryOfOrigin: string;
  heightMinCm: number | null; heightMaxCm: number | null; weightCapacityKg: number | null; productWeightKg: number | null;
  dimensions: string; material: string; foldable: boolean; handleType: string; supportLevel: string; intendedUse: string; warranty: string; assembly: string;
};

export function ProductForm({ p, categories, kind }: { p?: P; categories: { id: string; name: string; kind: string }[]; kind?: "NATURAL" | "EQUIPMENT" }) {
  const k = (p?.kind ?? kind ?? "NATURAL") as "NATURAL" | "EQUIPMENT";
  const equipment = k === "EQUIPMENT";
  const cats = categories.filter((c) => c.kind === k);
  return (
    <ActionForm action={saveProduct} submit={p ? "Save product" : "Create draft"}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="kind" value={k} />
      <p className="text-sm text-charcoal-500">{equipment ? "Equipment store" : "Natural products store"}. New products start as drafts and go on sale only after review and approval.</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Product name" name="name" required defaultValue={p?.name} />
        <Field label="SKU" name="sku" defaultValue={p?.sku} disabled={!!p} hint={p ? undefined : "Leave blank to auto-generate"} />
        <Select label="Category" name="categoryId" required options={cats.map((c) => [c.id, c.name] as [string, string])} defaultValue={p?.categoryId} />
        <Field label="Brand" name="brand" required defaultValue={p?.brand ?? "PARMSUKH"} />
        <Field label="Manufacturer" name="manufacturer" required defaultValue={p?.manufacturer} />
        {!equipment && <Select label="System" name="system" required options={["AYURVEDA", "HOMOEOPATHY", "HERBAL", "WELLNESS", "OTHER"]} defaultValue={p?.system} />}
        <Field label="Pack size / model" name="packSize" required defaultValue={p?.packSize} />
        <Field label="MRP (₹)" name="mrp" type="number" required defaultValue={p?.mrp} />
        <Field label="Selling price (₹)" name="price" type="number" required defaultValue={p?.price} />
        <Field label="GST %" name="gstPercent" type="number" defaultValue={p?.gstPercent ?? (equipment ? 12 : 12)} />
        <Field label="Country of origin" name="countryOfOrigin" defaultValue={p?.countryOfOrigin} />
        <Select label="Suitable for" name="ageSuitability" required options={Object.entries(AGE_SUITABILITY) as [string, string][]} defaultValue={p?.ageSuitability ?? "ALL"} />
        <Field label="Regulatory classification / licence / registration (India)" name="regulatoryInfo" defaultValue={p?.regulatoryInfo} className="md:col-span-3" hint="For example the AYUSH manufacturing licence number, or why the equipment needs no registration." />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Area label="Description" name="description" defaultValue={p?.description} />
        <Area label="Permitted claims (shown as “What it is for”)" name="permittedClaims" defaultValue={p?.permittedClaims} placeholder="Only claims allowed for this product. No cure, guarantee or “no side effects” claims." />
        {!equipment && <Area label="Ingredients" name="ingredients" defaultValue={p?.ingredients} />}
        <Area label={equipment ? "Instructions" : "Usage information"} name="usage" defaultValue={p?.usage} />
        <Area label="Warnings & precautions" name="warnings" defaultValue={p?.warnings} />
      </div>
      {equipment && (
        <fieldset className="grid gap-4 rounded-lg border border-ivory-200 p-4 md:grid-cols-3">
          <legend className="px-1 text-sm font-medium">Equipment specifications</legend>
          <Field label="Maximum user weight (kg)" name="weightCapacityKg" type="number" min={1} defaultValue={p?.weightCapacityKg} hint="Required for walking sticks, frames and crutches." />
          <Field label="Height from (cm)" name="heightMinCm" type="number" min={1} defaultValue={p?.heightMinCm} />
          <Field label="Height to (cm)" name="heightMaxCm" type="number" min={1} defaultValue={p?.heightMaxCm} />
          <Select label="Support level" name="supportLevel" options={Object.entries(SUPPORT_LEVELS) as [string, string][]} defaultValue={p?.supportLevel} />
          <Select label="Handle type" name="handleType" options={Object.entries(HANDLE_TYPES) as [string, string][]} defaultValue={p?.handleType} />
          <Field label="Product weight (kg)" name="productWeightKg" type="number" step="0.01" min={0} defaultValue={p?.productWeightKg} />
          <Field label="Dimensions" name="dimensions" defaultValue={p?.dimensions} />
          <Field label="Material" name="material" defaultValue={p?.material} />
          <Field label="Warranty" name="warranty" defaultValue={p?.warranty} />
          <Area label="Intended use and who it suits" name="intendedUse" defaultValue={p?.intendedUse} className="md:col-span-2" />
          <Area label="Delivery and assembly" name="assembly" defaultValue={p?.assembly} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="foldable" defaultChecked={p?.foldable} /> Folding</label>
        </fieldset>
      )}
      <div className="flex flex-wrap gap-5 text-sm">
        <label className="flex items-center gap-1"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Visible in store once published</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="restricted" defaultChecked={p?.restricted} /> Registered customers only (no guest checkout)</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="returnEligible" defaultChecked={p?.returnEligible ?? true} /> Return eligible</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="ownBrand" defaultChecked={p?.ownBrand} /> PARMSUKH own brand</label>
        {p?.requiresPrescription
          ? <><input type="hidden" name="requiresPrescription" value="on" /><span className="font-medium text-red-800">Prescription-only: permanently blocked from sale (kept for records)</span></>
          : <label className="flex items-center gap-1 text-red-800"><input type="checkbox" name="requiresPrescription" /> This product needs a prescription (it then cannot be listed or sold)</label>}
      </div>
      <p className="text-xs text-charcoal-500">Claims and advertising must comply with the Drugs & Magic Remedies (Objectionable Advertisements) Act and AYUSH rules. Cure, guarantee and “no side effects” wording is blocked automatically.</p>
    </ActionForm>
  );
}
