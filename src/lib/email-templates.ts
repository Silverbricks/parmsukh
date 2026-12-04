// Parmsukh-branded, responsive email templates (table layout + inline styles for email clients).
// Rule: emails never contain medical or clinical information – only account and booking logistics.

export type EmailContent = { subject: string; html: string; text: string };

const BRAND = { green: "#2f5d3a", gold: "#b8913a", ivory: "#faf7f0", ink: "#222222", muted: "#5f6368" };

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(o: { preheader: string; heading: string; paragraphs: string[]; button?: { label: string; url: string }; note?: string; code?: string }) {
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:${BRAND.ink}">${t}</p>`;
  const button = o.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:6px;background:${BRAND.green}">
<a href="${esc(o.button.url)}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:6px">${esc(o.button.label)}</a></td></tr></table>
<p style="margin:0 0 16px;font-size:13px;line-height:20px;color:${BRAND.muted}">If the button does not work, copy this link into your browser:<br><span style="word-break:break-all;color:${BRAND.green}">${esc(o.button.url)}</span></p>`
    : "";
  const code = o.code ? `<p style="margin:8px 0 24px;font-size:32px;font-weight:bold;letter-spacing:8px;color:${BRAND.green}">${esc(o.code)}</p>` : "";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.heading)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.ivory}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.ivory}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:10px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
<tr><td style="background:${BRAND.green};padding:20px 28px"><span style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#ffffff">PARMSUKH</span><br><span style="font-size:12px;color:#e8dcc0">Homoeopathy &amp; Ayurveda · Bathinda</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:30px;color:${BRAND.ink}">${esc(o.heading)}</h1>
${o.paragraphs.map(p).join("\n")}
${code}${button}
${o.note ? `<p style="margin:0;font-size:13px;line-height:20px;color:${BRAND.muted}">${o.note}</p>` : ""}
</td></tr>
<tr><td style="border-top:3px solid ${BRAND.gold};padding:16px 28px;font-size:12px;line-height:18px;color:${BRAND.muted}">
This is an automated message from PARMSUKH. Please do not reply to this email. For medical emergencies call 112.</td></tr>
</table></td></tr></table></body></html>`;
}

const text = (lines: (string | undefined | false)[]) => `${lines.filter(Boolean).join("\n\n")}\n\n—\nPARMSUKH · This is an automated message. For medical emergencies call 112.`;
const ignore = "If you did not request this, you can safely ignore this email.";

export function verifyEmail(link: string, ttlMin: number, firstName?: string, account: "patient" | "practitioner" = "patient"): EmailContent {
  const hi = firstName ? `Hello ${esc(firstName)},` : "Hello,";
  if (account === "practitioner") {
    const intro = "Thank you for registering as a practitioner with PARMSUKH. Please confirm your email address. You can then sign in, complete your profile and submit it for verification.";
    return {
      subject: "Verify your email for PARMSUKH",
      html: layout({ preheader: "Confirm your email address to continue your practitioner registration.", heading: "Verify your email", paragraphs: [hi, intro], button: { label: "Verify email address", url: link }, note: `This link can be used once and expires in ${ttlMin} minutes. ${ignore}` }),
      text: text([firstName ? `Hello ${firstName},` : "Hello,", intro, `Verify email address: ${link}`, `This link can be used once and expires in ${ttlMin} minutes. ${ignore}`]),
    };
  }
  return {
    subject: "Verify your email for PARMSUKH",
    html: layout({ preheader: "Confirm your email address to activate your patient account.", heading: "Verify your email", paragraphs: [hi, "Thank you for registering with PARMSUKH. Please confirm your email address to activate your patient account."], button: { label: "Verify email address", url: link }, note: `This link can be used once and expires in ${ttlMin} minutes. ${ignore}` }),
    text: text([firstName ? `Hello ${firstName},` : "Hello,", "Thank you for registering with PARMSUKH. Please confirm your email address to activate your patient account.", `Verify email address: ${link}`, `This link can be used once and expires in ${ttlMin} minutes. ${ignore}`]),
  };
}

