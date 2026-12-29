# PBS-SRS-RELEASE-001 — Master Feature Completion & Production Deployment

| | |
|---|---|
| Version | 1.0 (owner, 29 Dec 2026) |
| Priority | Critical |
| Role | The master release document. Every feature SRS feeds into it. No feature is complete until its production behaviour is verified. |
| Process | Audit → Build → Test → Commit → Backup → Deploy → Verify |

## 1. Feature statuses

The owner's statuses (29 Dec) replace the register's earlier ones. Mapping, so the 29 Dec audit carries over without re-guessing:

| New status | Meaning | Was (FEATURE-REGISTER, 29 Dec) |
|---|---|---|
| LIVE VERIFIED | Working in production, checked there | Production Live |
| APPROVED FOR RELEASE | All release gates passed, the owner approved, not yet deployed | — (new) |
| COMMITTED | In GitHub, not deployed | — (new; previously "Tested"/"Verified" with a commit note) |
| COMPLETE LOCAL | Built and tested locally, not committed | Tested (uncommitted) |
| NOT TESTED | Code exists, verification incomplete | Built |
| PARTIAL | Some approved scope missing | Partially Built |
| BLOCKED | Waiting on a decision or an outside party (named) | Blocked |
| NOT STARTED | No code | Not Started |

The register keeps one row per feature: owner, dependencies, test evidence (file and count) and deployment status (commit and date). A page existing is never evidence. Every LIVE VERIFIED row names the production check that proved it.

Switched-off features (payments, Health Stories, free consultation) are LIVE VERIFIED only for "safely off". They are never switched on by a release.

## 2. Release gates

Every gate must pass, with exact counts recorded in the release manifest. An exception needs the owner's written approval, recorded in the manifest.

| Gate | Command / evidence | Requirement |
|---|---|---|
| Unit | `npx tsx --conditions=react-server --test tests/unit/*.test.mts` | All pass |
| Types | `npx tsc --noEmit -p .` | 0 errors |
| Lint | `npx eslint .` | Clean |
| Build | `npm run build` | Succeeds |
| Browser regression | `node tests/e2e/prepare.mjs` then `npx playwright test` (full, about 40 min) | All pass, on the exact commit being released |
| Security | Changed-code review: server-side permission on every new action or route, no secrets in the diff or history (`git log -p` scan for key patterns), input escaping | No unresolved critical/high |
| Database | Schema diff reviewed: additive only, unless owner-approved; the entrypoint's `prisma db push` rehearsed by `deploy-release.sh` on a copy of the production database | Verified, counts before = after |
| Email | Delivery to a real inbox (owner) once Resend is repaired | Successful |
| Backup and restore | `deploy-release.sh`: encrypted backup and restore test, before the build | Successful |
| Production smoke | Smoke script, public pages, en/hi/pa, health, sign-in pages, Contact Us | All critical checks pass |

**Flaky tests.** A test that fails in the full run and passes alone is not passed. The manifest records:
- the failure;
- the trace kept (`$SP/evidence` or the repo `ops/evidence/` without personal data);
- what was investigated;
- the cause, or "unconfirmed".

Known, unconfirmed:
- the blog "Save draft" timeout (27–28 Dec run);
- the scope-v12 staff authenticator-step timeout (29 Dec, L2 run).

Both are reported to the owner and not hidden.

## 3. Safeguards (all releases)

- Production deploys only with explicit owner approval for the exact commit range.
- Use the existing `ops/deploy/deploy-release.sh`:
  - a dry run first;
  - backup and restore test;
  - the previous image tagged for rollback;
  - a rehearsal on a database copy;
  - the build;
  - health checks;
  - row counts before and after.
- Never touch staging (paused), other sites on the server, nginx, DNS, production secrets or the 20 Dec Coolify container.
- Never force-push. Never `git add -A`. One feature per commit. Form 1 stays out of every release until its own approval.
- Never delete patient or enquiry records. The TEST enquiry ENQ-PBSAY8 is kept until its audit history has been checked.
- No unfinished feature switched on. No new provider or integration without approval.
- The Great Australia and StartupMinders are outside this project: nothing of theirs is in this repository or touched by its releases. (The "TGA" in health content and privacy notes is the Therapeutic Goods Administration, the Australian regulator, cited as a source.)

## 4. Release groups

| Release | Scope | State (29 Dec 2026) |
|---|---|---|
| **A** — Email reliability | Email health check (`mail` in `/api/health`, rules, admin banner, monitor check, guide); location-neutral email branding and acknowledgement wording; email health internal reasons (owner refinement); recovery guide (`--force-recreate`) | Built locally. Unit 769/769. Full browser regression running on the first part; must be re-run on the final commit. **Not committed, not deployed.** |
| **B** — Email management | PBS-SRS-EMAIL-001 §2, §4, §5: categories, template manager, simulator, variables, test send | Not started. Gap map done; owner decisions D-E1 to D-E7 open. |
| **C** — Remaining approved features | Form 1 (consultation request), Form 2 (PIF), the rest of the register | Form 1 has its rules file drafted locally (uncommitted, kept out of A and B). |

Release A has one hard dependency: the Resend key repair (owner). Without it the health check correctly reports `failing` in production, and the banner shows to all staff from the moment of deploy. That is intended.

## 5. Per-release deliverables

Release manifest (`ops/releases/<date>-<group>.md`):
- commits;
- files changed;
- database changes;
- gate results with exact counts;
- security review;
- backup file name and restore result;
- deploy log path;
- smoke results;
- rollback image;
- remaining risks.

The FEATURE-REGISTER is updated after verification in production, never before.

## 6. Full audit (Phase 1–2 of the owner command)

The register was fully audited on 29 Dec 2026 at 9562c5d (`ops/FEATURE-REGISTER.md`, regenerated `ops/FEATURE-INVENTORY.md`). Since then:
- L1 and L2 are live (1a2e3c7);
- production email has been found broken (invalid Resend key; production has never sent an email);
- the email health and branding work is local.

The register is re-issued with the statuses in §1 after Release A, so the re-audit reflects production as it is, not as planned.
