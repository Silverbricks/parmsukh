"use server";
import { revalidatePath } from "next/cache";
import { createHash } from "crypto";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { isPolicySlug, savePolicyText } from "@/lib/policies";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/** Admin › Store policies: save (and publish or unpublish) the owner's policy wording. Audited with a fingerprint of the text. */
export async function savePolicy(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  const t = await getT();
  const slug = String(fd.get("slug") ?? "");
  if (!isPolicySlug(slug)) return { error: t("policies.admin.unknown") };
  const text = String(fd.get("text") ?? "");
  const published = fd.get("published") === "on";
  const r = await savePolicyText(slug, text, published, s.name);
  if (!r.ok) return { error: t(`policies.admin.err.${r.problem}`) };
  if (r.changed) {
    const sha = createHash("sha256").update(text.replace(/\r\n/g, "\n").trim()).digest("hex").slice(0, 16);
    await audit(s, published ? "POLICY_PUBLISHED" : "POLICY_SAVED", "Policy", slug, { length: text.trim().length, sha });
  }
  revalidatePath("/admin/policies");
  revalidatePath(`/policies/${slug}`);
  revalidatePath("/", "layout");
  return { message: t(published ? "policies.admin.savedPublished" : "policies.admin.savedDraft", { title: t(`policies.title.${slug}`) }) };
}
