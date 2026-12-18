// Owner decisions of 13 Dec 2026: six-state clinical content workflow, configurable condition groups, Verification
// Team decisions (request evidence, escalate), and patient-visible treatment plan statuses.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const library = await import("../../src/lib/library.ts");
const knowledge = await import("../../src/lib/knowledge.ts");
const cond = await import("../../src/lib/conditions.ts");
const pr = await import("../../src/lib/practitioners.ts");
const rules = await import("../../src/lib/practitioner-rules.ts");
const clin = await import("../../src/lib/clinical-rules.ts");

// The Content Reviewer role approves and publishes (CMS Phase 0 split content:publish from content:review).
const reviewer = (id: string) => ({ id, perms: (p: string) => p === "content:review" || p === "content:edit" || p === "content:publish" });
const approverOnly = (id: string) => ({ id, perms: (p: string) => p === "content:review" || p === "content:edit" });
const editor = (id: string) => ({ id, perms: (p: string) => p === "content:edit" });

test("clinical content moves Draft → Under review → Approved → Published, with Changes requested and Archived", () => {
  const A = library.ENTRY_ACTIONS;
  assert.equal(A.SUBMIT.to, "IN_REVIEW");
  assert.deepEqual(A.SUBMIT.from, ["DRAFT", "CHANGES_REQUESTED"]);
  assert.equal(A.REJECT.to, "CHANGES_REQUESTED");
  assert.equal(A.APPROVE.to, "APPROVED", "approval no longer publishes by itself");
  assert.deepEqual(A.PUBLISH.from, ["APPROVED"]);
  assert.equal(A.PUBLISH.to, "PUBLISHED");
  assert.ok(A.WITHDRAW.from.includes("APPROVED") && A.WITHDRAW.to === "WITHDRAWN");
  for (const s of ["DRAFT", "IN_REVIEW", "CHANGES_REQUESTED", "APPROVED", "PUBLISHED", "WITHDRAWN"]) assert.ok(library.ENTRY_STATUS_LABELS[s], s);
  assert.equal(library.ENTRY_STATUS_LABELS.WITHDRAWN, "Archived");
});

test("only a second person with review rights approves or publishes; editors cannot", () => {
  const e = { status: "IN_REVIEW", authorId: "a" };
  assert.match(library.checkEntryAction("APPROVE", e, reviewer("a"), [])!, /author/);
  assert.ok(library.checkEntryAction("APPROVE", e, editor("b"), []), "content:edit alone cannot approve");
  assert.equal(library.checkEntryAction("APPROVE", e, reviewer("b"), []), null);
  assert.ok(library.checkEntryAction("PUBLISH", { status: "IN_REVIEW", authorId: "a" }, reviewer("b"), []), "cannot publish before approval");
  assert.equal(library.checkEntryAction("PUBLISH", { status: "APPROVED", authorId: "a" }, reviewer("b"), []), null);
  assert.ok(library.checkEntryAction("PUBLISH", { status: "APPROVED", authorId: "a" }, editor("b"), []));
  assert.ok(library.checkEntryAction("PUBLISH", { status: "APPROVED", authorId: "a" }, approverOnly("b"), []), "approving is not publishing");
  assert.ok(library.checkEntryAction("PUBLISH", { status: "APPROVED", authorId: "a" }, reviewer("b"), ["Summary contains a dose"]), "rules are checked again at publication");
  assert.equal(library.checkEntryAction("SUBMIT", { status: "CHANGES_REQUESTED", authorId: "a" }, editor("a"), []), null);
  assert.ok(library.ENTRY_NOTE_REQUIRED.includes("REJECT"), "requesting changes needs a reason");
});

test("only drafts and pages with requested changes can be edited", () => {
  assert.ok(library.isEditable("DRAFT") && library.isEditable("CHANGES_REQUESTED"));
  for (const s of ["IN_REVIEW", "APPROVED", "PUBLISHED", "PAUSED", "WITHDRAWN"]) assert.equal(library.isEditable(s), false, s);
  assert.ok(knowledge.isKnowledgeEditable("CHANGES_REQUESTED") && !knowledge.isKnowledgeEditable("APPROVED"));
});

