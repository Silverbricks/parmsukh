/**
 * Template library, service emails (master command phase 6, 18 Dec 2026). The account and service emails PARMSUKH sends
 * (codes, welcome, invitations, security notices, newsletter confirmation, Communication Centre wrapper), rendered with
 * fictional sample data for previews. Their wording is the "emails.*" text in each language; staff propose changes as
 * drafts and a different person approves them (the translations workflow), so nothing goes out unreviewed. Pure: the
 * caller passes the messages to use (published, or published plus pending drafts).
 */
import { makeT, type Messages, type T } from "@/i18n/format";
import * as E from "./email-templates";

const SAMPLE = { name: "TEST Asha Example", code: "482913", patientCode: "PS-TEST-0001", base: "https://www.parmsukh.com" } as const;

type Def = { id: string; group: string; render: (l: E.EmailLang) => E.EmailContent };
export const SERVICE_EMAILS: Def[] = [
  { id: "verify", group: "verify", render: (l) => E.accountCode("VERIFY_EMAIL", SAMPLE.code, 15, `${SAMPLE.base}/verify-email`, { firstName: SAMPLE.name }, l) },
  { id: "reset", group: "reset", render: (l) => E.accountCode("RESET_PASSWORD", SAMPLE.code, 15, `${SAMPLE.base}/reset-password`, { firstName: SAMPLE.name }, l) },
  { id: "change", group: "change", render: (l) => E.accountCode("CHANGE_EMAIL", SAMPLE.code, 15, `${SAMPLE.base}/account/profile`, { firstName: SAMPLE.name }, l) },
  { id: "signin", group: "signin", render: (l) => E.accountCode("SIGN_IN", SAMPLE.code, 5, `${SAMPLE.base}/login?method=code`, { firstName: SAMPLE.name }, l) },
  { id: "code", group: "code", render: (l) => E.guestCode(SAMPLE.code, 10, l) },
  { id: "welcome", group: "welcome", render: (l) => E.welcome(SAMPLE.name, SAMPLE.patientCode, `${SAMPLE.base}/login`, l) },
  { id: "security", group: "security", render: (l) => E.securityNotice(l.t("emails.security.passwordChangedTitle"), l.t("emails.security.passwordResetBody"), l) },
  { id: "patientInvite", group: "patientInvite", render: (l) => E.accountInvite("patientInvite", `${SAMPLE.base}/activate/TEST-LINK`, "7 days", SAMPLE.name, l) },
  { id: "staffInvite", group: "staffInvite", render: (l) => E.accountInvite("staffInvite", `${SAMPLE.base}/staff-invite/TEST-LINK`, "3 days", SAMPLE.name, l) },
  { id: "practInvite", group: "invite", render: (l) => E.practitionerLink("INVITE", `${SAMPLE.base}/practitioner-invite/TEST-LINK`, "7 days", SAMPLE.name, l) },
  { id: "practReset", group: "practReset", render: (l) => E.practitionerLink("RESET", `${SAMPLE.base}/practitioner-invite/TEST-LINK`, "2 days", SAMPLE.name, l) },
  { id: "newsletter", group: "newsletter", render: (l) => E.centreMessage(l.t("emails.newsletter.subject"), l.t("emails.newsletter.body"), { button: { label: l.t("emails.newsletter.button"), url: `${SAMPLE.base}/newsletter/confirm/TEST-LINK` } }, l) },
  { id: "notification", group: "", render: (l) => E.notification("Your order TEST-1001 has been dispatched", "This is a sample notification. Order, payment and appointment emails use this frame.", l) },
  { id: "message", group: "", render: (l) => E.centreMessage("Your appointment time has changed", "Hello TEST Asha,\n\nThis is a sample Communication Centre message.", {}, l) },
];
export const serviceEmail = (id: string) => SERVICE_EMAILS.find((d) => d.id === id);

/** A translator that records every key it is asked for. */
function tracking(messages: Messages, used: Set<string>): T {
  const base = makeT(messages);
  const t = ((key: string, vars?: Parameters<T>[1]) => { used.add(key); return base(key, vars); }) as T;
  t.maybe = (key, vars) => { used.add(key); return base.maybe(key, vars); };
  t.label = (prefix, code, fallback) => { used.add(`${prefix}.${code}`); return base.label(prefix, code, fallback); };
  return t;
}

/**
 * Renders one service email in one language and lists the wording it is made of: every key the email read, plus the
 * rest of its own group (e.g. all security notice variants), in a stable order. Only "emails.*" keys are editable here.
 */
export function renderServiceEmail(def: Def, messages: Messages, lang: string) {
  const used = new Set<string>();
  const content = def.render({ t: tracking(messages, used), lang });
  const group = def.group ? Object.keys(messages).filter((k) => k.startsWith(`emails.${def.group}.`)) : [];
  const keys = [...new Set([...used, ...group])].filter((k) => k.startsWith("emails.") && k in messages);
  const own = (k: string) => (def.group && k.startsWith(`emails.${def.group}.`) ? 0 : 1);
  keys.sort((a, b) => own(a) - own(b) || a.localeCompare(b));
  return { content, keys };
}
