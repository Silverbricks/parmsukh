// Server-component version of rich text (no client context needed).
import { richParts } from "./format";

export function Rich({ text, tags }: { text: string; tags: Record<string, (chunk: string) => React.ReactNode> }) {
  return <>{richParts(text, tags).map((p, i) => (typeof p === "string" ? p : <span key={i} className="contents">{p}</span>))}</>;
}
