/** Educational only: no diagnosis, prescribing or doses. */
// Natural Wellness – English seed FAQs (16). Body format: see src/lib/knowledge-markup.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedFaq, WellnessCategorySlug } from "./types";

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoActivity: "Physical activity (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  nhsPaAdults: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  nhsPaOlder: "Physical activity guidelines for older adults – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/",
  nhsWater: "Water, drinks and your health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  hdWater: "Drinking water and your health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/food-and-nutrition/drinking-water-and-your-health",
  nhlbiSleep: "How much sleep is enough? – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep/how-much-sleep",
  hdSleep: "Sleep – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep",
  nccihDetox: "\"Detoxes\" and \"cleanses\": what you need to know – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/detoxes-and-cleanses-what-you-need-to-know",
  nccihNatural: "Natural doesn't necessarily mean safer, or better – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/know-science/natural-doesnt-mean-better",
  nccihSupplements: "Using dietary supplements wisely – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  nccihYoga: "Yoga: effectiveness and safety – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety",
  whoStress: "Stress (questions and answers) – World Health Organization, accessed 2026. https://www.who.int/news-room/questions-and-answers/item/stress",
  nhsStress: "Tips to reduce stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/tips-to-reduce-stress/",
  nhsFiveSteps: "5 steps to mental wellbeing – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/",
  whoAgeing: "Ageing and health (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  whoFalls: "Falls (fact sheet) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  hdMedsOlder: "Medicines safety for older people – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/medicines/medicines-safety-for-older-people",
  whoSocialNews: "Social connection linked to improved health and reduced risk of early death – World Health Organization, 2025. https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death",
  nhsLoneliness: "Loneliness – NHS Every Mind Matters, accessed 2026. https://www.nhs.uk/every-mind-matters/lifes-challenges/loneliness/",
  nccihKnowScience: "Know the Science – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/know-science",
};
const refs = (...lines: string[]) => lines.join("\n");

