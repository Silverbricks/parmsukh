/**
 * Owner-approved content corrections of 15 Dec 2026 (headings check of the published Knowledge Centre content).
 *
 *  A. Headings: sentence case for 7 Homoeopathy titles and 19 SEO titles; "Homoeopathy" lower-case mid-sentence (proper
 *     names such as acts, councils and journals kept); "5. The individual approach" moved before the preparation diagram
 *     so the numbered principles run 1–5; a "Where to go next" list on the 7 Homoeopathy articles that had none
 *     (English, Hindi and Punjabi).
 *  B. Yoga and breathing basics: Patanjali's definition of yoga (Yoga Sutra 1.2) and the eight aids (2.29), with two
 *     public-domain references.
 *
 * Translations: when the English changes, a Hindi/Punjabi translation that was current stays current (its source hash
 * is recalculated); one that was already out of date stays out of date. Hindi/Punjabi bodies get the same structural
 * changes (section order, "Where to go next").
 *
 * Usage inside the app container (from /app):  ./node_modules/.bin/tsx ops/content/2026-12-15-content-fixes.ts
 * prints every change and writes nothing.  APPLY=1 writes in one transaction, bumps each changed article's version and
 * writes an audit entry per item. Running it again changes nothing (idempotent).
 */
import { PrismaClient } from "@prisma/client";
import { sourceHash } from "../../src/lib/content-fields";

type Loc = "en" | "hi" | "pa";

// ---- A1. Titles and SEO titles (sentence case) ----
export const TITLES: Record<string, { from: string; to: string; hi?: string; pa?: string }> = {
  "benefits-and-limitations": { from: "Benefits and Limitations of Homoeopathy", to: "Benefits and limitations of homoeopathy" },
  "side-effects-and-safety": { from: "Are Homoeopathic Medicines Safe?", to: "Are homoeopathic medicines safe?" },
  "how-to-use-safely": { from: "How to Use Homoeopathic Medicines Safely", to: "How to use homoeopathic medicines safely" },
  "homoeopathy-for-children": { from: "Homoeopathy for Children and Babies", to: "Homoeopathy for children and babies" },
  "homoeopathy-during-pregnancy": { from: "Homoeopathy During Pregnancy and Breastfeeding", to: "Homoeopathy during pregnancy and breastfeeding" },
  "adults-and-older-people": { from: "Homoeopathy for Adults and Older People", to: "Homoeopathy for adults and older people" },
  "when-to-contact-a-doctor": { from: "When to Contact a Doctor", to: "When to contact a doctor" },
};

export const SEO_TITLES: Record<string, string> = {
  "Homoeopathy: Claimed Benefits, Evidence and Limits": "Homoeopathy: claimed benefits, evidence and limits",
  "Are Homoeopathic Medicines Safe? Risks and Warning Signs": "Are homoeopathic medicines safe? Risks and warning signs",
  "Using Homoeopathic Medicines Safely: A Practical Guide": "Using homoeopathic medicines safely: a practical guide",
  "Homoeopathy for Children and Babies: Safety First": "Homoeopathy for children and babies: safety first",
  "Homoeopathy in Pregnancy: What to Check First": "Homoeopathy in pregnancy: what to check first",
  "Homoeopathy for Adults and Older People: Using It Safely": "Homoeopathy for adults and older people: using it safely",
  "When to Contact a Doctor: Emergency, Urgent or Routine": "When to contact a doctor: emergency, urgent or routine",
  "What Is Natural Wellness? Everyday Habits for Health": "What is natural wellness? Everyday habits for health",
  "Balanced Everyday Eating: A Simple Indian Guide": "Balanced everyday eating: a simple Indian guide",
  "Staying Active Every Day: How Much and How to Start": "Staying active every day: how much and how to start",
  "Looking After Your Mental Wellbeing: Simple Daily Steps": "Looking after your mental wellbeing: simple daily steps",
  "Healthy Sleep Habits: How Much Sleep You Need": "Healthy sleep habits: how much sleep you need",
  "Drinking Enough Water: Hydration and Heat Safety": "Drinking enough water: hydration and heat safety",
  "Yoga and Breathing Basics: Starting Safely": "Yoga and breathing basics: starting safely",
  "A Healthier Home: Air, Safety and Surroundings": "A healthier home: air, safety and surroundings",
  "Healthy Ageing: Everyday Habits for Older Adults": "Healthy ageing: everyday habits for older adults",
  "Everyday Hygiene: Hands, Teeth, Skin, Feet and Food": "Everyday hygiene: hands, teeth, skin, feet and food",
  "Social Connection, Loneliness and Family Wellbeing": "Social connection, loneliness and family wellbeing",
  "Planning a Healthy Day: A Realistic Daily Routine": "Planning a healthy day: a realistic daily routine",
};

