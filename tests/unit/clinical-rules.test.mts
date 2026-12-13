// Clinical Management SRS (2026-12-13): consent, recommendation permissions, status changes, versions, transfer.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
const c = await import("../../src/lib/clinical-rules.ts");
const pr = await import("../../src/lib/practitioner-rules.ts");

const at = (s: string) => new Date(s);

describe("consent", () => {
  test("latest decision wins; withdrawn and old wording are not current", () => {
    const v = c.CONSENT_VERSIONS.TREATMENT;
    assert.equal(c.consentState([], "TREATMENT").current, false);
    const granted = [{ type: "TREATMENT", granted: true, version: v, createdAt: at("2026-12-01") }];
    assert.equal(c.consentState(granted, "TREATMENT").current, true);
    const withdrawn = [...granted, { type: "TREATMENT", granted: false, version: v, createdAt: at("2026-12-05") }];
    assert.equal(c.consentState(withdrawn, "TREATMENT").current, false);
    assert.equal(c.consentState(withdrawn, "TREATMENT").granted, false);
    assert.equal(c.consentState([{ type: "TREATMENT", granted: true, version: "2020-01-01", createdAt: at("2026-12-01") }], "TREATMENT").current, false);
    assert.equal(c.consentState(granted, "RECORD_SHARING").granted, false);
  });
});

describe("recommendations need the matching permission", () => {
  const today = "2026-12-13";
  const doc = (category: string, systems: string, extra: string | null = null) => pr.effectivePermissions({ category, practiceType: category === "PHYSIOTHERAPIST" ? "PHYSIOTHERAPY" : "NATURAL", systems, clinicalPermissions: extra, status: "APPROVED", verified: true, active: true, registrationExpiry: null }, today);
  test("prescribing is refused by default and allowed only when granted, in a practised system", () => {
    const def = doc("HOMOEOPATHIC", "HOMOEOPATHY");
    assert.equal(c.recommendationProblem("REMEDY_PRESCRIPTION", "HOMOEOPATHY", def, ["HOMOEOPATHY"]), "noPermission");
    const granted = doc("HOMOEOPATHIC", "HOMOEOPATHY", [...pr.defaultPermissions("HOMOEOPATHIC"), "REMEDY_PRESCRIPTION"].join(","));
    assert.equal(c.recommendationProblem("REMEDY_PRESCRIPTION", "HOMOEOPATHY", granted, ["HOMOEOPATHY"]), null);
    assert.equal(c.recommendationProblem("REMEDY_PRESCRIPTION", "AYURVEDA", granted, ["HOMOEOPATHY"]), "systemNotPractised");
    assert.equal(c.recommendationProblem("REMEDY_PRESCRIPTION", "GENERAL", granted, ["HOMOEOPATHY"]), "chooseSystem");
  });
  test("nutritionist diet plans yes, prescriptions never; physiotherapist exercise yes, supplements no", () => {
    const n = doc("NUTRITIONIST", "WELLNESS", "REMEDY_PRESCRIPTION,DIET_PLAN");
    assert.equal(c.recommendationProblem("DIET_PLAN", "", n, ["WELLNESS"]), null);
    assert.equal(c.recommendationProblem("REMEDY_PRESCRIPTION", "HERBAL", n, ["WELLNESS"]), "noPermission");
    const p = doc("PHYSIOTHERAPIST", "PHYSIOTHERAPY");
    assert.equal(c.recommendationProblem("EXERCISE_PLAN", "", p, ["PHYSIOTHERAPY"]), null);
    assert.equal(c.recommendationProblem("SUPPLEMENT_SUGGESTION", "", p, ["PHYSIOTHERAPY"]), "noPermission");
    assert.equal(c.recommendationProblem("SURGERY", "", p, ["PHYSIOTHERAPY"]), "unknownKind");
  });
  test("bodies and status changes", () => {
    const empty = { items: [], instructions: "", precautions: "" };
    assert.equal(c.recommendationBodyProblem("REMEDY_PRESCRIPTION", empty), "addItem");
    assert.equal(c.recommendationBodyProblem("DIET_PLAN", empty), "addGuidance");
    assert.equal(c.recommendationBodyProblem("DIET_PLAN", { ...empty, instructions: "More vegetables at lunch" }), null);
    assert.equal(c.recordActionProblem("ISSUE", "DRAFT", ""), null);
    assert.equal(c.recordActionProblem("ISSUE", "ISSUED", ""), "notDraft");
    assert.equal(c.recordActionProblem("AMEND", "ISSUED", "x"), "needReason");
    assert.equal(c.recordActionProblem("AMEND", "ISSUED", "dose changed"), null);
    assert.equal(c.recordActionProblem("CANCEL", "DRAFT", "not needed"), "notIssued");
  });
});

