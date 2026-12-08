// Demo content for the Health Hub: sample condition pages and "daily wellness" education entries.
// Demo and test databases only – production gets no sample content; real pages are written and approved by reviewers.
import type { PrismaClient } from "@prisma/client";

const SAMPLE_SOURCES = "Demo content – to be replaced with reviewed sources before publication\nNational Health Portal of India – general health information";

export const DEMO_CONDITIONS = [
  {
    slug: "indigestion-and-acidity", name: "Indigestion and acidity", altNames: "Acid reflux, heartburn, dyspepsia, amlapitta, अपच, एसिडिटी, ਬਦਹਜ਼ਮੀ, ਤੇਜ਼ਾਬ", category: "DIGESTIVE",
    summary: "Indigestion is discomfort in the upper tummy, often with burning behind the breastbone (heartburn), bloating or feeling full quickly. It is very common and is often linked to eating habits, stress and some medicines.",
    causes: "Large or late meals, spicy or fatty food, alcohol, smoking, being overweight, stress, and some pain-relief medicines. Sometimes it is a sign of a stomach ulcer or another condition that needs medical care.",
    symptoms: "Burning in the chest after eating, a sour taste in the mouth, bloating, belching and feeling full soon after starting a meal.",
    selfCare: "Eat smaller meals and avoid eating late at night. Notice which foods make it worse. Raise the head end of the bed slightly if it bothers you at night. Cut down on alcohol and stop smoking.",
    naturalApproaches: "Ayurveda describes amlapitta and recommends regular mealtimes and lighter, less spicy food. Ginger and fennel are traditionally used to support digestion. Homoeopathic remedies are sometimes used, but reliable evidence does not show they work better than placebo.",
    evidenceLabel: "TRADITIONAL", evidenceNote: "Lifestyle measures are well supported; evidence for specific herbs is limited.",
    precautions: "Check with a practitioner before using herbal products if you are pregnant or take medicines, especially blood thinners.",
    seekHelp: "See a doctor if indigestion lasts more than a few weeks, keeps coming back, or comes with weight loss, difficulty swallowing or repeated vomiting – especially if you are over 55.",
    emergencySigns: "chest pain that spreads to the arm, jaw or back, or comes with breathlessness or sweating; vomiting blood; or black, tarry stools.",
    practitionerSystems: "AYURVEDA,HOMOEOPATHY", relatedEntries: "ginger,triphala",
  },
  {
    slug: "lower-back-discomfort", name: "Lower back discomfort", altNames: "Back pain, backache, lumbar pain, kamar dard, कमर दर्द, पीठ दर्द, ਕਮਰ ਦਰਦ, ਪਿੱਠ ਦਰਦ", category: "JOINTS",
    summary: "Lower back discomfort is one of the most common reasons people seek care. Most episodes are caused by strain of the muscles and joints and improve within a few weeks, especially when people stay gently active.",
    causes: "Lifting or twisting awkwardly, long periods of sitting, poor posture, lack of activity and stress. Less often it is linked to a nerve problem or another condition.",
    symptoms: "Ache or stiffness in the lower back, pain when moving or bending, and sometimes pain spreading into the buttock.",
    selfCare: "Keep moving within comfort – bed rest usually slows recovery. Take short walks, change position often when sitting, and use warmth for comfort.",
    naturalApproaches: "Ayurveda uses oil massage (abhyanga) and warmth as part of traditional care. Some studies suggest yoga can help long-lasting back discomfort. A physiotherapist can teach movements suited to you.",
    evidenceLabel: "LIMITED", evidenceNote: "Staying active and supervised exercise have good support; evidence for other approaches varies.",
    precautions: "Avoid heavy lifting while it is painful. Do not use heat on numb skin.",
    seekHelp: "See a doctor if pain lasts more than six weeks, is getting worse, wakes you at night, or comes with fever or weight loss.",
    emergencySigns: "numbness around the bottom or genitals, loss of control of bladder or bowels, or sudden weakness in the legs.",
    practitionerSystems: "PHYSIOTHERAPY,AYURVEDA", relatedEntries: "",
  },
  {
    slug: "poor-sleep", name: "Poor sleep", altNames: "Trouble sleeping, sleeplessness, insomnia, anidra, अनिद्रा, नींद न आना, ਨੀਂਦ ਨਾ ਆਉਣਾ", category: "STRESS_SLEEP",
    summary: "Many people have nights when they struggle to fall asleep or stay asleep. Short spells are common during stress; when poor sleep lasts for weeks it can affect mood, concentration and health.",
    causes: "Stress and worry, irregular sleep times, caffeine or alcohol, screens late at night, noise or light, shift work, pain, and some medicines or health conditions.",
    symptoms: "Taking a long time to fall asleep, waking often or very early, and feeling unrefreshed or tired during the day.",
    selfCare: "Keep regular sleep and wake times, get daylight in the morning, limit caffeine after midday, keep the bedroom dark and quiet, and put screens away an hour before bed.",
    naturalApproaches: "Ayurveda emphasises a calm evening routine and oil massage of the feet. Ashwagandha has been studied in small trials for sleep, with mixed results. Homoeopathic remedies for sleep are not supported by reliable evidence.",
    evidenceLabel: "LIMITED", evidenceNote: "A regular sleep routine is well supported; evidence for herbs is limited.",
    precautions: "Check with a practitioner before using herbal sleep products if you are pregnant, take sedatives or other medicines, or have a thyroid condition.",
    seekHelp: "See a doctor if poor sleep lasts more than a month, affects daily life, or comes with loud snoring and pauses in breathing, or low mood.",
    emergencySigns: "thoughts of harming yourself – call 112 or the Tele-MANAS helpline 14416 at any time.",
    practitionerSystems: "AYURVEDA,WELLNESS", relatedEntries: "ashwagandha",
  },
] as const;

