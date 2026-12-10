// Run at every container start (docker-entrypoint.sh). Loads starter educational content that is missing.
// Idempotent: existing items are never changed. Production content goes to the review queue (IN_REVIEW) and
// translations are drafts, so nothing appears on the website until a Content Reviewer approves it.
import { PrismaClient } from "@prisma/client";
import { seedKnowledge } from "./seed-knowledge";

const db = new PrismaClient();
seedKnowledge(db, { publish: false })
  .then((k) => { if (k.articles + k.faqs + k.translations) console.log(`Knowledge Centre: ${k.articles} articles, ${k.faqs} FAQs and ${k.translations} translation drafts added for review.`); })
  .catch((e) => { console.error("Knowledge Centre content was not loaded:", e instanceof Error ? e.message : e); })
  .finally(() => db.$disconnect());
