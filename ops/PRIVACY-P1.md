# Privacy release P1: patient stories, Privacy Centre and incidents (17 Dec 2026)

This document covers Phase 16 and its addendum, as set out in the Master Development Command of 17 Dec 2026.
It describes what the system enforces, how staff operate it, and what the owner and lawyers must still approve.
Nothing in this file is legal advice or a claim of compliance.

## Public switch: off until the owner approves

- Admin › Patient stories › Dashboard › *Public Health Stories section*. Only the Super Admin can change it.
- Turning it on requires two things:
  - the box confirming the owner approved the legal wording in writing;
  - an approval reference (who approved which wording, and when).
- The setting `stories.public` stays off after deployment. Deploying never switches it on.
- While the switch is off:
  - `/health-stories`, `/health-stories/[slug]`, `/health-stories/submit` and `/health-stories/privacy` return 404;
  - the footer link is hidden;
  - the sitemap lists no stories.
- `/health-stories/consent` (receipt and withdrawal by emailed link) **always works**, so a withdrawal can never be blocked.

## Classifications: permanent and visible on every story

| Classification | Public label | Mandatory steps |
|---|---|---|
| GENUINE_REAL_NAME | Genuine patient story | consent check → privacy → clinical → editorial → final |
| GENUINE_ANONYMOUS | Genuine patient story – anonymous | consent check → privacy → clinical → editorial → final |
| GENUINE_FICTIONAL_NAME | Genuine patient story – name and place changed | consent check → identity-risk (privacy) → clinical → editorial → final |
| RECONSTRUCTED | Reconstructed educational case | clinical verification → editorial → final |
| ILLUSTRATIVE | Illustrative example – fictional | editorial → final |

A genuine story can only be created from the patient's submission or consent reference. Its classification comes from the patient's own naming choice on the consent form. A fictional or reconstructed story can never carry a genuine label.

## Enforced on the server (src/lib/stories.ts)

**Reviews and permissions**
- Each step needs its own permission:
  - consent check: `stories:source`
  - privacy review: `stories:privacy`
  - clinical review: `stories:clinical`
  - editorial review and final approval: `stories:publish`
- Nobody approves their own story, whether they wrote it or submitted it.
- Privacy and clinical approval must come from two different people.
- Only drafts can be edited, so approved text cannot change behind a reviewer's back.

**Before publishing, and again on every public read, the system checks:**
- the consent is active, not expired or withdrawn;
- the identity is verified;
- a representative's authority was checked;
- the refusal statement was confirmed;
- the naming choice matches the classification;
- each channel (website, articles, social, marketing) has its own permission;
- each kind of media (photo, video, document) has its own permission;
- media metadata was checked;
- the identity-risk checklist is complete;
- the fictional name and place are unlike the real ones;
- an anonymous story shows no name;
- the clinical source is recorded.

**Live copy and media**
- The public copy is a frozen snapshot taken at approval. A correction keeps the approved version live until the correction itself passes every step.
- Media is served only for a live story, only for files approved with it, and only while the consent still covers that kind of media.
- Media responses are `no-store`.

**Withdrawal or expiry**
1. The story is hidden on the very next request.
2. Status becomes WITHDRAWN.
3. The media is marked removed.
4. The event and the reason are recorded.
5. An audit entry is written and administrators are alerted.
6. The sitemap drops the story at once, because it is built per request.

An hourly job (`enforceStoryConsents`) expires lapsed consents, takes down anything that fails, and publishes scheduled stories after re-checking every rule.

## Removal process for copies outside parmsukh.com (staff runbook)

When a story is withdrawn, expires or is removed on request, the website copy goes at once. For anything shared elsewhere:

1. Open the story's history (Admin › Patient stories › the story). Note the channels it was approved for (social, marketing, articles).
2. Delete or archive every PARMSUKH-controlled copy within 2 working days:
   - social posts;
   - newsletter archives;
   - downloadable materials;
   - videos;
   - printed stock (stop distribution).
3. Ask third parties known to have republished it (partners, press) in writing to remove it. Record each request and reply in the related privacy case.
4. Do not promise the patient complete recall. Copies made by others may remain. The consent form says so.
5. Close the privacy case with a note listing what was removed and what could not be.

The withdrawn consent, the story's history and the audit log are kept as records. They are never deleted.

## Privacy Centre and Incident Centre

**Privacy Centre cases (`/privacy#request`)**
- Kinds: questions, complaints, confidential enquiries, access, correction, deletion, export, consent withdrawal, incident reports, and story correction, removal or withdrawal.
- Each case gets a PRV reference. Contents and attachments are encrypted.
- The customer follows the case by a signed link, or from Account › Privacy.
- Emails carry only the reference and the link.
- Staff notes are append-only, and every opening is audited.
- Access is limited to the Privacy Officer and the Super Admin (`privacy:cases`). Marketing, SEO, writers and store staff have no access.

**Incident Centre (`privacy:incidents`)**
- Each incident records its category, severity and discovery date.
- The Notifiable Data Breaches assessment is due 30 days after discovery.
- Append-only entries cover containment, investigation, assessment and notification.
- A "likely serious harm" assessment forces the decision to notify.
- Closure needs a recorded decision. When the decision is to notify, it also needs the dates the OAIC and the individuals were notified.
- Closure is approved by a second person.

## Owner and legal review before switching stories on

The owner must approve each of the following in writing, after review by an Australian privacy lawyer covering:
- the Privacy Act 1988 and the APPs;
- the Health Records Act 2001 (Vic) and the HPPs;
- TGA advertising rules on testimonials.

1. The story consent form wording (locales `stories.consent.*`, version 2026-12-17), in English, Hindi and Punjabi.
2. The statement "Our Patient Stories – Real Experiences, Protected Privacy" (`stories.statement.*`).
3. The Privacy & Confidentiality Promise (`privacy.promise.*`). It appears on registration, the dashboard, enquiries, contact, story submission, the Privacy Centre and the footer.
4. Privacy Policy changes to describe:
   - story submissions and consents;
   - Privacy Centre cases and the incident process;
   - retention of consent records after withdrawal.
5. Terms changes, if the lawyer advises any.
6. Whether testimonials about therapeutic goods or health services may be published at all under the TGA Advertising Code and the Health Practitioner Regulation National Law (s 133). This review may restrict which stories, channels or products can be mentioned.
7. The consent record retention period (Vic HRA HPP 4, and record-keeping obligations).
8. The Hindi and Punjabi translations. They have not been reviewed by native speakers.

Until then the section stays hidden, and no story is published on any channel.

## Not built in P1 (stated plainly)

- No social-media or marketing integration. The SOCIAL and MARKETING channels are consent flags only. Staff post manually, following the runbook.
- The e-signature is a typed name plus the email-link confirmation. It is not a third-party signing service.
- Identity verification is a staff record (method, who, when), not an automated identity check.