export const DEMO_WELLNESS = [
  {
    slug: "steady-sleep-routine", system: "EDUCATION", title: "Building a steady sleep routine", altNames: "Sleep hygiene", evidenceLabel: "ESTABLISHED", concerns: "SLEEP_STRESS,GENERAL_WELLBEING",
    summary: "Going to bed and getting up at the same times every day, getting morning daylight and winding down without screens are simple habits that help most people sleep better.",
    safety: "If poor sleep lasts more than a month or affects daily life, speak to a doctor. Loud snoring with pauses in breathing needs medical advice.",
    forms: "", sources: "National Health Portal of India – sleep health\nWHO – healthy lifestyle guidance",
  },
  {
    slug: "move-more-every-day", system: "EDUCATION", title: "Moving more every day", altNames: "Daily activity", evidenceLabel: "ESTABLISHED", concerns: "GENERAL_WELLBEING,JOINT_MUSCLE",
    summary: "Regular movement – walking, yoga, climbing stairs, gardening – supports heart health, mood, sleep and joint comfort. Breaking up long periods of sitting helps too.",
    safety: "Start gently and build up. If you have a heart condition, are pregnant or have recently been unwell, check with a doctor before starting something new. Stop if you feel chest pain or dizziness.",
    forms: "", sources: "WHO guidelines on physical activity and sedentary behaviour",
  },
];

export async function seedDemoHealthHub(db: PrismaClient, authorId: string, reviewerId: string) {
  const today = new Date();
  const due = new Date(today); due.setUTCMonth(due.getUTCMonth() + 24);
  const reviewed = { status: "PUBLISHED", authorId, reviewerId, submittedAt: today, publishedAt: today, reviewDue: due.toISOString().slice(0, 10), reviewNote: "Demo content" };
  for (const c of DEMO_CONDITIONS) {
    await db.healthCondition.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, sources: SAMPLE_SOURCES, ...reviewed } });
  }
  for (const e of DEMO_WELLNESS) {
    await db.libraryEntry.upsert({ where: { slug: e.slug }, update: {}, create: { ...e, ...reviewed } });
  }
}
