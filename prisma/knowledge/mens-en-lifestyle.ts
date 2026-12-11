// Men's Health – English seed content: Lifestyle & fitness (mh-lifestyle).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoDiet: "Healthy diet – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoActivity: "Physical activity – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoObesity: "Obesity and overweight – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight",
  whoAgeing: "Ageing and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  whoTobacco: "Tobacco – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/tobacco",
  whoAlcohol: "Alcohol – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/alcohol",
  whoSti: "Sexually transmitted infections (STIs) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
  nin: "Dietary Guidelines for Indians 2024 – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/",
  nhsEatTips: "8 tips for healthy eating – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eight-tips-for-healthy-eating/",
  nhsWeight: "Managing your weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/",
  nhsActivity: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
  nhsSteroids: "Anabolic steroid misuse – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/anabolic-steroid-misuse/",
  hdSteroids: "Anabolic steroids – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/medicines/anabolic-steroids",
  fdaSarms: "FDA warns of use of selective androgen receptor modulators (SARMs) among teens, young adults – US Food and Drug Administration, accessed 2026. https://www.fda.gov/consumers/consumer-updates/fda-warns-use-selective-androgen-receptor-modulators-sarms-among-teens-young-adults",
  fdaBodybuilding: "Caution: Bodybuilding products can be risky – US Food and Drug Administration, accessed 2026. https://www.fda.gov/consumers/consumer-updates/caution-bodybuilding-products-can-be-risky",
  fdaTainted: "Sexual enhancement and energy product notifications (products with hidden drugs) – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  hdSleep: "Sleep – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/sleep",
  nhsApnoea: "Sleep apnoea – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sleep-apnoea/",
  hdSafeSex: "Safe sex – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/physical-wellbeing/safe-sex",
  nhsSti: "Sexually transmitted infections (STIs) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sexually-transmitted-infections-stis/",
  phwPorn: "Pornography – Public Health Wales (NHS Wales), accessed 2026. https://phw.nhs.wales/knowledge-article/sexual-health-information/pornography/",
  hdRelationships: "Healthy relationships – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/building-and-maintaining-healthy-relationships",
  bhcCommunication: "Relationships and communication – Better Health Channel (Victoria), accessed 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/relationships-and-communication",
  nhsDv: "Getting help for domestic violence and abuse – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/getting-help-for-domestic-violence/",
  respect: "1800RESPECT – National domestic, family and sexual violence counselling service (Australia), accessed 2026. https://1800respect.org.au/",
  ntcp: "National Tobacco Control Programme – Ministry of Health and Family Welfare, Government of India, accessed 2026. https://ntcp.mohfw.gov.in/",
  auQuit: "Quit (Quitline 13 78 48) – Australian Government Department of Health, Disability and Ageing, accessed 2026. https://www.health.gov.au/contacts/quit",
  auAod: "National Alcohol and Other Drug Hotline – Australian Government Department of Health, Disability and Ageing, accessed 2026. https://www.health.gov.au/contacts/national-alcohol-and-other-drug-hotline",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Men's Health – Lifestyle & fitness. General education only; awaiting qualified medical review. */