test("Knowledge Centre articles (Homoeopathy, Ayurveda, Herbal) use the same six states", () => {
  // Owner decision 18 Dec 2026 (P5 Blogs) adds one state, CLINICAL_REVIEW, reachable only through the blog's editorial
  // review (EDITORIAL); every other system keeps these six states and its single review.
  assert.deepEqual([...knowledge.KNOWLEDGE_STATUSES].filter((s) => s !== "CLINICAL_REVIEW"), ["DRAFT", "IN_REVIEW", "CHANGES_REQUESTED", "APPROVED", "PUBLISHED", "ARCHIVED"]);
  const K = knowledge.KNOWLEDGE_ACTIONS;
  assert.deepEqual(Object.entries(K).filter(([, a]) => a.to === "CLINICAL_REVIEW").map(([k]) => k), ["EDITORIAL"]);
  for (const system of ["HOMOEOPATHY", "AYURVEDA", "WELLNESS", "PHYSIOTHERAPY", "LIFESTYLE", "MENS_HEALTH"])
    assert.equal(knowledge.knowledgeActionProblem("EDITORIAL", { status: "IN_REVIEW", authorId: "a", system }, { uid: "b", can: () => true }), "wrongStatus");
  assert.equal(K.APPROVE.to, "APPROVED");
  assert.equal(K.REJECT.to, "CHANGES_REQUESTED");
  assert.ok(K.PUBLISH.perm === "content:publish" && K.PUBLISH.from.includes("APPROVED"));
  assert.equal(K.APPROVE.perm, "content:review");
  const none = { uid: "b", can: () => false }, all = { uid: "b", can: () => true };
  assert.equal(knowledge.knowledgeActionProblem("PUBLISH", { status: "APPROVED", authorId: "a" }, none), "publisherOnly");
  assert.equal(knowledge.knowledgeActionProblem("PUBLISH", { status: "APPROVED", authorId: "a" }, { uid: "b", can: (p: string) => p === "content:review" }), "publisherOnly");
  assert.equal(knowledge.knowledgeActionProblem("PUBLISH", { status: "IN_REVIEW", authorId: "a" }, all), "wrongStatus");
  assert.equal(knowledge.knowledgeActionProblem("SUBMIT", { status: "CHANGES_REQUESTED", authorId: "a" }, { uid: "a", can: () => false }), null);
  // Every state and action has a label in all three languages.
  for (const l of ["en", "hi", "pa"]) {
    const k = JSON.parse(fs.readFileSync(`src/locales/${l}/adminKnowledge.json`, "utf8"));
    const c = JSON.parse(fs.readFileSync(`src/locales/${l}/adminContent.json`, "utf8"));
    for (const s of knowledge.KNOWLEDGE_STATUSES) assert.ok(k.status[s], `${l} ${s}`);
    for (const a of Object.keys(K)) assert.ok(k.action[a], `${l} ${a}`);
    for (const s of Object.keys(library.ENTRY_STATUS_LABELS)) assert.ok(c.status[s], `${l} ${s}`);
    for (const a of Object.keys(library.ENTRY_ACTIONS)) assert.ok(c.entryAction[a], `${l} ${a}`);
  }
});

test("condition groups are data: the live list decides, and new groups are validated", () => {
  const live = [{ category: "DIGESTIVE", key: "stomach" }, { category: "SKIN_HAIR", key: "acne-and-spots" }];
  assert.ok(cond.isSubgroup("SKIN_HAIR", "acne-and-spots", live), "a group added in admin is accepted");
  assert.equal(cond.isSubgroup("JOINTS", "muscles", live), false, "the live list replaces the defaults");
  assert.ok(cond.isSubgroup("JOINTS", "muscles"), "defaults apply when no list is given");
  const page = { name: "Acne", category: "SKIN_HAIR", subgroup: "acne-and-spots", summary: "Acne is a common skin condition with spots, oily skin and sometimes tender lumps.", causes: "Blocked pores.", symptoms: "Spots.", selfCare: "Gentle washing.", naturalApproaches: "", evidenceLabel: "TRADITIONAL", precautions: "", seekHelp: "If it is painful or scarring.", emergencySigns: "Severe facial swelling.", sources: "A source", practitionerSystems: "", seoDescription: "", groups: live };
  assert.equal(cond.conditionProblems(page).includes("Choose a group that belongs to the category."), false);
  assert.equal(cond.groupProblem({ category: "SKIN_HAIR", key: "acne-and-spots", name: "Acne and spots" }), null);
  assert.equal(cond.groupProblem({ category: "NOPE", key: "x", name: "Xx" }), "groupCategory");
  assert.equal(cond.groupProblem({ category: "GENERAL", key: "Bad Key", name: "Xx" }), "groupKey");
  assert.equal(cond.groupProblem({ category: "GENERAL", key: "ok", name: "X" }), "groupName");
  // Approved defaults: General 10, Digestive by organ 8, Bones/Joints/Muscles 6.
  assert.deepEqual([cond.subgroupsOf("GENERAL").length, cond.subgroupsOf("DIGESTIVE").length, cond.subgroupsOf("JOINTS").length], [10, 8, 6]);
  for (const g of Object.values(cond.CONDITION_SUBGROUPS).flat()) assert.match(g!, cond.GROUP_KEY);
});

