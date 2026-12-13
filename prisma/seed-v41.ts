import { seedAddressData } from "./address-seed";
import { seedAnatomy } from "./anatomy-seed";
import type { PrismaClient } from "@prisma/client";
import { COUNTRY_PACKS } from "../src/lib/country-packs";
import { EQUIPMENT_CATEGORIES } from "../src/lib/catalog";

/** Reference data for every installation: launch countries and the eight allowed equipment categories. */
export async function seedReferenceData(db: PrismaClient) {
  for (const c of COUNTRY_PACKS) await db.country.upsert({ where: { code: c.code }, update: {}, create: { ...c } });
  await seedAddressData(db);
  await seedAnatomy(db);
  for (const [i, c] of EQUIPMENT_CATEGORIES.entries())
    await db.category.upsert({ where: { slug: c.slug }, update: {}, create: { slug: c.slug, name: c.name, kind: "EQUIPMENT", sort: 100 + i } });
}

const ymd = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

export const DEMO_EQUIPMENT = [
  { sku: "EQ-WS-001", slug: "adjustable-walking-stick", name: "Adjustable Aluminium Walking Stick", cat: "walking-sticks", packSize: "1 stick", mrp: 899, price: 749, weightCapacityKg: 100, heightMinCm: 150, heightMaxCm: 190, supportLevel: "LIGHT", handleType: "DERBY", foldable: false, productWeightKg: 0.4, material: "Anodised aluminium, rubber ferrule", dimensions: "Adjusts 75–97 cm in 10 steps", warranty: "1 year", intendedUse: "Light balance support for walking indoors and outdoors.", description: "Height-adjustable walking stick with a comfortable derby handle and a non-slip rubber tip.", usage: "Set the handle level with your wrist crease while standing in everyday shoes. Hold the stick in the hand opposite the weaker leg.", warnings: "Check the push-button lock clicks into place before each use. Replace the rubber tip when worn. Not for full weight bearing." },
  { sku: "EQ-WS-002", slug: "folding-walking-stick", name: "Folding Walking Stick with Ergonomic Handle", cat: "walking-sticks", packSize: "1 stick with pouch", mrp: 1199, price: 999, weightCapacityKg: 100, heightMinCm: 155, heightMaxCm: 185, supportLevel: "LIGHT", handleType: "ERGONOMIC", foldable: true, productWeightKg: 0.45, material: "Aluminium", dimensions: "Folds to 30 cm", warranty: "1 year", intendedUse: "Light balance support; folds into a bag for travel.", description: "Four-section folding stick with an anatomical handle that spreads pressure across the palm.", usage: "Unfold until each section locks. Adjust the height to your wrist crease.", warnings: "Make sure every section is fully locked before use. Ergonomic handles are left- or right-handed – choose the correct side." },
  { sku: "EQ-WF-001", slug: "folding-walking-frame", name: "Folding Walking Frame", cat: "walking-frames", packSize: "1 frame", mrp: 2499, price: 2199, weightCapacityKg: 120, heightMinCm: 150, heightMaxCm: 190, supportLevel: "PARTIAL", handleType: "NONE", foldable: true, productWeightKg: 2.5, material: "Aluminium, foam grips", dimensions: "Width 56 cm; handle height 78–95 cm", warranty: "1 year", assembly: "Arrives folded; no tools needed.", intendedUse: "Partial weight support for people who need more stability than a stick gives.", description: "Lightweight frame without wheels that folds flat for storage and transport.", usage: "Lift the frame forward, step into it, and repeat. Keep all four feet on the floor before taking weight.", warnings: "Use on level ground. Not for use on stairs. Check the rubber feet regularly." },
  { sku: "EQ-CR-001", slug: "elbow-crutches-pair", name: "Elbow Crutches (pair)", cat: "crutches", packSize: "Pair", mrp: 1799, price: 1549, weightCapacityKg: 110, heightMinCm: 150, heightMaxCm: 195, supportLevel: "PARTIAL", handleType: "T_HANDLE", foldable: false, productWeightKg: 1.1, material: "Aluminium", dimensions: "Handle height 72–95 cm", warranty: "1 year", intendedUse: "Short-term walking support. A practitioner or physiotherapist should show you how to use crutches safely.", description: "Height-adjustable elbow crutches with moulded cuffs and comfortable grips.", usage: "Adjust so your elbow is slightly bent when holding the grip.", warnings: "Ask a professional how much weight you may put on an injured leg. Take care on wet floors and stairs." },
  { sku: "EQ-BA-001", slug: "shower-chair-adjustable", name: "Adjustable Shower Chair", cat: "bathroom-aids", packSize: "1 chair", mrp: 2299, price: 1999, weightCapacityKg: 130, foldable: false, productWeightKg: 2.6, material: "Aluminium frame, plastic seat", dimensions: "Seat height 38–53 cm", warranty: "1 year", assembly: "Simple assembly, no tools.", intendedUse: "Sitting safely while showering.", description: "Shower chair with drainage holes and non-slip rubber feet.", usage: "Set all four legs to the same height. Place on a level shower floor.", warnings: "Check the legs are locked before sitting. Not for use as a transfer seat into a bath." },
  { sku: "EQ-EX-001", slug: "resistance-band-set", name: "Resistance Band Set (3 strengths)", cat: "exercise-equipment", packSize: "3 bands", mrp: 699, price: 549, material: "Latex", intendedUse: "Gentle strength exercises at home.", description: "Light, medium and heavy bands for home strength exercises.", usage: "Start with the lightest band. Ask a practitioner for exercises that suit you.", warnings: "Contains latex – do not use if allergic. Check for nicks or tears before each use. Stop if you feel pain." },
  { sku: "EQ-SP-001", slug: "knee-support-sleeve", name: "Knee Support Sleeve", cat: "support-products", packSize: "1 sleeve (S–XL)", mrp: 799, price: 649, material: "Neoprene-free knit", intendedUse: "Light compression and warmth for the knee during everyday activity.", description: "Breathable knitted knee sleeve. Choose the size by measuring around the knee.", usage: "Measure around the middle of the knee cap and choose the size from the chart.", warnings: "Remove if you notice numbness, tingling or swelling. Not for use on broken skin." },
  { sku: "EQ-WD-001", slug: "digital-thermometer", name: "Digital Thermometer", cat: "basic-wellness-devices", packSize: "1 thermometer", mrp: 349, price: 299, intendedUse: "Measuring body temperature at home.", description: "Flexible-tip digital thermometer with fever alert and memory.", usage: "Follow the instructions in the box for oral or underarm use.", warnings: "Clean the tip before and after use. Seek medical advice for a high or persistent fever, and urgently for a fever in a baby under 3 months." },
  { sku: "EQ-DL-001", slug: "long-handled-reacher", name: "Long-Handled Reacher", cat: "daily-living-aids", packSize: "1 reacher, 80 cm", mrp: 599, price: 499, material: "Aluminium, rubber jaws", intendedUse: "Picking up light objects without bending or stretching.", description: "Lightweight reacher with rotating jaws and a magnetic tip.", usage: "Squeeze the trigger to close the jaws.", warnings: "For light objects only. Not suitable for lifting heavy or sharp items." },
];

