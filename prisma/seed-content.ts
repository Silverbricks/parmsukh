// Run at every container start (docker-entrypoint.sh). Loads starter educational content that is missing.
// Idempotent: existing items are never changed. Production content goes to the review queue (IN_REVIEW) and
// translations are drafts, so nothing appears on the website until a Content Reviewer approves it.
import { PrismaClient } from "@prisma/client";
import { seedKnowledge } from "./seed-knowledge";
import { COUNTRY_PACKS } from "../src/lib/country-packs";
import { seedEmergency } from "./emergency-seed";
import { seedAnatomy } from "./anatomy-seed";

const db = new PrismaClient();
// Mental-health crisis lines arrived after the countries were created: fill them in only where none is set yet.
const crisisLines = () => Promise.all(COUNTRY_PACKS.filter((c) => c.crisisLine).map((c) => db.country.updateMany({ where: { code: c.code, crisisLine: "" }, data: { crisisLine: c.crisisLine } })));
// Emergency Services: country formats, regions and DRAFT records (nothing is published until a Super Admin approves it).
crisisLines().catch(() => {})
  .then(() => seedEmergency(db)).catch((e) => { console.error("Emergency data was not loaded:", e instanceof Error ? e.message : e); })
  .then(() => seedAnatomy(db)).catch((e) => { console.error("Anatomy drafts were not loaded:", e instanceof Error ? e.message : e); })
  .then(() => seedKnowledge(db, { publish: false }))
  .then((k) => { if (k.articles + k.faqs + k.translations) console.log(`Knowledge Centre: ${k.articles} articles, ${k.faqs} FAQs and ${k.translations} translation drafts added for review.`); })
  .catch((e) => { console.error("Knowledge Centre content was not loaded:", e instanceof Error ? e.message : e); })
  .finally(() => db.$disconnect());