export function verificationExpired(link: string, ttlMin: number): EmailContent {
  return {
    subject: "Your PARMSUKH verification link expired – here is a new one",
    html: layout({ preheader: "Your previous link expired. Use this new link to verify your email.", heading: "Your verification link expired", paragraphs: ["The link you used to verify your email address has expired. Here is a new one."], button: { label: "Verify email address", url: link }, note: `This new link can be used once and expires in ${ttlMin} minutes. ${ignore}` }),
    text: text(["The link you used to verify your email address has expired. Here is a new one.", `Verify email address: ${link}`, `This new link can be used once and expires in ${ttlMin} minutes. ${ignore}`]),
  };
}

export function passwordReset(link: string, ttlMin: number): EmailContent {
  return {
    subject: "Reset your PARMSUKH password",
    html: layout({ preheader: "Choose a new password for your patient account.", heading: "Reset your password", paragraphs: ["We received a request to reset the password for your PARMSUKH patient account."], button: { label: "Choose a new password", url: link }, note: `This link can be used once and expires in ${ttlMin} minutes. ${ignore} Your password will not change unless you use the link.` }),
    text: text(["We received a request to reset the password for your PARMSUKH patient account.", `Choose a new password: ${link}`, `This link can be used once and expires in ${ttlMin} minutes. ${ignore}`]),
  };
}

export function emailChange(link: string, ttlMin: number): EmailContent {
  return {
    subject: "Confirm your new PARMSUKH email address",
    html: layout({ preheader: "Confirm this address for your patient account.", heading: "Confirm your new email address", paragraphs: ["Please confirm that you want to use this address for your PARMSUKH patient account. Your email will not change until you confirm."], button: { label: "Confirm new email address", url: link }, note: `This link can be used once and expires in ${ttlMin} minutes. ${ignore}` }),
    text: text(["Please confirm that you want to use this address for your PARMSUKH patient account.", `Confirm new email address: ${link}`, `This link can be used once and expires in ${ttlMin} minutes. ${ignore}`]),
  };
}

export function welcome(firstName: string, patientCode: string, loginUrl: string): EmailContent {
  return {
    subject: "Welcome to PARMSUKH",
    html: layout({ preheader: "Your patient account is active.", heading: `Welcome, ${esc(firstName)}`, paragraphs: [`Your email address is verified and your PARMSUKH patient account is active. Your Patient ID is <b>${esc(patientCode)}</b>.`, "You can now book consultations, view your appointments and orders, and manage your profile online."], button: { label: "Log in to your account", url: loginUrl } }),
    text: text([`Welcome, ${firstName}.`, `Your email address is verified and your PARMSUKH patient account is active. Your Patient ID is ${patientCode}.`, `Log in: ${loginUrl}`]),
  };
}

export function securityNotice(title: string, body: string): EmailContent {
  return {
    subject: `PARMSUKH security notice: ${title}`,
    html: layout({ preheader: title, heading: "Account security notice", paragraphs: [esc(body), "If this was you, no action is needed."], note: "<b>If this was not you</b>, reset your password straight away and contact the clinic." }),
    text: text(["Account security notice", body, "If this was you, no action is needed. If this was not you, reset your password straight away and contact the clinic."]),
  };
}

export function guestCode(code: string, ttlMin: number): EmailContent {
  return {
    subject: `${code} is your PARMSUKH verification code`,
    html: layout({ preheader: `Your verification code is ${code}.`, heading: "Your verification code", paragraphs: ["Your PARMSUKH verification code is"], code, note: `It is valid for ${ttlMin} minutes. ${ignore}` }),
    text: text([`Your PARMSUKH verification code is ${code}.`, `It is valid for ${ttlMin} minutes. ${ignore}`]),
  };
}

/** Booking / order updates (appointment confirmations etc.). The message must contain no clinical details. */
export function notification(subject: string, message: string): EmailContent {
  const s = subject.startsWith("PARMSUKH") ? subject : `PARMSUKH: ${subject}`;
  return {
    subject: s,
    html: layout({ preheader: message.slice(0, 120), heading: subject.replace(/^PARMSUKH:\s*/, ""), paragraphs: [esc(message.replace(/^PARMSUKH:\s*/, ""))] }),
    text: text([message]),
  };
}
