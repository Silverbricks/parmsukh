import type { Messages } from "./format";
import { PUBLIC_KEYS, PUBLIC_PARTIAL_KEYS, WHOLE_NAMESPACES } from "./public-messages";

/**
 * The browser of a public page receives only the messages the public pages can use (scripts/public-messages.mjs):
 * about half the dictionary, embedded in every page. The staff, practitioner and account areas receive everything.
 */
const FULL_AREAS = ["/admin", "/account", "/practitioner", "/superadmin"];
export const needsAllMessages = (path: string) => FULL_AREAS.some((a) => path === a || path.startsWith(`${a}/`));

const KEYS = new Set(PUBLIC_KEYS);
const WHOLE = new Set(WHOLE_NAMESPACES);
/** Is this message key one a public page can use? (a whole namespace, a listed key or a key under it, or a key
 *  starting with a partial prefix that code finishes, e.g. `contact.faq.a${n}`) */
export function isPublicKey(key: string) {
  const parts = key.split(".");
  if (WHOLE.has(parts[0])) return true;
  for (let i = 2; i <= parts.length; i++) if (KEYS.has(parts.slice(0, i).join("."))) return true;
  return PUBLIC_PARTIAL_KEYS.some((p) => key.startsWith(p));
}
export function publicMessages(all: Messages): Messages {
  const out: Messages = {};
  for (const k in all) if (isPublicKey(k)) out[k] = all[k];
  return out;
}
