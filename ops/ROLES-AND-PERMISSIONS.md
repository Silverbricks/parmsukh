# PARMSUKH: roles and permissions

This is the matrix the server enforces, generated from `src/lib/rbac.ts` (13 Dec 2026, release readiness). Every admin page and server
action checks these permissions on the server. Hiding a button is never the only control. If this table and the code
ever differ, the code is what runs: regenerate the table.

The matrix shows the **built-in defaults**. Since 18 Dec 2026 the Super Admin can change them in **Admin › Roles & permissions**
(see "Roles editor" below), so a live role can differ from this table; the editor and each role's history show what is in force.

## Matrix

Regenerated 2026-12-23 with `npx tsx ops/roles-matrix.mts`.

| Permission | Super Admin | Clinic Admin | Practitioner | Receptionist | Store Manager | Order Manager | Clinical / Content Reviewer | Enquiry Coordinator | Patient | Platform Admin | Verification Team | Content Writer | Content Administrator | SEO Manager | Privacy Officer | Customer Support | Marketing Team |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `admin:access` | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `doctors:manage` | ✓ | ✓ |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `staff:manage` 🔒 | ✓ | ✓ |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `clinic:manage` 🔒 | ✓ | ✓ |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `products:manage` | ✓ | ✓ |  |  | ✓ |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `orders:manage` | ✓ | ✓ |  |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |
| `appointments:manage` | ✓ | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `patients:read` 🔒 | ✓ | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |
| `patients:create` 🔒 | ✓ | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `patients:manage` 🔒 | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `reports:view` | ✓ | ✓ |  |  |  |  |  |  |  | ✓ |  |  | ✓ | ✓ |  |  |  |
| `audit:view` 🔒 | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  |  | ✓ |  |  |
| `products:approve` | ✓ | ✓ |  |  |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |
| `content:edit` | ✓ | ✓ |  |  |  |  | ✓ |  |  | ✓ |  | ✓ | ✓ |  |  |  |  |
| `content:review` 🔒 | ✓ | ✓ |  |  |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |
| `countries:manage` 🔒 | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `translations:edit` | ✓ | ✓ |  |  |  |  | ✓ |  |  | ✓ |  |  | ✓ |  |  |  |  |
| `languages:manage` | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `private:manage` 🔒 | ✓ |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |  |  |
| `private:identity` 🔒 | ✓ |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |  |  |
| `urls:manage` | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  | ✓ |  |  |  |
| `notifications:manage` | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `practitioners:verify` | ✓ | ✓ |  |  |  |  |  |  |  | ✓ | ✓ |  |  |  |  |  |  |
| `audit:export` 🔒 | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |
| `content:publish` | ✓ | ✓ |  |  |  |  | ✓ |  |  |  |  |  | ✓ |  |  |  |  |
| `site:manage` | ✓ | ✓ |  |  |  |  | ✓ |  |  | ✓ |  |  | ✓ |  |  |  |  |
| `seo:manage` | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  |  | ✓ |  |  |  |
| `content:editAll` | ✓ | ✓ |  |  |  |  | ✓ |  |  | ✓ |  |  | ✓ |  |  |  |  |
| `stories:edit` | ✓ | ✓ |  |  |  |  | ✓ |  |  |  |  |  | ✓ |  |  |  |  |
| `stories:source` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |  |
| `stories:privacy` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |  |
| `stories:clinical` 🔒 | ✓ | ✓ |  |  |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |
| `stories:publish` | ✓ |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |  |  |  |
| `privacy:cases` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |  |
| `privacy:incidents` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |  |
| `comms:send` | ✓ | ✓ |  | ✓ |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |
| `marketing:manage` | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| `marketing:approve` | ✓ | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `media:manage` | ✓ | ✓ |  |  |  |  | ✓ |  |  | ✓ |  |  | ✓ |  |  |  | ✓ |
| `content:editorial` | ✓ | ✓ |  |  |  |  | ✓ |  |  |  |  |  | ✓ |  |  |  |  |
| `announcements:manage` | ✓ |  |  |  |  |  |  |  |  | ✓ |  |  | ✓ |  |  |  |  |
| `roles:manage` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `features:manage` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `formulas:approve` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `library:premium` | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `support:manage` 🔒 | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ✓ |  |
| `doctor:panel` 🔒 |  |  | ✓ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `patient:portal` 🔒 |  |  |  |  |  |  |  |  | ✓ |  |  |  |  |  |  |  |  |

