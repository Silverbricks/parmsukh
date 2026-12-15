import { test } from "node:test";
import assert from "node:assert/strict";
// CMS Phase 0 (owner-approved plan, 15 Dec 2026): roles that separate writing, approving and publishing; saved previous
// versions; and the email delivery log that never stores an address.
const { ROLE_PERMISSIONS, can, canManageRole } = await import("../../src/lib/rbac.ts");
const K = await import("../../src/lib/knowledge.ts");
const RF = await import("../../src/lib/revision-fields.ts");

test("writers draft, reviewers approve, administrators publish", () => {
  const actor = (role: string) => ({ uid: "x", can: (p: string) => can(role as never, p as never) });
  const inReview = { status: "IN_REVIEW", authorId: null }, approved = { status: "APPROVED", authorId: null }, draft = { status: "DRAFT", authorId: null };
  // Content Writer: may submit, never approve or publish, and cannot change live site parts.
  assert.equal(K.knowledgeActionProblem("SUBMIT", draft, actor("CONTENT_WRITER")), null);
  assert.equal(K.knowledgeActionProblem("APPROVE", inReview, actor("CONTENT_WRITER")), "reviewerOnly");
  assert.equal(K.knowledgeActionProblem("PUBLISH", approved, actor("CONTENT_WRITER")), "publisherOnly");
  assert.ok(!can("CONTENT_WRITER", "site:manage") && !can("CONTENT_WRITER", "translations:edit"));
  // Content Administrator: publishes approved content and manages site parts, but gives no clinical approval.
  assert.equal(K.knowledgeActionProblem("PUBLISH", approved, actor("CONTENT_ADMIN")), null);
  assert.equal(K.knowledgeActionProblem("APPROVE", inReview, actor("CONTENT_ADMIN")), "reviewerOnly");
  assert.ok(can("CONTENT_ADMIN", "site:manage"));
  // SEO Manager: addresses and SEO only.
  assert.deepEqual([...ROLE_PERMISSIONS.SEO_MANAGER].sort(), ["admin:access", "reports:view", "seo:manage", "urls:manage"]);
  assert.ok(!can("SEO_MANAGER", "content:edit"));
  // Existing roles keep what they could do before the split.
  for (const r of ["SUPER_ADMIN", "DOCTOR_ADMIN", "CONTENT_REVIEWER"] as const) {
    assert.ok(can(r, "content:review") && can(r, "content:publish") && can(r, "site:manage"), r);
  }
  assert.ok(can("PLATFORM_ADMIN", "site:manage") && !can("PLATFORM_ADMIN", "content:publish") && !can("PLATFORM_ADMIN", "content:review"));
  // Nobody below Super Admin can create an account with rights they do not hold.
  assert.ok(canManageRole("PLATFORM_ADMIN", "CONTENT_WRITER") && canManageRole("PLATFORM_ADMIN", "SEO_MANAGER"));
  assert.equal(canManageRole("PLATFORM_ADMIN", "CONTENT_ADMIN"), false);
  assert.deepEqual(K.allowedKnowledgeActions(approved, actor("CONTENT_WRITER")), ["ARCHIVE", "REVISE"]);
});

test("previous versions keep only the editable text and show what changed", () => {
  const row = { id: "a1", title: "Old", summary: "S", body: "B", seoTitle: "T", seoDescription: "D", references: "R", imageAlt: "", facts: "", related: "x,y", sort: 3, status: "DRAFT", authorId: "u", categoryId: "c1", slug: "s" };
  const saved = RF.pickRevision("KnowledgeArticle", row);
  assert.equal(saved.title, "Old");
  assert.equal(saved.sort, 3);
  assert.ok(!("categoryId" in saved) && !("slug" in saved) && !("status" in saved), "a restore never moves or republishes anything");
  const now = RF.pickRevision("KnowledgeArticle", { ...row, title: "New", body: "B2" });
  assert.deepEqual(RF.changedFields("KnowledgeArticle", saved, now), ["title", "body"]);
  assert.deepEqual(RF.parseRevision("KnowledgeArticle", JSON.stringify({ ...saved, evil: "x" })), saved);
  assert.equal(RF.parseRevision("KnowledgeFaq", "not json").question, "");
  assert.ok(RF.isRevisionEntity("KnowledgeFaq") && !RF.isRevisionEntity("User"));
});

test("the email log stores a masked address and a keyed hash, never the address", async () => {
  process.env.AUTH_SECRET ??= "test-secret-test-secret-test-secret-1234";
  const E = await import("../../src/lib/email.ts");
  assert.equal(E.maskEmail("person@example.com"), "pe***@example.com");
  const h = E.emailHash(" Person@Example.com ");
  assert.equal(h, E.emailHash("person@example.com"), "case and spaces do not matter");
  assert.match(h, /^[0-9a-f]{32}$/);
  assert.ok(!h.includes("person"));
  assert.notEqual(h, E.emailHash("other@example.com"));
});
