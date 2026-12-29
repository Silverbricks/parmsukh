// Parmsukh-branded, responsive email templates (table layout + inline styles for email clients).
// Rule: emails never contain medical or clinical information – only account and booking logistics.
// Language (SRS LANG-010): every template takes an optional EmailLang; without one it writes English.
import { FILE_MESSAGES } from "@/i18n/messages";
import { interpolate, makeT, type T, type Vars } from "@/i18n/format";

export type EmailContent = { subject: string; html: string; text: string };
/** The recipient's language for an email: a translator plus the HTML lang code. */
export type EmailLang = { t: T; lang: string };
export const EMAIL_EN: EmailLang = { t: makeT(FILE_MESSAGES.en), lang: "en" };

const BRAND = { green: "#2f5d3a", gold: "#b8913a", ivory: "#faf7f0", ink: "#222222", muted: "#5f6368" };

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** HTML-safe message: the text is escaped, then values (escaped too) are filled in; only <b> tags survive. */
function h(l: EmailLang, key: string, vars?: Vars) {
  const safe = vars ? Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, esc(String(v))])) : undefined;
  return interpolate(esc(l.t(key)), safe).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
}
/** Plain-text message: tags removed. */
const p = (l: EmailLang, key: string, vars?: Vars) => l.t(key, vars).replace(/<\/?b>/g, "");

