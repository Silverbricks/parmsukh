// Run at every container start (docker-entrypoint.sh). Loads starter educational content that is missing.
// Idempotent: existing items are never changed. Production content goes to the review queue (IN_REVIEW) and
// translations are drafts, so nothing appears on the website until a Content Reviewer approves it.
import { PrismaClient } from "@prisma/client";
import { seedKnowledge } from "./seed-knowledge";
import { migrateSexualHealth } from "./sexual-health-migrate";
import { seedHealthLibrary } from "./library-seed";
import { COUNTRY_PACKS } from "../src/lib/country-packs";
import { seedAddressData } from "./address-seed";
import { seedAnatomy } from "./anatomy-seed";

const db = new PrismaClient();
// Mental-health crisis lines arrived after the countries were created: fill them in only where none is set yet.
const crisisLines = () => Promise.all(COUNTRY_PACKS.filter((c) => c.crisisLine).map((c) => db.country.updateMany({ where: { code: c.code, crisisLine: "" }, data: { crisisLine: c.crisisLine } })));
// Address reference data: country dialling codes, postcode rules and regions.
crisisLines().catch(() => {})
  .then(() => seedAddressData(db)).catch((e) => { console.error("Address reference data was not loaded:", e instanceof Error ? e.message : e); })
  .then(() => seedAnatomy(db)).catch((e) => { console.error("Anatomy drafts were not loaded:", e instanceof Error ? e.message : e); })
  .then(() => seedKnowledge(db, { publish: false }))
  .then((k) => { if (k.articles + k.faqs + k.translations) console.log(`Knowledge Centre: ${k.articles} articles, ${k.faqs} FAQs and ${k.translations} translation drafts added for review.`); })
  .catch((e) => { console.error("Knowledge Centre content was not loaded:", e instanceof Error ? e.message : e); })
  // Men's Health pages move into Sexual Health; untouched drafts get their SRS-template text (never published here).
  .then(() => migrateSexualHealth(db))
  .then((m) => { if (m && m.moved + m.refreshed + m.restored + m.faqs + m.categoriesOff) console.log(`Sexual Health: ${m.moved} pages moved, ${m.refreshed} drafts updated, ${m.restored} restored for review, ${m.faqs} FAQs moved, ${m.categoriesOff} old categories switched off.`); })
  .catch((e) => { console.error("Sexual Health move was not completed:", e instanceof Error ? e.message : e); })
  // Natural Health & Treatment Library: catalogue drafts In review and the owner's formula lists as Drafts (never published).
  .then(() => seedHealthLibrary(db))
  .then((h) => { if (h && h.added + h.refreshed + h.formulas) console.log(`Health library: ${h.added} entries added for review, ${h.refreshed} drafts updated, ${h.formulas} formula drafts added.`); })
  .catch((e) => { console.error("Health library content was not loaded:", e instanceof Error ? e.message : e); })
  .finally(() => db.$disconnect());
