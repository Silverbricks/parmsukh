// Lifestyle Guidance – English seed content: understanding health, daily habits and hygiene.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, LifestyleCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoConstitution: "Constitution of the World Health Organization – World Health Organization, accessed 2026. https://www.who.int/about/governance/constitution",
  whoNcd: "Noncommunicable diseases – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/noncommunicable-diseases",
  whoActivity: "Physical activity – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoActivityGuidelines: "WHO guidelines on physical activity and sedentary behaviour – World Health Organization, 2020. https://www.who.int/publications/i/item/9789240015128",
  whoDiet: "Healthy diet – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoMentalHealth: "Mental health: strengthening our response – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
  whoMentalHealthWork: "Mental health at work – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mental-health-at-work",
  whoOral: "Oral health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/oral-health",
  whoHandDay: "World Hand Hygiene Day – World Health Organization, accessed 2026. https://www.who.int/campaigns/world-hand-hygiene-day",
  whoSocial: "WHO Commission on Social Connection – World Health Organization, accessed 2026. https://www.who.int/groups/commission-on-social-connection",
  whoTobacco: "Tobacco – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/tobacco",
  whoHypertension: "Hypertension – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/hypertension",
  whoMercury: "Mercury and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/mercury-and-health",

  nhsHands: "How to wash your hands – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/best-way-to-wash-your-hands/",
  nhsTeeth: "How to keep your teeth clean – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/",
  nhsSun: "Sunscreen and sun safety – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/",
  nhsHealthCheck: "NHS Health Check – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/nhs-health-check/",
  nhsScreening: "NHS screening – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/nhs-screening/",
  nhsExercise: "Benefits of exercise – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/exercise-health-benefits/",
  nhsAdultActivity: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  nhsSleep: "Sleep and tiredness – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/sleep-and-tiredness/",
  nhsEatWell: "Eat well – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/",
  nhsFiveSteps: "5 steps to mental wellbeing – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/",
  nhsComplementary: "Herbal medicines and complementary therapies – NHS (UK), accessed 2026. https://www.nhs.uk/tests-and-treatments/herbal-medicines-and-complementary-therapies/",

  hdHands: "Hand washing – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/hygiene-and-protection/hand-washing",
  hdTeeth: "Teeth cleaning – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/hygiene-and-protection/teeth-cleaning",
  hdDentalCheck: "Dental check-up – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/procedures/health-screenings/dental-check-up",
  hdPersonalHygiene: "Personal hygiene – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/hygiene-and-protection/personal-hygiene",
  hdScreenings: "Health screenings – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/procedures/health-screenings",
  hdFamilyHistory: "Family medical history – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/procedures/health-screenings/family-medical-history",
  hdSunscreen: "Sunscreen – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/weather-and-environment/sunscreen",
  hdEczema: "Eczema – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/skin-conditions/eczema",
  hdEyeStrain: "Eye strain – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/eye-strain",
  hdKidsTech: "Kids and technology – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/wellbeing/kids-and-technology",
  hdSleep: "Sleep – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep",
  hdHabits: "Creating healthy habits – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/creating-healthy-habits",
  hdGoodMentalHealth: "Good mental health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/good-mental-health",
  hdLoneliness: "Loneliness, isolation and mental health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/loneliness-isolation-mental-health",
  hdPosture: "How to improve your posture – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-activity/how-to-improve-your-posture",
  hdGettingActive: "Tips for getting active – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-activity/tips-for-getting-active",
  hdWellbeingWork: "Wellbeing at work – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/occupational-health/wellbeing-at-work",
  hdWorkFromHome: "Working from home and your health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/occupational-health/working-from-home-and-your-health",
  hdWorkStress: "Work-related stress – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/occupational-health/work-related-stress",
  hdWorkLife: "Work-life balance – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/occupational-health/work-life-balance",

  ausMovement: "Physical activity and exercise guidelines for all Australians (24-hour movement guidelines) – Australian Government Department of Health, accessed 2026. https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians",
  eatForHealth: "Australian Dietary Guidelines 1–5 – Eat for Health (NHMRC), accessed 2026. https://www.eatforhealth.gov.au/guidelines/australian-dietary-guidelines-1-5",
  bhBreakfast: "Breakfast – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/breakfast",
  bhHealthChecks: "Regular health checks – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/servicesandsupport/regular-health-checks",
  bhComplementary: "Complementary therapies – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/complementary-therapies",
  ninGuidelines: "Dietary Guidelines for Indians – ICMR-National Institute of Nutrition, 2024. https://nin.res.in/dietaryguidelines/index.html",
  mohfw: "Ministry of Health and Family Welfare – Government of India, accessed 2026. https://www.mohfw.gov.in/",
  mpScreening: "Health screening – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/healthscreening.html",
  mpDental: "Dental health – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/dentalhealth.html",
  mpSkin: "Skin conditions – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/skinconditions.html",
  mpHygiene: "Germs and hygiene – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/germsandhygiene.html",
  mpWork: "Occupational health – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/occupationalhealth.html",
  nccih: "Are you considering a complementary health approach? – National Center for Complementary and Integrative Health (US NIH), accessed 2026. https://www.nccih.nih.gov/health/are-you-considering-a-complementary-health-approach",
  nhlbiSleep: "Healthy sleep habits – National Heart, Lung, and Blood Institute (US NIH), accessed 2026. https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits",
  cancerCouncilSun: "Sun safety – Cancer Council Australia, accessed 2026. https://www.cancer.org.au/cancer-information/causes-and-prevention/sun-safety",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Lifestyle Guidance – understanding health, daily habits and hygiene (15 articles). */
