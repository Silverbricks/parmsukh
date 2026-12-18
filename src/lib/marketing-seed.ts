import "server-only";
import { db } from "./db";
import { emailHash } from "./email";

/**
 * Marketing Centre start-up (P4). Idempotent; never changes or removes anything that exists.
 * 1. The 7 marketing email templates of the owner directive as English DRAFTS: plain starting wording with no health
 *    claims, waiting for the owner's own wording and a second person's approval. Nothing is sendable until approved.
 * 2. Patients whose latest recorded MARKETING consent is a yes join the marketing list (the consent they gave before the
 *    Marketing Centre existed). Anyone already on the list, unsubscribed or suppressed is left exactly as they are.
 */
const STARTERS: { key: string; name: string; subject: string; body: string; ctaLabel?: string; ctaUrl?: string }[] = [
  { key: "new_blog", name: "New blog post", subject: "New on the PARMSUKH blog: {{blog_title}}", body: "Hello {{first_name}},\n\nWe have published a new article on the PARMSUKH blog: {{blog_title}}.\n\nIt is general education, not personal medical advice.\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}", ctaLabel: "Read the article", ctaUrl: "{{website_url}}/blogs" },
  { key: "new_health_article", name: "New health education article", subject: "New health education article: {{blog_title}}", body: "Hello {{first_name}},\n\nA new health education article is available: {{blog_title}}.\n\nIt is general information. For advice about your own health, please speak with a qualified practitioner.\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}", ctaLabel: "Read the article", ctaUrl: "{{website_url}}/health-education" },
  { key: "monthly_newsletter", name: "Monthly newsletter", subject: "PARMSUKH monthly newsletter", body: "Hello {{first_name}},\n\n[Owner to write this month's news here.]\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}" },
  { key: "product_announcement", name: "Product announcement", subject: "New in the PARMSUKH shop", body: "Hello {{first_name}},\n\n[Owner to describe the product here: what it is and how to use it, with no health claims.]\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}", ctaLabel: "Visit the shop", ctaUrl: "{{website_url}}/shop" },
  { key: "special_offer", name: "Special offer", subject: "A PARMSUKH offer for you", body: "Hello {{first_name}},\n\n[Owner to describe the offer, its end date and its conditions here.]\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}", ctaLabel: "Visit the shop", ctaUrl: "{{website_url}}/shop" },
  { key: "festival_greetings", name: "Festival greetings", subject: "Warm wishes from PARMSUKH", body: "Hello {{first_name}},\n\n[Owner to write the greeting here.]\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}" },
  { key: "platform_announcement", name: "Platform announcement", subject: "News from PARMSUKH", body: "Hello {{first_name}},\n\n[Owner to describe the change to the website here.]\n\nYou are receiving this because you agreed to PARMSUKH emails. Unsubscribe: {{unsubscribe_url}}", ctaLabel: "Visit PARMSUKH", ctaUrl: "{{website_url}}" },
];

export async function seedMarketing() {
  let templates = 0, contacts = 0;
  for (const s of STARTERS) {
    const exists = await db.messageTemplate.findUnique({ where: { key_channel_locale: { key: s.key, channel: "EMAIL", locale: "en" } }, select: { id: true } });
    if (exists) continue;
    await db.messageTemplate.create({ data: { key: s.key, channel: "EMAIL", purpose: "MARKETING", locale: "en", name: s.name, subject: s.subject, body: s.body, ctaLabel: s.ctaLabel ?? "", ctaUrl: s.ctaUrl ?? "", updatedById: "system" } });
    templates++;
  }
  const yes = await db.consent.findMany({ where: { type: "MARKETING" }, orderBy: { createdAt: "desc" }, select: { patientId: true, granted: true, createdAt: true } });
  const latest = new Map<string, { granted: boolean; createdAt: Date }>();
  for (const c of yes) if (c.patientId && !latest.has(c.patientId)) latest.set(c.patientId, c);
  const ids = [...latest].filter(([, c]) => c.granted).map(([id]) => id);
  if (ids.length) {
    const patients = await db.patient.findMany({ where: { id: { in: ids }, userId: { not: null } }, select: { id: true, country: true, user: { select: { id: true, email: true, name: true, locale: true, active: true } } } });
    for (const p of patients) {
      const u = p.user;
      if (!u?.email || !u.active) continue;
      const h = emailHash(u.email);
      if (await db.marketingContact.findFirst({ where: { OR: [{ emailHash: h }, { userId: u.id }] }, select: { id: true } })) continue;
      if (await db.marketingSuppression.findUnique({ where: { emailHash: h } })) continue;
      await db.marketingContact.create({ data: { email: u.email, emailHash: h, name: u.name, userId: u.id, locale: u.locale ?? "en", country: p.country ?? "", source: "ACCOUNT", consentAt: latest.get(p.id)!.createdAt, consentText: "consent-record", confirmedAt: latest.get(p.id)!.createdAt } });
      contacts++;
    }
  }
  return { templates, contacts };
}
