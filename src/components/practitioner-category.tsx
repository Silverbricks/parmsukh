"use client";
import { useState } from "react";

/**
 * Category, its approaches and the specialisations shown for it (Manage Practitioners SRS §1C: only the specialisations
 * relevant to the chosen category). Labels arrive translated from the server.
 */
export function CategorySpecialties({ category: c0, categoryOther, specialties, chosen, systemsChosen, labels }: {
  category: string; categoryOther: string; chosen: string[]; systemsChosen: string[];
  specialties: Record<string, string[] | "ALL">;
  labels: { category: string; select: string; other: string; specialties: string; approaches: string; categories: Record<string, string>; specialty: Record<string, string>; systems: Record<string, string>; systemsFor: Record<string, string[]> };
}) {
  const [category, setCategory] = useState(c0);
  const list = Object.entries(specialties).filter(([, cats]) => cats === "ALL" || (category && cats.includes(category))).map(([k]) => k);
  const systems = category ? labels.systemsFor[category] ?? [] : [];
  return (
    <div className="space-y-4 md:col-span-3" data-testid="category-specialties">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block">
          <span className="label">{labels.category}<span className="text-red-600"> *</span></span>
          <select name="category" className="input" required value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{labels.select}</option>
            {Object.entries(labels.categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        {category === "OTHER" && <label className="block"><span className="label">{labels.other}</span><input className="input" name="categoryOther" maxLength={80} defaultValue={categoryOther} required /></label>}
      </div>
      {systems.length > 0 && (
        <fieldset>
          <legend className="label">{labels.approaches}</legend>
          <div className="flex flex-wrap gap-5 text-sm">
            {systems.map((k) => <label key={k} className="flex items-center gap-1"><input type="checkbox" name="systems" value={k} defaultChecked={systemsChosen.includes(k) || systems.length === 1} /> {labels.systems[k] ?? k}</label>)}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="label">{labels.specialties}</legend>
        <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {list.map((k) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name="specialties" value={k} defaultChecked={chosen.includes(k)} /> {labels.specialty[k] ?? k}</label>)}
        </div>
      </fieldset>
    </div>
  );
}