export const DEMO_LIBRARY: { slug: string; system: string; title: string; altNames: string; evidenceLabel: string; concerns: string; summary: string; traditional?: string; evidenceNote?: string; safety: string; forms: string; sources: string; minAge?: number; contraindications?: string; interactions?: string; partsUsed?: string; preparation?: string }[] = [
  { slug: "ashwagandha", system: "AYURVEDA", title: "Ashwagandha", altNames: "Withania somnifera; Indian winter cherry", evidenceLabel: "LIMITED", concerns: "SLEEP_STRESS,GENERAL_WELLBEING",
    summary: "Ashwagandha is a root used in Ayurveda as a rasayana (rejuvenating herb). Small clinical trials suggest it may help with feelings of stress and with sleep, but the studies are short and of mixed quality.",
    traditional: "Classical Ayurvedic texts describe ashwagandha as a tonic that supports strength and vitality and calms the mind.",
    evidenceNote: "Several small randomised trials; larger, longer studies are needed.",
    safety: "Avoid in pregnancy. Can interact with thyroid medicines, sedatives, immunosuppressants and medicines for diabetes or blood pressure. Rare cases of liver injury have been reported – stop and seek advice if you notice yellow skin or dark urine.",
    forms: "Powder, capsules, tablets", sources: "NIH Office of Dietary Supplements – Ashwagandha fact sheet\nWHO monographs on selected medicinal plants" },
  { slug: "triphala", system: "AYURVEDA", title: "Triphala", altNames: "Amalaki, Bibhitaki and Haritaki", evidenceLabel: "TRADITIONAL", concerns: "DIGESTION,GENERAL_WELLBEING",
    summary: "Triphala is a classical Ayurvedic blend of three dried fruits, traditionally used to support digestion and regular bowel movements. There are few good-quality clinical trials.",
    traditional: "Described in classical texts as a gentle cleansing and rejuvenating formulation suitable for daily routines.",
    safety: "It can cause loose stools or stomach cramps. Avoid in pregnancy unless a practitioner advises it. Check with a practitioner if you take any medicines. Seek medical advice for persistent changes in bowel habit or blood in the stool.",
    forms: "Powder (churna), tablets", sources: "Classical Ayurvedic formulary references (Ayurvedic Formulary of India)" },
  { slug: "turmeric", system: "HERBAL", title: "Turmeric", altNames: "Curcuma longa; haridra", evidenceLabel: "LIMITED", concerns: "JOINT_MUSCLE,GENERAL_WELLBEING",
    summary: "Turmeric is a spice whose main active compound is curcumin. Some studies suggest curcumin supplements may ease joint discomfort, but results vary and curcumin is poorly absorbed.",
    traditional: "Used in Ayurveda and in cooking across South Asia for joint comfort, skin care and digestion.",
    safety: "Cooking amounts are generally safe. Concentrated supplements may increase bleeding risk with blood thinners, can worsen gallbladder problems, and have been linked to rare liver injury. Check with a practitioner before using supplements in pregnancy.",
    forms: "Spice, capsules, tablets", sources: "NIH National Center for Complementary and Integrative Health – Turmeric",
    contraindications: "Gallbladder problems: concentrated supplements can worsen them. Pregnancy: check with a practitioner before using supplements.",
    interactions: "Blood thinners: concentrated supplements may increase bleeding risk." },
  { slug: "ginger", system: "HERBAL", title: "Ginger", altNames: "Zingiber officinale; shunthi (dried)", evidenceLabel: "LIMITED", concerns: "DIGESTION,SEASONAL",
    summary: "Ginger root has been studied for nausea, and some trials suggest it may help mild nausea. Evidence for other digestive uses is weaker.",
    traditional: "Dried ginger is widely used in Ayurveda to support digestion and in seasonal home remedies.",
    safety: "Can cause heartburn. Supplements may increase bleeding risk with blood thinners. Check with a practitioner before using supplements during pregnancy. Seek medical advice for vomiting that does not settle or signs of dehydration.",
    forms: "Fresh root, dried powder, tea, capsules", sources: "NIH National Center for Complementary and Integrative Health – Ginger",
    contraindications: "Pregnancy: check with a practitioner before using supplements.",
    interactions: "Blood thinners: supplements may increase bleeding risk." },
  { slug: "arnica-montana-homoeopathic", system: "HOMOEOPATHY", title: "Arnica montana (homoeopathic)", altNames: "Arnica; Arn.", evidenceLabel: "INSUFFICIENT", concerns: "JOINT_MUSCLE,BACK_NECK", minAge: 12,
    summary: "Arnica montana is one of the best-known homoeopathic remedies, traditionally associated with bruising and muscle soreness. Reliable evidence does not show homoeopathic arnica to work better than placebo.",
    traditional: "Homoeopathic materia medica describe arnica in relation to the effects of falls, bruises and over-exertion.",
    evidenceNote: "Systematic reviews of homoeopathy, including the Australian NHMRC review (2015), found no reliable evidence that it is effective for any health condition.",
    safety: "Homoeopathic preparations are highly diluted. Herbal (non-homoeopathic) arnica is poisonous if swallowed and must not be confused with it. Do not apply creams to broken skin. Seek medical care for injuries with severe pain, swelling, deformity or inability to bear weight.",
    forms: "Dilutions, globules, topical gel", sources: "NHMRC Information Paper: Evidence on the effectiveness of homeopathy for treating health conditions (2015)\nHomoeopathic Pharmacopoeia of India" },
  { slug: "nux-vomica-homoeopathic", system: "HOMOEOPATHY", title: "Nux vomica (homoeopathic)", altNames: "Strychnos nux-vomica; Nux-v.", evidenceLabel: "INSUFFICIENT", concerns: "DIGESTION",
    summary: "Nux vomica is a homoeopathic remedy traditionally associated with indigestion and the effects of over-indulgence. There is no reliable evidence that it works better than placebo.",
    traditional: "Homoeopathic materia medica link nux vomica with digestive upset, irritability and disturbed sleep.",
    evidenceNote: "No reliable clinical evidence of effect beyond placebo.",
    safety: "The plant contains strychnine and is highly poisonous; only buy highly diluted homoeopathic preparations from licensed manufacturers. Seek medical advice for persistent indigestion, difficulty swallowing, weight loss, or black or bloody stools.",
    forms: "Dilutions, globules", sources: "NHMRC Information Paper: Evidence on the effectiveness of homeopathy for treating health conditions (2015)\nHomoeopathic Pharmacopoeia of India" },
  { slug: "dinacharya-daily-routine", system: "AYURVEDA", title: "Dinacharya – the Ayurvedic daily routine", altNames: "Daily regimen", evidenceLabel: "TRADITIONAL", concerns: "GENERAL_WELLBEING,SLEEP_STRESS", minAge: 12,
    summary: "Dinacharya is the Ayurvedic idea of a regular daily routine: waking and sleeping at consistent times, regular meals, oral hygiene, movement and time to rest. Regular routines are widely recommended for wellbeing.",
    traditional: "Classical texts describe a sequence of morning practices including tongue cleaning, oil massage (abhyanga), exercise and bathing.",
    safety: "Practices such as oil pulling should never involve swallowing the oil. Oil massage can make floors and baths slippery. A routine supports wellbeing but does not treat disease; see a doctor for symptoms that worry you.",
    forms: "Lifestyle practice", sources: "Ashtanga Hridaya, Sutrasthana (classical text)" },
  { slug: "physical-activity-joints", system: "WELLNESS", title: "Staying active for joint and back comfort", altNames: "Exercise for joints", evidenceLabel: "ESTABLISHED", concerns: "JOINT_MUSCLE,BACK_NECK,MOBILITY,ELDERLY_LIVING", minAge: 12,
    summary: "Regular physical activity, including walking, strengthening and balance exercises, is well supported by research for joint and back comfort, mobility and overall health. Start gently and build up slowly.",
    traditional: "Yoga and walking are also part of traditional Ayurvedic daily routines.",
    evidenceNote: "Supported by WHO physical activity guidelines and systematic reviews for osteoarthritis and low back pain.",
    safety: "Stop and seek medical help if you get chest pain, severe breathlessness or dizziness. If you have a heart condition, recent surgery or a recent fall, ask a doctor what activity is safe for you.",
    forms: "Lifestyle practice", sources: "WHO guidelines on physical activity and sedentary behaviour (2020)" },
  { slug: "falls-prevention-home", system: "WELLNESS", title: "Preventing falls at home", altNames: "Home safety for older adults", evidenceLabel: "ESTABLISHED", concerns: "MOBILITY,ELDERLY_LIVING",
    summary: "Balance and strength exercises reduce falls in older adults. Removing trip hazards, improving lighting and using the right walking aid or bathroom aids also help.",
    evidenceNote: "Cochrane reviews show exercise programmes reduce the rate of falls in older people living in the community.",
    safety: "A walking aid must be the right height and type for the person; ask a practitioner if unsure. See a doctor after any fall with injury, or if falls are becoming more frequent.",
    forms: "Lifestyle practice, home adaptations", sources: "Cochrane review: Exercise for preventing falls in older people living in the community (2019)" },
  { slug: "sleep-habits", system: "WELLNESS", title: "Healthy sleep habits", altNames: "Sleep hygiene", evidenceLabel: "LIMITED", concerns: "SLEEP_STRESS",
    summary: "Keeping regular sleep times, limiting caffeine later in the day, reducing screens before bed and keeping the bedroom dark and quiet are commonly recommended. On their own they help some people; structured approaches such as CBT for insomnia have stronger evidence.",
    safety: "Long-term poor sleep, loud snoring with pauses in breathing, or low mood should be checked by a doctor. Do not combine herbal sleep products with sedative medicines without advice.",
    forms: "Lifestyle practice", sources: "NHS – Insomnia" },
];

