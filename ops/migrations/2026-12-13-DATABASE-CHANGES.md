# Database changes: release prepared 13 Dec 2026 (live 722bd3a → this release)

For the person deploying the release. Every change adds something: no table, column or row is removed or renamed.
The schema is applied the usual way, by `prisma db push` when the container starts (`docker-entrypoint.sh`). Prisma
refuses any change that would lose data.

## Rehearsal on a copy of the live database (13 Dec 2026, 03:55 and again at 04:00 UTC with the final schema)

`ops/migrations/2026-12-13-rehearse-upgrade.sh` was run on the server against a throwaway copy of the live database. It
used the running image's own Prisma CLI, which is unchanged since 722bd3a. The live database, volume and container were
not touched. The copy was deleted afterwards and only counts were printed.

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
table and renames the new one. This happens to `Doctor`, `Patient`, `LibraryEntry`, `HealthCondition` and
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

## Rollback

The release only adds. The previous code (722bd3a) ignores the new tables and columns, so going back to 722bd3a needs
**no database restore**:

```sh
cd /opt/parmsukh && git checkout 722bd3a && docker compose -f docker-compose.vps.yml up -d --build
```

Content approved but not yet published (`APPROVED`), or with changes requested (`CHANGES_REQUESTED`), does not appear in
722bd3a's admin filters, but it is not lost. Restore the pre-deploy backup only if data itself was damaged (see
`ops/backup/RECOVERY.md`).
