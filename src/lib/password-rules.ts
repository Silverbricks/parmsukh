import { COMMON_PASSWORD_LIST } from "./common-passwords";

/**
 * Password rules (owner "Easy Login" decision 2026-12-20). Patients need at least 6 characters, staff 8; 12 or more is
 * encouraged. Every password is checked against a built-in list of the most common and leaked passwords (no outside
 * service), the site's own name, one repeated character, simple sequences, and the local part of the account's email.
 * Returns the problem's message key (auth.msg.*), or null when the password may be used.
 */

let common: Set<string> | undefined;
// The site's own list from before 2026-12-20 (kept in full) plus local variants.
const COMMON_EXTRA = [
  "password123", "1234567890", "qwerty1234", "parmsukh123", "password@123", "iloveyou12", "welcome123", "abcd123456",
  "password", "password1", "password@1", "12345678", "123456789", "87654321", "qwerty12", "qwertyui", "abcd1234", "abc12345",
  "iloveyou", "welcome1", "parmsukh", "parmsukh1", "parmsukh@1", "admin123", "admin@123", "india123", "india@123", "asdf1234", "sunshine",
  "parmsukh12", "parmsukh@123", "abcd@1234", "welcome@123",
];
const commonSet = () => (common ??= new Set([...COMMON_PASSWORD_LIST.split("\n"), ...COMMON_EXTRA]));

const SEQUENCES = ["0123456789", "9876543210", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
/** "123456", "abcdef", "qwerty" and the like: a run taken from one of the common sequences. */
const isSequence = (pw: string) => pw.length >= 4 && SEQUENCES.some((s) => s.includes(pw));

export type PasswordProblem = "pwMin" | "pwMax" | "pwCommon" | "pwEmail";

export function passwordIssue(pw: string, opts: { min: number; email?: string | null }): PasswordProblem | null {
  if (pw.length < opts.min) return "pwMin";
  if (pw.length > 128) return "pwMax";
  const lower = pw.toLowerCase();
  if (commonSet().has(lower) || /^(.)\1+$/.test(pw) || isSequence(lower)) return "pwCommon";
  const local = opts.email?.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 4 && lower.includes(local)) return "pwEmail";
  return null;
}