/** Link text that used an old title: "[Old](" → "[New](" (English only; other languages have no letter case). */
export function fixLinkTitles(s: string) {
  for (const t of Object.values(TITLES)) s = s.split(`[${t.from}](`).join(`[${t.to}](`);
  return s;
}

// ---- A2. "Homoeopathy"/"Homoeopathic" in lower case mid-sentence, proper names kept ----
const PROPER_AFTER = /^ (Act|Central|Council|Medical|Pharmacopoeia|Journal|Association|Society|Research|Department|Medicine Board|\()/;
const PROPER_BEFORE = /(Research in|Commission for|School of|College of|Faculty of|Institute of|Medicine and|Systems of Medicine and|Department of|Ministry of|Society of|Journal of|Council for|Board of) $/;
export function lowerMid(s: string, changes?: string[]) {
  return s.replace(/(?<=[a-z0-9,;:)"'’] )(Homoeopathy|Homoeopathic|Homoeopaths?)\b/g, (word: string, _w: string, at: number) => {
    const before = s.slice(Math.max(0, at - 45), at);
    const after = s.slice(at + word.length, at + word.length + 25);
    const prevWord = before.trimEnd().split(/\s+/).pop() ?? "";
    if (/^[A-Z]/.test(prevWord) || PROPER_BEFORE.test(before) || PROPER_AFTER.test(after)) return word;
    // Sentence start after "? " / "! " / ". " is already excluded by the look-behind (those characters are not listed).
    changes?.push(`…${before.slice(-30)}[${word}]${after.slice(0, 15)}…`);
    return word.toLowerCase();
  });
}

// ---- A3. Section order in "How homoeopathy is said to work" ----
const PREPARED: Record<Loc, string> = {
  en: "## How a homoeopathic medicine is prepared",
  hi: "## होम्योपैथिक दवा कैसे तैयार की जाती है",
  pa: "## ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈ ਕਿਵੇਂ ਤਿਆਰ ਹੁੰਦੀ ਹੈ",
};
/** Moves the "## 5. …" section to just before the preparation section. No change if already in order. */
export function movePrincipleFive(body: string, loc: Loc) {
  const prep = body.indexOf(PREPARED[loc] + "\n");
  const five = body.indexOf("\n## 5. ");
  if (prep < 0 || five < 0 || five < prep) return body;
  const start = five + 1;
  const next = body.indexOf("\n## ", start + 3);
  const end = next < 0 ? body.length : next + 1;
  const section = body.slice(start, end).replace(/\n*$/, "\n\n");
  const without = body.slice(0, start) + body.slice(end);
  const p = without.indexOf(PREPARED[loc] + "\n");
  return (without.slice(0, p) + section + without.slice(p)).replace(/\n{3,}/g, "\n\n").replace(/\n+$/, body.endsWith("\n") ? "\n" : "");
}

// ---- A4. "Where to go next" on the 7 later Homoeopathy articles ----
const NEXT_HEADING: Record<Loc, string> = { en: "## Where to go next", hi: "## आगे कहाँ जाएँ", pa: "## ਅੱਗੇ ਕੀ ਪੜ੍ਹੀਏ" };
type Link = { slug: string; en: string; hi: string; pa: string; href?: string };
const L: Record<string, Link> = {
  evidence: { slug: "scientific-evidence", en: "What does the scientific evidence say?", hi: "वैज्ञानिक प्रमाण क्या कहते हैं?", pa: "ਵਿਗਿਆਨਕ ਸਬੂਤ ਕੀ ਕਹਿੰਦੇ ਹਨ?" },
  safe: { slug: "side-effects-and-safety", en: "Are homoeopathic medicines safe?", hi: "क्या होम्योपैथिक दवाएँ सुरक्षित हैं?", pa: "ਕੀ ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈਆਂ ਸੁਰੱਖਿਅਤ ਹਨ?" },
  use: { slug: "how-to-use-safely", en: "How to use homoeopathic medicines safely", hi: "होम्योपैथिक दवाओं का सुरक्षित उपयोग कैसे करें", pa: "ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈਆਂ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਕਿਵੇਂ ਵਰਤੀਏ" },
  doctor: { slug: "when-to-contact-a-doctor", en: "When to contact a doctor", hi: "डॉक्टर से कब संपर्क करें", pa: "ਡਾਕਟਰ ਨਾਲ ਕਦੋਂ ਸੰਪਰਕ ਕਰੀਏ" },
  medicines: { slug: "homoeopathic-medicines", en: "Homoeopathic medicines: what they are and how to read a label", hi: "होम्योपैथिक दवाएँ: ये क्या हैं और लेबल कैसे पढ़ें", pa: "ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈਆਂ: ਇਹ ਕੀ ਹਨ ਅਤੇ ਲੇਬਲ ਕਿਵੇਂ ਪੜ੍ਹੀਏ" },
  works: { slug: "how-homoeopathy-works", en: "How homoeopathy is said to work", hi: "होम्योपैथी के काम करने का दावा कैसे किया जाता है", pa: "ਹੋਮਿਓਪੈਥੀ ਦੇ ਕੰਮ ਕਰਨ ਬਾਰੇ ਕੀ ਕਿਹਾ ਜਾਂਦਾ ਹੈ" },
  children: { slug: "homoeopathy-for-children", en: "Homoeopathy for children and babies", hi: "बच्चों और शिशुओं के लिए होम्योपैथी", pa: "ਬੱਚਿਆਂ ਅਤੇ ਨਿਆਣਿਆਂ ਲਈ ਹੋਮਿਓਪੈਥੀ" },
  pregnancy: { slug: "homoeopathy-during-pregnancy", en: "Homoeopathy during pregnancy and breastfeeding", hi: "गर्भावस्था और स्तनपान के दौरान होम्योपैथी", pa: "ਗਰਭ ਅਵਸਥਾ ਅਤੇ ਦੁੱਧ ਪਿਲਾਉਣ ਦੌਰਾਨ ਹੋਮਿਓਪੈਥੀ" },
  faqs: { slug: "faqs", en: "Frequently asked questions", hi: "अक्सर पूछे जाने वाले सवाल", pa: "ਅਕਸਰ ਪੁੱਛੇ ਜਾਂਦੇ ਸਵਾਲ", href: "/knowledge-centre/faqs" },
};

/** Per article: the closing link-only paragraph to replace (by language; null = keep the paragraph and add the list after it). */
export const NEXT: Record<string, { links: Link[]; replace: Record<Loc, string> | null }> = {
  "benefits-and-limitations": {
    links: [L.evidence, L.safe, L.works],
    replace: {
      en: "Read more in [What does the scientific evidence say?](/knowledge-centre/scientific-evidence) and [Are Homoeopathic Medicines Safe?](/knowledge-centre/side-effects-and-safety).",
      hi: "और पढ़ें: [वैज्ञानिक प्रमाण क्या कहते हैं?](/knowledge-centre/scientific-evidence) और [क्या होम्योपैथिक दवाएँ सुरक्षित हैं?](/knowledge-centre/side-effects-and-safety)।",
      pa: "ਹੋਰ ਪੜ੍ਹੋ: [ਵਿਗਿਆਨਕ ਸਬੂਤ ਕੀ ਕਹਿੰਦੇ ਹਨ?](/knowledge-centre/scientific-evidence) ਅਤੇ [ਕੀ ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈਆਂ ਸੁਰੱਖਿਅਤ ਹਨ?](/knowledge-centre/side-effects-and-safety)।",
    },
  },
  "side-effects-and-safety": {
    links: [L.use, L.medicines, L.doctor],
    replace: {
      en: "For practical steps, read [How to Use Homoeopathic Medicines Safely](/knowledge-centre/how-to-use-safely).",
      hi: "व्यावहारिक कदमों के लिए पढ़ें [होम्योपैथिक दवाओं का सुरक्षित उपयोग कैसे करें](/knowledge-centre/how-to-use-safely)।",
      pa: "ਅਮਲੀ ਕਦਮਾਂ ਲਈ ਪੜ੍ਹੋ [ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈਆਂ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਕਿਵੇਂ ਵਰਤੀਏ](/knowledge-centre/how-to-use-safely)।",
    },
  },
  "how-to-use-safely": { links: [L.safe, L.medicines, L.doctor], replace: null },
  "homoeopathy-for-children": {
    links: [L.doctor, L.pregnancy, L.use],
    replace: {
      en: "Read more in [When to Contact a Doctor](/knowledge-centre/when-to-contact-a-doctor).",
      hi: "और पढ़ें: [डॉक्टर से कब संपर्क करें](/knowledge-centre/when-to-contact-a-doctor)।",
      pa: "ਹੋਰ ਪੜ੍ਹੋ: [ਡਾਕਟਰ ਨਾਲ ਕਦੋਂ ਸੰਪਰਕ ਕਰੀਏ](/knowledge-centre/when-to-contact-a-doctor)।",
    },
  },
  "homoeopathy-during-pregnancy": { links: [L.safe, L.children, L.doctor], replace: null },
  "adults-and-older-people": {
    links: [L.doctor, L.use, L.safe],
    replace: {
      en: "Read more in [When to Contact a Doctor](/knowledge-centre/when-to-contact-a-doctor) and [How to Use Homoeopathic Medicines Safely](/knowledge-centre/how-to-use-safely).",
      hi: "और पढ़ें: [डॉक्टर से कब संपर्क करें](/knowledge-centre/when-to-contact-a-doctor) और [होम्योपैथिक दवाओं का सुरक्षित उपयोग कैसे करें](/knowledge-centre/how-to-use-safely)।",
      pa: "ਹੋਰ ਪੜ੍ਹੋ: [ਡਾਕਟਰ ਨਾਲ ਕਦੋਂ ਸੰਪਰਕ ਕਰੀਏ](/knowledge-centre/when-to-contact-a-doctor) ਅਤੇ [ਹੋਮਿਓਪੈਥਿਕ ਦਵਾਈਆਂ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਕਿਵੇਂ ਵਰਤੀਏ](/knowledge-centre/how-to-use-safely)।",
    },
  },
  "when-to-contact-a-doctor": {
    links: [L.safe, L.use, L.faqs],
    replace: {
      en: "See also [Frequently asked questions](/knowledge-centre/faqs).",
      hi: "यह भी देखें: [अक्सर पूछे जाने वाले सवाल](/knowledge-centre/faqs)।",
      pa: "ਇਹ ਵੀ ਵੇਖੋ: [ਅਕਸਰ ਪੁੱਛੇ ਜਾਂਦੇ ਸਵਾਲ](/knowledge-centre/faqs)।",
    },
  },
};

export function nextSection(slug: string, loc: Loc) {
  const n = NEXT[slug];
  return `${NEXT_HEADING[loc]}\n\n${n.links.map((l) => `- [${l[loc]}](${l.href ?? `/knowledge-centre/${l.slug}`})`).join("\n")}`;
}

/** Adds the "Where to go next" list (replacing the old closing link paragraph where there was one). Idempotent. */
export function addWhereNext(slug: string, body: string, loc: Loc) {
  const n = NEXT[slug];
  if (!n || body.includes(NEXT_HEADING[loc] + "\n")) return body;
  const section = nextSection(slug, loc);
  if (n.replace) {
    const old = n.replace[loc];
    if (!body.includes(old)) throw new Error(`${slug}/${loc}: closing paragraph not found`);
    return body.replace(old, section);
  }
  return body.replace(/\s*$/, "") + "\n\n" + section;
}

// ---- B. Yoga: Patanjali ----
export const YOGA_SLUG = "yoga-and-breathing-basics";
const YOGA_ANCHOR = "they are part of yoga's philosophy, not findings from modern science.";
export const YOGA_PARAGRAPH =
  'The best-known classical text on yoga, the **Yoga Sutras of Patanjali**, defines yoga as "the restriction of the fluctuations of mind-stuff" (sutra 1.2, in J. H. Woods\' 1914 translation). ' +
  'The same text names eight aids, or limbs, of yoga: ethical abstentions (yama), observances (niyama), postures (asana), regulation of the breath (pranayama), withdrawal of the senses (pratyahara), fixed attention (dharana), contemplation (dhyana) and concentration (samadhi). ' +
  "Postures and breathing are only two of the eight.";
export const YOGA_REFERENCES = [
  "The Yoga-System of Patanjali, translated by James Haughton Woods (Harvard Oriental Series, vol. 17) – Harvard University Press, 1914. https://archive.org/details/in.ernet.dli.2015.40668",
  "The Study of Patanjali, Surendranath Dasgupta – University of Calcutta, 1920. https://archive.org/details/studyofpatanjali00dasgiala",
];
export function addPatanjali(body: string) {
  if (body.includes("Yoga Sutras of Patanjali")) return body;
  const i = body.indexOf(YOGA_ANCHOR);
  if (i < 0) throw new Error("yoga: anchor sentence not found");
  const end = i + YOGA_ANCHOR.length;
  return body.slice(0, end) + "\n\n" + YOGA_PARAGRAPH + body.slice(end);
}
export function addYogaRefs(refs: string) {
  const lines = refs.split("\n").filter((l) => l.trim());
  for (const r of YOGA_REFERENCES) {
    const i = lines.findIndex((l) => l.startsWith(r.slice(0, 30)));
    if (i < 0) lines.push(r); else lines[i] = r;
  }
  return lines.join("\n");
}

// ---- Apply to one English article / one translation ----
export function fixEnglishArticle(a: { slug: string; system: string; title: string; summary: string; body: string; seoTitle: string; seoDescription: string; references: string }, log: string[] = []) {
  const out = { ...a };
  const t = TITLES[a.slug];
  if (t && out.title === t.from) out.title = t.to;
  if (SEO_TITLES[out.seoTitle]) out.seoTitle = SEO_TITLES[out.seoTitle];
  let body = out.body;
  if (NEXT[a.slug]) body = addWhereNext(a.slug, body, "en");
  if (a.slug === "how-homoeopathy-works") body = movePrincipleFive(body, "en");
  body = body.replace("## Treatments Homoeopathy must not replace", "## Treatments homoeopathy must not replace");
  body = fixLinkTitles(body);
  if (a.system === "HOMOEOPATHY") {
    body = lowerMid(body, log);
    out.summary = lowerMid(out.summary, log);
    out.seoDescription = lowerMid(out.seoDescription, log);
  }
  if (a.slug === YOGA_SLUG) { body = addPatanjali(body); out.references = addYogaRefs(out.references); }
  out.body = body;
  return out;
}

export function fixTranslatedBody(slug: string, body: string, loc: "hi" | "pa") {
  let b = body;
  if (NEXT[slug]) b = addWhereNext(slug, b, loc);
  if (slug === "how-homoeopathy-works") b = movePrincipleFive(b, loc);
  return b;
}

export function fixEnglishFaq(f: { system: string; question: string; answer: string }, log: string[] = []) {
  let answer = fixLinkTitles(f.answer), question = f.question;
  if (f.system === "HOMOEOPATHY") { answer = lowerMid(answer, log); question = lowerMid(question, log); }
  return { ...f, question, answer };
}

// ---- Runner ----
async function main() {
  const apply = process.env.APPLY === "1";
  const db = new PrismaClient();
  const NOTE = "Owner-approved content correction (headings and Patanjali reference), 15 Dec 2026; applied by maintenance script ops/content/2026-12-15-content-fixes.ts";
  type Tx = Pick<PrismaClient, "knowledgeArticle" | "knowledgeFaq" | "contentTranslation" | "auditLog">;
  const plan: ((c: Tx) => Promise<unknown>)[] = [];
  const summary: string[] = [];

  const keepCurrent = async (entity: "article" | "faq", id: string, before: Record<string, unknown>, after: Record<string, unknown>, fix?: (fields: Record<string, string>, loc: "hi" | "pa") => Record<string, string>) => {
    const trs = await db.contentTranslation.findMany({ where: { entity, entityId: id } });
    for (const tr of trs) {
      const wasCurrent = tr.sourceHash === sourceHash(entity, before);
      const data: Record<string, unknown> = {};
      if (fix && tr.published) { const p = JSON.parse(tr.published); const n = fix(p, tr.locale as "hi" | "pa"); if (JSON.stringify(n) !== tr.published) data.published = JSON.stringify(n); }
      if (fix && tr.draft) { const d = JSON.parse(tr.draft); const n = fix(d, tr.locale as "hi" | "pa"); if (JSON.stringify(n) !== tr.draft) data.draft = JSON.stringify(n); }
      if (wasCurrent) data.sourceHash = sourceHash(entity, after);
      if (Object.keys(data).length && (data.published || data.draft || data.sourceHash !== tr.sourceHash)) {
        summary.push(`  translation ${entity}/${tr.locale}: ${Object.keys(data).join(", ")}${wasCurrent ? "" : " (was already out of date: kept out of date)"}`);
        plan.push((c) => c.contentTranslation.update({ where: { id: tr.id }, data }));
      }
    }
  };

  for (const a of await db.knowledgeArticle.findMany({ where: { system: { in: ["HOMOEOPATHY", "WELLNESS"] } }, orderBy: [{ system: "asc" }, { sort: "asc" }] })) {
    const log: string[] = [];
    const n = fixEnglishArticle(a, log);
    const changed = (["title", "summary", "body", "seoTitle", "seoDescription", "references"] as const).filter((k) => n[k] !== a[k]);
    if (!changed.length) continue;
    summary.push(`ARTICLE ${a.slug} (${a.status}, v${a.version}→v${a.version + 1}): ${changed.join(", ")}`);
    if (n.title !== a.title) summary.push(`  title: "${a.title}" → "${n.title}"`);
    if (n.seoTitle !== a.seoTitle) summary.push(`  seoTitle: "${a.seoTitle}" → "${n.seoTitle}"`);
    for (const l of log) summary.push(`  lower-case: ${l}`);
    const after = { ...a, ...n };
    await keepCurrent("article", a.id, a, after, (f, loc) => (f.body ? { ...f, body: fixTranslatedBody(a.slug, f.body, loc) } : f));
    const data = { title: n.title, summary: n.summary, body: n.body, seoTitle: n.seoTitle, seoDescription: n.seoDescription, references: n.references, version: a.version + 1 };
    plan.push((c) => c.knowledgeArticle.update({ where: { id: a.id }, data }));
    plan.push((c) => c.auditLog.create({ data: { userId: null, role: "SYSTEM", action: "KNOWLEDGE_ARTICLE_UPDATED", entity: "KnowledgeArticle", entityId: a.id, meta: JSON.stringify({ slug: a.slug, fields: changed, version: a.version + 1, note: NOTE }) } }));
  }

  for (const f of await db.knowledgeFaq.findMany({ where: { system: { in: ["HOMOEOPATHY", "WELLNESS"] } } })) {
    const log: string[] = [];
    const n = fixEnglishFaq(f, log);
    if (n.answer === f.answer && n.question === f.question) continue;
    summary.push(`FAQ ${f.seedKey ?? f.id} (${f.status}): ${n.question !== f.question ? "question, " : ""}answer`);
    for (const l of log) summary.push(`  lower-case: ${l}`);
    await keepCurrent("faq", f.id, f, { ...f, ...n });
    plan.push((c) => c.knowledgeFaq.update({ where: { id: f.id }, data: { question: n.question, answer: n.answer, version: f.version + 1 } }));
    plan.push((c) => c.auditLog.create({ data: { userId: null, role: "SYSTEM", action: "KNOWLEDGE_FAQ_UPDATED", entity: "KnowledgeFaq", entityId: f.id, meta: JSON.stringify({ version: f.version + 1, note: NOTE }) } }));
  }

  console.log(summary.join("\n"));
  console.log(`\n${plan.length} writes planned. ${apply ? "APPLYING…" : "Dry run: nothing written (APPLY=1 to write)."}`);
  if (apply && plan.length) {
    await db.$transaction(async (tx) => { for (const p of plan) await p(tx); }, { timeout: 60_000 });
    console.log("Applied.");
  }
  await db.$disconnect();
}

if (process.argv[1] && /2026-12-15-content-fixes/.test(process.argv[1])) main().catch((e) => { console.error(e); process.exit(1); });
