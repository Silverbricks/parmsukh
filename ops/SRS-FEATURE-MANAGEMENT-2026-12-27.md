# PARMSUKH – Central Feature Management, Page Builder and Super Admin Control Centre

SRS, architecture audit and implementation plan · 27 December 2026 · status register kept at the end of this file

Sources:
- the owner's Phase 8/9 decisions and Page Builder requirements;
- the Central Feature Management & Super Admin Control Centre command;
- the Continuous Build, Test & Release command (all three 27 Dec 2026).

The architecture stays Next.js 15 + Prisma + one SQLite database. Prohibited, as before: a second database, NestJS, PostgreSQL or Neon, a second admin system, or a second CMS.

---

## 1. Audit: what already exists (roadmap item 1)

Production runs **97de074**. The admin area has 56 screens in 10 groups. The table below maps every requested area onto that code.

| # | Requested area | What exists today | Verdict |
|---|---|---|---|
| 2 | Central Feature Registry | **Feature Control Centre** (`/admin/cms`, `/admin/cms/features/[key]`).<br>- **Registry:** `src/lib/modules.ts`, a code registry of 30 modules with paths, admin screen, systems, `core`, `requires`, `planned` and `defaultStatus`.<br>- **Per-module state:** stored in ClinicSetting `feature.<key>`: status, audience, launch time, announcement, feedback, reason, who and when.<br>- **Statuses:** ACTIVE, INACTIVE, COMING_SOON, MAINTENANCE, UNAVAILABLE, ARCHIVED.<br>- **Enforcement:** server-side in the middleware, so every method and form of a closed module stops.<br>- **Changes:** Super Admin only (`features:manage`), with an email step-up and a required reason, audited. | **Upgrade.** The registry has no feature IDs, owner, description, icon, dependencies, or separate development / publication / technical-readiness states. |
| 3 | Feature & Platform Management screen | Per-module screen exists (status, audience, launch date, announcement). | **Upgrade:** add the fields in §3. |
| 4 | Module Management | Modules are code entries; nothing can be created from the admin. | **Upgrade (bounded).** The admin can register a module record. A module that needs new backend logic still needs development (owner's final acceptance criterion). |
| 5 | Page Builder | **Managed pages** (`/admin/cms/pages`):<br>- 4 fixed pages, text body with safe markup (`## `, `- `);<br>- Draft → In review → Approved → Published (now or scheduled) → Archived;<br>- the author never approves their own page; health pages need `content:review`;<br>- each language is approved on its own;<br>- every version is kept (ContentRevision) and can be restored; audited.<br><br>The builder core was started on 27 Dec, local and uncommitted: `src/lib/page-blocks.ts` (blocks: heading, text, image, button, notice), builder pages at `/pages/{address}`, `ManagedPage.slug` and `.health`. | **Upgrade, in progress.** Reuses the managed-page workflow, revisions and audit. |
| 6 | Page & Content Management | Knowledge engine for 10 systems (articles, categories, FAQs, workflow, translations), blog desk, health library, conditions, anatomy, media library, banners, announcements, homepage layout. | **Exists.** Integrate it into the registry and dashboard; don't rebuild it. |
| 7 | Menus & Navigation | Header mega-menu editor (`/admin/menus`): draft, preview, publish, history (10), rollback, extra links, link check. Footer text and social links in Site settings. | **Upgrade:** footer, member and mobile menus, and Coming Soon items. |
| 8 | Templates & Categories | Category management per knowledge system and blog. No page templates. | **New:** page templates and reusable block sets. |
| 9 | Publishing & Approval | Separate workflows per content type, one review queue (`/admin/approvals`), Reviews due, scheduling (`publishAt`). | **Upgrade:** unpublish for pages, and one "awaiting approval" view on the dashboard. |
| 10 | Roles & Permissions | 16 roles plus custom roles (`/admin/roles`); locked core with editable permissions (owner decision 18 Dec). | **Exists.** Map the requested roles (§6). Add `pages:manage` only if per-page delegation is approved (D7). |
| 11 | Clinical Review Centre | `content:review` gates clinical approval everywhere; Reviews due; review queue. | **Upgrade:** one centre listing every item awaiting clinical sign-off. |
| 12 | Health News | Live in code (97de074), module **Inactive**. Trusted-source rule, clinical review, categories. | **Exists.** Activation checklist in §8. |
| 13 | Health Stories (Patient Voice) | Full module: consent, review, takedown, its own page; switched OFF until legal approval. | **Exists.** Patient Voice = Health Stories (owner decision). |
| 14 | SEO Centre | `/admin/seo`: verification codes, page checks, link checker; per-article SEO fields; sitemap; redirects manager. | **Exists.** Builder pages join the sitemap and checks. |
| 15 | Banners & Announcements | Banners (placements, schedule, device, claim check) and announcements (workflow, withdrawal). | **Exists.** |
| 16 | Newsletter | Marketing Centre: double opt-in list and campaigns; article box (off). | **Exists.** |
| 17 | Analytics | Reports & analytics, first-party Visits (phase 6), delivery analytics, blog views. | **Exists.** Add feature usage = visits per module path. |
| 18 | Version control & rollback | ContentRevision for pages and articles, menu history, release rollback images. | **Exists.** Add version compare for builder pages. |
| 19 | Audit & security | Audit log, security alerts, step-up for sensitive changes. | **Exists.** |
| — | Global search | `/admin/cms/search` (all content). | **Upgrade:** add features, settings and admin screens. |
| — | Global dashboard | `/admin` and the CMS control centre (alerts, inventory, recent activity). | **Upgrade:** add the counts listed in §9. |

**Conclusion.** About 60% of the requested control centre exists. The work is mostly to upgrade and connect what exists:
- registry fields and the three-state status model;
- page builder blocks, templates and previews;
- the extra menus;
- dashboard counts;
- search scope.

Building a parallel system is excluded.

---

## 2. Architecture decisions

| ID | Decision |
|---|---|
| A1 | The **code registry stays the source of truth for what is built** (`modules.ts`): a feature exists technically only if code serves it. A new `FeatureRecord` table holds everything the Super Admin manages around it (name, description, icon, owner, statuses, dependencies, checklist, SEO). Admin-created entries (ideas, planned features) are records without code: they can be at most Coming Soon and never Live. |
| A2 | **Three separate states per feature:**<br>- *development:* Draft, Under development, Under review, Ready;<br>- *publication:* Draft, Coming soon, Live, Paused, Disabled, Archived;<br>- *technical readiness:* Available, Needs credentials, Not built. This one is derived from code and environment, never typed in.<br><br>A feature can be **Live only when readiness = Available and its launch checklist is complete**. This enforces "never present an unbuilt feature as functional". |
| A3 | Publication status keeps driving the existing middleware gate. Today's six statuses map as: ACTIVE→Live, INACTIVE→Disabled, COMING_SOON→Coming soon, MAINTENANCE→Paused (503 notice), UNAVAILABLE→Paused (no launch date), ARCHIVED→Archived. Saved `feature.*` settings are migrated once, keeping their current effect. |
| A4 | **Page builder = managed pages + blocks** (one table, one workflow, one revision store). Builder pages live at **`/pages/{address}`**, so no existing URL changes. Top-level addresses would need a migration plan (D4). |
| A5 | Blocks are stored as JSON per language and rendered as text by React. **No raw HTML or scripts ever.** "HTML/embed" means allow-listed embeds only (D2). |
| A6 | Drag-and-drop runs in a small client component that edits the same form fields. The server re-validates everything, and the page works without JavaScript (position numbers). |
| A7 | Design controls are **brand presets** (palette, background, spacing, width, alignment) chosen from PARMSUKH tokens, with contrast checked. No free colours or fonts (D3). |
| A8 | Delete is "archive". A never-published builder draft can be deleted for good; revisions and the audit trail are kept. Built features cannot be deleted from the admin, only disabled or archived. |

---

## 3. Feature registry (FeatureRecord)

Fields:
- feature ID (`F-###`, unique, never reused), name, description, module and category, icon (from the existing icon set), image (media library);
- URL and menu position (link to the menu editor);
- development status, publication status, technical readiness (derived);
- audience (public, members, staff) and required permission;
- dependencies (other feature IDs), launch checklist (§7), SEO (title, description, OG image, noindex);
- owner (staff user), created and updated dates and actor, change history (audit log entries for the record).

Rules:
- Bulk enable, disable or pause applies the same checks and audit per item.
- Dependencies: a feature cannot go Live while a feature it depends on is not Live, and disabling a feature warns about features that depend on it.
- Coming Soon: the label, description, launch date, image and announcement are editable. The notice page says plainly that the feature is not yet available.
- Rollback: restore the previous configuration from the change history. Code rollback stays the release rollback image.

---

## 4. Page builder

**Page management**
- Create, edit, duplicate, archive, and delete (drafts only).
- Fields: title, address (immutable once published; a change creates a redirect through the existing redirect manager), description.
- Status: Draft, In review, Approved, Published, scheduled, Archived.
- Unpublish (new): Published → Approved, off the site at once, version kept.
- Visibility: public, members, staff (the same gate as features).
- "Contains health information" → the clinical sign-off is mandatory.

**Blocks**
- Core: heading, text (paragraphs and lists), image, button or call to action, notice (info or safety).
- Additional: gallery (2–12 images), columns (2–3 columns of text or image), cards / feature section (2–6 cards with optional local links), FAQ / accordion (also emits FAQPage JSON-LD), video (D2), divider and spacer.
- Testimonials need decision D1.
- Every block gets the design presets (A7).
- Reusable blocks: save a block set as a snippet; edits create a new snippet version, and pages copy it in.
- **Templates:** a page saved as a template; new pages start from a template (copy, not link).

**SEO**
- SEO title and description (checked by the existing `seoIssues`), canonical (own address by default; another canonical must be local or a PARMSUKH address), OG image (media library), noindex.
- Schema: WebPage always, FAQPage from FAQ blocks, BreadcrumbList. Generated, not free-typed.
- Published, indexable public pages join the sitemap.

**Preview**
- Staff-only preview of the working copy at desktop, tablet (768 px) and mobile (390 px) widths, in each language, as guest or member ("preview as user").
- The preview is never public and is marked noindex.

**Workflow and permissions**
- The existing page workflow, unchanged: authors never approve their own work, health pages need `content:review`, and publishing needs `content:publish`.
- Every action is audited with the actor. Versions can be compared (word diff per block) and restored.

---

## 5. Menus

The current header editor model (draft, preview, publish, history, rollback) extends to:
- **footer**, **member area** and **mobile** menus;
- dropdown groups, external links (https, marked), and **Coming Soon items** linked to a registry feature. These show a badge and lead to its notice; they are never a working link.

The sidebar of the admin follows §10 (no URL changes).

---

## 6. Roles (mapping, no new roles)

| Requested | Existing role / permission |
|---|---|
| Super Admin | SUPER_ADMIN (all, including `features:manage`, locked) |
| Admin | PLATFORM_ADMIN / CONTENT_ADMIN (`content:publish`, `site:manage`) |
| Editor | CONTENT_WRITER (`content:edit`: drafts only) |
| Clinical reviewer | CONTENT_REVIEWER (`content:review`) |
| SEO Manager | SEO_MANAGER (`seo:manage`) |
| Other staff | custom roles with assigned permissions |

Destructive or sensitive actions (delete, bulk, feature status, publish of health pages) ask for confirmation. Feature status keeps the email step-up.

---

## 7. Launch checklist (blocks "Live" until complete)

1. Technical readiness Available.
2. Content approved, and clinically approved where applicable.
3. SEO checks without errors.
4. Translations approved, or English fallback accepted.
5. Required permissions set.
6. Dependencies live.
7. Privacy and legal approval where flagged (Health Stories, Health News).
8. Staging verified.

Each tick records who and when.

---

## 8. Health News activation (stays OFF)

Before activation:
- verified sources (enforced);
- clinical approval (enforced);
- publication and update dates shown (exists);
- source links (exists);
- correction and removal workflow (the blog's withdrawal process to be extended to NEWS);
- a "news is not personal advice" notice (exists).

No automatically generated claims.

---

## 9. Dashboard counts

- Features: registered, Live, Coming soon, in development, awaiting approval, disabled.
- Pages: draft builder pages, published pages, scheduled publications.
- Recent admin changes.
- Failed operations: failed scheduled publications, failed jobs, failed emails.

---

## 10. Admin navigation

Regroup the sidebar labels into the owner's suggested structure (Dashboard; Feature & Platform Management; Page Builder; Modules; Content & Articles; Health News; Health Stories; SEO; Menus; Banners & Announcements; Users & Permissions; Clinical Review Centre; Analytics & Reports; Templates & Categories; System Settings; Audit Logs & Security). The group headings change; admin URLs stay the same.

---

## 11. Decisions needed (these workstreams wait; everything else proceeds)

| ID | Question | Recommendation |
|---|---|---|
| D1 | **Testimonials block.** Ahpra (National Law s133) prohibits testimonials in advertising regulated health services, and the approved Patient Voice boundary keeps feedback on its own page. | No testimonial block. Offer a "Health Stories" link card with no quotes, shown only while Health Stories is on. |
| D2 | **Video and embeds.** YouTube or Vimeo iframes load an outside service, which conflicts with "no outside tracker" and the strict CSP. | Self-hosted video through the media library. Optionally, allow-listed youtube-nocookie / Vimeo (dnt) embeds that load **only after a click** with a notice, plus a CSP frame-src entry for those hosts only. No raw HTML. |
| D3 | **Design controls.** Free colours and fonts break branding and accessibility. | Brand presets only (A7). |
| D4 | **Page addresses.** | `/pages/{address}` now; top-level addresses only with a migration plan. |
| D5 | **Admin-created modules.** | Registry records only (A1); new behaviour is always a development task. |
| D6 | **Privacy wording** (see §12). | Approve the two clarifications. |
| D7 | **"Admin: manage permitted pages".** | Optional per-page owner/editor assignment (new permission `pages:manage`), or keep the role-wide permissions. |

---

## 12. Privacy policy paragraph: checked against the implementation

The owner's text was checked against `src/lib/visit-rules.ts`, `src/app/api/visit/route.ts`, `src/components/visit-beacon.tsx` and `src/lib/visits.ts`.

| Statement | Implementation | Result |
|---|---|---|
| Daily totals only | One row per day and page: (day, path, count) | ✔ |
| No cookies | No cookie is set. The browser keeps a session-only note (sessionStorage) of the pages already counted in that tab. | ✔, but disclose the session note |
| No visitor identification | No ID is generated or stored | ✔ |
| No IP address storage | Never written to the database or a log by the counter. Held **in server memory for up to 30 minutes** for abuse limits. The web server's standard security logs (nginx) record IP addresses for all requests. | ✔ for the statistics; clarify |
| Private pages excluded | Sexual and men's health, private help, account, sign-in, checkout, admin and practitioner areas; private library entries | ✔ |
| Tracking-disabled browsers not counted | Do Not Track and Global Privacy Control | ✔ |
| No advertising or profiling | No third party receives data | ✔ |

**Proposed wording** (two clarifications in bold; for the owner's and legal review against the Australian Privacy Principles before publication):

> **Website Usage Statistics**
> We collect limited, aggregated first-party visit counts to understand how our public website pages are used and to improve our services. These statistics are recorded as daily totals per page and do not use cookies, visitor identification, or IP address storage. **To avoid counting the same page twice, your browser keeps a temporary note of the pages counted during your visit, which is deleted when you close the tab. Our servers briefly hold network addresses in memory to prevent abuse, and keep standard security logs as described in this policy.** Private pages are excluded, and visits are not counted when a visitor's browser requests that tracking be disabled. We do not use these statistics for third-party advertising or behavioural profiling.

If the policy doesn't yet describe server security logs, a sentence on them is needed as well. That is a legal text decision for the owner.

---

## 13. Implementation plan

Each feature is built, tested on desktop, tablet and mobile, verified on staging, documented and reported. Production releases only with the owner's explicit approval.

| Step | Feature | Depends on | Notes |
|---|---|---|---|
| F1 | Feature Registry + three-state model + launch checklist + dependencies + migration of `feature.*` | — | roadmap 2–4 |
| F2 | Feature & Platform Management screen, bulk actions, Launch Centre, dashboard counts | F1 | roadmap 3, 9 |
| F3 | Page Builder core: pages, core blocks, workflow incl. unpublish/duplicate/delete-draft, visibility, SEO fields, sitemap, previews | — | roadmap 5–6 |
| F4 | Builder blocks II: gallery, columns, cards, FAQ (+schema), divider, presets, drag-and-drop | F3; D1–D3 for testimonials, video, design | roadmap 5 |
| F5 | Templates and reusable blocks | F3 | roadmap 8 |
| F6 | Menus: footer, member, mobile, Coming Soon items | F1 | roadmap 7 |
| F7 | Clinical Review Centre (one queue for every clinical approval) | — | roadmap 11 |
| F8 | Health News correction/removal workflow (stays off) | — | roadmap 12 |
| F9 | Global search scope, admin navigation regrouping | F1–F3 | roadmap 6, 10 |
| F10 | Version compare for builder pages, feature configuration rollback | F1, F3 | roadmap 18 |
| F11 | Privacy policy paragraph | D6 | |
| F12 | Consolidated Growth Centre audit phases 1–9, full regression, release-readiness report | all | roadmap 21 |

---

## 14. Status register

| Feature | Status | Evidence / notes |
|---|---|---|
| Roadmap 1: audit and reconcile | COMPLETE | This document (27 Dec 2026) |
| Phases 1–7 (Growth Centre) | COMPLETE (live) | e5b979a, 2cc6826, 97de074. Health News and newsletter box OFF. |
| Phase 8: Patient Voice | COMPLETE by reuse | Health Stories (owner decision 27 Dec) |
| F1 Feature Registry | NOT STARTED | |
| F2 Platform Management screen | NOT STARTED | |
| F3 Page Builder core | VERIFIED on staging (production awaits approval) | Commit 3dc3079. Unit 748/748; lint and type check clean; builder browser test 9/9; full browser suite 439 passed, 1 timeout (media.spec, computer asleep; rerun with the builder test 14/14). Staging: backup staging-data-20261227-0631.tgz restore-checked; 3dc3079 deployed; role journey passed (writer, Content Admin, clinical reviewer, SEO manager) with screenshots; TEST page archived. Not in F3: drag-and-drop (position numbers instead; F4), menu placement (F6), full screen-reader audit (no tool added; basic structure checked). |
| F4 Builder blocks II | NOT STARTED | testimonials / video / design wait for D1–D3 |
| F5 Templates | NOT STARTED | |
| F6 Menus | NOT STARTED | |
| F7 Clinical Review Centre | NOT STARTED | |
| F8 Health News corrections | NOT STARTED | |
| F9 Search and navigation | NOT STARTED | |
| F10 Version compare and rollback | NOT STARTED | |
| F11 Privacy paragraph | BLOCKED | waits for D6 (owner and legal review) |
| F12 Consolidated audit | NOT STARTED | |
| External | BLOCKED | push keys (owner), SMS provider, Hindi/Punjabi native review, independent security audit, Coolify container removal (owner approval to remove) |