test("Verification Team: request evidence, approve, send back or escalate; never suspend; escalations wait for a senior admin", () => {
  assert.ok((rules.DOC_STATUSES as readonly string[]).includes("MORE_INFO"));
  assert.ok(rules.DOC_NOTE_REQUIRED.includes("MORE_INFO") && rules.DOC_NOTE_REQUIRED.includes("REJECTED"));
  const verify = { manage: false }, senior = { manage: true };
  for (const a of ["APPROVE", "REJECT", "ESCALATE"] as const) assert.ok(pr.allowedDecision(a, verify, {}), a);
  for (const a of ["SUSPEND", "REINSTATE"] as const) assert.equal(pr.allowedDecision(a, verify, {}), false, a);
  assert.equal(pr.allowedDecision("APPROVE", verify, { verificationEscalated: true }), false);
  assert.ok(pr.allowedDecision("APPROVE", senior, { verificationEscalated: true }));
  assert.equal(pr.allowedDecision("ESCALATE", senior, { verificationEscalated: true }), false, "already escalated");
  assert.equal(pr.PRACTITIONER_ACTIONS.ESCALATE.to, "SUBMITTED", "escalation does not change the application's status");
  assert.ok(pr.PRACTITIONER_ACTIONS.ESCALATE.needsNote);
  // Evidence still pending counts as not verified.
  assert.equal(rules.verificationStatus([{ kind: "QUALIFICATION", status: "MORE_INFO" }, { kind: "REGISTRATION", status: "VERIFIED" }], null, "2026-12-13"), "UNDER_REVIEW");
});

test("treatment plans: Active, Paused, Completed or Discontinued, with reasons and version history", () => {
  assert.equal(clin.planStatusProblem("ACTIVE", "PAUSED", "Travelling for two weeks"), null);
  assert.equal(clin.planStatusProblem("PAUSED", "ACTIVE", ""), null, "resuming needs no reason");
  assert.equal(clin.planStatusProblem("ACTIVE", "COMPLETED", ""), "needReason");
  assert.equal(clin.planStatusProblem("COMPLETED", "ACTIVE", "reopen it"), "badMove", "a closed plan is replaced by a new one, not reopened");
  assert.equal(clin.planStatusProblem("ACTIVE", "ACTIVE", "same"), "badMove");
  assert.equal(clin.planStatusProblem("SUPERSEDED", "PAUSED", "old version"), "badMove");
  const v1 = { id: "1", previousId: null }, v2 = { id: "2", previousId: "1" }, v3 = { id: "3", previousId: "2" }, other = { id: "9", previousId: null };
  assert.deepEqual(clin.planChain(v3, [v1, v2, v3, other]).map((p) => p.id), ["3", "2", "1"]);
  const loop = { id: "a", previousId: "b" }, loop2 = { id: "b", previousId: "a" };
  assert.equal(clin.planChain(loop, [loop, loop2]).length, 2, "a broken link cannot loop forever");
  for (const l of ["en", "hi", "pa"]) {
    const c = JSON.parse(fs.readFileSync(`src/locales/${l}/clinical.json`, "utf8"));
    for (const s of ["ACTIVE", "PAUSED", "COMPLETED", "DISCONTINUED", "SUPERSEDED", "ENDED"]) assert.ok(c.plan.status[s], `${l} ${s}`);
  }
});

test("condition pages have separate Homoeopathy, Ayurveda and herbal sections, held to the same rules", () => {
  const base = { name: "Indigestion", category: "DIGESTIVE", summary: "Indigestion is discomfort in the upper tummy, often with burning or bloating after meals.", causes: "Large meals.", symptoms: "Burning after eating.", selfCare: "Smaller meals.", naturalApproaches: "", evidenceLabel: "TRADITIONAL", precautions: "", seekHelp: "If it lasts more than a few weeks.", emergencySigns: "Vomiting blood.", sources: "A source", practitionerSystems: "", seoDescription: "" };
  assert.deepEqual(cond.conditionProblems({ ...base, ayurvedaInfo: "Described in classical texts as a digestive imbalance." }), []);
  assert.ok(cond.conditionProblems({ ...base, herbalInfo: "Take 5 ml twice daily." }).some((p: string) => p.startsWith("Herbal information contains a dose")));
  assert.ok(cond.conditionProblems({ ...base, homoeopathyInfo: "Guaranteed cure." }).some((p: string) => p.startsWith("Homoeopathy information contains a claim")));
  assert.ok(cond.conditionProblems({ ...base, homoeopathyInfo: "Traditionally used.", evidenceLabel: "ESTABLISHED" }).includes("Homoeopathy information cannot carry the “Established evidence” label."));
});
