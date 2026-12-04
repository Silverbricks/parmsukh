import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Email delivery over SMTP (works with Google Workspace/Gmail, Zoho, Brevo, Resend, SES, ...).
 * Settings: SMTP_HOST, SMTP_PORT (465 = TLS, otherwise STARTTLS), SMTP_USER, SMTP_PASS, SMTP_FROM.
 */

export type EmailResult = { ok: true } | { ok: false; error: string };

let transporter: Transporter | undefined;

export const emailConfigured = () => Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_FROM?.trim());

function transport() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASS ?? "" } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<EmailResult> {
  if (!emailConfigured()) return { ok: false, error: "SMTP not configured" };
  try {
    await transport().sendMail({ from: process.env.SMTP_FROM!.trim(), to, subject, text, html: html ?? `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>` });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function sendOtpEmail(to: string, code: string, ttlMin: number) {
  const text = `Your PARMSUKH verification code is ${code}.\n\nIt is valid for ${ttlMin} minutes. If you did not request it, you can ignore this email.`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#222">
<p>Your PARMSUKH verification code is</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px;margin:12px 0">${code}</p>
<p>It is valid for ${ttlMin} minutes. If you did not request it, you can ignore this email.</p></div>`;
  return sendEmail(to, `${code} is your PARMSUKH verification code`, text, html);
}

/** For logs: "ma***@gmail.com". */
export const maskEmail = (e: string) => e.replace(/^(.{0,2})[^@]*/, "$1***");
