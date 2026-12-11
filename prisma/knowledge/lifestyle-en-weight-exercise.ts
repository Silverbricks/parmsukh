// Lifestyle Guidance – English seed content: weight management (ls-weight) and exercise (ls-exercise).
// Body format: see the comment at the top of src/lib/knowledge.ts. Every reference URL below was checked
// (HTTP 200 after redirects) when this file was written (December 2026).

import type { SeedArticle, LifestyleCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoObesity: "Obesity and overweight – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight",
  auBmiWaist: "BMI and waist measurement – Australian Government Department of Health, Disability and Ageing, 2021. https://www.health.gov.au/topics/overweight-and-obesity/bmi-and-waist",
  auFactors: "Factors that affect weight – Australian Government Department of Health, Disability and Ageing, 2021. https://www.health.gov.au/topics/overweight-and-obesity/factors-that-affect-weight",
  auAbout: "About overweight and obesity – Australian Government Department of Health, Disability and Ageing, 2021. https://www.health.gov.au/topics/overweight-and-obesity/about",
  nhsObesity: "Overweight and obesity – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/overweight-and-obesity/",
  nhsBmi: "Calculate your body mass index (BMI) – NHS (UK), accessed 2026. https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/",
  bhcBmi: "Body mass index (BMI) – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/body-mass-index-bmi",
  nhsManaging: "Managing your weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/",
  bhcWeightLoss: "Weight loss – a healthy approach – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/weight-loss-a-healthy-approach",
  nhsGain: "Healthy ways to gain weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/healthy-ways-to-gain-weight/",
  nhsChildWeight: "Children's weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/childrens-weight/",
  nhsEatingDisorders: "Overview – Eating disorders – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/eating-disorders/overview/",
  nhsBinge: "Binge eating disorder – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/conditions/binge-eating/overview/",
  hdEatingDisorders: "Eating disorders – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/eating-disorders/eating-disorders",
  nhsStress: "Tips to reduce stress – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/tips-to-reduce-stress/",

  whoPA: "Physical activity – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoPAGuidelines: "WHO guidelines on physical activity and sedentary behaviour – World Health Organization, 2020. https://www.who.int/publications/i/item/9789240015128",
  whoBeHealthy: "Be He@lthy, Be Mobile: physical activity – World Health Organization, accessed 2026. https://www.who.int/initiatives/behealthy/physical-activity",
  nhsAdults: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  nhsOlder: "Physical activity guidelines for older adults – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/",
  nhsBenefits: "Benefits of exercise – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/exercise-health-benefits/",
  nhsWalking: "Walking for health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/walking-for-health/",
  nhsC25k: "Get running with Couch to 5K – NHS (UK), accessed 2026. https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
  nhsStrength: "Strength exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/strength-exercises/",
  nhsFlex: "Flexibility exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/flexibility-exercises/",
  nhsBalance: "Balance exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/balance-exercises/",
  nhsSitting: "Sitting exercises – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/sitting-exercises/",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
  whoFalls: "Falls – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  bhcSafety: "Exercise safety – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/exercise-safety",
  bhcWalking: "Walking for good health – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/walking-for-good-health",
  bhcCycling: "Cycling – health benefits – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/cycling-health-benefits",
  bhcSwimming: "Swimming – health benefits – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/swimming-health-benefits",
  bhcResistance: "Resistance training – health benefits – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/resistance-training-health-benefits",
  bhcSeniors: "Physical activity for seniors – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/physical-activity-for-seniors",
  bhcMental: "Exercise and mental health – Better Health Channel (Victorian Government), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/exercise-and-mental-health",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Weight management (ls-weight). Non-stigmatising, person-first; no target weights or weight-loss promises. */
export const LIFESTYLE_WEIGHT: SeedArticle<LifestyleCategorySlug>[] = [
  {
    slug: "understanding-body-weight",
    category: "ls-weight",
    sort: 1,
    title: "Understanding body weight",
    summary: "Body weight is one piece of the health picture. Learn what a healthy weight means, why it is different for everyone, and why habits matter more than a single number on the scales.",
    seoTitle: "Understanding Body Weight and Health",
    seoDescription: "What a healthy weight means, why it differs from person to person, how weight links with health, and why everyday habits matter more than one number.",
    body: `Body weight is something many people think about, worry about or feel judged on. It is useful health information, but it is only one piece of the picture. This page explains what "healthy weight" means and why it looks different for different people.

## What it is

Your body weight is the total weight of everything in your body: muscle, bone, fat, organs and water. Two people with the same weight can have very different amounts of muscle and fat, and very different health.

The Australian Government describes a healthy weight as the right weight for **you**. It depends on your sex, age, height, muscle mass, and biological and genetic factors, including your ethnic background.

## Why it matters

Carrying a lot of extra body fat, especially around the waist, is linked with a higher risk of conditions such as type 2 diabetes, heart disease, stroke and some cancers. Being underweight also carries risks, such as weaker bones, low energy and lower resistance to infection.

At the same time, weight does not tell the whole story. Fitness, blood pressure, blood sugar, sleep, mental wellbeing and daily habits all matter too.

[evidence:strong] Overweight and obesity increase the risk of many long-term conditions, including type 2 diabetes, heart disease and some cancers.
[evidence:strong] Being physically active brings health benefits at any body size.

## How it affects your body

- **Where fat is stored matters.** Fat around the tummy can surround organs like the liver and heart and is linked with more health risk than fat around the hips.
- **Muscle is heavier than it looks.** Active people can weigh more but carry less fat.
- **Weight changes across life.** Puberty, pregnancy, menopause, ageing, illness and some medicines all affect weight.

## Everyday habits that help

- Eat mostly whole foods: vegetables, fruit, dal and other pulses, whole grains such as atta roti, brown rice and millets, curd, nuts and seeds.
- Be active most days in ways you enjoy.
- Sleep well and keep regular meal times.
- Notice how you feel, not just what the scales say: energy, mood, strength, sleep.
- See [what affects body weight](/lifestyle-guidance/weight-management/what-affects-body-weight) to understand why weight is not only about willpower.

i> Measures like [BMI](/lifestyle-guidance/weight-management/bmi-and-its-limitations) and [waist circumference](/lifestyle-guidance/weight-management/waist-circumference) are screening tools. They help start a conversation with a doctor; they are not a diagnosis.

## Common mistakes

- Weighing yourself many times a day and reacting to normal ups and downs (water, food in the gut and hormones all shift weight from day to day).
- Comparing your body with someone else's.
- Thinking a "normal" number means healthy habits are not needed.
- Using adult weight ideas for children. Children are still growing and are checked with growth charts.

## When to get professional advice

Talk to a doctor if your weight has changed a lot without you trying, if you are worried about your weight or your child's growth, or if thoughts about food and weight are affecting your daily life.

## Questions people ask

### Is there one ideal weight for my height?
No. There is a healthy range, and where you sit within it depends on many things. A doctor can look at your whole health.

### Should I weigh myself every day?
It is a personal choice. If you do weigh yourself, look at the trend over weeks rather than single days. If weighing makes you anxious, it is fine to focus on habits instead.`,
    references: refs(R.auAbout, R.auBmiWaist, R.whoObesity, R.nhsManaging),
    related: ["what-affects-body-weight", "bmi-and-its-limitations", "sustainable-weight-management"],
  },
  {
    slug: "what-is-obesity",
    category: "ls-weight",
    sort: 2,
    title: "What is obesity?",
    summary: "The World Health Organization describes obesity as a chronic disease with many causes, not a personal failing. Learn how it is defined, why it matters for health, and how people living with obesity can get respectful support.",
    seoTitle: "What Is Obesity? Causes, Health and Support",
    seoDescription: "Obesity explained in plain words: how it is defined, why it is a chronic condition with many causes, how it affects health, and where to get respectful support.",
    body: `Obesity is a common health condition, and people living with it often face blame and unhelpful advice. This page explains what obesity is, using respectful, person-first language: a person **lives with** obesity; obesity does not define who they are.

## What it is

The World Health Organization (WHO) describes obesity as a **chronic disease**: a long-term condition in which excess body fat can harm health. WHO says it results from complex interactions between environmental, social, biological and behavioural factors, and that genes influence how likely each person is to develop it.

For adults, WHO uses body mass index (BMI) as a screening measure: a BMI of 25 or more is classed as overweight and 30 or more as obesity. For children and teenagers, different measures based on age and sex are used. BMI has real limits, explained in [BMI and its limitations](/lifestyle-guidance/weight-management/bmi-and-its-limitations).

## Why it matters

[evidence:strong] Obesity raises the risk of type 2 diabetes, heart disease, stroke, some cancers, joint problems and sleep apnoea.
[evidence:strong] For many people living with obesity, even modest, lasting changes in habits can improve blood pressure, blood sugar and wellbeing, whatever happens to weight.

Obesity can also affect mental health. Much of that harm comes from stigma and bullying rather than body size itself (see [weight stigma](/lifestyle-guidance/weight-management/weight-stigma)).

## How it affects your body

- Extra fat around the organs can affect how the body handles sugar and fat in the blood.
- Extra weight puts more load on knees, hips and the back.
- Obesity can change breathing during sleep and lead to tiredness during the day.
- The brain's appetite and fullness signals can work differently, which is one reason "just eat less" rarely works on its own.

## Everyday habits that help

- Build meals around vegetables, pulses, whole grains and protein foods; keep sugary drinks, sweets and fried snacks for occasional treats.
- Move more in any way you can: walking, gardening, dancing, playing with children.
- Protect your sleep and manage stress.
- Look for support that treats you with respect: a doctor, dietitian, physiotherapist or psychologist.

S> Obesity care today can include lifestyle support, talking therapy, medicines and surgery, chosen by a doctor with the person. PARMSUKH does not recommend any medicine or programme; this is a decision for you and your doctor.

## Common mistakes

- Seeing obesity as only a matter of willpower.
- Trying extreme or "detox" diets that cannot be kept up.
- Avoiding the doctor because of past bad experiences. You deserve respectful care; it is fine to ask for it or to see someone else.
- Putting children on adult diets. Children need family-based support from a doctor.

## When to get professional advice

See a doctor if you are worried about your weight, have symptoms such as loud snoring with daytime sleepiness, joint pain or very high thirst, or if weight is affecting your mood. A doctor can check blood pressure, blood sugar and other risks.

## Questions people ask

### Is obesity my fault?
No. Genes, medicines, sleep, stress, income, where you live and the food around you all play a part. Blame does not help; support does.

### Can someone living with obesity be healthy?
Health is more than weight. Being active, eating well and sleeping well help everyone, and a doctor can check your individual risks.`,
    references: refs(R.whoObesity, R.auFactors, R.nhsObesity, R.auAbout),
    related: ["weight-stigma", "what-affects-body-weight", "bmi-and-its-limitations", "sustainable-weight-management"],
  },
  {
    slug: "bmi-and-its-limitations",
    category: "ls-weight",
    sort: 3,
    title: "BMI and its limitations",
    summary: "Body mass index (BMI) is a quick screening number for adults, not a diagnosis. Learn the official adult categories, why lower action points are used for people of Asian background, and why BMI is not used for children.",
    seoTitle: "BMI Explained: Categories and Limitations",
    seoDescription: "What BMI is, WHO adult categories, lower cut-offs for South Asian and other groups, and why BMI is not a diagnosis and is not used for children.",
    body: `Body mass index (BMI) is one of the most common numbers used to talk about weight. It is quick and cheap, but it is only a **screening number**. It cannot tell you how healthy you are on its own.

## What it is

BMI is your weight in kilograms divided by your height in metres squared. You can work it out with the calculator on our [tools page](/lifestyle-guidance/tools).

For **adults**, WHO and the Australian Government use these categories:

- Less than 18.5: underweight
- 18.5 to 24.9: healthy weight range
- 25 to 29.9: overweight
- 30 or more: obesity (the Australian Government divides this into class I 30 to 34.9, class II 35 to 39.9, and class III 40 or more)

### Lower action points for some groups

People of South Asian (including Indian), Chinese and other Asian backgrounds tend to have more body fat, and higher health risk, at the same BMI. The NHS (UK) says that for people from South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean backgrounds, a BMI of **23 to 27.4** is classed as overweight and **27.5 or more** as obesity. Indian health guidance may use its own cut-offs; your doctor can tell you which apply to you.

## Why it matters

BMI helps doctors spot people who may benefit from further checks, such as blood pressure, blood sugar and cholesterol. Across large groups of people, higher BMI is linked with higher risk of long-term conditions.

[evidence:strong] At a population level, a higher BMI is linked with higher risk of type 2 diabetes and heart disease.
[evidence:strong] BMI alone cannot measure body fat or diagnose any condition in an individual.

## How it affects your body: what BMI cannot see

- **Muscle:** athletes and people who do a lot of strength work can have a high BMI with little body fat.
- **Age:** in older adults, BMI may underestimate body fat as muscle is lost.
- **Pregnancy:** BMI is not used to judge weight during pregnancy.
- **Ethnicity:** risk starts at lower BMI in some groups (see above); the healthy range may be higher for people of Polynesian background.
- **Fat location:** BMI does not show where fat is stored. [Waist circumference](/lifestyle-guidance/weight-management/waist-circumference) adds this.

!> BMI for adults must **not** be used for children or teenagers. Their weight is checked on growth charts that compare them with others of the same age and sex. Ask a doctor or child health nurse if you are worried about a child's weight.

## Everyday habits that help

- Treat BMI as a starting point for a conversation, not a verdict.
- Pair it with a waist measurement and regular health checks.
- Focus on habits you can control: food quality, activity, sleep and stress.

## Common mistakes

- Using BMI to label yourself or others.
- Using an adult BMI calculator for a child.
- Ignoring health checks because your BMI is in the healthy range; risks such as high blood pressure can occur at any size.

## When to get professional advice

See a doctor if your BMI is outside the healthy range for your background, if your weight has changed without explanation, or for a child's growth concerns.

## Questions people ask

### Is BMI accurate?
It is a reasonable rough guide for most adults, but it can be misleading for an individual. That is why doctors use it alongside other checks.

### Which cut-offs should I use if I am Indian?
The lower action points described above are often used for South Asian people. Ask your doctor which cut-offs suit you.`,
    references: refs(R.whoObesity, R.auBmiWaist, R.nhsObesity, R.bhcBmi, R.nhsBmi),
    related: ["waist-circumference", "understanding-body-weight", "what-is-obesity"],
  },
  {
    slug: "waist-circumference",
    category: "ls-weight",
    sort: 4,
    title: "Waist circumference and health",
    summary: "Your waist measurement shows how much fat is stored around your middle, which BMI cannot. Learn how to measure it, the official cut-offs used in Australia, the waist-to-height guide used in the UK, and their limits.",
    seoTitle: "Waist Circumference: How to Measure and Why",
    seoDescription: "Why waist size matters for health, how to measure your waist correctly, official adult cut-offs, the half-your-height guide, and who they do not apply to.",
    body: `A tape measure can tell you something the scales cannot: how much fat you carry around your middle. This page explains why that matters and how to measure it.

## What it is

Waist circumference is the distance around your tummy. A larger waist usually means more fat stored deep inside the abdomen, around organs such as the liver, heart, kidneys and pancreas.

## Why it matters

[evidence:strong] More fat around the waist is linked with higher risk of type 2 diabetes, heart disease and some cancers, even when BMI is in the healthy range.

The Australian Government uses these waist sizes for adults:

- **Men:** 94 cm or more = increased risk; 102 cm or more = greatly increased risk
- **Women:** 80 cm or more = increased risk; 88 cm or more = greatly increased risk

These figures come mainly from studies of people of European background. Health risk tends to start at a smaller waist size in South Asian people, so Indian and other Asian guidance may use lower cut-offs, especially for men. Ask your doctor which figures apply to you.

The NHS (UK) uses a simpler guide: try to keep your waist measurement to **less than half your height**. It suggests this waist-to-height check for people with a BMI under 35.

!> These measurements do not apply to children or to pregnant women.

## How it affects your body

- Fat deep in the abdomen is more active than fat under the skin and can affect blood sugar, blood fats and blood pressure.
- Men, and women after menopause, are more likely to store fat around the waist.
- Fat mainly around the hips and thighs does not carry the same risk.

## How to measure your waist

1. Take off bulky clothing, loosen your belt and empty your pockets.
2. Stand with your feet shoulder-width apart and breathe out normally.
3. Wrap a tape measure around your belly in line with your belly button, loose enough to fit one finger under it.
4. Read the number and write it down. Measuring at the same time of day each time helps.

## Everyday habits that help

- Regular movement, including walking and [strength training](/lifestyle-guidance/exercise/strength-training-basics).
- Fewer sugary drinks, sweets and deep-fried snacks; more vegetables, pulses and whole grains.
- Enough sleep and ways to manage stress.
- Limiting alcohol.

i> You cannot "spot reduce" tummy fat with sit-ups alone. Overall habits change where fat is stored over time.

## Common mistakes

- Measuring at the narrowest point or over clothes.
- Pulling the tape tight or sucking in your tummy.
- Using adult cut-offs for teenagers or during pregnancy.
- Panicking over small changes; measuring once every few weeks is plenty.

## When to get professional advice

If your waist is above the cut-off that applies to you, ask your doctor about a check of blood pressure, blood sugar and cholesterol. It is a reason for a check-up, not a diagnosis.

## Questions people ask

### Is waist size better than BMI?
They measure different things. Used together they give a fuller picture.

### My BMI is healthy but my waist is large. Does that matter?
It can. Mention it to your doctor at your next check-up.`,
    references: refs(R.auBmiWaist, R.nhsObesity, R.bhcBmi, R.whoObesity),
    related: ["bmi-and-its-limitations", "understanding-body-weight", "sustainable-weight-management"],
  },
  {
    slug: "what-affects-body-weight",
    category: "ls-weight",
    sort: 5,
    title: "What affects body weight",
    summary: "Weight is shaped by much more than willpower: genes, metabolism, sleep, stress, medicines, health conditions, life stage and the food around us all play a part. Understanding this can make change kinder and more realistic.",
    seoTitle: "What Affects Body Weight? Many Factors",
    seoDescription: "Genes, metabolism, sleep, stress, medicines, health conditions, life stages and the food environment all affect body weight. A plain-language guide.",
    body: `It is easy to think weight is only about eating less and moving more. Energy in and energy out do matter, but many things shape how much we eat, how active we are and how our bodies store fat. Knowing this can help you be kinder to yourself and plan changes that last.

## What it is

Health authorities describe weight as a **complex issue**. The Australian Government lists factors including genetics, cultural background, medical conditions and disability, mental health, some medicines, eating disorders, alcohol and tobacco, where people live and work, portion sizes, convenience foods, time pressure, shift work and lack of sleep.

## Why it matters

When people believe weight is purely a choice, they are more likely to blame themselves and to try extreme diets that do not last. Looking at the bigger picture helps you find the changes that matter most for you.

## How it affects your body

- **Genes:** WHO notes that genetic differences influence how likely a person is to gain weight. Genes are not destiny, but they shape appetite and where fat is stored.
- **Metabolism:** the energy your body uses at rest varies between people and tends to fall with age and loss of muscle.
- **Sleep:** [evidence:moderate] the Australian Government notes that people who sleep less than 6 hours a night are more likely to gain weight. Tiredness can increase hunger and cravings.
- **Stress:** stress can change appetite and make comfort eating more likely (see [emotional eating and stress](/lifestyle-guidance/weight-management/emotional-eating-and-stress)).
- **Medicines:** some medicines can increase appetite or slow metabolism.
- **Health conditions:** for example, an underactive thyroid or polycystic ovary syndrome (PCOS) can affect weight.
- **Life stages:** puberty, pregnancy, menopause and ageing all bring changes.
- **Food environment:** easy access to sugary drinks, fried snacks and large portions, advertising, and the price of fresh food all influence what we eat.
- **Daily life:** long commutes, desk jobs, [shift work](/lifestyle-guidance/special-topics/shift-work-and-health) and caring roles leave less time to cook and move.

[evidence:strong] Obesity results from interactions between environment, behaviour and biology, not one single cause.

!> If you think a medicine is affecting your weight, do not stop or change it on your own. Talk to your doctor or pharmacist about options.

## Everyday habits that help

- Pick one or two factors you can influence, such as a regular bedtime or keeping fruit and roasted chana handy instead of biscuits.
- Shape your surroundings: put water and cut vegetables where you can see them; keep sweets out of sight.
- Plan simple home meals such as dal, sabzi and roti so busy days are easier.
- Build movement into your routine: walking to the shops, taking stairs, playing with children.

## Common mistakes

- Blaming yourself for things that are partly outside your control.
- Changing everything at once and burning out.
- Ignoring sleep and stress while focusing only on food.

## When to get professional advice

See a doctor if your weight changes quickly without a clear reason, if you notice tiredness, feeling cold, irregular periods or other new symptoms, or if a medicine seems to be affecting your appetite.

## Questions people ask

### Is a "slow metabolism" the reason I gain weight?
Metabolism differs between people, but it is rarely the only reason. A doctor can check for conditions such as thyroid problems.

### Can my family's eating habits affect my weight?
Yes. Families share genes, food habits and routines. Changing habits together can help everyone.`,
    references: refs(R.auFactors, R.whoObesity, R.nhsObesity),
    related: ["understanding-body-weight", "emotional-eating-and-stress", "what-is-obesity"],
  },
  {
    slug: "emotional-eating-and-stress",
    category: "ls-weight",
    sort: 6,
    title: "Emotional eating and stress",
    summary: "Most people sometimes eat for comfort. Learn why stress and emotions affect eating, gentle ways to respond, and the warning signs of an eating disorder that need professional help.",
    seoTitle: "Emotional Eating and Stress: What Helps",
    seoDescription: "Why stress and feelings affect eating, kind and practical ways to respond, and the warning signs of an eating disorder that need professional support.",
    body: `Food is not just fuel. We eat to celebrate, to comfort ourselves and to share time with others. Eating for emotional reasons now and then is normal. It becomes a problem when it is the main way of coping, or when it leaves you feeling out of control or ashamed.

## What it is

Emotional eating means eating in response to feelings such as stress, boredom, sadness, loneliness or tiredness, rather than physical hunger. Emotional hunger often comes on suddenly, craves particular foods (often sweet, salty or fried) and may continue after you are full.

## Why it matters

Occasional comfort eating is part of life. But when eating is the only way to manage feelings, the feelings themselves are not dealt with, and guilt can follow, starting a cycle.

## How it affects your body

- Stress hormones can change appetite; some people eat more, others lose their appetite.
- Poor sleep, which often comes with stress, can increase hunger and cravings.
- Skipping meals during busy days can lead to strong hunger and overeating later.

## Everyday habits that help

- **Pause and notice.** Ask yourself: am I physically hungry, or am I stressed, tired or bored?
- **Eat regular meals** so you are not running on empty. See [regular meal times](/lifestyle-guidance/healthy-habits/regular-meal-times).
- **Have other ways to cope:** a short walk, calling a friend, music, prayer or a few minutes of slow breathing.
- **Eat without distraction** when you can, and enjoy your food.
- **Be kind to yourself.** Guilt tends to feed the cycle.

[[tool:breathing]]

[evidence:moderate] Regular physical activity, social connection and stress-management skills can help reduce stress and improve mood.
[evidence:strong] Eating disorders are serious but treatable, and early help leads to better recovery.

## Warning signs of an eating disorder

!> Get professional help if you or someone close to you has any of these signs: constant worry about weight or body shape; eating very little; regularly eating large amounts very quickly while feeling out of control; making yourself sick or using laxatives after eating; exercising excessively; strict food rules; avoiding eating with others; or dizziness, fainting, missed periods or rapid weight change.

Eating disorders can affect anyone, at any age and any body size. They are not a lifestyle choice. A doctor can check your physical health and refer you to specialist support.

## Common mistakes

- Strict "banned foods" lists, which can make cravings stronger.
- Skipping meals to "make up for" overeating.
- Treating every comfort snack as a failure.
- Waiting until things are severe before asking for help.

## When to get professional advice

See a doctor or a psychologist if emotional eating happens often, feels out of control, or is affecting your mood, health or relationships. See [when to seek mental health support](/lifestyle-guidance/mental-wellness/when-to-seek-mental-health-support).

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now.

[[find-help]]

## Questions people ask

### Is emotional eating the same as binge eating disorder?
No. Binge eating disorder involves regularly eating very large amounts while feeling out of control, often with distress afterwards. It is a health condition that needs professional support.

### How can I support someone I am worried about?
Tell them gently that you care and are concerned, avoid comments about their weight or food, and offer to go with them to a doctor.`,
    references: refs(R.nhsEatingDisorders, R.nhsBinge, R.hdEatingDisorders, R.nhsStress),
    related: ["managing-everyday-stress", "what-affects-body-weight", "when-to-seek-mental-health-support"],
  },
  {
    slug: "sustainable-weight-management",
    category: "ls-weight",
    sort: 7,
    title: "Sustainable weight management",
    summary: "Long-term health comes from habits you can keep, not crash diets. Learn realistic, kind approaches to managing weight, why there is no single right diet, and why children and teenagers need family-based support instead of adult programmes.",
    seoTitle: "Sustainable Weight Management: Habits That Last",
    seoDescription: "Realistic, kind habits for managing weight over the long term, why crash diets backfire, and how families can support children without adult diets.",
    body: `Many people try diet after diet, only to find the weight returns. Lasting change usually comes from small habits you can keep for years, not from short, strict plans. This page shares general principles. It does not set a target weight or promise any amount of weight loss, because every person is different.

## What it is

Sustainable weight management means building eating, activity, sleep and stress habits that support your health and that you can live with long term. The aim is better health and wellbeing, not a particular number.

## Why it matters

[evidence:strong] Crash diets and very restrictive plans are hard to keep up, and weight often returns when they stop.
[evidence:strong] Lasting changes in diet quality and physical activity improve health markers such as blood pressure and blood sugar, even when weight changes only a little.

## How it affects your body

When you cut food sharply, the body responds by increasing hunger and saving energy. That is one reason extreme diets feel so hard. Gradual changes give your body and routine time to adjust.

## Everyday habits that help

- **Fill half your plate with vegetables** and include dal, chana, rajma, paneer, curd, eggs, fish or lean meat for protein.
- **Choose whole grains** such as atta roti, millets (bajra, jowar, ragi), oats and brown rice.
- **Swap sugary drinks** for water, plain buttermilk (chaas) or unsweetened tea.
- **Watch portions** of rich dishes, sweets and fried snacks; enjoy them occasionally rather than banning them.
- **Move more** through the day and find activity you enjoy. See [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise).
- **Sleep and manage stress.** Both affect hunger.
- **Plan ahead:** simple [meal planning](/lifestyle-guidance/meal-planning/meal-planning-basics) makes healthy choices easier on busy days.
- **Track progress in many ways:** energy, fitness, how clothes fit, blood test results.

S> No single diet is right for everyone. Many eating patterns can support health when they are built on vegetables, fruit, pulses, whole grains and less ultra-processed food.

## Children and teenagers

!> Children and teenagers must never follow adult weight-loss programmes or diets. They are still growing. If you are worried about a child's weight, see a doctor and focus on family habits: shared meals, active play, less screen time, enough sleep and no comments about body size. See [lifestyle for children](/lifestyle-guidance/age-based-guidance/lifestyle-for-children).

## Common mistakes

- Following very low-calorie, "detox" or one-food diets.
- Cutting out whole food groups without professional advice.
- Expecting fast results and giving up when change is slow.
- Using exercise as punishment.
- Stopping or changing a prescribed diet or medicine without speaking to your doctor.

## When to get professional advice

See a doctor before making big changes if you have diabetes, heart or kidney disease, are pregnant or breastfeeding, take regular medicines, or have had an eating disorder. A dietitian can help you build a plan that suits your food culture, budget and health.

## Questions people ask

### How fast should I lose weight?
That depends on your health, and a doctor or dietitian can guide you. Slow, steady change is usually easier to keep.

### Do I need to count calories?
Not necessarily. Many people do well by focusing on food quality, portions and regular meals. A dietitian can advise what suits you.`,
    references: refs(R.bhcWeightLoss, R.nhsManaging, R.whoObesity, R.auAbout, R.nhsChildWeight),
    related: ["understanding-body-weight", "balanced-diet-explained", "starting-to-exercise", "lifestyle-for-children"],
  },
  {
    slug: "weight-stigma",
    category: "ls-weight",
    sort: 8,
    title: "Weight stigma and why it matters",
    summary: "Weight stigma means negative attitudes and unfair treatment because of body size. It harms mental and physical health and can keep people away from care. Learn how to recognise it and respond with respect.",
    seoTitle: "Weight Stigma: What It Is and Why It Matters",
    seoDescription: "What weight stigma is, how it harms health, how it shows up in families, schools, workplaces and healthcare, and how to use respectful, person-first language.",
    body: `Teasing, blaming or treating people differently because of their size is common in many families, schools, workplaces and even health services. This is called weight stigma. It hurts, and it does not help anyone become healthier.

## What it is

Weight stigma means negative beliefs and unfair treatment because of a person's body weight or shape. It includes:

- jokes, nicknames and comments about someone's size
- assuming a person is lazy or lacks willpower because of their weight
- being treated differently at school, at work or in healthcare
- negative self-talk about your own body (internalised stigma)

## Why it matters

WHO notes that overweight and obesity in children and teenagers are associated with stigma, discrimination and bullying, poorer quality of life and lower school performance.

[evidence:moderate] Experiencing weight stigma is linked with stress, depression, anxiety, low self-esteem and disordered eating.
[evidence:moderate] People who feel judged about their weight may delay or avoid seeing a doctor.

Stigma does not motivate healthy change. It is more likely to lead to comfort eating, avoiding exercise in public and isolation.

## How it affects your body

Ongoing stress from stigma can affect sleep, appetite and mood. Avoiding check-ups can mean health problems such as high blood pressure are found later.

## Everyday habits that help

- **Use person-first language:** "a person living with obesity" rather than labelling someone by their size.
- **Do not comment on other people's bodies,** including "compliments" about weight loss, which can be hurtful when weight loss is due to illness or stress.
- **At home,** talk about health, energy and strength, not size. Avoid calling foods "good" or "bad" in front of children.
- **At school and work,** speak up against teasing and support inclusive activities.
- **For yourself,** notice harsh self-talk and try speaking to yourself as you would to a friend.

i> In healthcare, you can ask to be weighed privately or ask why a weight is needed. You deserve respectful, non-judgemental care.

## Common mistakes

- Believing shame will motivate change.
- Making jokes about weight at family gatherings.
- Assuming you can tell how healthy someone is from their size.
- Ignoring bullying of a child because "it is for their own good".

## When to get professional advice

If comments about your body are affecting your mood, sleep or eating, talk to a doctor or psychologist. If a child is being bullied, contact the school and, if their mood or eating changes, a doctor. If thoughts about weight or food feel out of control, see [emotional eating and stress](/lifestyle-guidance/weight-management/emotional-eating-and-stress).

[[find-help]]

## Questions people ask

### Is it stigma to talk about weight at all?
No. Weight can be part of an honest health conversation. Stigma is about blame, judgement and unfair treatment.

### What can I say if a relative comments on my child's weight?
Something simple like, "We focus on healthy habits as a family, not size," and change the subject.

### Does weight stigma affect adults at work?
It can. People may be passed over for jobs or promotions, or face jokes from colleagues. Many workplaces have policies against bullying and discrimination; speak to a manager or human resources team if you are affected, and lean on friends and family for support.`,
    references: refs(R.whoObesity, R.nhsEatingDisorders, R.auFactors),
    related: ["what-is-obesity", "emotional-eating-and-stress", "understanding-mental-wellbeing"],
  },
  {
    slug: "healthy-weight-gain",
    category: "ls-weight",
    sort: 9,
    title: "Healthy weight gain",
    summary: "For people who are underweight, gaining weight in a healthy way means nourishing, regular meals and some strength activity, not junk food. Unexplained weight loss should always be checked by a doctor.",
    seoTitle: "Healthy Weight Gain for People Who Are Underweight",
    seoDescription: "General tips for people who are underweight to gain weight in a healthy way, why junk food is not the answer, and when weight loss needs a doctor's check.",
    body: `Most weight advice is about losing weight, but some people struggle to keep weight on. Being underweight can affect energy, immunity, bones and fertility. This page shares general ideas for healthy weight gain. It is not a personal diet plan.

## What it is

For adults, WHO and the Australian Government classify a BMI under 18.5 as underweight. BMI is only a rough guide (see [BMI and its limitations](/lifestyle-guidance/weight-management/bmi-and-its-limitations)); some people are naturally slim and healthy. For children, growth charts are used, and a doctor should check any concerns.

## Why it matters

Being underweight may mean the body is not getting enough energy, protein, vitamins and minerals. It can be linked with tiredness, getting sick more often, weaker bones and, in women, irregular periods.

!> Losing weight without trying, without changing what you eat or how active you are, is a reason to see a doctor. It can be a sign of an underlying health condition.

## How it affects your body

- Low energy intake can mean losing muscle as well as fat.
- Low weight can reduce bone strength over time.
- Illness, stress, overactive thyroid, diabetes, digestive problems, depression and eating disorders can all cause weight loss.

## Everyday habits that help

- **Eat regularly:** three meals plus nourishing snacks, rather than large meals that feel hard to finish.
- **Add nutrient-rich foods:** nuts and seeds, peanut butter, paneer, curd, milk, eggs, dal, chana, rajma, fish or lean meat.
- **Use healthy fats:** a little extra oil or ghee in cooking, avocado, or a handful of nuts with breakfast.
- **Choose nourishing drinks between meals,** such as milk, lassi or a banana smoothie, rather than filling up on water right before eating.
- **Do some strength activity:** the NHS notes that strength training or yoga can help build muscle and increase appetite. See [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- **Sleep well and manage stress,** which both affect appetite.

[evidence:moderate] Gradually adding nutrient-dense foods and regular meals is the usual first approach recommended for adults who are underweight.
[evidence:none] Relying on cakes, sweets, fried snacks and sugary drinks is not a healthy way to gain weight.

## Common mistakes

- Filling up on junk food, which adds calories but little nourishment.
- Buying weight-gain powders or supplements without advice.
- Skipping breakfast or meals on busy days.
- Ignoring a sudden change in weight or appetite.

## When to get professional advice

See a doctor if you have lost weight without trying, if your BMI is low, or if you have other symptoms such as tiredness, ongoing tummy problems, fever or night sweats. Seek help if you are worried about your eating or body image (see [emotional eating and stress](/lifestyle-guidance/weight-management/emotional-eating-and-stress)). A dietitian can create a plan that suits you. Parents worried about a child's weight should see a doctor.

## Questions people ask

### Can I gain weight by eating anything?
You might, but it is not healthy. Aim for nourishing foods that also build muscle and strength.

### Are weight-gain supplements needed?
Most people do not need them. Speak to a doctor or dietitian before using any.

### What if my child is underweight?
Children are still growing, so their weight is checked against growth charts for their age and sex. If you are worried about your child's weight, appetite or growth, see a doctor or child health nurse rather than changing their diet on your own.`,
    references: refs(R.nhsGain, R.auBmiWaist, R.bhcBmi, R.nhsEatingDisorders),
    related: ["bmi-and-its-limitations", "protein-rich-foods", "strength-training-basics"],
  },
];

/** Exercise (ls-exercise). General guidance only; no personal exercise prescriptions. */
export const LIFESTYLE_EXERCISE: SeedArticle<LifestyleCategorySlug>[] = [
  {
    slug: "starting-to-exercise",
    category: "ls-exercise",
    sort: 1,
    title: "Starting to exercise",
    summary: "A gentle guide to becoming more active: what the WHO recommends for different ages, how to begin safely, and who should check with a doctor first.",
    seoTitle: "Starting to Exercise: WHO Guidelines and Safety",
    seoDescription: "How much activity WHO recommends for children, adults and older adults, how to start safely, common mistakes, and when to check with a doctor first.",
    facts: `Purpose: Becoming more active safely, step by step
Difficulty: Beginner
Equipment: Comfortable clothes and supportive shoes
Suitable for: Most people; some should check with a doctor first`,
    body: `If you have not been active for a while, starting can feel hard. The good news is that any movement is better than none, and small steps add up.

## What it is

Physical activity is any movement that uses energy: walking, housework, gardening, dancing, playing sport or structured exercise. WHO recommends:

- **Children and teenagers (5–17 years):** at least 60 minutes a day of moderate to vigorous activity, with muscle- and bone-strengthening activities at least 3 days a week.
- **Adults (18–64 years):** at least 150 minutes a week of moderate activity, or 75 minutes of vigorous activity, or a mix (up to 300 minutes of moderate activity brings extra benefit); plus muscle-strengthening activities on 2 or more days a week.
- **Older adults (65+):** the same as adults. Those with poor mobility should also do activities to improve balance and prevent falls on 3 or more days a week.
- **Children under 5 and pregnant women** have their own WHO advice; ask your doctor or child health nurse.
- **Everyone:** limit time sitting, and break up long periods of sitting.

These are general guidelines for populations, not a personal programme. If you are far from them, start with what you can manage.

## Benefits

[evidence:strong] Regular physical activity lowers the risk of heart disease, stroke, type 2 diabetes and some cancers.
[evidence:strong] Being active improves mood, sleep, and thinking skills, and helps keep bones and muscles strong.

## How to do it safely

- **Start low and go slow.** Begin with short sessions and build up over weeks.
- **Use the talk test:** in moderate activity you can talk but not sing.
- **Warm up and cool down** with a few minutes of easy movement.
- **Drink water** and avoid exercising hard in the hottest part of the day.
- **Rest days matter.** Some muscle soreness is normal; sharp pain is not.

E> Stop exercising straight away if you get chest pain or tightness (it can also be felt in the neck, jaw, arm or between the shoulder blades), severe breathlessness, a very fast or irregular heartbeat, dizziness or feeling faint. If it does not settle quickly with rest, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

Most activity needs nothing more than comfortable clothes and supportive shoes. A water bottle and a hat help outdoors.

## Common mistakes

- Doing too much too soon and getting injured or discouraged.
- Thinking only gym workouts count; brisk walking and housework count too.
- Ignoring warning signs such as chest pain.
- Comparing yourself with others.

## Who should get advice first

Check with a doctor before starting or increasing activity if you:

- have had chest pain, fainting or a heart condition
- have high blood pressure, diabetes, lung disease or another long-term condition
- are pregnant or have recently had a baby
- have had recent surgery or an injury
- feel unsure whether exercise is safe for you

A physiotherapist can also help. See [exercising safely](/physiotherapy/safety/exercising-safely).

## Questions people ask

### I am very unfit. Where do I begin?
Start with a few minutes of walking each day and add a little more over time. See [walking for health](/lifestyle-guidance/exercise/walking-for-health).

### Does housework count?
Yes. Anything that makes you breathe a little faster and feel warmer counts as moderate activity.`,
    references: refs(R.whoBeHealthy, R.whoPA, R.whoPAGuidelines, R.bhcSafety, R.nhsAdults),
    related: ["walking-for-health", "low-impact-exercise", "fitness-for-older-adults"],
  },
  {
    slug: "walking-for-health",
    category: "ls-exercise",
    sort: 2,
    title: "Walking for health",
    summary: "Walking is free, simple and suits almost everyone. Learn the health benefits of brisk walking, how to walk safely in heat and traffic, and simple ways to fit more walking into the day.",
    seoTitle: "Walking for Health: Benefits and Safety Tips",
    seoDescription: "Why brisk walking is good for your heart, mood and weight, how to tell if you are walking briskly, safety tips for heat and traffic, and common mistakes.",
    facts: `Purpose: Heart health, stamina, mood and everyday fitness
Difficulty: Beginner
Equipment: Comfortable, supportive shoes
Suitable for: Most people of all ages, including beginners`,
    body: `Walking is one of the easiest ways to become more active. It needs no special skill, costs nothing, and can be done almost anywhere: a park, a quiet lane, a mall, or around your home or office.

## What it is

Walking for health means walking at a pace that makes you breathe a little faster and feel warmer. The NHS describes a **brisk walk** as faster than a stroll: you can still talk, but you cannot sing the words to a song. Brisk walking counts as moderate-intensity activity towards the WHO guideline of at least 150 minutes of moderate activity a week for adults.

## Benefits

[evidence:strong] Regular brisk walking improves heart and lung fitness and lowers the risk of heart disease, stroke and type 2 diabetes.
[evidence:strong] Walking helps maintain healthy bones and muscles and supports a healthy weight.
[evidence:moderate] Walking, especially outdoors or with others, can lift mood and reduce stress.

Even short walks count. The NHS notes that a brisk 10-minute daily walk has health benefits and counts towards your weekly activity.

## How to do it safely

- **Start with what feels comfortable** and gradually walk a bit further or faster.
- **Begin and end slowly** to warm up and cool down.
- **Stand tall,** look ahead, let your arms swing naturally.
- **In hot weather,** walk early in the morning or in the evening, carry water and wear a hat. See [staying well in hot weather](/lifestyle-guidance/special-topics/staying-well-in-hot-weather).
- **In traffic,** use footpaths, face oncoming traffic where there is no footpath, and wear something bright after dark.
- **Air pollution:** on high-pollution days, consider walking indoors, such as in a mall or covered corridor.

### Ways to walk more

- Walk to the shops, temple, gurdwara or bus stop.
- Take a family walk after dinner.
- Get off the bus one stop early.
- Take phone calls while walking.
- Walk with a friend or join a walking group.

E> Stop and rest if you get chest pain or tightness, severe breathlessness, dizziness or feel faint. If it does not settle quickly, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- Comfortable, supportive shoes with a good grip
- Light, breathable clothes; layers in cooler weather
- Water bottle, hat and sunscreen outdoors
- Optional: a step counter or phone app to track walks

## Common mistakes

- Walking only at a slow stroll when you could manage a brisker pace.
- Wearing worn-out or unsupportive shoes, such as thin chappals, for long walks.
- Doing a very long walk after weeks of rest.
- Walking with your head down looking at a phone.

## Who should get advice first

Talk to a doctor before starting if you have a heart or lung condition, have had chest pain or fainting, are pregnant, have had recent surgery, or have pain in your hips, knees or feet when walking. People with balance problems may need a walking aid or advice from a physiotherapist.

## Questions people ask

### Is walking enough exercise?
Brisk walking is a great base. WHO also recommends muscle-strengthening activities on 2 or more days a week for adults. See [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).

### Is a slow walk still worth it?
Yes. Any movement is better than sitting, and you can increase the pace over time.`,
    references: refs(R.nhsWalking, R.bhcWalking, R.whoBeHealthy, R.nhsAdults, R.bhcMental),
    related: ["starting-to-exercise", "low-impact-exercise", "moving-more-at-work"],
  },
  {
    slug: "running-and-cycling-basics",
    category: "ls-exercise",
    sort: 3,
    title: "Running and cycling basics",
    summary: "Running and cycling are popular ways to build fitness. Learn their benefits, how beginners can start gradually and safely, what equipment helps, and who should check with a doctor first.",
    seoTitle: "Running and Cycling Basics for Beginners",
    seoDescription: "Benefits of running and cycling, how beginners can start gradually, road and heat safety, the equipment you need, and common mistakes to avoid.",
    facts: `Purpose: Heart and lung fitness, stamina and leg strength
Difficulty: Beginner to intermediate
Equipment: Running shoes; a well-fitting bicycle and helmet
Suitable for: Most healthy adults and active young people; build up gradually`,
    body: `Running and cycling are two of the most popular ways to get fitter. Both can be done alone or with others, and both can grow with you from beginner to more challenging levels.

## What it is

- **Running** (including jogging) is a vigorous activity for most people. It works the heart, lungs and leg muscles and is weight-bearing, which helps bones.
- **Cycling** can be moderate (an easy ride on the flat) or vigorous (riding fast or up hills). It is low-impact, so it is often gentler on the joints than running.

Both count towards WHO's guideline for adults: at least 150 minutes of moderate activity or 75 minutes of vigorous activity a week, or a mix.

## Benefits

[evidence:strong] Running and cycling improve heart and lung fitness and lower the risk of heart disease and type 2 diabetes.
[evidence:moderate] Regular aerobic activity such as running or cycling can improve mood and sleep.
[evidence:moderate] Cycling builds leg strength while putting less load on the joints than running.

## How to do it safely

- **Build up gradually.** Beginner running programmes, such as the NHS Couch to 5K, mix walking and running and increase slowly over several weeks.
- **Warm up** with brisk walking or easy pedalling, and cool down at an easy pace.
- **Use the talk test** to keep most sessions comfortable.
- **Rest days** help your body recover; increase only one thing at a time (time, distance or speed).
- **Heat:** go early or late, carry water and slow down on hot, humid days.
- **Roads:** cyclists should wear a helmet, use lights and bright clothing, follow road rules and use bike lanes or quiet roads where possible. Runners should face oncoming traffic where there is no footpath.

E> Stop straight away if you get chest pain or tightness, severe breathlessness, a racing or irregular heartbeat, dizziness or feel faint. If it does not settle quickly with rest, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- **Running:** comfortable running shoes that fit well, breathable clothing, water.
- **Cycling:** a bicycle that fits you and is in good repair (brakes, tyres, chain), an approved helmet, front and rear lights, and reflective clothing.
- **Indoor options:** a stationary bike or treadmill can help in extreme heat, rain or pollution.

## Common mistakes

- Doing too much, too fast, too soon, which is a common cause of injury.
- Running every session as hard as possible.
- Running through pain instead of resting.
- Riding without a helmet or lights.
- Wearing worn-out shoes or riding a bike set up at the wrong height.

## Who should get advice first

Talk to a doctor before starting if you have a heart or lung condition, high blood pressure, diabetes, past chest pain or fainting, are pregnant, have had recent surgery, or have joint problems. If running hurts your knees, hips or back, a physiotherapist can help; cycling, swimming or walking may suit you better.

## Questions people ask

### Is running bad for my knees?
For most healthy people, building up gradually is not harmful to the knees. If you have knee pain or arthritis, ask a doctor or physiotherapist.

### Can I cycle if I cannot run?
Yes. Cycling is a lower-impact option that still builds fitness. See [low-impact exercise](/lifestyle-guidance/exercise/low-impact-exercise).`,
    references: refs(R.nhsC25k, R.bhcCycling, R.nhsAdults, R.bhcSafety, R.whoBeHealthy),
    related: ["starting-to-exercise", "staying-hydrated-in-heat-and-exercise", "low-impact-exercise"],
  },
  {
    slug: "swimming-and-water-exercise",
    category: "ls-exercise",
    sort: 4,
    title: "Swimming and water exercise",
    summary: "Water supports your body weight, making swimming and water exercise gentle on the joints. Learn the benefits, how to stay safe in and around water, and who should get advice first.",
    seoTitle: "Swimming and Water Exercise: Benefits and Safety",
    seoDescription: "Why swimming and water exercise are gentle on joints, how they build fitness, essential water safety tips, equipment, and who should check with a doctor first.",
    facts: `Purpose: Whole-body fitness that is gentle on the joints
Difficulty: Beginner to intermediate
Equipment: Swimwear, goggles; a supervised pool
Suitable for: Most ages, including people with joint pain; non-swimmers in shallow water with supervision`,
    body: `Swimming and exercising in water, such as water walking or water aerobics, are good options for many people, especially those who find land-based exercise uncomfortable.

## What it is

- **Swimming** uses the whole body: arms, legs, back and core. Fast swimming is a vigorous activity.
- **Water exercise** includes walking or jogging in waist-deep water, water aerobics classes and gentle movements in a warm pool. The NHS lists water aerobics as a moderate activity.

Because water supports your body weight, there is less strain on the joints.

## Benefits

[evidence:strong] Swimming improves heart and lung fitness and builds muscle strength and endurance.
[evidence:moderate] Water exercise can help people with arthritis or joint pain stay active with less discomfort.
[evidence:moderate] Swimming can help with relaxation and mood.

Water exercise can also suit people who are pregnant, older adults and people recovering from some injuries, with their doctor's agreement.

## How to do it safely

- **Learn to swim** if you can. Lessons are available for adults as well as children.
- **Swim in supervised areas** such as pools with lifeguards or patrolled beaches between the flags.
- **Never swim alone,** after drinking alcohol, or in fast-flowing rivers, canals or flood water.
- **Always watch children** closely around any water, including buckets and bathtubs.
- **Check the depth** before entering and never dive into shallow or unknown water.
- **Start gently** and rest at the side when you need to.
- **Keep drinking water.** You still sweat in the pool.
- **Protect your skin** outdoors with sunscreen and avoid the hottest part of the day.

E> Get out of the water and rest if you have chest pain, severe breathlessness, dizziness or feel faint. If someone is struggling in the water or has stopped breathing, call 112 in India, 000 in Australia, or your local emergency number straight away and alert a lifeguard.

[[find-help]]

## Equipment

- Comfortable swimwear and a towel
- Goggles to protect your eyes
- A swimming cap (often required in pools)
- Optional: a kickboard or pool noodle for support
- Non-slip footwear for wet pool areas

## Common mistakes

- Overestimating swimming ability, especially in open water.
- Swimming soon after a big meal or after alcohol.
- Holding your breath while straining.
- Forgetting that you can get dehydrated and sunburnt in water.
- Skipping lessons because of embarrassment; many adults learn later in life.

## Who should get advice first

Talk to a doctor before starting if you have a heart or lung condition, epilepsy or seizures, open wounds or a skin infection, ear problems, are pregnant, or have had recent surgery. People with seizures should only swim with close one-to-one supervision. A physiotherapist can advise on hydrotherapy (warm-water exercise) for some conditions.

## Questions people ask

### Can I benefit if I cannot swim?
Yes. Water walking and water aerobics in shallow water, with supervision, still build fitness.

### Is swimming good for back pain?
Many people find it comfortable, but it depends on the cause. A doctor or physiotherapist can advise. See [physiotherapy exercises](/physiotherapy/exercises).

### Is chlorine in pools harmful?
Pool chlorine helps keep water clean. Some people get dry skin or itchy eyes; showering after swimming, using moisturiser and wearing goggles can help. People with asthma who notice symptoms in indoor pools should talk to their doctor.`,
    references: refs(R.bhcSwimming, R.nhsAdults, R.whoBeHealthy, R.bhcSafety),
    related: ["low-impact-exercise", "fitness-for-older-adults", "staying-hydrated-in-heat-and-exercise"],
  },
  {
    slug: "strength-training-basics",
    category: "ls-exercise",
    sort: 5,
    title: "Strength training basics",
    summary: "Strength training keeps muscles and bones strong at every age. Learn what counts, how to start safely with body weight or light resistance, the equipment you might use, and common mistakes.",
    seoTitle: "Strength Training Basics: A Safe Start",
    seoDescription: "What strength training is, why WHO recommends it at least twice a week for adults, how to start safely, equipment options, and mistakes to avoid.",
    facts: `Purpose: Building and keeping muscle and bone strength
Difficulty: Beginner to intermediate
Equipment: Body weight; optional resistance bands or light weights
Suitable for: Most adults, older adults and young people with guidance`,
    body: `Strength training, also called resistance or muscle-strengthening exercise, is not just for bodybuilders. It helps everyone stay strong for everyday tasks like carrying shopping, climbing stairs and getting up from the floor.

## What it is

Strength training means working your muscles against resistance. The NHS gives examples such as:

- exercises using your own body weight, such as push-ups and sit-ups
- working with resistance bands
- lifting weights
- heavy gardening, such as digging, and carrying heavy shopping bags
- yoga and similar activities

WHO recommends muscle-strengthening activities involving the major muscle groups on **2 or more days a week** for adults and older adults, and at least 3 days a week of muscle- and bone-strengthening activities for children and teenagers (through play and sport for younger ones).

## Benefits

[evidence:strong] Strength training builds and maintains muscle and bone strength, which tends to fall with age.
[evidence:strong] For older adults, strength and balance activities help reduce the risk of falls.
[evidence:moderate] Strength training supports blood sugar control and helps with everyday function.

## How to do it safely

- **Learn good technique first,** ideally from a qualified trainer or physiotherapist. Start with body-weight movements.
- **Move slowly and with control,** through a comfortable range.
- **Breathe out on the effort** and do not hold your breath.
- **Increase gradually.** Add a little more resistance only when the movement feels easy with good form.
- **Rest muscles between sessions** to let them recover.
- **Some muscle ache a day or two later is normal.** Sharp or joint pain is a sign to stop.

E> Stop straight away if you get chest pain, severe breathlessness, dizziness or feel faint. If it does not settle quickly with rest, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- **None needed** to start: body weight, a sturdy chair and a wall.
- **Low-cost options:** resistance bands, light dumbbells, or filled water bottles.
- **Gym equipment** such as machines and free weights, with instruction.
- Supportive shoes and a non-slip surface.

For gentle starting movements, see the [physiotherapy exercise library](/physiotherapy/exercises), including the [sit-to-stand](/physiotherapy/exercises/sit-to-stand) and [bridge exercise](/physiotherapy/exercises/bridge-exercise).

## Common mistakes

- Lifting too heavy too soon and losing good form.
- Using momentum or jerky movements.
- Holding your breath while straining.
- Working the same muscles hard every day without rest.
- Copying advanced social media routines.

## Who should get advice first

Talk to a doctor before starting if you have high blood pressure, heart disease, a hernia, eye conditions such as glaucoma or recent eye surgery, osteoporosis, are pregnant, or have had recent surgery or an injury. Young people should learn under supervision from a qualified coach or teacher. A physiotherapist can suggest safe options if you have joint pain.

## Questions people ask

### Will strength training make me bulky?
Building large muscles takes very specific, intense training. Most people simply become stronger and more toned.

### Am I too old to start?
No. Older adults can safely gain strength with the right guidance. See [fitness for older adults](/lifestyle-guidance/exercise/fitness-for-older-adults).

### Do I need a gym?
No. Many effective strength exercises use body weight, a chair or a wall at home. Everyday tasks such as carrying shopping and heavy gardening also count. A gym or class can help if you want guidance and variety.`,
    references: refs(R.nhsStrength, R.whoBeHealthy, R.bhcResistance, R.nhsAdults),
    related: ["fitness-for-older-adults", "starting-to-exercise", "protein-explained"],
  },
  {
    slug: "stretching-and-flexibility",
    category: "ls-exercise",
    sort: 6,
    title: "Stretching and flexibility",
    summary: "Gentle stretching helps keep joints moving and can make daily tasks easier. Learn what flexibility exercise is, how to stretch safely, and the common mistakes that can cause strain.",
    seoTitle: "Stretching and Flexibility: How to Stretch Safely",
    seoDescription: "What flexibility exercise is, its benefits, how to stretch safely without bouncing, simple equipment, common mistakes, and when to get advice first.",
    facts: `Purpose: Keeping joints and muscles moving comfortably
Difficulty: Beginner
Equipment: A mat or towel; a sturdy chair for support
Suitable for: Most people, including older adults and beginners`,
    body: `Flexibility is how easily your joints and muscles move through their full range. It tends to reduce with age and long periods of sitting. Gentle stretching can help you stay comfortable and mobile.

## What it is

Flexibility exercises include:

- **Static stretches:** gently moving into a stretch and holding it still.
- **Dynamic movements:** controlled, gentle movements such as arm circles or leg swings, often used as a warm-up.
- **Activities that include stretching,** such as yoga, tai chi and pilates.

Stretching is best done when muscles are warm, for example after a walk or as part of a cool-down.

## Benefits

[evidence:moderate] Regular flexibility exercise can improve range of movement in the joints.
[evidence:limited] Stretching before or after exercise may reduce muscle soreness for some people, but evidence that it prevents injuries is limited.
[evidence:moderate] Activities like yoga and tai chi that combine stretching, strength and balance can help older adults stay mobile.

## How to do it safely

- **Warm up first** with a few minutes of easy movement.
- **Move gently into each stretch** until you feel mild tension, not pain.
- **Hold steady and breathe normally.** Do not bounce.
- **Keep good posture** and support yourself with a chair or wall if needed.
- **Stretch both sides** of the body evenly.
- **Ease off** if anything feels sharp, pinching or numb.

E> Stop and rest if you feel dizzy, faint or short of breath, or have chest pain. If symptoms do not settle quickly, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- A yoga mat, carpet or folded towel
- A sturdy chair without wheels for support or seated stretches
- Comfortable, loose clothing
- Optional: a strap or towel to help reach

The [physiotherapy exercise library](/physiotherapy/exercises) has gentle movements such as [neck mobility](/physiotherapy/exercises/neck-mobility-exercise) and [cat-camel spine mobility](/physiotherapy/exercises/cat-camel-spine-mobility).

## Common mistakes

- Bouncing in and out of a stretch, which can strain muscles.
- Forcing a stretch until it hurts.
- Holding your breath.
- Stretching cold muscles hard.
- Standing toe-touches with straight legs, which can strain the lower back.
- Comparing yourself with very flexible people; everyone's range is different.

## Who should get advice first

Talk to a doctor or physiotherapist first if you have had recent surgery (especially hip, knee or spine), a joint replacement, osteoporosis, very loose or unstable joints, a recent injury, or are pregnant (pregnancy hormones make joints looser). People with high blood pressure or glaucoma should avoid positions where the head is lower than the heart unless advised it is safe.

## Questions people ask

### Should I stretch before exercise?
A gentle warm-up of easy movement is more important. Longer held stretches are usually better after activity when muscles are warm.

### Does yoga count as stretching?
Yes, and many types of yoga also build strength and balance. Choose a beginner class with a qualified teacher.

### How often should I stretch?
There is no single rule for everyone. Many people find that a few minutes of gentle stretching on most days, or after each walk or workout, keeps them feeling loose. If you have a health condition, ask a physiotherapist what suits you.`,
    references: refs(R.nhsFlex, R.bhcSafety, R.nhsOlder, R.whoBeHealthy, R.nhsBalance),
    related: ["low-impact-exercise", "fitness-for-older-adults", "moving-more-at-work"],
  },
  {
    slug: "low-impact-exercise",
    category: "ls-exercise",
    sort: 7,
    title: "Low-impact exercise",
    summary: "Low-impact exercise is gentler on the joints while still building fitness. Learn which activities are low-impact, who they suit, how to do them safely, and simple options you can do at home or seated.",
    seoTitle: "Low-Impact Exercise: Gentle Ways to Stay Active",
    seoDescription: "Low-impact activities like walking, cycling, swimming, yoga and seated exercise: their benefits, who they suit, safety tips and common mistakes.",
    facts: `Purpose: Building fitness with less strain on the joints
Difficulty: Beginner
Equipment: Usually none; a sturdy chair for seated exercise
Suitable for: Beginners, older adults, people with joint pain or larger bodies, and during recovery with advice`,
    body: `Not everyone can or wants to run or jump. Low-impact exercise means activities where at least one foot stays on the ground or where the body is supported, so there is less jarring on the knees, hips and back.

## What it is

Low-impact activities include:

- walking
- cycling, including a stationary bike
- swimming, water walking and water aerobics
- yoga, tai chi and pilates
- gentle dance
- seated (chair) exercises
- elliptical or cross-trainer machines

These can be done at a gentle or a brisk pace, so they can still count as moderate activity towards WHO's guidelines.

## Benefits

[evidence:strong] Low-impact activities such as walking, cycling and swimming improve heart and lung fitness.
[evidence:moderate] Being regularly active with low-impact exercise can help reduce pain and stiffness for many people with arthritis.
[evidence:moderate] Tai chi and similar activities improve balance and can reduce the risk of falls in older adults.

Low-impact exercise can be a good choice if you are new to exercise, are older, have joint pain, are returning after an injury, or live with a larger body.

## How to do it safely

- **Start gently** and build up over weeks.
- **Keep moving within a comfortable range;** mild effort is fine, sharp pain is not.
- **Use support** such as a chair or rail for balance.
- **Warm up and cool down** with easy movement.
- **Mix it up:** combine aerobic activity with some strength and balance work.

The NHS offers seated exercises that can be done from a chair, and the [physiotherapy exercise library](/physiotherapy/exercises) includes gentle movements such as [heel raises](/physiotherapy/exercises/heel-raises) and the [pelvic tilt](/physiotherapy/exercises/pelvic-tilt).

E> Stop straight away if you get chest pain or tightness, severe breathlessness, dizziness or feel faint. If it does not settle quickly with rest, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- Comfortable shoes and clothes
- A sturdy chair without wheels or arms that get in the way
- Optional: a mat, light resistance bands, or a stationary bike

## Common mistakes

- Thinking low-impact means low benefit; it can still be challenging.
- Doing the same movement only, and skipping strength and balance.
- Ignoring pain that lasts more than a day or two after exercise.
- Holding your breath during effort.

## Who should get advice first

Talk to a doctor or physiotherapist before starting if you have a heart or lung condition, severe arthritis, a recent joint replacement or surgery, osteoporosis, are pregnant, or have had recent falls or dizziness.

## Questions people ask

### Is low-impact exercise good enough for fitness?
Yes. Brisk walking, cycling or swimming can be moderate or even vigorous activity depending on your effort.

### Can I exercise if I have arthritis?
Most people with arthritis benefit from regular, gentle activity. Ask your doctor or physiotherapist which activities suit you.

### What if I can only exercise sitting down?
Seated exercise still counts. Arm movements, marching on the spot while seated, ankle circles and gentle twists all keep the body moving. The NHS has free seated exercise guides, and a physiotherapist can suggest more.`,
    references: refs(R.nhsSitting, R.nhsAdults, R.whoBeHealthy, R.bhcSwimming),
    related: ["walking-for-health", "swimming-and-water-exercise", "fitness-for-older-adults"],
  },
  {
    slug: "fitness-for-older-adults",
    category: "ls-exercise",
    sort: 8,
    title: "Fitness for older adults",
    summary: "Staying active as you age helps you stay independent, steady on your feet and connected with others. Learn what WHO recommends for adults over 65, why balance and strength matter for preventing falls, and how to start safely.",
    seoTitle: "Fitness for Older Adults: Balance, Strength, Falls",
    seoDescription: "WHO activity advice for people over 65, why strength and balance help prevent falls, safe ways to start, equipment and who should check with a doctor first.",
    facts: `Purpose: Staying strong, steady and independent with age
Difficulty: Beginner
Equipment: Supportive shoes; a sturdy chair or kitchen bench for support
Suitable for: Adults aged 65 and over, including those with low fitness, with advice where needed`,
    body: `It is never too late to become more active. Regular movement helps older adults stay independent, manage long-term conditions, sleep better and keep in touch with friends and community.

## What it is

WHO's general guidance for adults aged 65 and over is:

- at least 150 minutes a week of moderate activity, or 75 minutes of vigorous activity, or a mix
- muscle-strengthening activities involving the major muscle groups on 2 or more days a week
- for those with poor mobility, activities to improve balance and prevent falls on 3 or more days a week
- less time sitting, and breaking up long periods of sitting

If you have health conditions, be as active as your abilities allow. Some activity is better than none.

## Benefits

[evidence:strong] Strength and balance exercise lowers the risk of falls in older adults.
[evidence:strong] Regular activity helps maintain muscle strength, bone health, mobility and independence.
[evidence:moderate] Being active is linked with better mood, sleep and memory in older age.

Falls are a major cause of injury in older people; WHO notes they are a leading cause of injury deaths worldwide. The NHS advises activities that improve strength and balance at least twice a week to help prevent them.

## How to do it safely

- **Start gently,** with support nearby, such as a kitchen bench or sturdy chair.
- **Practise balance** in a safe spot. See [standing balance practice](/physiotherapy/exercises/standing-balance-practice).
- **Build leg strength** with movements like [sit-to-stand](/physiotherapy/exercises/sit-to-stand) and [heel raises](/physiotherapy/exercises/heel-raises).
- **Walk regularly,** using a walking aid if one has been recommended.
- **Try group classes** such as tai chi, yoga for seniors or water exercise.
- **Get up slowly** from lying or sitting to avoid dizziness.
- **Keep your home safe:** clear clutter, use non-slip mats and good lighting.

E> Stop and sit down if you get chest pain, severe breathlessness, dizziness or feel faint. If it does not settle quickly with rest, or after a fall with a possible head, neck, back or hip injury, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- Supportive, well-fitting shoes with non-slip soles
- A sturdy chair without wheels, or a kitchen bench to hold
- Optional: light weights, resistance bands, a walking stick or frame if advised

## Common mistakes

- Thinking you are too old or too unfit to start.
- Avoiding all activity after a fall; this can make muscles weaker and falls more likely.
- Practising balance without anything to hold on to.
- Wearing loose slippers while exercising.
- Not mentioning dizziness or falls to the doctor.

## Who should get advice first

Talk to a doctor or physiotherapist before starting if you have had a fall, feel unsteady or dizzy, have heart or lung disease, osteoporosis, joint replacements, recent surgery or uncontrolled blood pressure. Ask a doctor or pharmacist whether any of your medicines might affect your balance; do not stop any medicine on your own.

## Questions people ask

### I have arthritis. Can I still exercise?
Usually yes, and gentle activity often helps. A physiotherapist can tailor exercises to you.

### How can I tell if my balance is getting worse?
Signs include holding on to furniture, feeling unsteady when turning, or near-falls. Mention these to your doctor.`,
    references: refs(R.whoBeHealthy, R.nhsOlder, R.nhsFalls, R.whoFalls, R.bhcSeniors),
    related: ["lifestyle-for-seniors", "strength-training-basics", "low-impact-exercise"],
  },
  {
    slug: "moving-more-at-work",
    category: "ls-exercise",
    sort: 9,
    title: "Moving more at work",
    summary: "Many jobs involve long hours of sitting. Learn why breaking up sitting matters, simple ways to move more during the working day, and how to do desk stretches safely.",
    seoTitle: "Moving More at Work: Break Up Sitting Time",
    seoDescription: "Why long hours of sitting affect health, simple ways to move more during the workday, safe desk stretches, common mistakes and when to get advice.",
    facts: `Purpose: Breaking up long periods of sitting during the working day
Difficulty: Beginner
Equipment: None; optional sit-stand desk
Suitable for: Office, remote and other desk-based workers`,
    body: `Many people sit for most of the working day, at a desk, in meetings, driving or commuting, and then sit again at home. Even people who exercise can spend long periods without moving.

## What it is

Moving more at work means adding small amounts of movement throughout the day and breaking up long periods of sitting. WHO says all age groups should limit time spent sitting, and the NHS advises adults to break up long periods of not moving with some activity.

## Benefits

[evidence:moderate] Long periods of sitting are linked with higher risk of heart disease, type 2 diabetes and early death, separate from how much exercise people do.
[evidence:moderate] Breaking up sitting with light movement can help with stiffness, energy and concentration.
[evidence:strong] Any physical activity is better than none, and short bouts add up.

## How to do it safely

- **Stand up and move regularly,** for example every time you finish a task or a call.
- **Walk to talk:** visit a colleague instead of messaging, or hold walking meetings.
- **Take the stairs** when you can.
- **Use breaks well:** a short walk after lunch helps digestion and mood.
- **Set up your workstation** so the screen is at eye level and your feet rest flat.
- **Try gentle desk movements:** shoulder rolls, neck turns, ankle circles and standing calf raises. See [neck mobility](/physiotherapy/exercises/neck-mobility-exercise) and [heel raises](/physiotherapy/exercises/heel-raises).
- **Commute actively** where it is safe: walk or cycle part of the way, or get off transport a stop early.
- **Drink water,** which also gives a reason to get up.

E> Stop and sit down if you feel chest pain, severe breathlessness, dizziness or faint. If it does not settle quickly, or you are worried, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Equipment

- None needed.
- Optional: a sit-stand desk, a phone or computer reminder to move, comfortable shoes for walking breaks.

## Common mistakes

- Sitting for hours without a break, then trying to make up for it all at the gym.
- Standing still for hours instead of sitting; changing position and moving is what helps.
- Eating lunch at the desk every day.
- Ignoring aches in the neck, back or wrists that keep coming back.

## Who should get advice first

Talk to a doctor, physiotherapist or your workplace health and safety team if you have ongoing back, neck or wrist pain, swelling in the legs, varicose veins, are pregnant, or have a condition that affects standing or walking. If you need workplace adjustments, ask your employer. See [workplace wellness](/lifestyle-guidance/healthy-habits/workplace-wellness).

## Questions people ask

### Is a standing desk enough?
It can help, but standing still all day has its own problems. The key is changing position and moving often.

### I work from home. Does this apply?
Yes. Remote workers often move even less. Build movement into your day, such as a short walk at the time you would normally commute.

### What if my job keeps me on my feet all day?
Jobs such as retail, teaching or factory work involve lots of standing. Changing position, short sitting breaks, comfortable supportive shoes and gentle calf and ankle movements can help. Talk to a doctor if your legs often swell or ache.`,
    references: refs(R.whoPA, R.nhsAdults, R.nhsSitting, R.nhsBenefits),
    related: ["reducing-sitting-time", "workplace-wellness", "walking-for-health"],
  },
];
