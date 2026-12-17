import "server-only";
import type { StoryConsent } from "@prisma/client";
import { openJson } from "./stories";
import { getTFor } from "@/i18n/server";

const ANSWERS = ["condition", "treatment", "outcomes", "website", "articles", "social", "marketing", "photos", "videos", "documents"] as const;

/** Plain-text consent receipt (no health details): reference, version, answers, method, dates, status, withdrawal. */
export async function consentReceipt(c: StoryConsent) {
  const signer = openJson<{ name?: string; onBehalfName?: string; relationship?: string; locale?: string }>(c.sealedSigner);
  const t = await getTFor(signer?.locale);
  const yn = (b: boolean) => (b ? t("stories.consent.yes") : t("stories.consent.no"));
  const lines = [
    `PARMSUKH – ${t("stories.consent.title")}`,
    "",
    `${t("stories.consent.ref")}: ${c.ref}`,
    t("stories.consent.version", { version: c.formVersion }),
    `${t("stories.consent.signedOn")}: ${c.createdAt.toISOString()}`,
    `${t("stories.consent.method")}: ${t(`stories.consent.m.${c.method}`)}`,
    `${t("stories.consent.status")}: ${t(`stories.consent.st.${c.status}`)}`,
    ...(signer?.name ? [`${t("stories.submit.name")}: ${signer.name}`] : []),
    ...(c.onBehalf !== "SELF" ? [`${t("stories.consent.onBehalf")}: ${t(`stories.consent.behalf.${c.onBehalf}`)} – ${signer?.onBehalfName ?? ""} (${signer?.relationship ?? ""})`] : []),
    "",
    ...ANSWERS.map((k) => `${t(`stories.consent.q.${k}`)} ${yn(c[k])}`),
    `${t("stories.consent.attribution")} ${t(`stories.consent.attr.${c.attribution}`)}`,
    `${t("stories.consent.expiry")} ${c.expiresAt ? c.expiresAt.toISOString().slice(0, 10) : t("stories.consent.exp.NONE")}`,
    "",
    t("stories.consent.refusal"),
    t("stories.consent.withdrawInfo"),
    ...(c.withdrawnAt ? ["", `${t("stories.consent.st.WITHDRAWN")}: ${c.withdrawnAt.toISOString()}`] : []),
  ];
  return lines.join("\r\n") + "\r\n";
}