## The two roles approved on 13 Dec 2026

**Platform Admin** administers the platform:
- Settings: countries, languages, URLs and redirects, announcements, clinic settings.
- Staff accounts and their roles (below its own level).
- Practitioners.
- The store catalogue.
- Content, as an editor.
- Reports and the audit log (search, filter and CSV export; every export is itself recorded).

Clinical governance limits:
- It cannot approve or publish clinical content (no `content:review`), so it cannot bypass clinical approval.
- It has no access to the patient registry or patient records, and no private enquiries.
- No role can erase audit records. The audit log is read-only in the application.
- It cannot create accounts with more rights than its own. For example, it cannot create a Content Reviewer or a
  Super Admin.

**Verification Team** handles practitioner verification only:
- Opens the practitioner queue, qualifications, documents and verification history.
- Marks documents as under review, verified, rejected, expired or **more evidence requested**. The practitioner is
  emailed what is needed; the email contains no clinical information.
- Decides an application: **approve**, **send back for changes** or **escalate to a senior admin**.
- An escalated application waits for someone with `doctors:manage`.
- It cannot suspend or reinstate, edit profiles, upload documents, manage accounts or set clinical permissions.
- It has no access to patients, clinical records, prescriptions, orders or finance.

There is no separate business or organisation onboarding in this release. Clinic settings are a single organisation, so
"business applications" have nothing to verify yet.

## Roles editor (owner decision 18 Dec 2026)

The owner chose a hybrid: "some permissions fixed, some editable per role, able to add more or fewer roles".

- **Who:** only the Super Admin (`roles:manage`, itself locked).
- **Locked permissions (🔒 in the matrix)** cannot be given or taken away in the editor, by any role, even by a changed form
  (the server refuses the whole save). They cover patient data, private enquiries, the Privacy Centre, story sources and
  reviews, clinical approval of content, the audit log, staff accounts, roles, countries and payment switches, clinic
  settings and the two portals. A built-in role keeps its locked permissions whatever is saved; a new role never has any.
- **Fixed roles:** Super Admin (always every permission), Practitioner and Patient cannot be edited, retired or deleted.
- **Built-in roles:** editable permissions and name can be changed; they can be retired (not offered for accounts, open
  invitations withdrawn) only when no active account holds them; never deleted.
- **New roles** (key `CUSTOM_…`): built from the editable permissions; always reach the admin area; 8-hour sessions.
  Deleted only when no account (active or switched off) holds them and nobody is invited to them; their history stays.
- **Effect:** live. The change applies on the next page or action of everyone in the role; every process reloads saved
  roles at least every 15 s (`ROLE_REFRESH_MS`).
- **Record:** every change is written to the audit log (`ROLE_CREATED`, `ROLE_UPDATED`, `ROLE_RETIRED`, `ROLE_RESTORED`,
  `ROLE_DELETED`, with permissions added and removed), to the role's own append-only history (`RoleChange`), and sent
  as a security alert.
- **Managing accounts:** a staff member can give someone a role only if they hold every permission of that role.

## Other rules enforced in code

- **Two people for clinical content.** The author of a page can never approve it.
- **Practitioner clinical functions.** These are set per practitioner within their category's limits. They apply only
  once the practitioner is verified and approved. Prescribing additionally needs a verified, unexpired registration.
- **Clinical records.** Only the treating practitioner can open them, with the patient's consent. Break-glass access is
  Super Admin only, needs a reason, is time-limited and is shown to the patient.
- **Patients' own records.** Patients can read their own records but never edit practitioner-authored instructions.
- **Staff sign-in.** Every staff account (every role except Patient) must use an authenticator app after the password;
  it is set up at the first sign-in (after an emailed code when email works) and cannot be switched off. Staff sessions
  last 8–10 hours depending on the role.
- **Account security actions.** Anyone with `staff:manage` can sign an account they manage (or their own) out on every
  device. Only a Super Admin can reset another person's authenticator app, with a reason, and never their own. Only a
  Super Admin can change where security alerts are sent. All of these are audited and alerted.
- **Audit export.** `audit:export` (Super Admin, Platform Admin) downloads the filtered audit log as CSV.
- **Notifications.** Reviewers are told when content is sent for review, and authors when a reviewer approves it or
  asks for changes (title and reviewer name only). Patients are told when their treatment plan changes (practitioner's
  name only, no clinical details).
