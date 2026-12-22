import type { T } from "@/i18n/format";
import { effectiveStatus, type FeatureState, type ModuleDef } from "@/lib/modules";

/** A module's status as admins see it: core, needs credentials, not built yet, or its feature status. */
export function statusText(t: T, m: ModuleDef, s: FeatureState) {
  if (m.planned) return t("adminCms.features.planned");
  if (m.core) return t("adminCms.features.core");
  if (m.requires) return t("adminCms.features.requires", { what: t(`adminCms.features.requiresWhat.${m.key}`) });
  return t(`adminCms.features.status_.${effectiveStatus(m, s)}`);
}