export const WELLNESS_FAQS: SeedFaq<WellnessCategorySlug>[] = [
  {
    sort: 1, category: "introduction", article: "what-is-natural-wellness",
    question: "What is natural wellness, and can it replace medical treatment?",
    answer: "Natural wellness means everyday habits that support good health: balanced eating, regular movement, enough sleep, managing stress, staying connected and looking after your surroundings. It is not a replacement for medical care. If you have symptoms or a health condition, see a qualified doctor, and keep taking any prescribed treatment unless your doctor advises a change. Read more in [what is natural wellness](/library/natural-wellness/what-is-natural-wellness).",
    references: refs(R.whoActivity, R.nhsFiveSteps),
  },
  {
    sort: 2, category: "introduction", article: "what-is-natural-wellness",
    question: "Can wellness habits cure a disease?",
    answer: "No. Healthy habits support your health and can lower the risk of many long-term conditions, but they do not cure diseases on their own. For example, regular activity lowers the risk of heart disease and type 2 diabetes, but it does not replace treatment once you have a condition. Used alongside medical care, good habits can help you feel better and manage your health.\n\n[evidence:strong] Regular physical activity lowers the risk of heart disease, stroke, type 2 diabetes and some cancers.",
    references: refs(R.whoActivity),
  },
  {
    sort: 3, category: "physical-wellness", article: "staying-active-every-day",
    question: "How much exercise do I need?",
    answer: "WHO and the NHS advise adults to do at least 150 minutes of moderate activity (such as brisk walking) a week, or 75 minutes of vigorous activity, plus muscle-strengthening activities on at least 2 days a week. Older adults should also include activities that improve balance. Any amount is better than none, so start small and build up. See [staying active every day](/library/natural-wellness/staying-active-every-day).",
    references: refs(R.whoActivity, R.nhsPaAdults),
  },
  {
    sort: 4, category: "hydration-and-body-care", article: "drinking-enough-water",
    question: "How much water should I drink each day?",
    answer: "There is no single amount for everyone. The NHS suggests about 6 to 8 glasses of fluid a day as a general guide, and you may need more in hot weather, when active, when pregnant or breastfeeding, or when ill. A simple check is your urine: pale yellow usually means you are drinking enough. People with heart or kidney conditions may be told to limit fluids, so follow your doctor's advice.",
    references: refs(R.nhsWater, R.hdWater),
  },
  {
    sort: 5, category: "sleep-and-rest", article: "healthy-sleep-habits",
    question: "How many hours of sleep do I need?",
    answer: "Most adults need 7 or more hours of sleep a night. Children and teenagers need more, and needs vary from person to person. Regular sleep and wake times, a dark and quiet room and less screen time before bed can help. If you snore loudly, stop breathing during sleep or are very sleepy in the day, see a doctor. More in [healthy sleep habits](/library/natural-wellness/healthy-sleep-habits).",
    references: refs(R.nhlbiSleep, R.hdSleep),
  },
  {
    sort: 6, category: "nutrition", article: "balanced-everyday-eating",
    question: "Do I need a detox diet or cleanse?",
    answer: "No. Your liver, kidneys, gut, lungs and skin already remove waste from your body every day. The US National Center for Complementary and Integrative Health reports that a research review found no compelling evidence that \"detox\" diets remove toxins from the body, and some can cause harm, such as dehydration or problems for people with kidney or bowel conditions. A balanced diet, enough water and regular activity support your body's own systems.\n\n[evidence:none] Detox diets and cleanses have not been shown to remove toxins or improve health.",
    references: refs(R.nccihDetox),
  },
  {
    sort: 7, category: "introduction", article: "what-is-natural-wellness",
    question: "Are natural or herbal products always safe?",
    answer: "No. \"Natural\" does not always mean safe. Herbal products and supplements can cause side effects, interact with prescribed medicines, or be contaminated or contain a different amount of ingredient than the label says. Always tell your doctor and pharmacist about any herbal products you use, especially if you are pregnant, breastfeeding, taking other medicines or having surgery. Learn more in our [herbal medicine library](/library?system=HERBAL) and the [Knowledge Centre](/knowledge-centre).",
    references: refs(R.nccihNatural, R.nccihSupplements),
  },
  {
    sort: 8, category: "yoga-and-breathing", article: "yoga-and-breathing-basics",
    question: "Is yoga safe for everyone?",
    answer: "Yoga is generally considered a safe form of physical activity for healthy people when practised properly with a qualified teacher, but injuries can happen, most often sprains and strains. The risk of injury is higher in people aged 65 and over. If you are pregnant, older, or have a health condition such as high blood pressure, glaucoma or a back problem, talk to your doctor first and choose a gentle class. Never force a pose that causes pain. See [yoga and breathing basics](/library/natural-wellness/yoga-and-breathing-basics).",
    references: refs(R.nccihYoga),
  },
  {
    sort: 9, category: "mental-wellness", article: "looking-after-your-mental-wellbeing",
    question: "How can I manage everyday stress?",
    answer: "Keep a regular daily routine, get enough sleep, move your body, eat regular meals, and stay in touch with people you trust. Slow breathing and short breaks can help in the moment, and so can limiting news and social media if it upsets you. If stress is affecting your sleep, work or relationships for more than a couple of weeks, talk to a doctor or mental health professional. More in [looking after your mental wellbeing](/library/natural-wellness/looking-after-your-mental-wellbeing).",
    references: refs(R.whoStress, R.nhsStress),
  },
  {
    sort: 10, category: "physical-wellness", article: "staying-active-every-day",
    question: "Is it safe to start exercising if I have a health condition?",
    answer: "For most people with long-term conditions, being active is safe and helpful, but it is wise to talk to your doctor first, especially if you have heart or lung disease, uncontrolled blood pressure or diabetes, joint problems or are pregnant. Start slowly and build up. Stop and get medical help if you have chest pain, severe breathlessness, dizziness or fainting during activity.",
    references: refs(R.whoActivity, R.nhsPaAdults),
  },
  {
    sort: 11, category: "daily-planning", article: "planning-a-healthy-day",
    question: "How do I build a healthy habit that lasts?",
    answer: "Start with something very small, link it to something you already do every day (for example, a glass of water after brushing your teeth), plan what you will do if something gets in the way, and keep a simple record. Add a new habit only when the first feels easy. If you miss a day, just start again. See [planning a healthy day](/library/natural-wellness/planning-a-healthy-day) and our [wellness tools](/library/natural-wellness/tools).",
    references: "",
  },
  {
    sort: 12, category: "healthy-ageing", article: "healthy-ageing-habits",
    question: "What should older adults focus on to stay healthy?",
    answer: "Stay active every day and do strength and balance activities on at least 2 days a week, make your home safer to prevent falls, eat a varied diet with enough protein, keep in touch with people, and have regular eye and hearing checks. If you take several medicines, ask your doctor or pharmacist for a medicine review. Read [healthy ageing habits](/library/natural-wellness/healthy-ageing-habits).",
    references: refs(R.nhsPaOlder, R.whoFalls, R.hdMedsOlder),
  },
  {
    sort: 13, category: "family-and-community", article: "family-friends-and-community",
    question: "How can I help a family member who seems lonely?",
    answer: "Reach out regularly with calls, messages or visits, and listen without judging. Invite them to small activities, such as a walk, a meal or a community group, and help with transport or technology if needed. WHO reports that about 1 in 6 people worldwide is affected by loneliness, so it is common and nothing to be ashamed of. If they seem low, hopeless or talk about harming themselves, help them get support from a doctor straight away.",
    references: refs(R.whoSocialNews, R.nhsLoneliness),
  },
  {
    sort: 14, category: "introduction", article: "what-is-natural-wellness",
    question: "What do the evidence labels on these pages mean?",
    answer: "Each important claim is labelled so you can see how strong the evidence is. **Strong** means consistent good-quality human studies and support from major health bodies. **Moderate** means several human studies, but more research is needed. **Limited** means small, early or mixed studies. **Traditional** means long use in a tradition, but not tested well by research. **None** means there is no reliable evidence, or studies show it does not work.",
    references: refs(R.nccihKnowScience),
  },
  {
    sort: 15, category: "introduction", article: "what-is-natural-wellness",
    question: "Does PARMSUKH give personal medical advice online?",
    answer: "No. These pages are general education and cannot diagnose or treat you. For advice about your own health, please see a qualified doctor or [book a consultation](/contact) with our team. In an emergency, call **112** in India or your local emergency number.",
    references: "",
  },
  {
    sort: 16, category: "introduction", article: "what-is-natural-wellness",
    question: "What should I do in a medical emergency?",
    answer: "Call **112** in India, or your local emergency number, straight away. Emergencies include chest pain, difficulty breathing, signs of a stroke (face drooping, arm weakness, slurred speech), severe bleeding, a serious injury, collapse or thoughts of self-harm. Do not wait to try home remedies or wellness approaches first.\n\n[[find-help]]",
    references: "",
  },
];
