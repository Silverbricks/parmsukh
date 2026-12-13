# Database changes: release prepared 13 Dec 2026 (live 722bd3a → this release)

For the person deploying the release. Every change adds something: no table, column or row is removed or renamed.
The schema is applied the usual way, by `prisma db push` when the container starts (`docker-entrypoint.sh`). Prisma
refuses any change that would lose data.

## Rehearsal on a copy of the live database (13 Dec 2026, 03:55 and again at 04:00 UTC with the final schema)

`ops/migrations/2026-12-13-rehearse-upgrade.sh` was run on the server against a throwaway copy of the live database. It
used the running image's own Prisma CLI, which is unchanged since 722bd3a. The live database, volume and container were
not touched. The copy was deleted afterwards and only counts were printed.

Repeated at 05:20 UTC with the release-readiness schema (authenticator columns included), as the dry run of
`ops/deploy/deploy-release.sh`: same result.

| Check | Result |
|---|---|
| Tables before → after | 57 → 69 (12 new, all empty) |
| Rows before → after | 1,028 → 1,028; every existing table has the same count |
| `prisma db push` | "Your database is now in sync with your Prisma schema", without `--accept-data-loss` |
| SQLite `integrity_check` | ok |

**Run the rehearsal again just before deploying.** The live data changes every day, and the release's schema must be the one
that is rehearsed:

```sh
scp ops/migrations/2026-12-13-rehearse-upgrade.sh prisma/schema.prisma root@<server>:/root/parmsukh-release-check/
ssh root@<server> 'sh /root/parmsukh-release-check/2026-12-13-rehearse-upgrade.sh /root/parmsukh-release-check/schema.prisma; rm -rf /root/parmsukh-release-check'
```

Exit code 0 and "OK: upgrade is additive" mean it is safe to apply. Anything else means do not deploy.

## How SQLite applies it

On SQLite, Prisma adds some columns by rebuilding the table: it creates the new table, copies every row, drops the old
table and renames the new one. This happens to `User`, `Doctor`, `Patient`, `LibraryEntry`, `HealthCondition` and
`PractitionerDocument`, all inside one transaction. Data is kept, as the rehearsal shows. It is also why a verified backup
is mandatory before deploying.

## New tables (12)

| Table | Module | Notes |
|---|---|---|
| `PractitionerInvite` | Manage Practitioners | Single-use, hashed invitation and reset links |
| `PatientRecordChange` | Patient Registry | History of edits to patient details |
| `PatientCareAssignment` | Clinical Management | Which practitioner cares for which patient |
| `CaseStudy`, `CaseEntry` | Case studies | Encrypted clinical text |
| `CareConsultation` | Consultations | Encrypted notes |
| `CarePrescription` | Recommendations / prescriptions | Versioned; encrypted body |
| `TreatmentPlan` | Treatment plans | Versioned; encrypted body, change reason and status reason |
| `CareFollowUp` | Follow-ups | Encrypted purpose and outcome |
| `CareDocument` | Patient documents | Encrypted files and titles |
| `ClinicalAccessGrant` | Break-glass access | Time-limited, with an encrypted reason |
| `ConditionGroup` | Condition libraries | Groups within a category. The 24 approved groups are added automatically the first time the table is read |

## New columns on existing tables (all with defaults or nullable)

| Table | Columns |
|---|---|
| `User` | Authenticator sign-in for staff: `totpSecretEnc`, `totpPendingEnc`, `totpEnabledAt`, `totpRecovery` (nullable), `totpLastStep` (default 0) |
| `Doctor` | Practitioner profile (`practitionerNo`, `firstName`, `middleName`, `lastName`, `displayName`, `gender`, `dob`, `category`, `categoryOther`, `professionalStatus`, `specialtyCodes`, `specialtyCustom`, `experienceMonths`, `registrationExpiry`, `expiryAlertedAt`, `previousWorkplace`, `onlineFee`, `officialEmail`, `alternateMobile`, `whatsapp`, `homeAddressEnc`, `username`, `clinicalPermissions`), plus `verificationEscalated` |
| `PractitionerDocument` | `status`, `reviewNote`, `reviewedById`, `reviewedAt`, `expiresAt` |
| `Patient` | `title`, `middleName`, `gender`, `registrationMethod`, `concernsEnc`, `originalEnc`, `consentAt`, `termsVersion`, `privacyVersion`, `identityCheckedAt`, `identityCheckedById`, `identityMethod` |
| `Consent` | `version` |
| `LibraryEntry` | `partsUsed`, `preparation`, `contraindications`, `interactions` |
| `HealthCondition` | `subgroup`, `riskFactors`, `diagnosis`, `conventionalCare`, `prevention`, `faqs`, `homoeopathyInfo`, `ayurvedaInfo`, `herbalInfo` |
| `TreatmentPlan` (new table) | `statusReasonEnc`, `statusChangedAt` |

New unique indexes are on columns that are empty for existing rows (`Doctor.practitionerNo`, `Doctor.username`).
SQLite allows many empty values under a unique index, so existing rows cannot clash.

## New status values (text columns; no schema change)

- Library entries and condition pages: `CHANGES_REQUESTED`, `APPROVED`. Existing `DRAFT`, `IN_REVIEW`, `PUBLISHED`,
  `PAUSED` and `WITHDRAWN` rows keep their meaning.
- Knowledge articles, FAQs and anatomy pages: `CHANGES_REQUESTED`, `APPROVED`.
- Practitioner documents: `MORE_INFO`.
- Treatment plans: `PAUSED`, `COMPLETED`, `DISCONTINUED`. `ENDED` stays readable for older plans.
- Clinic settings: a new key `security_alert_email` (a row in `ClinicSetting`, set from the admin area).

Every new column is either optional or has a default (checked with `prisma migrate diff` against 722bd3a's schema), so
the previous version can still read and write every table.

## Rollback

**Rehearsed on 13 Dec 2026** with `ops/migrations/2026-12-13-rehearse-rollback.sh` on a throwaway copy of the live
database (upgrade, then one row written to a new table and one new column set, standing for data entered after the
release):

| Step | Result |
|---|---|
| Previous image's normal start-up (`prisma db push` with 722bd3a's schema) | **Refused**: "You are about to drop the `ConditionGroup` table, which is not empty" and "drop the column `totpLastStep` … non-null values". Nothing changed, but the container would not start |
| Previous application started without that step | Every page tried answered 200 (`/api/health`, `/`, `/conditions`, `/practitioners`, `/knowledge`, `/staff-login`); 0 database errors in its log |
| Integrity check of the copy afterwards | ok |

So **do not** roll back with `git checkout 722bd3a && docker compose … up -d --build`: the rebuilt old container stops at
its schema step. Roll back with the image tagged by `ops/deploy/deploy-release.sh` and the override that skips that step
(see `ops/DEPLOYMENT-READINESS.md` §6):

```sh
docker compose -f docker-compose.vps.yml -f <path>/rollback-722bd3a.yml up -d --no-build
```

This keeps every row entered after the release; the old version simply does not use the new tables and columns, and the
release finds them again when it is re-deployed. Content approved but not yet published (`APPROVED`), or with changes
requested (`CHANGES_REQUESTED`), does not appear in 722bd3a's admin filters, but it is not lost. Restore the pre-deploy
backup only if data itself was damaged (`ops/backup/RECOVERY.md`); that loses anything entered after the backup.