export const MENS_LIFESTYLE: SeedArticle<MensHealthCategorySlug>[] = [
  {
    slug: "healthy-eating-for-men",
    category: "mh-lifestyle",
    sort: 1,
    title: "Healthy eating for men",
    summary: "Everyday eating habits that support a man's heart, weight, energy and sexual health: balanced plates, more fibre, less salt and sugar, and realistic changes that fit Indian and busy lifestyles.",
    seoTitle: "Healthy Eating for Men: Simple Everyday Habits",
    seoDescription: "How balanced meals, fibre, less salt and sugar and sensible portions support men's heart, weight, energy and sexual health. General education.",
    facts: `Common signs: low energy, weight gain around the waist, constipation, frequent takeaway or sugary drinks
See a doctor: for ongoing tiredness, unexplained weight change, or if you have diabetes, heart or kidney disease
Fibre: WHO advises adults aim for at least 25 g a day from foods
Free sugars: WHO advises less than 10% of daily energy`,
    body: `Food is one of the most powerful tools men have for staying well. What you eat every day affects your weight, blood pressure, cholesterol, blood sugar, mood and energy. Because the same blood vessels supply the heart and the penis, eating for a healthy heart also supports sexual health.

## Why it matters for men

Many men eat more salt, red and processed meat, fried snacks and sugary drinks than recommended, and fewer vegetables, fruit, pulses and whole grains. Over years this pattern is linked to heart disease, type 2 diabetes, high blood pressure and some cancers. Men also tend to carry extra weight around the waist, which is the type of fat most linked to these problems.

The good news is that small, steady changes add up. You do not need special products or expensive "superfoods".

## What helps

- **Build a balanced plate.** About half vegetables and fruit, a quarter whole grains (roti, brown rice, millets such as bajra, jowar or ragi, oats) and a quarter protein (dal, chana, rajma, paneer, curd, eggs, fish or lean meat). See [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).
- **Eat more fibre.** Pulses, vegetables, whole grains, nuts and seeds keep digestion regular and help cholesterol and blood sugar. Read more about [dietary fibre](/lifestyle-guidance/nutrition/dietary-fibre).
- **Choose heart-friendly fats.** Use oils in small amounts, enjoy nuts and seeds, and limit ghee, butter, vanaspati and deep-fried foods. See [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating).
- **Cut back on salt and sugar.** Go easy on pickles, papad, namkeen, packaged foods and sweets. Swap sugary drinks for water, buttermilk or plain tea.
- **Watch portions.** Larger plates and second helpings add up quickly, especially at night.
- **Limit alcohol.** It adds empty energy, raises blood pressure and can affect sleep and erections.

[evidence:strong] Eating patterns rich in vegetables, fruit, whole grains and pulses, with less salt, sugar and processed food, are linked to lower risk of heart disease and type 2 diabetes.

## Common mistakes

- Skipping breakfast and then overeating late at night.
- Relying on protein shakes, "testosterone boosters" or "power" supplements instead of real food.
- Crash diets or cutting out whole food groups, which are hard to keep up.
- Thinking "healthy" packaged snacks are always low in salt or sugar: read the label.

!> Supplements sold online for "male power", muscle or stamina are not a substitute for healthy eating. Some have been found to contain hidden medicines. Talk to a doctor or pharmacist before taking any supplement.

## Getting started safely

1. Pick one change for this week, for example adding a bowl of vegetables or salad to lunch.
2. Keep fruit, roasted chana or a handful of nuts at work instead of biscuits.
3. Cook at home a few more times a week and use less oil and salt.
4. Drink water through the day.
5. Add another change once the first feels easy.

i> If you have diabetes, kidney disease, high blood pressure or take regular medicines, ask your doctor or a dietitian before big diet changes.

## When to get professional advice

See a doctor if you have ongoing tiredness, unexplained weight loss or gain, changes in bowel habits, or a family history of heart disease or diabetes. A registered dietitian can help plan meals around health conditions, budget and culture. You can also [find a practitioner](/practitioners).

## Questions people ask

### Do men need a special diet?

Not usually. Men need the same balanced foods as everyone else, though often in different amounts depending on size and activity. Most men benefit from more vegetables, pulses and whole grains and less salt, sugar and alcohol.

### Can food help with erection problems?

A heart-healthy diet supports good blood flow, which matters for erections. But erection problems can be an early sign of heart disease or diabetes, so see a doctor. Read about [erectile dysfunction](/mens-health/erectile-dysfunction).

### Is a vegetarian diet enough for men?

Yes, a well-planned vegetarian diet with dal, pulses, dairy, nuts, seeds and whole grains can meet a man's needs.`,
    references: refs(R.whoDiet, R.nin, R.nhsEatTips, R.fdaBodybuilding),
    related: ["weight-management-for-men", "heart-health-for-men", "high-cholesterol-in-men"],
  },
  {
    slug: "weight-management-for-men",
    category: "mh-lifestyle",
    sort: 2,
    title: "Weight management for men",
    summary: "Why weight around the waist matters for men's heart, blood sugar, hormones and sexual health, and how steady changes in eating, activity, sleep and alcohol can help — without crash diets or pills.",
    seoTitle: "Weight Management for Men: Steady, Realistic Steps",
    seoDescription: "Why waist size matters for men and how steady changes in food, activity, sleep and alcohol support a healthier weight. General education only.",
    facts: `Common signs: growing waist, breathlessness on stairs, snoring, tiredness, tight clothes
See a doctor: before starting a big weight-loss plan, or for unexplained weight gain or loss
Key measure: waist size, as well as weight and BMI
Avoid: crash diets and unregulated weight-loss pills`,
    body: `Many men gain weight slowly through their 30s, 40s and 50s, often around the belly. This page explains why it matters and how to manage weight in a way you can keep up. It is general information, not a personal plan.

## Why it matters for men

Men tend to store extra fat inside the abdomen, around the organs. This "central" fat is closely linked to type 2 diabetes, high blood pressure, high cholesterol, heart disease, fatty liver and sleep apnoea. Extra weight can also lower testosterone levels and contribute to erection problems and reduced fertility.

The World Health Organization describes overweight and obesity as major risk factors for heart disease, diabetes and some cancers. Measuring your waist gives useful information that weight alone can miss. Learn how in [waist circumference](/lifestyle-guidance/weight-management/waist-circumference).

[evidence:strong] Losing even a modest amount of weight, when you are carrying extra, can improve blood pressure, blood sugar and cholesterol.

## What helps

- **Steady changes, not quick fixes.** Small changes you can keep for years work better than strict diets. See [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management).
- **Smaller portions of energy-dense foods.** Fewer fried snacks, sweets, sugary drinks and large servings of rice or roti at night; more vegetables, dal and salad.
- **Move more every day.** Walking, cycling, sport or gym work all help, and strength training helps keep muscle while losing fat. Start with [walking for health](/lifestyle-guidance/exercise/walking-for-health).
- **Cut back on alcohol.** Alcohol is high in energy and often comes with salty snacks.
- **Sleep well.** Short sleep is linked to hunger and weight gain.
- **Manage stress.** Stress can lead to comfort eating; find other ways to unwind.

## Common mistakes

- Crash diets, very-low-calorie plans or skipping meals, which usually lead to regain.
- Buying "fat burner" or slimming pills online. Some unregulated products have contained hidden medicines that can harm the heart.
- Focusing only on the scale. Waist size, fitness, energy and blood tests also show progress.
- Doing a lot of exercise for a week, then stopping.

!> Do not take weight-loss medicines that were not prescribed for you. Some prescription weight-loss medicines are available, but they are only suitable after a doctor's assessment and need monitoring.

## Getting started safely

1. Measure your waist and weight once, then check again monthly rather than daily.
2. Choose one eating change and one activity change for the next fortnight.
3. Keep a simple note of what you eat for a few days to spot patterns.
4. Involve your family: shared meals make change easier.
5. If you have joint pain, heart or lung problems, start gently and ask your doctor first.

## When to get professional advice

See a doctor if you have gained or lost weight without trying, if you snore loudly or stop breathing in sleep, if you feel very thirsty or pass urine often, or if you have erection problems. A doctor can check blood pressure, blood sugar, cholesterol and, when needed, hormones, and can discuss treatment options for obesity. A dietitian can help with a realistic eating plan. You can [find a practitioner](/practitioners).

## Questions people ask

### How fast should I lose weight?

Slow and steady is safer and more likely to last. Your doctor or dietitian can suggest a realistic target for you.

### Can losing weight help my sex life?

For many men, a healthier weight improves energy, fitness, mood and sometimes erections and testosterone levels. See [weight gain in men](/mens-health/weight-gain-in-men) and [low testosterone](/mens-health/low-testosterone).

### Is BMI accurate for muscular men?

BMI can overestimate fat in very muscular people. Waist size is a helpful extra check.`,
    references: refs(R.whoObesity, R.nhsWeight, R.nhsActivity),
    related: ["weight-gain-in-men", "healthy-eating-for-men", "exercise-and-fitness-for-men", "low-testosterone"],
  },
  {
    slug: "exercise-and-fitness-for-men",
    category: "mh-lifestyle",
    sort: 3,
    title: "Exercise and fitness for men",
    summary: "How regular activity protects men's heart, weight, mood, sleep and sexual health, what the adult guidelines recommend, and how to start or restart safely at any age and fitness level.",
    seoTitle: "Exercise and Fitness for Men: Guidelines and Getting Started",
    seoDescription: "What the adult activity guidelines recommend, how exercise supports men's heart, mood and sexual health, and how to start safely at any age.",
    facts: `Common signs: breathless on stairs, stiff joints, low energy, long hours sitting
See a doctor: before starting if you have heart, lung or joint problems, or chest pain on exertion
Aerobic activity: at least 150 minutes of moderate activity a week (or 75 minutes vigorous)
Strength: muscle-strengthening activities on at least 2 days a week`,
    body: `Regular physical activity is one of the best things a man can do for his health. It helps the heart, blood pressure, blood sugar, weight, mood, sleep and sexual health. You do not need a gym membership: walking, cycling, yoga, sport, household work and bodyweight exercises all count.

## Why it matters for men

Many men become less active as work and family responsibilities grow. The World Health Organization reports that a large share of adults worldwide do not meet the recommended amount of activity. Inactivity raises the risk of heart disease, stroke, type 2 diabetes, some cancers, depression and early death. Good blood flow, built through regular exercise, also supports healthy erections.

[evidence:strong] Regular physical activity lowers the risk of heart disease, type 2 diabetes and depression, and improves sleep and wellbeing.

## What helps

UK and WHO adult guidelines advise:

- **At least 150 minutes a week of moderate activity** (such as brisk walking or cycling, where you can talk but not sing) **or 75 minutes of vigorous activity** (such as running or fast sport), spread across the week.
- **Muscle-strengthening activities on at least 2 days a week**, working the major muscle groups — see [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- **Less sitting.** Break up long periods at a desk or in the car.
- **Balance and flexibility work**, especially as you get older — yoga and stretching help.

Some activity is better than none. Even short 10-minute walks add up.

## Common mistakes

- Going from nothing to intense workouts, which leads to injury and giving up.
- Skipping the warm-up and cool-down.
- Only lifting weights and doing no aerobic activity, or only doing cardio and no strength work.
- Training through sharp pain.
- Using supplements or "pre-workout" products with unknown ingredients. Some bodybuilding products have been found to contain hidden steroid-like substances. Read [muscle building](/mens-health/muscle-building) for safety advice.

## Getting started safely

1. If you have been inactive, begin with 10–15 minutes of walking most days — see [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise).
2. Build up slowly, adding a few minutes each week.
3. Add two short strength sessions a week using bodyweight exercises such as squats against a chair, wall push-ups and step-ups.
4. Choose activities you enjoy and can fit into your day, such as walking after dinner or playing a sport with friends.
5. Drink water and avoid exercising hard in peak heat.

E> Stop exercising and call 112 in India, 000 in Australia, or your local emergency number if you have chest pain, pressure or tightness, severe breathlessness, fainting, or pain spreading to your arm, jaw or back.

[[find-help]]

## When to get professional advice

Talk to a doctor before starting more vigorous exercise if you have heart disease, high blood pressure, diabetes, chest pain on exertion, dizziness, or have been inactive for a long time and are older. A physiotherapist can help with injuries or joint pain, and a doctor can review any new symptoms. You can [find a practitioner](/practitioners).

## Questions people ask

### Am I too old to start?

No. Activity helps at every age. Start gently and choose activities suited to your fitness and joints. See [healthy ageing for men](/mens-health/healthy-ageing-for-men).

### Does exercise raise testosterone?

Regular activity and a healthy weight support healthy hormone levels, but exercise is not a treatment for diagnosed low testosterone. See a doctor if you have symptoms.

### Can too much exercise be harmful?

Very heavy training without enough rest, food or sleep can cause injury, tiredness and low mood. Balance hard sessions with rest days.`,
    references: refs(R.whoActivity, R.nhsActivity, R.fdaBodybuilding),
    related: ["muscle-building", "weight-management-for-men", "heart-health-for-men"],
  },
  {
    slug: "muscle-building",
    category: "mh-lifestyle",
    sort: 4,
    title: "Building muscle safely",
    summary: "How men can build strength and muscle through training, food, rest and patience, and why anabolic steroids, SARMs and unregulated supplements carry serious risks to fertility, the heart and the liver.",
    seoTitle: "Building Muscle Safely: Training, Food and Steroid Risks",
    seoDescription: "Build muscle with training, protein-rich meals and rest. Learn why steroids, SARMs and unregulated supplements can harm fertility and the heart.",
    facts: `Common signs: wanting more strength, losing muscle with age, pressure to look a certain way
See a doctor: before using any hormone or supplement, or if you have used steroids and have side effects
Strength training: at least 2 days a week, working all major muscle groups
Avoid: anabolic steroids, SARMs and unregulated supplements`,
    body: `Strong muscles help you move well, protect your joints, support healthy blood sugar and keep you independent as you age. Muscle is built slowly, through regular training, enough food and good rest. There are no safe short cuts.

## Why it matters for men

Men naturally lose muscle as they get older, especially if they are inactive. Strength training slows this loss. At the same time, social media and gym culture can put pressure on men — especially young men — to look very muscular quickly. This pressure leads some to try anabolic steroids, SARMs or products bought online, which can cause lasting harm.

[evidence:strong] Progressive resistance training, done regularly, increases muscle strength and size in men of all ages.

## What helps

- **Train regularly.** Work all major muscle groups (legs, hips, back, abdomen, chest, shoulders, arms) on at least 2 days a week. Learn the basics in [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- **Progress gradually.** Slowly add weight, repetitions or sets as exercises become easier.
- **Use good technique.** Learn form from a qualified trainer or physiotherapist before lifting heavy.
- **Eat enough protein through food.** Spread dal, pulses, paneer, curd, milk, eggs, fish, chicken, soy, nuts and seeds across your meals, along with enough total food for your activity.
- **Rest and sleep.** Muscles grow during recovery. Allow rest days and aim for good-quality sleep.
- **Be patient.** Visible changes take months, not weeks.

## Common mistakes

- Training the same muscles hard every day with no recovery.
- Relying on expensive powders while the rest of the diet is poor.
- Comparing yourself with edited or steroid-assisted images online.
- Using anabolic steroids, SARMs or "pro-hormones".

E> **Anabolic steroids** used without a prescription can cause reduced sperm count, infertility, shrunken testicles, erection problems and breast development in men. They can also cause high blood pressure, high cholesterol, heart attack, stroke, liver damage, mood changes and aggression. Stopping suddenly can cause withdrawal symptoms such as depression, anxiety, extreme tiredness, poor sleep and low sex drive, so get medical help to stop safely.

!> **SARMs** (selective androgen receptor modulators) are not approved medicines. The US FDA warns they are linked to increased risk of heart attack or stroke, liver injury, infertility, sexual problems and mental health effects. Bodybuilding supplements sold online have also been found to contain hidden steroids or steroid-like substances. Products may not contain what the label says.

## Getting started safely

1. Start with bodyweight exercises (squats, lunges, push-ups, planks) two or three times a week.
2. Get guidance on technique before using heavy weights.
3. Warm up, and stop if you feel sharp pain.
4. Base your meals on whole foods; ask a dietitian before using supplements.
5. If you have heart, blood pressure or joint problems, check with your doctor first.

## When to get professional advice

See a doctor if you are thinking about using steroids, SARMs or testosterone, or if you have used them. A doctor will not judge you and can check your heart, liver, hormones and fertility, and help you stop safely. Also seek help if worries about your body size or shape are taking over your life. Call 112 in India, 000 in Australia, or your local emergency number for chest pain, severe breathlessness or signs of stroke.

[[find-help]]

## Questions people ask

### Are steroids safe if I use them "properly"?

Anabolic steroids are safe only when prescribed by a doctor for a medical condition and monitored. Using them to build muscle carries real risks, including infertility and heart problems.

### Do I need protein powder?

Most men can get enough protein from regular meals. Powders are optional; choose products tested by an independent body and avoid ones promising hormone effects.

### I used steroids and now want children. What should I do?

See a doctor, who can help you stop safely and arrange tests. Some effects may improve after stopping, but specialist fertility advice is often needed. See [male infertility](/mens-health/male-infertility).`,
    references: refs(R.nhsSteroids, R.hdSteroids, R.fdaSarms, R.fdaBodybuilding, R.nhsActivity),
    related: ["exercise-and-fitness-for-men", "male-infertility", "low-testosterone", "heart-health-for-men"],
  },
  {
    slug: "sleep-improvement-for-men",
    category: "mh-lifestyle",
    sort: 5,
    title: "Better sleep for men",
    summary: "Why good sleep matters for men's energy, mood, weight, heart and sexual health, everyday habits that improve sleep, and when snoring or daytime sleepiness could point to sleep apnoea.",
    seoTitle: "Better Sleep for Men: Habits and When to Get Help",
    seoDescription: "How sleep affects men's energy, mood, weight, heart and sexual health, simple habits for better sleep, and signs of sleep apnoea to check.",
    facts: `Common signs: trouble falling asleep, waking often, loud snoring, feeling tired during the day
See a doctor: for loud snoring with pauses in breathing, or poor sleep lasting more than a few weeks
Most adults: about 7 to 9 hours of sleep a night
Also check: shift work, alcohol, caffeine and late-night screens`,
    body: `Sleep is when the body repairs itself, balances hormones and stores memories. Many men put sleep last behind work, screens and family duties. Over time, poor sleep affects health in ways that are easy to miss.

## Why it matters for men

Most adults need about 7 to 9 hours of sleep a night. Regular short or poor-quality sleep is linked to weight gain, type 2 diabetes, high blood pressure, stroke, low mood, poor concentration and accidents. Poor sleep can also leave you with less energy and interest in sex.

A common problem in men is **obstructive sleep apnoea**, where the airway narrows or closes during sleep. Signs include loud snoring, gasping or choking noises, breathing that stops and starts, and feeling very tired during the day. Being overweight, smoking and drinking alcohol can make it worse, and if it is not treated it can lead to high blood pressure, stroke, type 2 diabetes, heart disease and depression.

[evidence:moderate] Consistent sleep habits (regular times, a dark, quiet bedroom, and less caffeine, alcohol and late screen use) can improve sleep quality for many adults.

## What helps

- **Keep regular times.** Go to bed and get up at about the same time every day, including weekends.
- **Wind down.** Spend 30–60 minutes before bed away from work and bright screens. See [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- **Make the bedroom work for sleep.** Cool, dark and quiet; keep laptops and work out of the room.
- **Watch caffeine and alcohol.** Avoid tea, coffee and energy drinks in the afternoon and evening. Alcohol may make you sleepy but disturbs sleep later in the night.
- **Move during the day.** Regular activity helps sleep, but avoid hard exercise close to bedtime.
- **Manage stress.** Writing down worries or a few minutes of slow breathing can help. See [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

## Common mistakes

- Using alcohol or sleeping pills from a friend to fall asleep.
- Lying in bed awake for hours. If you cannot sleep, get up and do something calm until you feel sleepy.
- Long naps late in the afternoon.
- Ignoring loud snoring because "everyone snores".
- Scrolling on the phone in bed.

## Getting started safely

1. Choose a fixed wake-up time and keep it for two weeks.
2. Stop caffeine after lunch.
3. Put the phone outside the bedroom or on the other side of the room.
4. Get some daylight in the morning.
5. If you do shift work, keep your sleep time as regular as possible and use blackout curtains.

!> Do not drive or operate machinery if you feel very sleepy. Drowsy driving causes serious accidents.

## When to get professional advice

See a doctor if you snore loudly and someone has noticed you stop breathing or gasp in your sleep, if you feel very tired during the day despite enough time in bed, or if poor sleep has lasted more than a few weeks. Sleep problems can also be linked to depression, anxiety, pain or prostate problems that make you get up to pass urine. See [poor sleep in men](/mens-health/poor-sleep-in-men).

If low mood is affecting your sleep: if you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Questions people ask

### Can poor sleep affect my sex life?

Yes. Tiredness and low mood from poor sleep can reduce sex drive and energy. Improving sleep often helps overall wellbeing.

### Is waking at night to pass urine normal?

Waking once can be normal, especially as you get older. Waking often may be linked to drinking late, diabetes or prostate changes. See [frequent urination](/mens-health/frequent-urination).

### Should I take sleeping tablets?

Only if a doctor prescribes them, usually for a short time. They do not fix the cause of poor sleep.`,
    references: refs(R.hdSleep, R.nhsApnoea),
    related: ["poor-sleep-in-men", "fatigue-and-weakness", "stress-management-for-men", "frequent-urination"],
  },
  {
    slug: "healthy-ageing-for-men",
    category: "mh-lifestyle",
    sort: 6,
    title: "Healthy ageing for men",
    summary: "How men can stay strong, independent and connected as they get older: staying active, eating well, regular health checks, looking after the prostate, heart, mind and sexual health, and avoiding tobacco.",
    seoTitle: "Healthy Ageing for Men: Staying Strong and Well",
    seoDescription: "Practical ways men can stay active, independent and well with age: activity, food, check-ups, prostate, heart, mind and sexual health.",
    facts: `Common signs: losing strength, slower recovery, waking at night to pass urine, changes in erections, feeling isolated
See a doctor: for regular check-ups, and for new urinary, sexual, memory or mood changes
Keep active: aerobic, strength and balance activities each week
Avoid: tobacco; keep alcohol low`,
    body: `Getting older is a normal part of life, and many changes can be slowed or managed. The habits you keep in your 40s, 50s and beyond make a big difference to how well you live in later years.

## Why it matters for men

The World Health Organization notes that healthy behaviours across life — eating a balanced diet, regular physical activity and not using tobacco — all help reduce the risk of chronic disease and support physical and mental capacity in older age. Men often visit doctors less than women and may ignore early warning signs. Common health issues for older men include heart disease, high blood pressure, type 2 diabetes, prostate enlargement, loss of muscle, falls, hearing loss, low mood and loneliness.

[evidence:strong] Regular physical activity, a balanced diet and not using tobacco support healthy ageing and lower the risk of chronic disease.

## What helps

- **Keep moving.** Aim for regular aerobic activity, strength exercises on at least 2 days a week, and balance work to reduce falls. See [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- **Eat well.** Enough protein to protect muscle, plenty of vegetables, pulses and whole grains, and less salt. See [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating).
- **Have regular check-ups.** Blood pressure, blood sugar, cholesterol, weight, eyes, hearing and teeth. Ask your doctor which screening tests suit your age and family history.
- **Look after your prostate and bladder.** Mention any change in passing urine. See [enlarged prostate](/mens-health/enlarged-prostate).
- **Stay connected.** Friends, family, community and purpose protect mental health.
- **Keep your mind active.** Learning new skills, reading, puzzles and social activity all help.
- **Review medicines.** Ask your doctor or pharmacist to check all your medicines and supplements regularly.

## Common mistakes

- Thinking tiredness, low mood, erection changes or urinary problems are "just age" and not worth mentioning.
- Buying "anti-ageing", testosterone or "vitality" products online. Testosterone should only be used if a doctor confirms low levels with blood tests and supervises treatment.
- Stopping activity after retirement.
- Becoming isolated after losing a partner or leaving work.

## Getting started safely

1. Book a general health check if you have not had one in the past year or two.
2. Add a daily walk and two short strength sessions a week.
3. Make your home safer: good lighting, handrails and no loose rugs.
4. Plan regular time with friends or a community group.
5. Read more in [men's health and lifestyle](/lifestyle-guidance/age-based-guidance/mens-health-and-lifestyle).

E> Call 112 in India, 000 in Australia, or your local emergency number for chest pain, sudden weakness or numbness of the face or limbs, or sudden confusion or trouble speaking. If you cannot pass urine at all, get urgent same-day medical care.

[[find-help]]

## When to get professional advice

See a doctor for new or changing urinary symptoms, blood in your urine, erection problems, memory changes, falls, ongoing low mood or tiredness, or unexplained weight loss. Visible blood in urine is not an emergency but should be checked promptly. Changes in erections can be an early sign of heart disease or diabetes. A doctor can talk about these privately. You can [find a practitioner](/practitioners).

## Questions people ask

### Is "male menopause" real?

Testosterone falls slowly with age, but most men do not have a sudden "menopause". Some men have low testosterone with symptoms, which a doctor can check with blood tests. See [andropause](/mens-health/andropause).

### Is it normal for sex to change with age?

Yes, some change is common, but problems are not something you must accept. Many causes can be treated. See [age-related hormonal changes](/mens-health/age-related-hormonal-changes).

### When should I talk about prostate checks?

Talk to your doctor about prostate checks in middle age, or earlier if you have symptoms or a family history.`,
    references: refs(R.whoAgeing, R.whoActivity, R.nhsActivity),
    related: ["age-related-hormonal-changes", "enlarged-prostate", "heart-health-for-men", "andropause"],
  },
  {
    slug: "sexual-wellness-education",
    category: "mh-lifestyle",
    sort: 7,
    title: "Sexual wellness: consent, safer sex and healthy expectations",
    summary: "Respectful, practical information on consent, safer sex, STI testing, talking with a partner, and why pornography is not a realistic guide to sex — so sexual health can be safe, healthy and mutual.",
    seoTitle: "Sexual Wellness for Men: Consent, Safer Sex and STI Testing",
    seoDescription: "Consent, condoms and safer sex, regular STI testing, talking openly with partners, and why pornography is not a realistic guide to sex.",
    facts: `Common signs: worry about sex, unsure about STI risk, pressure from pornography or peers, difficulty talking with a partner
See a doctor: for STI testing, any genital sore, discharge or pain, or ongoing sexual worries
Consent: must be freely given, can be withdrawn at any time
Condoms: reduce the risk of most STIs and unplanned pregnancy when used correctly`,
    body: `Sexual wellness means having sexual experiences that are safe, respectful and free from pressure, and looking after your sexual health. It is a normal part of health, and it is fine to have questions. This page is general education and is written respectfully, without explicit detail.

## Why it matters for men

Many men learn about sex from friends or online content rather than reliable sources. This can lead to unrealistic expectations, anxiety about performance, unsafe sex and misunderstanding of consent. Sexually transmitted infections (STIs) are common worldwide and often cause no symptoms, so a person can pass one on without knowing.

[evidence:strong] Using condoms correctly and consistently greatly reduces the risk of most STIs and unplanned pregnancy.

## What helps

**Consent comes first.**
- Every sexual activity needs the free, clear agreement of everyone involved, every time.
- Consent can be withdrawn at any moment. If someone says no, hesitates, is silent, or seems unsure, stop.
- A person who is asleep, very drunk, affected by drugs, or under the legal age of consent cannot consent.
- Both partners should feel respected and never pressured.

**Safer sex.**
- Use condoms for vaginal, anal and oral sex, and learn to fit them correctly.
- Talk about STI testing and contraception before sex with a new partner.
- Fewer sexual partners lowers STI risk.

**Regular STI testing.**
- Get tested before a new relationship, after condomless sex, if a partner has symptoms, or if you notice any sore, discharge, itching or pain. Many STIs have no symptoms, so testing is the only way to know.
- STIs need medical treatment, often antibiotics or antivirals prescribed by a doctor. Natural products cannot treat them. Partners may need testing too.
- Government STI clinics (called "Suraksha" clinics in India) and sexual health clinics in Australia and the UK offer confidential care.

**Open communication.**
- Talk with your partner about what you both want, boundaries, protection and any worries.
- It is normal for desire and performance to vary. Discussing it calmly reduces pressure.

## Common mistakes

- **Treating pornography as a guide.** Pornography is made for entertainment. Health services note that it can give false and unrealistic expectations of sex, bodies and how partners behave, and it rarely shows consent, communication or safer sex.
- Assuming a partner "doesn't have anything" because they look healthy.
- Thinking the withdrawal method protects against STIs. It does not.
- Using online "performance" products. Many have been found to contain hidden prescription medicines that can be dangerous, especially with heart medicines.

## Getting started safely

1. Keep condoms available and check the expiry date.
2. Have an honest conversation about testing and protection with any new partner.
3. Book a confidential STI check if you have had condomless sex.
4. Learn about common concerns such as [erectile dysfunction](/mens-health/erectile-dysfunction) and [performance anxiety](/mens-health/performance-anxiety) from reliable sources.

!> If you have had sex without a condom or a condom broke, see a doctor or sexual health clinic as soon as possible. If there is a risk of HIV, a medicine called PEP (post-exposure prophylaxis) can lower the chance of infection, but it must be started within 72 hours and is prescribed by a doctor or clinic.

## When to get professional advice

See a doctor or sexual health clinic if you have a sore, blister, lump, rash, discharge, burning when passing urine, or pain in the genitals or testicles. Sudden severe testicular pain is an emergency: call 112 in India, 000 in Australia, or your local emergency number. Also seek help for ongoing worries about sex, erections or ejaculation. See [sexually transmitted infections](/mens-health/sexually-transmitted-infections) and [sexual wellbeing](/mens-health/sexual-wellbeing).

If you have experienced sexual violence, or are worried about your own behaviour, confidential support is available.

[[find-help]]

## Questions people ask

### How often should I have an STI test?

It depends on your situation. Many clinics suggest testing with each new partner or regularly if you have more than one partner. A clinic can advise you privately.

### Is it normal to feel nervous about sex?

Yes. Nerves are common, especially with a new partner. Talking openly usually helps.`,
    references: refs(R.hdSafeSex, R.nhsSti, R.whoSti, R.phwPorn, R.fdaTainted),
    related: ["sexual-wellbeing", "sexually-transmitted-infections", "performance-anxiety", "relationship-wellbeing"],
  },
  {
    slug: "relationship-wellbeing",
    category: "mh-lifestyle",
    sort: 8,
    title: "Relationship wellbeing for men",
    summary: "How respect, trust and open communication keep relationships healthy, how couples counselling can help, how stress and health problems affect relationships, and where to find help if there is abuse or violence.",
    seoTitle: "Relationship Wellbeing for Men: Communication and Support",
    seoDescription: "Respect, trust and open communication in relationships, how couples counselling helps, and where to get help for family or domestic violence.",
    facts: `Common signs: frequent arguments, feeling distant, avoiding difficult talks, stress affecting home life
See a doctor: if relationship stress is affecting your sleep, mood, drinking or sexual health
Healthy signs: respect, trust, kindness and open communication
Abuse: never acceptable; confidential help is available`,
    body: `Close relationships — with a partner, family and friends — are one of the strongest supports for health and happiness. All relationships have ups and downs. This page looks at what helps them stay healthy, and where to turn when things are difficult.

## Why it matters for men

Many men are taught to keep feelings to themselves. This can make it harder to talk through problems, ask for help, or notice when stress is spilling over into home life. Work pressure, money worries, health problems, sexual difficulties, alcohol and becoming a parent can all strain a relationship. In turn, an unhappy relationship can affect sleep, mood and physical health.

Respect, trust, kindness and open communication are signs of a healthy relationship.

[evidence:moderate] Good communication skills, such as listening carefully and talking about feelings calmly, can be learned and help couples manage conflict.

## What helps

- **Listen to understand.** Give your full attention, let your partner finish, and check you have understood before replying.
- **Use "I" statements.** "I feel worried when…" is easier to hear than "You always…".
- **Pick the right time.** Difficult talks go better when you are both calm, not tired, hungry or after drinking.
- **Make time together.** Regular time without screens or chores helps you stay close.
- **Share the load.** Fair sharing of housework, childcare and family duties reduces resentment.
- **Talk about sex and health openly.** Changes in desire or erections are common and often linked to stress or health. Talking about them reduces pressure. See [sexual wellbeing](/mens-health/sexual-wellbeing).
- **Look after yourself.** Managing stress, sleep and alcohol helps you show up well for others. See [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

**Couples counselling** offers a safe, neutral space to talk with a trained counsellor. It can help with communication, conflict, trust, intimacy, parenting and big life changes. Going to counselling is a sign of commitment, not failure. Some counsellors also see one partner alone.

## Common mistakes

- Avoiding hard conversations until problems build up.
- Shouting, sulking or "the silent treatment" instead of talking.
- Using alcohol to cope with stress or conflict.
- Waiting until a crisis before seeking help.

## Getting started safely

1. Choose one small habit, such as a 15-minute check-in each evening.
2. When upset, take a short break and come back to talk when calm.
3. Ask your doctor about local counselling or relationship services.
4. Stay connected with friends as well as your partner.

E> **Family and domestic violence is never acceptable.** Abuse can be physical, sexual, emotional, financial or controlling behaviour, and can happen to anyone, including men. If anyone is in immediate danger, call 112 in India, 000 in Australia, or your local emergency number. In Australia, 1800RESPECT (1800 737 732) offers confidential support. If you are worried about your own anger or behaviour, help is available to change it — speak to a doctor or counsellor.

[[find-help]]

## When to get professional advice

Seek help if arguments are frequent or frightening, if you feel unsafe or controlled, if relationship stress is affecting your mood, sleep, drinking or work, or if sexual problems are causing distress. A doctor can check for health causes and refer you to counselling. If you feel very low: if you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14). See [depression in men](/mens-health/depression-in-men).

## Questions people ask

### Does couples counselling mean the relationship is failing?

No. Many couples use counselling to strengthen a relationship, improve communication or get through a hard time.

### What if my partner will not go to counselling?

You can still see a counsellor on your own. Changes in how one person communicates can help the whole relationship.

### Can men experience domestic abuse?

Yes. Abuse can happen to anyone, and men experiencing it deserve support. Confidential help is available.`,
    references: refs(R.hdRelationships, R.bhcCommunication, R.nhsDv, R.respect),
    related: ["sexual-wellness-education", "stress-management-for-men", "depression-in-men", "sexual-wellbeing"],
  },
  {
    slug: "smoking-and-substance-use-support",
    category: "mh-lifestyle",
    sort: 9,
    title: "Quitting tobacco and getting support for alcohol and drug use",
    summary: "How smoking, chewing tobacco, alcohol and other drugs affect men's heart, lungs, fertility, erections and mental health, and where to find free, confidential support to cut down or quit.",
    seoTitle: "Quitting Tobacco and Substance Use Support for Men",
    seoDescription: "How tobacco, alcohol and drugs affect men's heart, fertility, erections and mood, and where to find free, confidential help to quit or cut down.",
    facts: `Common signs: cravings, needing more to get the same effect, failed attempts to cut down, use affecting work or family
See a doctor: for help to quit, or for withdrawal symptoms, low mood or health worries
India tobacco quitline: 1800-11-2356 (toll-free)
Australia: Quitline 13 78 48; National Alcohol and Other Drug Hotline 1800 250 015`,
    body: `Quitting tobacco and cutting down on alcohol or drugs are among the best things a man can do for his health. It is never too late to stop, and many people need several attempts. Asking for help is a strength, and support is free and confidential.

## Why it matters for men

The World Health Organization reports that tobacco harms nearly every organ in the body, causing cancer, heart disease, stroke, lung disease, reduced fertility and early death. This includes smoked tobacco (cigarettes, bidis) and smokeless tobacco such as gutka, khaini and paan with tobacco, which are widely used in India and are linked to mouth cancer. Smoking damages blood vessels, which is a common cause of erection problems.

Alcohol is linked to liver disease, heart problems, several cancers, injuries, violence and depression, and heavy drinking can affect erections, testosterone and sperm. Other drugs carry risks to mental and physical health and the law.

[evidence:strong] The World Health Organization reports that counselling and medication can more than double a tobacco user's chance of quitting successfully.

## What helps

- **Set a quit date** and tell friends and family so they can support you.
- **Call a quitline.** In India, the National Tobacco Quit Line offers free counselling on 1800-11-2356. In Australia, call Quitline on 13 78 48. In the UK, local NHS Stop Smoking Services can help.
- **Talk to a doctor or pharmacist** about stop-smoking medicines, including nicotine replacement. They can check what is safe for you.
- **Know your triggers** — tea breaks, stress, alcohol, after meals — and plan something else to do.
- **For alcohol and drugs,** talk to a doctor or call a helpline. In Australia, the National Alcohol and Other Drug Hotline is 1800 250 015.
- Read more in [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco) and [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Common mistakes

- Switching to smokeless tobacco, bidis or "light" cigarettes — these are not safe alternatives.
- Trying to quit alone without support after several failed attempts.
- Stopping heavy alcohol use suddenly without medical advice.
- Treating a slip as failure. Most people who quit had slips along the way.
- Buying online "quit" or "detox" products with unproven claims.

!> If you drink heavily every day, do not stop suddenly on your own. Alcohol withdrawal can be dangerous and may need medical supervision. Speak to a doctor first.

## Getting started safely

1. Write down your reasons for quitting or cutting down.
2. Choose a date within the next two weeks.
3. Remove tobacco, lighters and alcohol from home.
4. Call a quitline or book a doctor's appointment.
5. Replace the habit with something active, such as a short walk. See [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

E> Call 112 in India, 000 in Australia, or your local emergency number for chest pain, severe breathlessness, seizures, confusion, or if someone is very drowsy or cannot be woken after drinking or using drugs.

[[find-help]]

## When to get professional advice

See a doctor if you want help to quit, if cravings or withdrawal are hard to manage, if you notice a mouth ulcer or white or red patch that does not heal, a cough that does not go away, or if alcohol or drugs are affecting your health, work or relationships. Substance use and low mood often go together. If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

## Questions people ask

### Will quitting help my erections and fertility?

Stopping smoking improves blood vessel health and can help over time. See [erectile dysfunction](/mens-health/erectile-dysfunction) and [male infertility](/mens-health/male-infertility).

### Are e-cigarettes a safe way to quit?

They are not risk-free. Talk to a doctor or quitline about the options that suit you, as rules on vapes differ between countries.

### How long do cravings last?

Cravings usually become weaker and less frequent the longer you stay quit. A quitline or doctor can help you manage them.`,
    references: refs(R.whoTobacco, R.whoAlcohol, R.ntcp, R.auQuit, R.auAod),
    related: ["heart-health-for-men", "erectile-dysfunction", "depression-in-men", "male-infertility"],
  },
];