export const LIFESTYLE_HEALTH_HABITS: SeedArticle<LifestyleCategorySlug>[] = [
  // ------------------------------------------------------------------ Understanding health
  {
    slug: "what-is-good-health",
    category: "ls-understanding-health",
    sort: 1,
    title: "What is good health?",
    summary: "Good health is more than not being sick. This page explains the World Health Organization's idea of health, how body, mind and relationships fit together, and why health looks different for every person.",
    seoTitle: "What Is Good Health? A Plain-Language Guide",
    seoDescription: "What good health means, the WHO definition, how physical, mental and social wellbeing connect, and simple ways to look after your health every day.",
    facts: `WHO definition: complete physical, mental and social wellbeing, not only the absence of disease
Good health looks: different for every person and every stage of life
Main everyday factors: food, movement, sleep, stress, relationships, tobacco and alcohol
Professional check: regular contact with a doctor or health centre you trust`,
    body: `Most of us think about health only when something goes wrong: a fever, a sore back or a worrying test result. But good health is much wider than that. It is about how well your body works, how you feel in your mind, and how connected you are to the people around you.

## What it is

The World Health Organization (WHO) describes health as "a state of complete physical, mental and social well-being and not merely the absence of disease or infirmity". In simple words, being healthy is not only about not being sick. It also means having the energy to do the things you value, coping with everyday stress, and having people you can rely on.

Good health is not one fixed standard. A person living with diabetes, arthritis or a disability can still have good health in many parts of life. A young athlete and a grandmother of 80 will look and feel different, and both can be healthy for who they are.

## Why it matters

Good health lets you work, learn, care for family, enjoy food and festivals, and take part in your community. It also protects you later in life. WHO reports that long-term conditions such as heart disease, stroke, cancer, diabetes and chronic lung disease cause most deaths worldwide, and many of these are linked to everyday factors such as tobacco, physical inactivity, harmful use of alcohol, unhealthy diets and air pollution.

[evidence:strong] Not using tobacco, being physically active, eating a balanced diet and limiting alcohol lower the risk of many long-term diseases.

## How it affects your body

Your body, mind and social life are closely linked:

- **Body:** food, movement and sleep give your muscles, heart, bones and immune system what they need.
- **Mind:** stress, worry or low mood can affect sleep, appetite, digestion and blood pressure.
- **Social life:** feeling lonely for a long time is linked with poorer mental and physical health, while good relationships help people cope.

When one area struggles, the others often feel it too. That is why small steps in one area, such as a daily walk with a friend, can help in several ways at once.

## Everyday habits that help

- Eat mostly home-style meals with vegetables, dal or other pulses, whole grains such as roti made from whole wheat or millets, fruit and curd.
- Move your body most days. Walking counts.
- Keep regular sleep and wake times.
- Stay connected: phone a relative, share a meal, join a community group.
- Avoid tobacco in all forms, and keep alcohol low or avoid it.
- Keep up with check-ups and vaccinations that your doctor or health service recommends.

See [What is a healthy lifestyle?](/lifestyle-guidance/health/what-is-a-healthy-lifestyle) for more ideas.

## Common mistakes

- **Waiting for symptoms.** Some conditions, such as high blood pressure, often cause no symptoms for years.
- **Comparing yourself with others.** Health is personal. Body size alone does not tell you how healthy someone is.
- **Trying to change everything at once.** Big overnight changes are hard to keep. One small, steady habit usually works better.

i> Good health is something you build slowly over time. You do not need to be perfect; regular small steps add up.

## When to get professional advice

See a doctor or visit your local health centre if you notice a change that does not go away, such as unexplained weight change, ongoing tiredness, pain, breathlessness, low mood or changes in sleep. If you have a long-term condition, keep working with your health team. This page is general education and cannot replace advice about your own health.

## Questions people ask

### Can I be healthy if I have a long-term condition?

Yes. Many people with conditions such as diabetes or asthma live full, active lives. Working with your health team and looking after everyday habits both matter.

### Is being slim the same as being healthy?

No. People of many shapes and sizes can be healthy or unhealthy. Habits, fitness, blood pressure, blood tests and how you feel all give a fuller picture than size alone.

### Where should I start?

Pick one habit you feel ready for, such as a 10-minute walk after dinner, and build from there.`,
    references: refs(R.whoConstitution, R.whoNcd, R.hdGoodMentalHealth, R.nhsFiveSteps),
    related: ["what-is-a-healthy-lifestyle", "physical-mental-and-social-wellbeing", "how-lifestyle-affects-the-body"],
  },
  {
    slug: "what-is-a-healthy-lifestyle",
    category: "ls-understanding-health",
    sort: 2,
    title: "What is a healthy lifestyle?",
    summary: "A healthy lifestyle is the everyday pattern of eating, moving, sleeping, managing stress and connecting with others that supports good health. This page explains the main building blocks and how to start small.",
    seoTitle: "What Is a Healthy Lifestyle? The Main Building Blocks",
    seoDescription: "The building blocks of a healthy lifestyle: food, movement, sleep, stress, relationships, tobacco and alcohol, and how to make small changes that last.",
    facts: `Building blocks: food, movement, sleep, stress, relationships, tobacco and alcohol
Best approach: small, steady changes you can keep
Activity guide for adults (WHO, NHS): at least 150 minutes of moderate activity a week, or the equivalent
Remember: needs vary with age, health and culture`,
    body: `A healthy lifestyle is not a strict plan or a special diet. It is the pattern of what you do most days: what you eat, how much you move, how you sleep, how you handle stress and how you spend time with others. These habits shape your health over years.

## What it is

Health agencies around the world describe similar building blocks:

1. **Eating well:** mostly vegetables, fruit, whole grains, pulses, nuts and seeds, with less salt, added sugar and highly processed food.
2. **Moving more and sitting less.**
3. **Sleeping enough** at regular times.
4. **Managing stress** in ways that work for you.
5. **Staying connected** with family, friends and community.
6. **Avoiding tobacco** and keeping alcohol low or avoiding it.
7. **Preventive care:** check-ups, screening and vaccinations as advised by your health service.

A healthy lifestyle can fit any culture and budget. A home meal of dal, sabzi, roti and curd is as much a part of it as a Mediterranean salad.

## Why it matters

WHO lists tobacco use, physical inactivity, harmful use of alcohol and unhealthy diets as major risk factors for heart disease, stroke, diabetes and some cancers. These are things people can often change, with the right support.

[evidence:strong] Regular physical activity lowers the risk of heart disease, stroke, type 2 diabetes and some cancers, and helps mental health.

WHO's global recommendation for adults is at least 150 minutes of moderate-intensity activity (such as brisk walking) a week. The NHS guidelines for adults aged 19 to 64 say the same, or 75 minutes of vigorous activity, plus strengthening activities on at least 2 days a week. Different advice applies to children, pregnant women, older adults and people with health conditions, and any activity is better than none.

## How it affects your body

Healthy habits help keep blood pressure, blood sugar and cholesterol in a healthier range, keep muscles and bones strong, support digestion, and improve sleep and mood. You can read more in [How lifestyle affects the body](/lifestyle-guidance/health/how-lifestyle-affects-the-body).

## Everyday habits that help

- **Start with one change.** For example, add a vegetable to lunch, or walk for 10 minutes after one meal.
- **Link new habits to old ones.** Stretch after brushing your teeth; fill a water bottle when you make morning tea.
- **Plan ahead.** Keep fruit, roasted chana or a handful of nuts nearby for snacks.
- **Make it social.** Walk with a neighbour, cook with family, join a local group.
- **Track gently.** A simple daily checklist can remind you without becoming a burden. Try the [lifestyle tools](/lifestyle-guidance/tools).

## Common mistakes

- **All-or-nothing thinking.** Missing one day does not undo your progress. Just carry on.
- **Following extreme trends.** Very strict diets or punishing workouts are hard to keep and may not suit your health.
- **Ignoring sleep and stress.** Food and exercise get most of the attention, but rest and mental wellbeing matter as much.

!> If you have a health condition, are pregnant, or take regular medicines, talk to your doctor before making big changes to your food or activity.

## When to get professional advice

A doctor, dietitian, physiotherapist or psychologist can help you set goals that fit your health, age and culture. Ask for advice if you are unsure where to start, if a change makes you feel unwell, or if you have a condition that needs special care.

## Questions people ask

### Do I need expensive foods or a gym?

No. Seasonal vegetables, pulses, whole grains and walking cost little and are among the most helpful choices.

### How long before I notice a difference?

Many people feel better sleep, mood or energy within a few weeks, but changes vary from person to person. Long-term health benefits build over months and years.

### Is one healthy lifestyle right for everyone?

The building blocks are similar, but the details differ with age, health, culture and budget. Adapt them to your own life.`,
    references: refs(R.whoNcd, R.whoActivity, R.nhsAdultActivity, R.whoDiet, R.ninGuidelines),
    related: ["what-is-good-health", "how-lifestyle-affects-the-body", "healthy-morning-routine", "balanced-diet-explained"],
  },
  {
    slug: "physical-mental-and-social-wellbeing",
    category: "ls-understanding-health",
    sort: 3,
    title: "Physical, mental and social wellbeing",
    summary: "Health has three linked parts: body, mind and relationships. This page explains each part, how they affect one another, and simple ways to look after all three.",
    seoTitle: "Physical, Mental and Social Wellbeing Explained",
    seoDescription: "How physical, mental and social wellbeing connect, what affects each one, and simple everyday ways to care for your body, mind and relationships.",
    body: `When people talk about wellbeing, they often mean three things together: how your body feels, how your mind feels, and how connected you are to others. These three parts are closely linked, and caring for one often helps the others.

## What it is

- **Physical wellbeing** is about your body: energy, strength, sleep, eating well, moving, and managing any health conditions.
- **Mental wellbeing** is about how you think and feel: coping with normal stress, enjoying things, feeling useful and having a sense of purpose. WHO describes mental health as a state that lets people cope with the stresses of life, realise their abilities, learn and work well, and contribute to their community.
- **Social wellbeing** is about relationships: having people to talk to, feeling you belong, and being able to give and receive support.

## Why it matters

Each part supports the others. Regular movement can lift mood. Good sleep makes stress easier to handle. Close relationships help people stay active and seek help when they need it.

WHO has highlighted social isolation and loneliness as important issues for health, and has set up a commission on social connection to address them.

[evidence:moderate] Long-term loneliness and social isolation are linked with poorer mental and physical health.
[evidence:strong] Regular physical activity helps reduce symptoms of anxiety and depression for many people.

## How it affects your body

Stress hormones, sleep, appetite and blood pressure are all affected by how you feel. Ongoing worry can cause tense muscles, headaches, stomach upsets and poor sleep. On the other hand, laughing with friends, time outdoors and physical activity can help your body relax.

## Everyday habits that help

**For your body**
- Move most days: walk, garden, dance, do yoga or play with children.
- Eat regular meals with plenty of vegetables, pulses and whole grains.
- Keep a regular sleep routine.

**For your mind**
- Notice small good moments each day.
- Learn something new, such as a recipe, a song or a craft.
- Take short breaks to breathe slowly. Try the [breathing tool](/lifestyle-guidance/tools).

**For your relationships**
- Call or visit someone each week.
- Share meals with family or friends when you can.
- Give your time: help a neighbour, volunteer, or take part in community or religious events.

The NHS describes "5 steps to mental wellbeing": connect with other people, be physically active, learn new skills, give to others, and pay attention to the present moment.

## Common mistakes

- **Looking after only one part.** Many people focus on diet and exercise and forget rest, relationships and mood.
- **Keeping problems hidden.** Talking to someone you trust is a strength, not a weakness.
- **Feeling you must be happy all the time.** Sadness, worry and anger are normal parts of life. Wellbeing is about coping, not about never feeling down.

i> Social wellbeing does not need a big circle of friends. One or two people you trust can make a real difference.

## When to get professional advice

Talk to a doctor or counsellor if low mood, worry or loneliness lasts more than two weeks, affects your sleep, work or relationships, or if you are using alcohol or other drugs to cope. See [When to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Which part matters most?

All three matter, and they affect one another. Start with whichever part feels easiest to improve right now.

### I feel lonely even with people around. Is that normal?

Yes, it is common. Loneliness is about how connected you feel, not how many people are nearby. Talking openly with one trusted person can help.

### Can physical activity help my mood?

For many people, yes. Even a short walk outdoors can help you feel calmer.`,
    references: refs(R.whoConstitution, R.whoMentalHealth, R.whoSocial, R.nhsFiveSteps, R.hdLoneliness),
    related: ["what-is-good-health", "understanding-mental-wellbeing", "social-connection-and-relationships"],
  },
  {
    slug: "preventive-health-and-check-ups",
    category: "ls-understanding-health",
    sort: 4,
    title: "Preventive health and check-ups",
    summary: "Preventive health means finding risks and problems early, before they cause harm. This page explains health checks, screening and vaccinations in general terms, and where to find the official schedule for your age and country.",
    seoTitle: "Preventive Health Check-Ups and Screening Explained",
    seoDescription: "What preventive health check-ups and screening are, why they matter, what to ask your doctor, and where to find official screening advice for your country.",
    facts: `Purpose: find risks or problems early, often before symptoms
Includes: health checks, screening tests, vaccinations, healthy habits
Who decides what you need: your doctor, using your age, sex, family history and health
Official sources: Ministry of Health and Family Welfare (India), healthdirect (Australia), NHS (UK)`,
    body: `Many health problems develop slowly and quietly. High blood pressure, raised blood sugar and some cancers can be present for years without causing any symptoms. Preventive health is about finding these risks early, when they are easier to manage.

## What it is

Preventive health includes:

- **Health checks:** a visit where a doctor or nurse asks about your lifestyle and family history and may check things such as blood pressure, weight and waist size.
- **Screening tests:** tests offered to people who feel well, to look for early signs of certain conditions. Examples include tests for diabetes, high blood pressure, and some cancers such as cervical, breast and bowel cancer.
- **Vaccinations:** protection against infections, for children and also for adults.
- **Healthy habits:** not smoking, moving more, eating well and limiting alcohol.

Which checks you need, and how often, depends on your age, sex, family history, health conditions and the programme in your country. This page does not give a schedule. Please use the official sources below or ask your doctor.

## Why it matters

WHO notes that detection, screening and treatment are key parts of the response to long-term diseases. WHO also reports that many people with high blood pressure do not know they have it, because it often causes no symptoms. A simple check can find it.

[evidence:strong] Measuring blood pressure is a simple way to find high blood pressure, which often causes no symptoms.
[evidence:strong] Organised screening programmes for some cancers, offered to the right age groups, help find disease earlier.

## How it affects your body

Finding a problem early can mean simpler treatment and fewer complications. For example, finding raised blood sugar early gives you and your doctor time to make changes before damage to the eyes, kidneys or nerves.

## Everyday habits that help

- **Know your family history.** Ask relatives about heart disease, diabetes, stroke and cancer, and tell your doctor.
- **Keep a simple health record:** test results, vaccinations, medicines and allergies, on paper or in an app.
- **Have one regular doctor or health centre** where possible.
- **Ask at each visit:** "Which checks or screening tests are right for me at my age?"
- **Respond to invitations** from official screening programmes.

## Where to find official advice

- **India:** the [Ministry of Health and Family Welfare](https://www.mohfw.gov.in/) and your local government health centre can tell you about free screening for common conditions such as high blood pressure and diabetes.
- **Australia:** [healthdirect health screenings](https://www.healthdirect.gov.au/procedures/health-screenings) explains national screening programmes and checks by age.
- **UK:** [NHS screening](https://www.nhs.uk/tests-and-treatments/nhs-screening/) and the NHS Health Check for adults in England aged 40 to 74 without certain existing conditions.

## Common mistakes

- **"I feel fine, so I don't need a check."** Many early problems cause no symptoms.
- **Asking for every test available.** More tests are not always better. Some tests can give false alarms or lead to unnecessary procedures. Your doctor can help choose tests that suit you.
- **Not collecting results.** Always ask what your results mean and what to do next.

!> Screening is for people without symptoms. If you have symptoms, such as a lump, bleeding, chest pain or unexplained weight loss, do not wait for a screening invitation. See a doctor soon.

## When to get professional advice

Book a visit if you have not had a check for a long time, if your family history worries you, or if you notice any new or ongoing symptom.

E> For chest pain, sudden weakness on one side, trouble speaking or severe breathlessness, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Is a full-body check package better?

Not always. A doctor-guided check based on your age and risks is usually more useful than a long list of tests.

### Are vaccinations only for children?

No. Adults may need vaccinations too, depending on age, health, pregnancy, work and travel.

### Can healthy habits replace check-ups?

No. Healthy habits lower risk, but checks still help find problems that habits alone cannot prevent.`,
    references: refs(R.hdScreenings, R.nhsScreening, R.nhsHealthCheck, R.mohfw, R.whoHypertension),
    related: ["what-is-good-health", "wellness-and-medical-treatment", "how-lifestyle-affects-the-body"],
  },
  {
    slug: "how-lifestyle-affects-the-body",
    category: "ls-understanding-health",
    sort: 5,
    title: "How lifestyle affects the body",
    summary: "Everyday habits such as eating, moving, sleeping, smoking and drinking alcohol affect the heart, blood sugar, muscles, bones, gut and mind. This page explains how, in plain words.",
    seoTitle: "How Lifestyle Affects Your Body and Long-Term Health",
    seoDescription: "How food, movement, sleep, stress, tobacco and alcohol affect your heart, blood sugar, bones, gut and mood, and simple changes that help over time.",
    body: `Your body responds every day to what you eat, how much you move, how well you sleep and how you handle stress. Over months and years, these daily patterns shape your health. This page explains the main links in simple terms.

## What it is

"Lifestyle" means your everyday habits. "Lifestyle-related conditions" are health problems where these habits play a large part, often together with genes, age and surroundings. They include high blood pressure, type 2 diabetes, heart disease, stroke and some cancers.

## Why it matters

WHO reports that tobacco use, physical inactivity, harmful use of alcohol, unhealthy diets and air pollution all increase the risk of dying from these long-term diseases. Many of these risks can be lowered with support and small, steady changes.

[evidence:strong] Tobacco use harms nearly every organ in the body, and quitting at any age brings health benefits.

## How it affects your body

**Heart and blood vessels**
- Too much salt can raise blood pressure.
- Regular movement helps the heart pump well and can help lower blood pressure.
- Smoking damages blood vessels.

**Blood sugar and metabolism**
- Moving muscles use sugar from the blood.
- Meals high in fibre (whole grains, dal, vegetables) release energy more slowly than refined foods and sugary drinks.

**Muscles, bones and joints**
- Muscles and bones get stronger when they are used, especially with strength and weight-bearing activity.
- Long periods of sitting can lead to stiffness and weaker muscles.

**Digestion**
- Fibre, fluids and regular meals help keep bowel habits regular.

**Brain and mood**
- Sleep helps memory and mood.
- Physical activity and time with others can lower stress.
- Alcohol can affect sleep and mood.

**Body weight**
- Body weight is influenced by many things, including genes, medicines, sleep, stress, income and surroundings, not only food and exercise. See [What affects body weight](/lifestyle-guidance/weight-management/what-affects-body-weight).

[evidence:strong] High amounts of sedentary behaviour (sitting or lying while awake) are linked with poorer health, and WHO advises limiting it and replacing some of it with activity of any intensity.
[evidence:moderate] Regular, enough sleep is linked with better mood, concentration and long-term health.

## Everyday habits that help

- Add one extra portion of vegetables or pulses each day.
- Use less salt in cooking and at the table; flavour with lemon, herbs and spices instead.
- Swap sugary drinks for water, plain buttermilk (chaas) or unsweetened tea.
- Break up long sitting with a short walk or stretch. See [Reducing sitting time](/lifestyle-guidance/healthy-habits/reducing-sitting-time).
- Aim for regular sleep and wake times.
- If you use tobacco, ask for help to quit. Support makes quitting more likely to work.

## Common mistakes

- **Expecting quick results.** The body changes slowly. Keep going even if you do not see results straight away.
- **Blaming yourself for everything.** Genes, age, work, money and where you live also matter. Lifestyle is one part of the picture.
- **Believing one "superfood" will fix things.** The overall pattern of what you eat matters more than any single food.

S> Research shows that combining several healthy habits, such as not smoking, staying active, eating well and limiting alcohol, is linked with lower risk of long-term disease than any single habit on its own.

## When to get professional advice

See your doctor for regular checks of blood pressure and, when advised, blood sugar and cholesterol. If you already have a condition, ask your health team how lifestyle changes fit with your treatment plan. Never change prescribed medicines on your own.

## Questions people ask

### If my parents have diabetes, can lifestyle still help?

Yes. Family history raises risk, but healthy habits can still lower it, and regular checks help find problems early.

### Is it too late to change at my age?

It is rarely too late. People of all ages can benefit from moving more, eating well and stopping smoking.

### Do I have to give up all my favourite foods?

No. Enjoy favourite foods in smaller amounts or less often, as part of an overall balanced pattern.`,
    references: refs(R.whoNcd, R.whoTobacco, R.whoActivityGuidelines, R.nhsExercise, R.eatForHealth),
    related: ["what-is-a-healthy-lifestyle", "reducing-sitting-time", "what-affects-body-weight", "reducing-salt"],
  },
  {
    slug: "wellness-and-medical-treatment",
    category: "ls-understanding-health",
    sort: 6,
    title: "Wellness education and medical treatment: what's the difference?",
    summary: "General wellness education helps you understand healthy habits. Medical treatment is personal care from a qualified health professional. This page explains the difference and why lifestyle changes never replace prescribed care.",
    seoTitle: "Wellness Education vs Medical Treatment",
    seoDescription: "How general wellness education differs from medical treatment, why lifestyle changes support but never replace prescribed care, and how to use both safely.",
    facts: `Wellness education: general information for everyone
Medical treatment: personal diagnosis and care from a qualified professional
Lifestyle changes: support treatment; they do not replace it
Before changing medicines: always talk to the prescriber first`,
    body: `PARMSUKH Lifestyle Guidance shares general information about healthy habits. It is written for many people at once and is checked by qualified reviewers. It is not medical treatment. This page explains the difference and how to use both safely.

## What it is

**General wellness education** explains how the body works, what healthy habits look like, and when to seek help. It is the same for every reader. It cannot know your age, history, test results, medicines or allergies.

**Medical treatment** is care planned for you by a qualified health professional, such as a doctor, nurse practitioner, dietitian, physiotherapist or psychologist. It starts with an assessment and, where needed, a diagnosis. It may include medicines, procedures, therapy or a personalised diet or exercise plan, with follow-up to see how you are going.

Complementary approaches, such as yoga, massage or traditional medicine systems, are a third area. Some have evidence for certain uses, and others do not. They work best when your doctor knows you are using them.

## Why it matters

Mixing these up can cause harm. A person might stop a blood pressure medicine because they feel well after starting walks, or delay seeing a doctor about a lump while trying a home remedy. Health services such as the NHS and US NIH advise that complementary approaches should not be used instead of conventional medical care, and that you should tell your health professionals about everything you use.

[evidence:strong] Lifestyle changes such as being active, eating well and not smoking help prevent and manage many long-term conditions alongside medical care.
[evidence:none] There is no reliable evidence that lifestyle changes alone can safely replace prescribed treatment for conditions such as diabetes, high blood pressure, heart disease or cancer.

## How it affects your body

Prescribed medicines are chosen for your body and condition. Stopping or changing them suddenly can cause blood pressure, blood sugar or other conditions to get worse quickly, sometimes dangerously. Some herbal products and supplements can also interact with medicines.

## Everyday habits that help

- Use wellness information to **learn and ask better questions**, not to diagnose yourself.
- **Keep taking prescribed medicines** as directed. If you want to change something, talk to the prescriber first.
- **Tell your doctor and pharmacist** about every herbal product, supplement or traditional remedy you take.
- **Bring notes** to appointments: your questions, your habits and any changes you have noticed.
- If healthy habits seem to be improving your readings, **share this with your doctor**. They may review your treatment safely.
- Look for qualified, registered practitioners. You can browse the [PARMSUKH practitioners directory](/practitioners) and read about natural approaches in the [Natural Wellness library](/library/natural-wellness).

## Common mistakes

- **Using online information to self-diagnose.** Many conditions have similar symptoms.
- **Believing "natural" always means safe.** Natural products can still have side effects and interactions.
- **Trusting promises of a cure.** Be cautious of anyone who promises fast or certain results.

!> Never stop or change a prescribed medicine, diet or therapy because of something you read online, including on this site. Speak to the person who prescribed it first.

## When to get professional advice

See a doctor if you have new, severe or lasting symptoms, if a long-term condition seems to be changing, or before starting a new diet, exercise plan or supplement when you have a health condition, are pregnant or take medicines.

E> For a medical emergency, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Can PARMSUKH tell me what is wrong with me?

No. PARMSUKH Lifestyle Guidance gives general education only. For a diagnosis, see a qualified health professional. You can also use the [contact page](/lifestyle-guidance/contact) for general questions about the site.

### My blood sugar improved after I started walking. Can I reduce my tablets?

That is great progress, but only your doctor should decide on medicine changes, after checking your results.

### Is it fine to use yoga or traditional remedies too?

Many people do. Tell your doctor and pharmacist what you use, so they can check it is safe alongside your treatment.`,
    references: refs(R.nccih, R.nhsComplementary, R.bhComplementary, R.whoNcd),
    related: ["preventive-health-and-check-ups", "what-is-good-health", "how-lifestyle-affects-the-body"],
  },

  // ------------------------------------------------------------------ Daily habits
  {
    slug: "healthy-morning-routine",
    category: "ls-daily-habits",
    sort: 1,
    title: "A healthy morning routine",
    summary: "A calm, regular start to the day can support better sleep, energy and mood. This page shares simple morning habits, from waking at a steady time to daylight, movement and breakfast, with a daily checklist.",
    seoTitle: "A Healthy Morning Routine: Simple Habits to Try",
    seoDescription: "Simple morning habits that support energy and mood: a steady wake time, daylight, a drink of water, gentle movement and a balanced breakfast.",
    body: `How you start the morning can set the tone for the whole day. A healthy morning routine does not need to be long or complicated. A few small, steady habits can help you feel more awake and organised.

## What it is

A morning routine is the set of things you do most days after waking. A healthy one usually includes:

- waking at about the same time each day
- getting some daylight
- having a drink and, for most people, breakfast
- a little movement
- a calm moment to plan the day.

## Why it matters

Regular wake times and morning light help your body clock, which also affects when you feel sleepy at night. Health services such as NHLBI advise keeping the same sleep and wake times, including on weekends, as part of healthy sleep habits.

[evidence:moderate] Keeping a regular wake-up time and getting morning daylight helps many people sleep better at night.
[evidence:limited] Studies on whether eating breakfast itself improves health in adults are mixed; what you eat over the whole day matters more.

## How it affects your body

- **Body clock:** daylight in the morning tells your brain it is daytime and helps you feel alert.
- **Energy:** after a night without food, many people concentrate better after breakfast, especially children.
- **Muscles and joints:** gentle movement eases stiffness after lying still.
- **Mind:** a calm start, rather than a rush, may help you feel less stressed.

## Everyday habits that help

1. **Wake at a steady time.** Try to keep it within about an hour on weekends too.
2. **Open curtains or step outside.** Have your tea on the balcony or walk to the shop.
3. **Have a drink.** Water is a good choice. How much you need varies with weather, activity and health.
4. **Move a little.** A few minutes of stretching, yoga, a short walk, or simple exercises such as [neck mobility](/physiotherapy/exercises/neck-mobility-exercise) or [cat-camel](/physiotherapy/exercises/cat-camel-spine-mobility).
5. **Eat a balanced breakfast if you enjoy one.** Ideas: vegetable poha or upma with peanuts, besan chilla, oats or dalia with milk or curd and fruit, a whole-wheat roti with paneer bhurji, or eggs on wholegrain toast. See [Healthy breakfast ideas](/lifestyle-guidance/meal-planning/healthy-breakfast-ideas).
6. **Brush your teeth and wash up.** See [Oral hygiene](/lifestyle-guidance/healthy-habits/oral-hygiene).
7. **Take two quiet minutes** to plan the day or breathe slowly.
8. **Take medicines as prescribed**, if you have any. A morning routine can help you remember.

Use the checklist below to keep track of simple daily habits.

[[tool:checklist]]

## Common mistakes

- **Checking your phone first thing.** Messages and news can make you feel rushed before you are even out of bed. Try waiting until after breakfast.
- **Hitting snooze again and again.** Broken extra sleep rarely leaves you more rested.
- **Copying a long "perfect" routine.** Choose two or three steps that fit your life.
- **Sugary breakfasts on the run.** Biscuits, sweet buns or sugary drinks give quick energy that soon fades.

i> If you work shifts, your "morning" may be at a different time. The same ideas apply: a steady routine after you wake, light, food and a little movement.

## When to get professional advice

See a doctor if you often wake feeling unrefreshed despite enough time in bed, if you snore loudly or stop breathing in your sleep (someone may notice this), or if you feel very low or anxious each morning. People with diabetes or other conditions should ask their health team about meal timing and medicines.

## Questions people ask

### Is it bad to skip breakfast?

Not for every adult. Some people feel better with breakfast and some do not. Children and teenagers usually benefit from breakfast. If you have diabetes or take certain medicines, ask your doctor.

### How early should I wake up?

There is no single best time. A steady time that allows enough sleep for your age is more important.

### Should I exercise in the morning?

Any time that suits you is fine. Morning works well for some people because the day has not yet filled up.`,
    references: refs(R.nhlbiSleep, R.bhBreakfast, R.hdHabits, R.ninGuidelines),
    related: ["healthy-evening-routine", "regular-meal-times", "healthy-breakfast-ideas", "bedtime-routine-and-sleep-hygiene"],
  },
  {
    slug: "regular-meal-times",
    category: "ls-daily-habits",
    sort: 2,
    title: "Regular meal times",
    summary: "Eating at roughly regular times can help manage hunger, energy and food choices. This page explains why meal timing matters, how to build a pattern that suits your day, and when to get professional advice.",
    seoTitle: "Regular Meal Times: Why They Help and How to Start",
    seoDescription: "Why eating at regular times can help energy, hunger and food choices, how to plan meals around work and family, and common timing mistakes to avoid.",
    body: `Busy days, long commutes and late nights can make meal times irregular. Many people skip meals, then eat a large amount late at night. Eating at roughly regular times is a simple habit that can help your energy and food choices.

## What it is

Regular meal times means having meals and snacks at about the same times on most days, in a pattern that suits your life. For many people this is three meals with one or two snacks, but there is no single right pattern. What matters is that it is steady and fits your work, culture, appetite and health.

## Why it matters

When meals are very irregular, people often become very hungry, which can lead to grabbing whatever is quick, such as fried snacks, sweets or sugary drinks. Regular meals make it easier to plan balanced food, include vegetables, pulses and whole grains, and eat with family.

[evidence:moderate] Planning meals ahead is linked with healthier food choices and more variety.
[evidence:limited] Research on the best meal timing for long-term health is still developing, and findings differ between studies.

## How it affects your body

- **Energy and focus:** regular meals spread energy across the day, which can help concentration.
- **Hunger signals:** your body often comes to expect food at usual times, which can make hunger easier to manage.
- **Digestion:** regular eating, with enough fibre and fluids, can support regular bowel habits.
- **Sleep:** a large, heavy meal just before bed can disturb sleep for some people.

## Everyday habits that help

1. **Choose anchor times.** For example, breakfast within a couple of hours of waking, lunch around midday, and an evening meal a few hours before bed.
2. **Plan for long gaps.** If lunch and dinner are far apart, plan a snack such as fruit, roasted chana, a handful of nuts, sprouts chaat or curd.
3. **Pack food for work or travel.** A tiffin of roti, dal and sabzi, or leftovers from dinner, is easier than buying food at the last minute.
4. **Eat sitting down, without screens when you can.** It helps you notice when you are full.
5. **Share at least one meal a day** with family or friends if possible.
6. **Keep the evening meal lighter** if you eat late, and leave some time before bed.

See [Meal planning basics](/lifestyle-guidance/meal-planning/meal-planning-basics) for ideas.

## Common mistakes

- **Skipping meals to "save" food for later.** This often leads to overeating later and less balanced choices.
- **Constant grazing.** Snacking all day can make it hard to notice real hunger and fullness.
- **Long gaps with only tea or coffee.** Several cups of tea with biscuits are not a meal.
- **Very late, heavy dinners** most nights.

!> If you have diabetes, take insulin or some other medicines, are pregnant, or have a history of eating difficulties, ask your doctor or dietitian about the meal pattern that is right for you. Do not change your meal pattern in ways that conflict with their advice.

## When to get professional advice

Talk to a doctor or dietitian if you often feel dizzy, shaky or faint between meals, have lost interest in food, feel out of control around food, or if worries about eating are affecting your life. Fasting for religious or cultural reasons is common; if you have a health condition, ask your health team how to fast safely.

## Questions people ask

### Is intermittent fasting the same as irregular eating?

No. Intermittent fasting is a planned pattern with set eating times. It does not suit everyone, especially people with some health conditions, pregnant women, children and teenagers. Ask a health professional before trying it.

### Is it bad to eat after 8 pm?

Not necessarily. What and how much you eat over the day matters more. Many people find a lighter meal a few hours before bed helps sleep.

### I work night shifts. How should I time meals?

Try to keep a regular pattern around your shifts, with a main meal before work and lighter food during the night. See [Shift work and health](/lifestyle-guidance/special-topics/shift-work-and-health).`,
    references: refs(R.ninGuidelines, R.eatForHealth, R.nhsEatWell, R.bhBreakfast),
    related: ["healthy-morning-routine", "meal-planning-basics", "shift-work-and-health"],
  },
  {
    slug: "reducing-sitting-time",
    category: "ls-daily-habits",
    sort: 3,
    title: "Reducing sitting time",
    summary: "Many of us sit for most of the day at work, while travelling and in front of screens. This page explains why long sitting matters for health and simple ways to break it up at home, at work and during leisure time.",
    seoTitle: "Reducing Sitting Time: Simple Ways to Move More",
    seoDescription: "Why long periods of sitting affect health, what WHO and Australian guidelines say, and easy ways to break up sitting at work, at home and on screens.",
    facts: `Sedentary behaviour: sitting, reclining or lying while awake with little energy use
WHO advice: limit sedentary time and replace some with activity of any intensity
Australian guidelines: minimise and break up long periods of sitting
Easy start: change position or move about every 30 minutes`,
    body: `Many people spend most of their waking hours sitting: at a desk, in a car or bus, on the sofa or in front of a phone. Even people who exercise can sit for long periods. Breaking up sitting time is a simple habit with real benefits.

## What it is

"Sedentary behaviour" means any time awake when you are sitting, reclining or lying down and using very little energy, for example watching TV, desk work, driving or scrolling on a phone. It is different from "physical inactivity", which means not getting enough physical activity overall. You can be active and still sit a lot.

## Why it matters

WHO states that higher amounts of sedentary behaviour are linked with poorer health. Its 2020 guidelines advise adults to limit sedentary time and replace it with physical activity of any intensity, including light activity. The Australian movement guidelines also advise people to minimise and break up long periods of sitting.

[evidence:strong] High amounts of sedentary time are linked with higher risk of heart disease, type 2 diabetes and early death.
[evidence:moderate] Doing more moderate-to-vigorous physical activity can help offset some of the risks of sitting a lot.

## How it affects your body

- **Muscles:** large leg and back muscles stay inactive and can become weaker and stiffer.
- **Blood sugar:** moving muscles use sugar from the blood. Long sitting means less of this.
- **Joints and back:** staying in one position can lead to stiffness and aches in the neck, back and hips.
- **Circulation:** blood flow in the legs slows during very long sitting.
- **Energy and mood:** many people feel more alert after a short walk or stretch.

## Everyday habits that help

**At work**
- Change position often. healthdirect suggests alternating between sitting and standing every 30 minutes and taking regular breaks to stretch. A phone reminder can help.
- Stand during phone calls or short meetings.
- Walk to a colleague rather than sending a message.
- Use stairs where it is safe to do so.

**At home**
- Stand up during TV ad breaks or between episodes.
- Do chores in short bursts: sweeping, folding clothes, watering plants.
- Take a short walk after meals. In many families an evening walk after dinner is already a habit.

**While travelling**
- Get off the bus or metro one stop early.
- On long drives, stop for a short walk every couple of hours.

**Simple movements**
- Try [sit-to-stand](/physiotherapy/exercises/sit-to-stand), [heel raises](/physiotherapy/exercises/heel-raises) or [standing balance practice](/physiotherapy/exercises/standing-balance-practice) during breaks.

## Common mistakes

- **Thinking one workout cancels out a day of sitting.** Exercise helps a lot, but breaking up sitting matters too.
- **Standing still all day instead.** Standing for very long periods has its own problems. Aim to change position and move.
- **Waiting for big blocks of time.** Short, frequent breaks count.

i> If you use a wheelchair or cannot stand easily, you can still break up sitting: move your arms, shift position, stretch, or do seated exercises suggested by a physiotherapist.

## When to get professional advice

See a doctor or physiotherapist if you have ongoing back, neck or joint pain, swelling in one leg, or if you have a heart, lung or joint condition and want to become more active safely. See also [Exercising safely](/physiotherapy/safety/exercising-safely).

E> Sudden pain, swelling or redness in one calf, or sudden breathlessness or chest pain, can be signs of a blood clot. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Do standing desks help?

They can help people sit less. The best approach is to change between sitting, standing and moving through the day.

### How long is "too long" to sit?

There is no exact limit that suits everyone. healthdirect suggests alternating between sitting and standing about every 30 minutes.

### Does housework count as activity?

Yes. Light activity such as cleaning, cooking and gardening breaks up sitting time.`,
    references: refs(R.whoActivity, R.whoActivityGuidelines, R.ausMovement, R.hdPosture, R.nhsAdultActivity),
    related: ["moving-more-at-work", "workplace-wellness", "how-lifestyle-affects-the-body", "walking-for-health"],
  },
  {
    slug: "healthy-screen-habits",
    category: "ls-daily-habits",
    sort: 4,
    title: "Healthy screen habits",
    summary: "Phones, computers and TVs are part of daily life. This page explains how screen use can affect eyes, posture, sleep and mood, and simple habits for using screens in a healthier way for adults and families.",
    seoTitle: "Healthy Screen Habits for Eyes, Sleep and Mood",
    seoDescription: "How screens can affect your eyes, posture, sleep and mood, and practical habits for healthier screen use at work, at home and for children.",
    body: `Screens help us work, learn, stay in touch and relax. But long hours on phones, laptops and TVs can affect the eyes, neck and back, sleep and mood. Healthy screen habits are about using screens in ways that work for you, not against you.

## What it is

Healthy screen habits include:

- taking regular breaks
- setting up your screen and posture well
- keeping screens out of the hour before bed where possible
- choosing what you watch and read, rather than scrolling without end
- making time for offline activities and people.

## Why it matters

healthdirect explains that focusing on screens for a long time can cause eye strain, and that regular breaks and a good screen set-up can help prevent it. Screen time is usually sitting time too, so long hours add to sedentary time. Screens late at night can also delay sleep.

[evidence:moderate] Using screens close to bedtime is linked with later and shorter sleep, especially in children and teenagers.
[evidence:moderate] Taking regular breaks from close-up screen work helps reduce eye strain symptoms.

## How it affects your body

- **Eyes:** we tend to blink less when focusing on screens, so eyes can feel tired, dry or sore, and vision may blur for a while.
- **Neck, shoulders and back:** looking down at a phone or sitting hunched at a laptop can cause stiffness and aches.
- **Sleep:** bright screens and exciting content can make it harder to wind down.
- **Mood and focus:** constant notifications can break concentration. Comparing yourself with others online may affect how you feel.

## Everyday habits that help

**For your eyes**
- Try the 20/20/20 approach suggested by healthdirect: every 20 minutes, look at something about 20 feet (6 metres) away for 20 seconds. Remember to blink.
- Keep the screen at about arm's length, with the top of the screen at or a little below eye level.
- Reduce glare and match screen brightness to the room.

**For your posture**
- Bring the phone up towards eye level rather than bending your neck down.
- Use a chair that supports your back, feet flat on the floor. See [How to improve your posture](https://www.healthdirect.gov.au/healthy-living/physical-activity/how-to-improve-your-posture).

**For your sleep and mood**
- Put screens away for the last hour before bed if you can. Charge your phone outside the bedroom.
- Turn off non-essential notifications.
- Set screen-free times, such as during meals.
- Notice how certain apps make you feel, and unfollow accounts that leave you feeling worse.

**For families**
- Agree on family screen rules together.
- Keep screens out of children's bedrooms at night.
- Official guidelines in Australia and elsewhere give screen-time advice by age; ask your doctor or child health nurse, or see [Kids and technology](https://www.healthdirect.gov.au/healthy-living/wellbeing/kids-and-technology).

See also [Healthy digital habits](/lifestyle-guidance/mental-wellness/healthy-digital-habits).

## Common mistakes

- **Scrolling in bed.** It often delays sleep much longer than planned.
- **Working on a laptop on the sofa or bed for hours.** This can strain your neck and back.
- **Ignoring eye discomfort.** Ongoing symptoms deserve an eye check.

i> Not all screen time is the same. Video-calling grandparents or learning a new skill is different from hours of scrolling.

## When to get professional advice

See an optometrist or eye doctor if you have ongoing eye strain, headaches, blurred vision or trouble seeing clearly. Children should have their eyes checked if they squint, hold devices very close or complain of headaches. Talk to a doctor or counsellor if screen use feels out of control or is affecting your sleep, work, study or relationships.

## Questions people ask

### Do blue-light glasses help?

Evidence that they reduce eye strain is limited. Regular breaks, good lighting and screen set-up are more helpful.

### Is night mode enough for good sleep?

It may help a little, but the content and the time spent on screens matter more. Putting the phone away is usually more effective.

### How much screen time is too much?

It depends on age, work and what you use screens for. Watch for effects on sleep, activity, mood and relationships.`,
    references: refs(R.hdEyeStrain, R.hdKidsTech, R.hdPosture, R.ausMovement, R.hdSleep),
    related: ["healthy-digital-habits", "caffeine-screens-and-sleep", "reducing-sitting-time", "healthy-evening-routine"],
  },
  {
    slug: "healthy-evening-routine",
    category: "ls-daily-habits",
    sort: 5,
    title: "A healthy evening routine",
    summary: "A calm, regular evening helps your body and mind get ready for sleep. This page covers simple evening habits, from a lighter dinner and a short walk to winding down without screens.",
    seoTitle: "A Healthy Evening Routine for Better Rest",
    seoDescription: "Simple evening habits that help you relax and sleep well: earlier, lighter dinners, a short walk, less caffeine and screens, and a calm wind-down time.",
    body: `Evenings are often when the day's stress catches up with us. Dinner, chores, family time and screens can all compete for the last few hours. A simple, regular evening routine can help you relax and sleep better.

## What it is

An evening routine is the set of things you do most nights in the hours before bed. A healthy one usually includes:

- an evening meal that is not too late or too heavy
- a little gentle movement
- time with family or for yourself
- a wind-down period without bright screens
- a regular bedtime.

## Why it matters

Good sleep supports mood, concentration, safety and long-term health. Health services such as NHLBI and the NHS suggest regular sleep times, avoiding caffeine and heavy meals late in the day, and a relaxing routine before bed.

[evidence:moderate] A regular, relaxing routine before bed helps many people fall asleep more easily.
[evidence:moderate] Caffeine later in the day can make it harder to fall asleep and reduce sleep quality.

## How it affects your body

- **Digestion:** a very large meal just before lying down can cause discomfort or reflux for some people.
- **Body clock:** dimmer light in the evening helps your body prepare for sleep.
- **Nervous system:** calm activities, slow breathing and gentle stretching help the body relax.
- **Mind:** writing down worries or tomorrow's tasks can stop them going round in your head at night.

## Everyday habits that help

1. **Eat dinner a few hours before bed** where possible, and keep it lighter if it is late: for example dal, sabzi and roti, khichdi with curd, or vegetable soup with a wholegrain side.
2. **Take a short walk after dinner.** A family walk is a habit in many homes.
3. **Watch caffeine.** Tea, coffee, cola and energy drinks can affect sleep for hours. Try caffeine-free drinks in the evening, such as warm milk, haldi doodh or herbal tea.
4. **Keep alcohol low or avoid it.** Alcohol may make you sleepy at first but tends to disturb sleep later in the night.
5. **Prepare for tomorrow.** Pack your bag, plan meals, lay out clothes.
6. **Dim the lights** and put screens away for the last hour if you can.
7. **Do something calm:** read, listen to gentle music, pray or meditate, or try slow breathing.
8. **Brush and floss** before bed. See [Oral hygiene](/lifestyle-guidance/healthy-habits/oral-hygiene).
9. **Go to bed at about the same time** each night.

Try the guided slow-breathing timer below as part of winding down.

[[tool:breathing]]

See [Bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene) for more.

## Common mistakes

- **Working or studying right up to bedtime.** The brain needs time to switch off.
- **Heavy, late meals** most nights.
- **Long naps late in the afternoon**, which can make night sleep harder.
- **"Catch-up" sleep at weekends** that shifts your body clock.
- **Lying awake in bed for a long time.** If you cannot sleep, get up, do something calm in dim light, and return when sleepy.

i> Routines work best when they are simple and repeatable. Even 15 minutes of winding down can help.

## When to get professional advice

See a doctor if you have trouble sleeping on most nights for several weeks, if poor sleep affects your day, or if someone notices loud snoring, gasping or pauses in your breathing during sleep. Do not start sleeping tablets or sleep supplements without medical advice. See [Insomnia and sleep problems](/lifestyle-guidance/sleep/insomnia-and-sleep-problems).

## Questions people ask

### Is it fine to exercise in the evening?

For most people, gentle activity in the evening is fine. Some find hard exercise close to bedtime makes it harder to sleep; notice what works for you.

### What if my family eats dinner very late?

Try a lighter late meal, or a small early snack so you are not very hungry. Talk with family about making dinner a little earlier on some nights.

### How much sleep do I need?

It depends on age. See [How much sleep by age](/lifestyle-guidance/sleep/how-much-sleep-by-age).`,
    references: refs(R.nhlbiSleep, R.nhsSleep, R.hdSleep, R.hdHabits),
    related: ["healthy-morning-routine", "bedtime-routine-and-sleep-hygiene", "caffeine-screens-and-sleep", "healthy-dinner-ideas"],
  },
  {
    slug: "workplace-wellness",
    category: "ls-daily-habits",
    sort: 6,
    title: "Workplace wellness",
    summary: "Work affects health through hours, sitting, stress, food and relationships. This page explains simple habits for staying well at work, in an office, on site or at home, and when to seek support.",
    seoTitle: "Workplace Wellness: Staying Healthy at Work",
    seoDescription: "Simple ways to stay well at work: breaking up sitting, healthy food and drinks, managing stress, work-life balance, and when to seek help.",
    body: `Most adults spend a large part of their week working, whether in an office, shop, factory, farm, hospital, school or at home. Work can give purpose, income and friendship. It can also bring long hours, stress and too much sitting. Small habits can make the working day healthier.

## What it is

Workplace wellness means looking after your physical and mental health at work. It includes:

- moving regularly and setting up your workspace well
- eating and drinking well during the working day
- managing stress and workload
- keeping a healthy balance between work and life outside work
- working safely.

Employers also have a big role, through safe conditions, fair workloads and support for mental health.

## Why it matters

WHO notes that decent work is good for mental health, but poor working environments, such as heavy workloads, bullying, discrimination or job insecurity, can harm both mental and physical health. healthdirect describes how long periods of sitting and stress at work can affect wellbeing.

[evidence:strong] Poor working conditions, such as excessive workload, low control and bullying, are linked with poorer mental health.
[evidence:moderate] Breaking up long periods of sitting during the workday is linked with better health markers.

## How it affects your body

- **Back, neck and wrists:** poor desk set-up or repeated movements can cause aches and pain.
- **Eyes:** long screen work can cause eye strain.
- **Heart and metabolism:** long sitting and irregular meals can affect weight, blood sugar and blood pressure over time.
- **Mind:** ongoing pressure can lead to tiredness, irritability, poor sleep and low mood.

## Everyday habits that help

**Move**
- Get up and move regularly; healthdirect suggests changing between sitting and standing about every 30 minutes. See [Reducing sitting time](/lifestyle-guidance/healthy-habits/reducing-sitting-time).
- Walk during part of your lunch break.

**Set up your space**
- Screen at about arm's length, top at or slightly below eye level; feet flat, back supported.
- If working from home, avoid working from the bed or sofa for long periods.

**Eat and drink well**
- Bring a home-cooked tiffin, such as roti, dal, sabzi and salad, or leftovers.
- Keep healthy snacks handy: fruit, nuts, roasted chana, curd.
- Keep water nearby and limit sugary drinks and too much tea or coffee.

**Look after your mind**
- Take short breaks to breathe slowly or step outside.
- Break big tasks into smaller steps and set realistic deadlines.
- Talk to a trusted colleague, manager or employee support service if work feels too much.

**Protect your time off**
- Set clear finishing times, especially when working from home.
- Take your leave days and switch off work notifications when you can.

## Common mistakes

- **Eating lunch at the desk every day.** A short break away from the screen helps body and mind.
- **Working through pain.** Early aches are easier to fix.
- **Keeping stress to yourself.** Many workplaces have support you may not know about.
- **Relying on caffeine and sugar** to get through long shifts.

i> Night and rotating shifts bring extra challenges for sleep and eating. See [Shift work and health](/lifestyle-guidance/special-topics/shift-work-and-health).

## When to get professional advice

See a doctor if you have ongoing pain, numbness or tingling, eye problems, or if stress, low mood or anxiety lasts more than two weeks or affects your sleep, appetite or relationships. A physiotherapist can help with work-related aches. A psychologist or counsellor can help with stress and burnout. See [Managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### I work from home. Is that healthier?

It can save travel time, but it can also mean more sitting, blurred boundaries and loneliness. Plan movement breaks, a set workspace and regular contact with others.

### What if my workload is too high?

Talk to your manager about priorities and deadlines. Write down what you are working on so the conversation is clearer.

### Are workplace health checks useful?

They can be a helpful starting point. Share results with your own doctor for follow-up.`,
    references: refs(R.whoMentalHealthWork, R.hdWellbeingWork, R.hdWorkFromHome, R.hdWorkStress, R.hdPosture),
    related: ["reducing-sitting-time", "moving-more-at-work", "managing-everyday-stress", "shift-work-and-health"],
  },

  // ------------------------------------------------------------------ Hygiene
  {
    slug: "handwashing",
    category: "ls-hygiene",
    sort: 1,
    title: "Handwashing",
    summary: "Washing hands well with soap and water is one of the simplest ways to prevent the spread of infections. This page explains when and how to wash your hands, and when hand sanitiser is useful.",
    seoTitle: "Handwashing: When and How to Wash Your Hands",
    seoDescription: "Why handwashing matters, the key times to wash, a step-by-step method of about 20 seconds with soap and water, and when to use hand sanitiser instead.",
    facts: `Best method: soap and clean running water
Time: at least 20 seconds of rubbing (about two rounds of "Happy Birthday")
Plain soap: works as well as antibacterial soap for everyday use
Hand sanitiser: useful when soap and water are not available and hands are not visibly dirty`,
    body: `Our hands touch many surfaces every day and can carry germs to our mouths, eyes, noses and food. Washing your hands well and at the right times is one of the easiest ways to protect yourself and your family from infections.

## What it is

Hand hygiene means cleaning your hands to remove dirt and germs. The best way is to wash with soap and clean running water. When soap and water are not available, an alcohol-based hand sanitiser can be used if your hands are not visibly dirty.

## Why it matters

Germs on hands can spread infections such as diarrhoea, food poisoning, colds and flu. WHO promotes hand hygiene worldwide as a key way to prevent infections, including in health care.

[evidence:strong] Washing hands with soap and water reduces the spread of diarrhoeal and respiratory infections.
[evidence:strong] Plain soap is as good as antibacterial soap for everyday handwashing at home.

## How it affects your body

Soap helps lift dirt, grease and germs from the skin so water can rinse them away. Rubbing all parts of the hands, including between the fingers and under the nails, is what makes it work. Clean hands mean fewer germs reach your mouth, eyes, nose, food and the people you care for.

## When to wash your hands

- before preparing, cooking or eating food
- after using the toilet or changing a nappy
- after blowing your nose, coughing or sneezing
- after touching raw meat, fish or eggs
- after touching animals, pet food or waste
- after handling rubbish
- before and after caring for someone who is sick
- before and after touching a wound
- before touching your eyes or putting in contact lenses
- when you come home from outside.

## How to wash your hands

1. Wet your hands with clean running water.
2. Apply enough soap to cover all surfaces.
3. Rub your palms together.
4. Rub the back of each hand with the other palm, fingers interlaced.
5. Rub between your fingers.
6. Rub the backs of your fingers and your thumbs.
7. Rub your fingertips and nails in your palms.
8. Keep rubbing for at least 20 seconds in total, about as long as singing "Happy Birthday" twice.
9. Rinse well under running water.
10. Dry with a clean towel or paper towel. Wet hands spread germs more easily.

## Everyday habits that help

- Keep soap at every sink, including near the kitchen.
- If there is no running water, pour water from a jug or lota over your hands, or use a tippy-tap.
- Teach children with songs or by washing together.
- Keep nails short and clean.
- Carry a small hand sanitiser for travel.
- Moisturise if frequent washing dries your skin.

## Common mistakes

- **Rinsing with water only.** Water alone does not remove germs well.
- **Rushing.** A few seconds is not enough.
- **Missing thumbs, fingertips and between the fingers.**
- **Using a shared wet cloth** to dry hands.
- **Using sanitiser on visibly dirty or greasy hands.** Wash with soap and water instead.

!> Keep hand sanitiser away from young children. Swallowing it can be dangerous. If someone has swallowed it, contact a poisons information service or doctor straight away.

## When to get professional advice

See a doctor or pharmacist if your hands become very dry, cracked, painful or itchy from washing, as you may have dermatitis. Seek medical advice if someone has diarrhoea with signs of dehydration, blood in the stool, or a high fever.

## Questions people ask

### Is hot water better than cold?

The temperature does not matter much. Use water that is comfortable, and focus on soap and rubbing time.

### Is ash or mud as good as soap?

Soap and water is the recommended method. If soap is not available, wash thoroughly with clean running water and use soap as soon as you can.

### When should I use hand sanitiser?

When soap and water are not available and your hands are not visibly dirty. Use enough to cover all surfaces and rub until dry.`,
    references: refs(R.nhsHands, R.hdHands, R.whoHandDay, R.mpHygiene),
    related: ["oral-hygiene", "skin-care-basics", "food-safety-at-home"],
  },
  {
    slug: "oral-hygiene",
    category: "ls-hygiene",
    sort: 2,
    title: "Oral hygiene: caring for teeth and gums",
    summary: "Looking after your teeth and gums helps prevent tooth decay, gum disease and bad breath. This page explains how to brush and clean between teeth, how food and tobacco affect your mouth, and when to see a dentist.",
    seoTitle: "Oral Hygiene: How to Care for Your Teeth and Gums",
    seoDescription: "How to brush and clean between your teeth, how sugar and tobacco affect your mouth, and when to see a dentist for check-ups or problems.",
    facts: `Brushing: twice a day for about 2 minutes, with fluoride toothpaste
Last brush: before bed, an important time
After brushing: spit out excess toothpaste; do not rinse straight away
Between teeth: floss or interdental brushes
Dental check-ups: as often as your dental practitioner advises`,
    body: `A healthy mouth helps you eat, speak and smile with confidence. Tooth decay and gum disease are among the most common health problems in the world, but they can often be prevented with simple daily care.

## What it is

Oral hygiene means keeping your teeth, gums and tongue clean. Daily care includes:

- brushing with fluoride toothpaste
- cleaning between your teeth
- limiting sugary foods and drinks
- avoiding tobacco and areca nut
- regular dental check-ups.

## Why it matters

WHO reports that oral diseases such as tooth decay and gum disease affect billions of people, and that they are largely preventable. Poor oral health can cause pain, infection, tooth loss and difficulty eating.

[evidence:strong] Brushing twice a day with fluoride toothpaste helps prevent tooth decay.
[evidence:strong] Tobacco use, including smokeless tobacco, and areca nut chewing increase the risk of gum disease and mouth cancer.

## How it affects your body

Plaque is a sticky film of bacteria that forms on teeth. When you eat sugar, these bacteria make acid that can damage tooth enamel and cause holes (cavities). Plaque along the gum line can make gums red, swollen and likely to bleed. If not cleaned away, this can lead to more serious gum disease, which may loosen teeth.

## Everyday habits that help

**Brushing**
1. Brush twice a day for about 2 minutes, including last thing before bed.
2. Use fluoride toothpaste. Ask your dentist about the right amount and type for children.
3. Use a soft-bristled brush with a small head, or an electric toothbrush.
4. Clean all surfaces: outside, inside and chewing surfaces, and along the gum line.
5. Spit out excess toothpaste afterwards, but do not rinse with water straight away, so the fluoride keeps working.
6. Replace your toothbrush every few months, or sooner if the bristles are worn.

**Between teeth**
- Use dental floss or small interdental brushes once a day.

**Food and drink**
- Keep sugary foods and drinks, such as sweets, mithai, biscuits and soft drinks, to mealtimes rather than all day.
- Drink plain water between meals.
- Chewing sugar-free gum after meals can increase saliva.

**Other habits**
- Do not use tobacco, gutka, paan with tobacco or areca nut. Ask for help to quit.
- Wear a mouthguard for contact sports.

## Common mistakes

- **Brushing too hard.** This can damage gums. Gentle, thorough brushing is better.
- **Sipping sweet tea or drinks all day.** Frequent sugar keeps teeth under attack.
- **Ignoring bleeding gums.** Bleeding is often an early sign of gum problems.
- **Only visiting a dentist when in pain.** Many problems are easier to treat early.
- **Using mouthwash straight after brushing.** It can rinse away fluoride. Use it at a different time if you use it.

i> Traditional practices such as neem sticks (datun) or oil pulling are widely used. Fluoride toothpaste and a toothbrush remain the recommended method for preventing decay. Ask your dentist if you want to use other practices as well.

## When to get professional advice

See a dentist for regular check-ups, as often as they recommend for you. Make an appointment sooner if you have toothache, bleeding or swollen gums, loose teeth, ongoing bad breath, or sensitivity. See a dentist or doctor promptly about any mouth ulcer, white or red patch, or lump that does not heal within a few weeks.

E> Swelling of the face or jaw with fever, or swelling that affects breathing or swallowing, needs urgent care. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Is an electric toothbrush better?

Both manual and electric brushes work well if used properly twice a day. Choose the one you will use well.

### Should children use fluoride toothpaste?

Yes, in an amount suited to their age. Ask your dentist or child health nurse, and supervise brushing in young children.

### Does charcoal toothpaste whiten teeth safely?

There is little good evidence for it, and some products may be abrasive or low in fluoride. Ask your dentist about safe options.`,
    references: refs(R.nhsTeeth, R.hdTeeth, R.hdDentalCheck, R.whoOral, R.mpDental),
    related: ["handwashing", "reducing-added-sugar", "quitting-tobacco"],
  },
  {
    slug: "skin-care-basics",
    category: "ls-hygiene",
    sort: 3,
    title: "Skin care basics",
    summary: "Your skin protects your body every day. This page covers simple skin care: gentle washing, moisturising, sun protection and healthy habits, plus which products to be careful with and when to see a doctor.",
    seoTitle: "Skin Care Basics: Simple Daily Habits",
    seoDescription: "Simple skin care: gentle cleansing, moisturising, sun protection, healthy habits, products to be careful with, and when to see a doctor about skin changes.",
    facts: `Daily basics: gentle cleansing, moisturising, sun protection
Sunscreen (Australian advice): SPF 30 or above, broad spectrum, when UV index is 3 or higher
Be careful with: unlabelled creams, skin-lightening products, strong steroid creams without prescription
See a doctor for: changing moles, sores that do not heal, rashes that spread or persist`,
    body: `Your skin is your body's largest organ. It keeps germs out, holds water in and helps control body temperature. Good skin care does not need expensive products. A few simple habits protect it every day.

## What it is

Basic skin care means:

- washing gently to remove dirt and sweat
- moisturising when skin feels dry
- protecting skin from too much sun
- choosing products carefully
- noticing changes and getting them checked.

## Why it matters

Too much sun can cause sunburn, skin ageing and skin cancer. Very dry skin can crack and itch, and conditions such as eczema can flare up. Some cosmetic products, especially unregulated skin-lightening creams, can contain harmful ingredients. WHO warns that some skin-lightening products contain mercury, which can damage health.

[evidence:strong] Regular use of sunscreen, together with shade, clothing and hats, helps protect against sunburn and skin cancer.
[evidence:moderate] Regular moisturising helps manage dry skin and eczema.

## How it affects your body

The outer layer of the skin acts like a wall. Harsh soaps, very hot water and scrubbing can damage it, causing dryness and irritation. Ultraviolet (UV) rays from the sun damage skin cells over time, even without sunburn. People with all skin tones can be affected by sun damage, although the risk of sunburn and skin cancer is higher for people with lighter skin.

## Everyday habits that help

**Washing**
- Use lukewarm water rather than very hot water.
- Choose a mild, fragrance-free soap or soap-free wash, especially if your skin is dry or sensitive.
- Pat skin dry gently with a clean towel.
- Change out of sweaty clothes after exercise or hard work, and wash skin folds well.

**Moisturising**
- Apply a plain moisturiser after bathing, while skin is still slightly damp. Simple creams or ointments work well.

**Sun protection**
- Seek shade in the middle of the day, when UV is strongest.
- Wear a hat, sunglasses and clothes that cover your skin.
- Use broad-spectrum sunscreen on skin that is not covered. Australian advice is SPF 30 or above, applied generously about 20 minutes before going out and reapplied every 2 hours, whenever the UV index is 3 or higher. Check the UV index in your weather app.

**Healthy habits**
- Eat a varied diet with vegetables, fruit, pulses, nuts and seeds.
- Drink enough fluids for your needs.
- Sleep well and manage stress.
- Avoid smoking, which affects skin health.

## Common mistakes

- **Scrubbing hard or using harsh soaps.** This can make dryness and irritation worse.
- **Using sunscreen only at the beach.** Daily outdoor activity also exposes skin to UV.
- **Using strong creams without a prescription.** Some "fairness" or "quick-fix" creams contain steroids or mercury and can thin or damage the skin.
- **Trying many new products at once.** If a reaction happens, it is hard to know the cause. Test new products on a small area first.
- **Picking or squeezing spots,** which can cause scarring.

T> Many families use home remedies such as besan, haldi, coconut oil or aloe vera. Some people find these soothing, but they can also cause irritation or allergy. Stop using anything that causes redness, itching or burning.

## When to get professional advice

See a doctor or dermatologist if you notice:

- a new mole or a mole that changes in size, shape or colour, or bleeds
- a sore that does not heal
- a rash that spreads, lasts, or is very itchy or painful
- skin that is red, hot, swollen and painful (possible infection)
- severe acne, especially if it affects your mood.

E> Sudden swelling of the face, lips or tongue, a widespread rash with difficulty breathing, or a rash with high fever and feeling very unwell needs urgent help. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Do I need sunscreen if I have dark skin?

Darker skin has more natural protection, but it can still be damaged by the sun. Shade, clothing and hats help everyone, and sunscreen is useful for long periods outdoors.

### Are expensive skin products better?

Not necessarily. Gentle cleansers, plain moisturisers and sun protection are the basics, and many affordable products work well.

### Can food change my skin?

A balanced diet supports overall health, including skin. Ask a doctor before cutting out foods because of a skin problem.`,
    references: refs(R.hdSunscreen, R.nhsSun, R.cancerCouncilSun, R.whoMercury, R.hdEczema),
    related: ["handwashing", "oral-hygiene", "staying-well-in-hot-weather"],
  },
];