describe("consultations, follow-ups, plans, improvement, transfer", () => {
  test("consultation moves", () => {
    assert.ok(c.canMoveConsultation("SCHEDULED", "IN_PROGRESS"));
    assert.ok(c.canMoveConsultation("IN_PROGRESS", "COMPLETED"));
    assert.ok(!c.canMoveConsultation("COMPLETED", "IN_PROGRESS"));
    assert.ok(!c.consultationEditable("COMPLETED"));
  });
  test("follow-ups and overdue", () => {
    assert.ok(c.canMoveFollowUp("DUE", "DONE"));
    assert.ok(!c.canMoveFollowUp("DONE", "DUE"));
    assert.ok(c.followUpOverdue({ status: "DUE", dueDate: "2026-12-01" }, "2026-12-13"));
    assert.ok(!c.followUpOverdue({ status: "DONE", dueDate: "2026-12-01" }, "2026-12-13"));
  });
  test("plan versions need goals and, after the first, a reason", () => {
    assert.equal(c.planVersionProblem(false, "", "Better sleep within 8 weeks"), null);
    assert.equal(c.planVersionProblem(true, "", "Better sleep within 8 weeks"), "needReason");
    assert.equal(c.planVersionProblem(false, "", "x"), "needGoals");
  });
  test("improvement never says cured and compares first with latest", () => {
    assert.ok(!(c.IMPROVEMENT_LEVELS as readonly string[]).some((l) => /cure/i.test(l)));
    const s = c.improvementSummary([{ level: "BETTER", at: at("2026-12-10") }, { level: "WORSE", at: at("2026-12-01") }]);
    assert.deepEqual(s, { first: "WORSE", latest: "BETTER", change: 2, count: 2 });
    assert.equal(c.improvementSummary([]), null);
  });
  test("transfer needs a different bookable practitioner and a reason; sharing gates others' entries", () => {
    assert.equal(c.transferProblem("a", "a", true, "moving cities"), "sameDoctor");
    assert.equal(c.transferProblem("a", "b", false, "moving cities"), "toNotBookable");
    assert.equal(c.transferProblem("a", "b", true, "no"), "needReason");
    assert.equal(c.transferProblem(null, "b", true, "first assignment"), null);
    assert.ok(c.visibleToDoctor("me", "me", false));
    assert.ok(!c.visibleToDoctor("other", "me", false));
    assert.ok(c.visibleToDoctor("other", "me", true));
  });
});

describe("patient documents", () => {
  test("patient uploads and the practitioner's own are visible; other practitioners' need sharing consent", () => {
    assert.equal(c.documentVisibleToDoctor(null, "d1", false), true);
    assert.equal(c.documentVisibleToDoctor("d1", "d1", false), true);
    assert.equal(c.documentVisibleToDoctor("d2", "d1", false), false);
    assert.equal(c.documentVisibleToDoctor("d2", "d1", true), true);
    assert.equal(c.isCareDocCategory("LAB_REPORT"), true);
    assert.equal(c.isCareDocCategory("EXE"), false);
  });

  test("files are encrypted, tamper-evident and unreadable with another key", async () => {
    const prev = process.env.HEALTH_DATA_KEY;
    process.env.HEALTH_DATA_KEY = "11".repeat(32);
    const sd = await import("../../src/lib/secure-data.ts");
    const plain = Buffer.from("%PDF-1.4 synthetic report");
    const sealed = sd.sealBytes(plain);
    assert.equal(sealed.includes(Buffer.from("synthetic")), false);
    assert.deepEqual(sd.openBytes(sealed), plain);
    assert.notDeepEqual(sd.sealBytes(plain), sealed); // random IV per file
    const tampered = Buffer.from(sealed); tampered[tampered.length - 1] ^= 1;
    assert.equal(sd.openBytes(tampered), null);
    assert.equal(sd.openBytes(plain), null); // not sealed
    process.env.HEALTH_DATA_KEY = "22".repeat(32);
    assert.equal(sd.openBytes(sealed), null);
    process.env.HEALTH_DATA_KEY = prev;
  });
});