function layout(l: EmailLang, o: { preheader: string; heading: string; paragraphs: string[]; button?: { label: string; url: string }; note?: string; code?: string }) {
  const para = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:${BRAND.ink}">${t}</p>`;
  const button = o.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:6px;background:${BRAND.green}">
<a href="${esc(o.button.url)}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:6px">${esc(o.button.label)}</a></td></tr></table>
<p style="margin:0 0 16px;font-size:13px;line-height:20px;color:${BRAND.muted}">${h(l, "emails.buttonFallback")}<br><span style="word-break:break-all;color:${BRAND.green}">${esc(o.button.url)}</span></p>`
    : "";
  const code = o.code ? `<p style="margin:8px 0 24px;font-size:32px;font-weight:bold;letter-spacing:8px;color:${BRAND.green}">${esc(o.code)}</p>` : "";
  return `<!DOCTYPE html><html lang="${esc(l.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.heading)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.ivory}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.ivory}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
<tr><td style="background:${BRAND.green};padding:20px 28px"><span style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#ffffff">PARMSUKH</span><br><span style="font-size:12px;color:#e8dcc0">${h(l, "emails.brandLine")}</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:30px;color:${BRAND.ink}">${esc(o.heading)}</h1>
${o.paragraphs.map(para).join("\n")}
${code}${button}
${o.note ? `<p style="margin:0;font-size:13px;line-height:20px;color:${BRAND.muted}">${o.note}</p>` : ""}
</td></tr>
<tr><td style="border-top:3px solid ${BRAND.gold};padding:16px 28px;font-size:12px;line-height:18px;color:${BRAND.muted}">
${h(l, "emails.footerBrand")}<br>${h(l, "emails.footerHtml")}</td></tr>
</table></td></tr></table></body></html>`;
}

const text = (l: EmailLang, lines: (string | undefined | false)[]) => `${lines.filter(Boolean).join("\n\n")}\n\n—\n${l.t("emails.footerText")}`;

export type CodePurpose = "VERIFY_EMAIL" | "RESET_PASSWORD" | "CHANGE_EMAIL" | "SIGN_IN";

/**
 * Account codes (Commercial Launch SRS §2, 16 Dec 2026 – replaced the emailed links): the 6-digit code, how long it
 * lasts, and a button to the page where it is typed in. The button never carries the code, so a mail scanner that
 * opens it uses nothing up.
 */
export function accountCode(purpose: CodePurpose, code: string, ttlMin: number, pageUrl: string, o: { firstName?: string; practitioner?: boolean } = {}, l: EmailLang = EMAIL_EN): EmailContent {
  const { t } = l;
  const key = purpose === "RESET_PASSWORD" ? "reset" : purpose === "CHANGE_EMAIL" ? "change" : purpose === "SIGN_IN" ? "signin" : "verify";
  const kind = o.practitioner ? "Practitioner" : "Patient";
  const hiHtml = o.firstName ? h(l, "emails.helloName", { name: o.firstName }) : h(l, "emails.hello");
  const hiText = o.firstName ? t("emails.helloName", { name: o.firstName }) : t("emails.hello");
  const introKey = key === "verify" ? `emails.verify.intro${kind}` : `emails.${key}.body`;
  const preKey = key === "verify" ? `emails.verify.preheader${kind}` : `emails.${key}.preheader`;
  const extra = key === "reset" ? ` ${h(l, "emails.reset.noChange")}` : key === "change" ? ` ${h(l, "emails.change.body2")}` : key === "signin" ? ` ${h(l, "emails.signin.noRequest")}` : "";
  const extraText = key === "reset" ? ` ${t("emails.reset.noChange")}` : key === "change" ? ` ${t("emails.change.body2")}` : key === "signin" ? ` ${t("emails.signin.noRequest")}` : "";
  return {
    subject: t(`emails.${key}.codeSubject`, { code }),
    html: layout(l, {
      preheader: t(preKey), heading: t(`emails.${key}.heading`),
      paragraphs: [hiHtml, h(l, introKey), h(l, "emails.acode.enter")], code,
      button: { label: t("emails.acode.button"), url: pageUrl },
      note: `${h(l, "emails.acode.once", { minutes: ttlMin })} ${h(l, "emails.acode.never")} ${h(l, "emails.ignore")}${extra}`,
    }),
    text: text(l, [hiText, t(introKey), `${t("emails.acode.enter")} ${code}`, `${t("emails.acode.button")}: ${pageUrl}`,
      `${t("emails.acode.once", { minutes: ttlMin })} ${t("emails.acode.never")} ${t("emails.ignore")}${extraText}`]),
  };
}

export function welcome(firstName: string, patientCode: string, loginUrl: string, l: EmailLang = EMAIL_EN): EmailContent {
  const { t } = l;
  return {
    subject: t("emails.welcome.subject"),
    html: layout(l, { preheader: t("emails.welcome.preheader"), heading: t("emails.welcome.heading", { name: esc(firstName) }), paragraphs: [h(l, "emails.welcome.active", { code: patientCode }), h(l, "emails.welcome.body2")], button: { label: t("emails.welcome.button"), url: loginUrl } }),
    text: text(l, [t("emails.welcome.textHeading", { name: firstName }), p(l, "emails.welcome.active", { code: patientCode }), `${t("emails.welcome.loginLabel")}: ${loginUrl}`]),
  };
}

/** title and body are already in the recipient's language (see emails.security.* keys). */
export function securityNotice(title: string, body: string, l: EmailLang = EMAIL_EN): EmailContent {
  const { t } = l;
  return {
    subject: t("emails.security.subject", { title }),
    html: layout(l, { preheader: title, heading: t("emails.security.heading"), paragraphs: [esc(body), h(l, "emails.security.ifYou")], note: h(l, "emails.security.notYou") }),
    text: text(l, [t("emails.security.heading"), body, `${t("emails.security.ifYou")} ${p(l, "emails.security.notYou")}`]),
  };
}

export function guestCode(code: string, ttlMin: number, l: EmailLang = EMAIL_EN): EmailContent {
  const { t } = l;
  return {
    subject: t("emails.code.subject", { code }),
    html: layout(l, { preheader: t("emails.code.preheader", { code }), heading: t("emails.code.heading"), paragraphs: [h(l, "emails.code.intro")], code, note: `${h(l, "emails.code.valid", { minutes: ttlMin })} ${h(l, "emails.ignore")}` }),
    text: text(l, [t("emails.code.text", { code }), `${t("emails.code.valid", { minutes: ttlMin })} ${t("emails.ignore")}`]),
  };
}

/** Booking / order updates (appointment confirmations etc.). The message must contain no clinical details. Caller supplies subject/message in the recipient's language. */
/**
 * A notification (order, booking, enquiry): heading = subject; the message is plain text. A blank line starts a new
 * paragraph and a single line break stays a line break (29 Dec 2026, so an acknowledgement reads as a letter). Escaped.
 */
export function notification(subject: string, message: string, l: EmailLang = EMAIL_EN): EmailContent {
  const s = subject.startsWith("PARMSUKH") ? subject : `PARMSUKH: ${subject}`;
  const paragraphs = message.replace(/^PARMSUKH:\s*/, "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => esc(x).replace(/\n/g, "<br>"));
  return {
    subject: s,
    html: layout(l, { preheader: message.replace(/\s+/g, " ").slice(0, 120), heading: subject.replace(/^PARMSUKH:\s*/, ""), paragraphs }),
    text: text(l, [message]),
  };
}

/** Practitioner invitation (INVITE) or admin "Reset login" (RESET). Never contains a password: the practitioner sets their own. */
export function practitionerLink(kind: "INVITE" | "RESET", link: string, validFor: string, name: string, l: EmailLang = EMAIL_EN): EmailContent {
  const { t } = l;
  const k = kind === "INVITE" ? "invite" : "practReset";
  const note = `${h(l, `emails.${k}.validFor`, { validFor })} ${h(l, "emails.ignore")}`;
  return {
    subject: t(`emails.${k}.subject`),
    html: layout(l, { preheader: t(`emails.${k}.preheader`), heading: t(`emails.${k}.heading`), paragraphs: [h(l, "emails.helloName", { name }), h(l, `emails.${k}.body`), h(l, `emails.${k}.body2`)], button: { label: t(`emails.${k}.button`), url: link }, note }),
    text: text(l, [t("emails.helloName", { name }), p(l, `emails.${k}.body`), p(l, `emails.${k}.body2`), `${t(`emails.${k}.button`)}: ${link}`, `${p(l, `emails.${k}.validFor`, { validFor })} ${t("emails.ignore")}`]),
  };
}

/**
 * Account invitations (P2, 18 Dec 2026): a staff-registered patient activating their online account ("patientInvite") or a
 * new staff member ("staffInvite"). Never a password or any health information: the person sets their own password.
 */
export function accountInvite(k: "patientInvite" | "staffInvite", link: string, validFor: string, name: string, l: EmailLang = EMAIL_EN): EmailContent {
  const { t } = l;
  const note = `${h(l, `emails.${k}.validFor`, { validFor })} ${h(l, "emails.ignore")}`;
  return {
    subject: t(`emails.${k}.subject`),
    html: layout(l, { preheader: t(`emails.${k}.preheader`), heading: t(`emails.${k}.heading`), paragraphs: [h(l, "emails.helloName", { name }), h(l, `emails.${k}.body`), h(l, `emails.${k}.body2`)], button: { label: t(`emails.${k}.button`), url: link }, note }),
    text: text(l, [t("emails.helloName", { name }), p(l, `emails.${k}.body`), p(l, `emails.${k}.body2`), `${t(`emails.${k}.button`)}: ${link}`, `${p(l, `emails.${k}.validFor`, { validFor })} ${t("emails.ignore")}`]),
  };
}

/**
 * Communication Centre message (P3): the text staff wrote, already filled in for this person. Plain paragraphs only (no
 * HTML from staff), an optional button, and for marketing an unsubscribe line. Addendum AD P2: an optional inbox preview
 * line (otherwise the start of the first paragraph) and an optional hand-written plain-text version (otherwise made from
 * the body); the plain text still gets the button link, unsubscribe line and footer.
 */
export function centreMessage(subject: string, body: string, o: { button?: { label: string; url: string }; unsubscribeUrl?: string; preheader?: string; plainText?: string } = {}, l: EmailLang = EMAIL_EN): EmailContent {
  const paras = body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const unsub = o.unsubscribeUrl ? `${h(l, "emails.unsubscribe")} <a href="${esc(o.unsubscribeUrl)}" style="color:${BRAND.green}">${esc(o.unsubscribeUrl)}</a>` : undefined;
  return {
    subject: subject.startsWith("PARMSUKH") ? subject : `PARMSUKH: ${subject}`,
    html: layout(l, { preheader: o.preheader?.trim() || (paras[0]?.slice(0, 120) ?? subject), heading: subject, paragraphs: paras.map((x) => esc(x).replace(/\n/g, "<br>")), button: o.button, note: unsub }),
    text: text(l, [subject, ...(o.plainText?.trim() ? [o.plainText.trim()] : paras), o.button && `${o.button.label}: ${o.button.url}`, o.unsubscribeUrl && `${l.t("emails.unsubscribe")} ${o.unsubscribeUrl}`]),
  };
}
