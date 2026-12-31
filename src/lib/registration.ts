import "server-only";

/**
 * Public self-registration (owner decision R-D6, 31 Dec 2026: close registration). Closed unless the server is started
 * with PUBLIC_REGISTRATION=open, so production is closed without any setting. While closed, nobody can create a patient
 * or practitioner account from the public pages: accounts come only from the owner or an administrator, or from an
 * individually issued, single-use, expiring, role-restricted invitation (AccountInvite for patients and staff,
 * PractitionerInvite for practitioners). Accepting an invitation, signing in and guest flows are not affected.
 * Reopening is an owner decision (public-launch lock, PBS-SRS-REMEDIATION-001 §9).
 */
export const publicRegistrationOpen = () => process.env.PUBLIC_REGISTRATION === "open";
