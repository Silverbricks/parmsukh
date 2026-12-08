// Pure message formatting shared by server and client: {name} placeholders and simple <tag>…</tag> rich text.
export type Messages = Record<string, string>;
export type Vars = Record<string, string | number>;

export function interpolate(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Look a key up; a missing key falls back to English (already merged in), then to the key itself so gaps are visible. */
export function makeT(messages: Messages) {
  const t = (key: string, vars?: Vars) => interpolate(messages[key] ?? key, vars);
  /** Optional lookup: undefined when the key does not exist (for labels built from database codes). */
  t.maybe = (key: string, vars?: Vars) => (key in messages ? interpolate(messages[key], vars) : undefined);
  /** Translated label for a code, or the fallback (usually the English label) when no key exists. */
  t.label = (prefix: string, code: string, fallback?: string) => messages[`${prefix}.${code}`] ?? fallback ?? code;
  return t;
}
export type T = ReturnType<typeof makeT>;

/**
 * Rich text: "Read the <link>privacy policy</link>." with { link: (s) => <a…>{s}</a> }.
 * Tags cannot nest. Returns an array of strings and rendered pieces (React nodes on the caller's side).
 */
export function richParts<N>(text: string, tags: Record<string, (chunk: string) => N>): (string | N)[] {
  const out: (string | N)[] = [];
  const re = /<(\w+)>(.*?)<\/\1>/gs;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const fn = tags[m[1]];
    out.push(fn ? fn(m[2]) : m[2]);
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