/**
 * DEMO ONLY (never run in production): sample equipment and reviewed library entries so the stores and
 * guidance can be tried out. Real library content must be written and approved by PARMSUKH's reviewers.
 */
export async function seedDemoV41(db: PrismaClient, authorId: string, reviewerId: string) {
  const cat = async (slug: string) => (await db.category.findUniqueOrThrow({ where: { slug } })).id;
  for (const [i, e] of DEMO_EQUIPMENT.entries()) {
    const { cat: c, ...rest } = e;
    const p = await db.product.upsert({
      where: { sku: e.sku }, update: {},
      create: {
        ...rest, kind: "EQUIPMENT", status: "PUBLISHED", system: "OTHER", brand: "CareStep", manufacturer: "CareStep Mobility Pvt Ltd",
        categoryId: await cat(c), gstPercent: 12, regulatoryInfo: "Non-prescription everyday aid; not a notified medical device (to be confirmed by compliance review).",
        submittedById: authorId, submittedAt: new Date(), reviewedById: reviewerId, reviewedAt: new Date(), reviewNote: "Demo data",
      },
    });
    if ((await db.productBatch.count({ where: { productId: p.id } })) === 0) {
      const b = await db.productBatch.create({ data: { productId: p.id, batchNo: `EQ${2600 + i}`, mfgDate: ymd(-60), expiryDate: ymd(3650), quantity: 25 } });
      await db.stockMovement.create({ data: { productId: p.id, batchId: b.id, change: 25, reason: "PURCHASE" } });
    }
  }

  for (const e of DEMO_LIBRARY) {
    await db.libraryEntry.upsert({
      where: { slug: e.slug }, update: {},
      create: { minAge: 18, evidenceNote: "", traditional: "", ...e, countries: "ALL", status: "PUBLISHED", authorId, reviewerId, submittedAt: new Date(), publishedAt: new Date(), reviewDue: ymd(730), reviewNote: "Demo data" },
    });
  }
}
