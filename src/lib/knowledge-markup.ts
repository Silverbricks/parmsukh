/**
 * Parser for the Knowledge Centre "markdown-lite" body format (documented in src/lib/knowledge.ts).
 * Produces plain data; React rendering is in src/components/knowledge/article-body.tsx. No HTML is ever
 * passed through: every character of text ends up as a React text node.
 */
import { canonicalLink } from "./url-map";
import { EVIDENCE_LEVELS, type EvidenceLevel } from "./knowledge-systems";

export type Inline = { t: "text"; v: string } | { t: "b"; v: string } | { t: "link"; v: string; href: string };
export type BoxKind = "warning" | "emergency" | "note" | "traditional" | "science";
export type Block =
  | { t: "h2"; id: string; text: string }
  | { t: "h3"; id: string; text: string }
  | { t: "p"; inl: Inline[] }
  | { t: "ul"; items: Inline[][] }
  | { t: "ol"; items: Inline[][] }
  | { t: "box"; kind: BoxKind; inl: Inline[] }
  | { t: "timeline"; items: { when: string; inl: Inline[] }[] }
  | { t: "widget"; name: string }
  | { t: "evidence"; level: EvidenceLevel; inl: Inline[] };

/** "[evidence:moderate] claim text" marks one claim with how strong its evidence is. */
const EVIDENCE_LINE = /^\[evidence:([a-z]+)\]\s+(.+)$/;
const BOXES: Record<string, BoxKind> = { "!>": "warning", "E>": "emergency", "i>": "note", "T>": "traditional", "S>": "science" };
export const WIDGETS = ["diagram:preparation", "diagram:dilution", "tool:label", "tool:potency", "find-help", "tool:breathing", "tool:checklist"] as const;

/**
 * Only site-relative links and https links are allowed. A site link written with an old address (before the URL
 * standardisation) is shown at its canonical address, so content never sends a reader through a redirect.
 */
export function safeHref(href: string): string | null {
  const h = href.trim();
  if (/^\/(?!\/)[\w\-./?=&#%]*$/.test(h)) return canonicalLink(h);
  if (/^https:\/\/[^\s"'<>]+$/.test(h)) return h;
  return null;
}

export function parseInline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ t: "text", v: s.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: "b", v: m[1] });
    else {
      const href = safeHref(m[3]);
      out.push(href ? { t: "link", v: m[2], href } : { t: "text", v: m[2] });
    }
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: "text", v: s.slice(last) });
  return out;
}

export function slugId(text: string, used: Set<string>) {
  const base = text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/(^-|-$)/g, "").slice(0, 60) || "section";
  let id = base, n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  const used = new Set<string>();
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let para: string[] = [];
  const flush = () => { if (para.length) { blocks.push({ t: "p", inl: parseInline(para.join(" ")) }); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) { flush(); continue; }
    const widget = line.match(/^\[\[([a-z:-]+)\]\]$/);
    if (widget) { flush(); if ((WIDGETS as readonly string[]).includes(widget[1])) blocks.push({ t: "widget", name: widget[1] }); continue; }
    const ev = line.match(EVIDENCE_LINE);
    if (ev && (EVIDENCE_LEVELS as readonly string[]).includes(ev[1])) {
      flush();
      const text = [ev[2]];
      while (i + 1 < lines.length && lines[i + 1].trim() && !isBlockStart(lines[i + 1].trim())) text.push(lines[++i].trim());
      blocks.push({ t: "evidence", level: ev[1] as EvidenceLevel, inl: parseInline(text.join(" ")) });
      continue;
    }
    if (line.startsWith("### ")) { flush(); const text = line.slice(4).trim(); blocks.push({ t: "h3", id: slugId(text, used), text }); continue; }
    if (line.startsWith("## ")) { flush(); const text = line.slice(3).trim(); blocks.push({ t: "h2", id: slugId(text, used), text }); continue; }
    const box = BOXES[line.slice(0, 2)];
    if (box && line[2] === " ") {
      flush();
      // A box continues on following lines until a blank line.
      const text = [line.slice(3)];
      while (i + 1 < lines.length && lines[i + 1].trim() && !isBlockStart(lines[i + 1].trim())) text.push(lines[++i].trim());
      blocks.push({ t: "box", kind: box, inl: parseInline(text.join(" ")) });
      continue;
    }
    if (/^~\s/.test(line)) {
      flush();
      const items: { when: string; inl: Inline[] }[] = [];
      let j = i;
      while (j < lines.length && /^~\s/.test(lines[j].trim())) {
        const m = lines[j].trim().slice(2).split("|");
        items.push({ when: (m[0] ?? "").trim(), inl: parseInline(m.slice(1).join("|").trim()) });
        j++;
      }
      i = j - 1;
      blocks.push({ t: "timeline", items });
      continue;
    }
    if (/^[-*]\s/.test(line) || /^\d+\.\s/.test(line)) {
      flush();
      const ordered = /^\d+\.\s/.test(line);
      const items: Inline[][] = [];
      let j = i;
      while (j < lines.length) {
        const l = lines[j].trim();
        if (ordered ? /^\d+\.\s/.test(l) : /^[-*]\s/.test(l)) items.push(parseInline(l.replace(ordered ? /^\d+\.\s+/ : /^[-*]\s+/, "")));
        else if (l && !isBlockStart(l) && items.length) items[items.length - 1].push({ t: "text", v: " " }, ...parseInline(l));
        else break;
        j++;
      }
      i = j - 1;
      blocks.push(ordered ? { t: "ol", items } : { t: "ul", items });
      continue;
    }
    para.push(line);
  }
  flush();
  return blocks;
}

function isBlockStart(l: string) {
  return /^(#{2,3} |[-*] |\d+\. |~ |\[\[|\[evidence:)/.test(l) || (!!BOXES[l.slice(0, 2)] && l[2] === " ");
}

/** "On this page" entries. */
export const outline = (blocks: Block[]) => blocks.filter((b): b is Extract<Block, { t: "h2" }> => b.t === "h2").map((b) => ({ id: b.id, text: b.text }));

/** Plain text for search and SEO fallbacks. */
export function plainText(body: string) {
  return parseBody(body).map((b) => {
    const inl = (x: Inline[]) => x.map((i) => i.v).join("");
    switch (b.t) {
      case "h2": case "h3": return b.text;
      case "p": case "box": case "evidence": return inl(b.inl);
      case "ul": case "ol": return b.items.map(inl).join(" ");
      case "timeline": return b.items.map((i) => `${i.when} ${inl(i.inl)}`).join(" ");
      default: return "";
    }
  }).join(" ");
}
