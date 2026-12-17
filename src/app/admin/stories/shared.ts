import type { Permission } from "@/lib/rbac";

export const STORY_PERMS: Permission[] = ["stories:edit", "stories:source", "stories:privacy", "stories:clinical", "stories:publish"];
export const CLASS_LABEL: Record<string, string> = {
  GENUINE_REAL_NAME: "Genuine – real name", GENUINE_ANONYMOUS: "Genuine – anonymous", GENUINE_FICTIONAL_NAME: "Genuine – fictional name and place",
  RECONSTRUCTED: "Reconstructed educational case", ILLUSTRATIVE: "Illustrative – fictional",
};
export const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft", CONSENT_CHECK: "Consent verification", PRIVACY_REVIEW: "Privacy review", CLINICAL_REVIEW: "Clinical review", EDITORIAL_REVIEW: "Editorial review",
  FINAL_APPROVAL: "Final approval", APPROVED: "Approved", SCHEDULED: "Scheduled", PUBLISHED: "Published", WITHDRAWN: "Withdrawn / taken down", REJECTED: "Rejected", ARCHIVED: "Archived",
};
