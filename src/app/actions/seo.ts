"use server";
// Growth Centre phase 2: SEO Centre (search engine verification codes and the broken-link check).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import { str } from "@/lib/format";
import { getLinkReport, getVerification, runLinkCheck } from "@/lib/seo";
import { SEO_VERIFICATION_KEY, linkCheckRunning, verificationCode, verificationOk } from "@/lib/seo-rules";
import type { FormState } from "./auth";

/**
 * Saves the Google Search Console and Bing Webmaster Tools codes. They only prove ownership of the site to those
 * services: no tracking script is added and no visitor data is sent anywhere.
 */
export async function saveVerification(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("seo:manage");
  const t = await getT();
  const google = verificationCode(str(fd, "google")); const bing = verificationCode(str(fd, "bing"));
  for (const [name, v] of [["Google", google], ["Bing", bing]] as const) if (v && !verificationOk(v)) return { error: t("growth.seo.err.code", { name }) };
  const before = await getVerification();
  const after = { google, bing };
  if (before.google === google && before.bing === bing) return { message: t("growth.seo.noChanges") };
  await db.clinicSetting.upsert({ where: { key: SEO_VERIFICATION_KEY }, update: { value: JSON.stringify(after) }, create: { key: SEO_VERIFICATION_KEY, value: JSON.stringify(after) } });
  await audit(s, "SEO_VERIFICATION_SAVED", "ClinicSetting", SEO_VERIFICATION_KEY, { before, after });
  revalidatePath("/", "layout");
  return { message: t("growth.seo.saved") };
}

/** Starts the broken-link check in the background; the page shows its progress and result. */
export async function startLinkCheck(_: FormState): Promise<FormState> {
  const s = await requirePermission("seo:manage");
  const t = await getT();
  if (linkCheckRunning(await getLinkReport(), Date.now())) return { error: t("growth.seo.err.running") };
  await audit(s, "SEO_LINK_CHECK_STARTED", "ClinicSetting", "seo.linkcheck");
  // Not awaited: it opens every public page, which takes a few minutes. Its result is stored when it finishes.
  void runLinkCheck(s.name);
  // Give it a moment to record that it is running, so the page shows the progress straight away.
  await new Promise((r) => setTimeout(r, 300));
  redirect("/admin/seo?done=started");
}
