// Lifestyle Guidance – English seed content: age-based guidance (children, teenagers, adults, women, men, seniors).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, LifestyleCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, personalised diet or guaranteed results. Awaiting qualified review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoActivity: "Physical activity – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  whoDiet: "Healthy diet – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  whoGrowth: "Child growth standards – World Health Organization, accessed 2026. https://www.who.int/tools/child-growth-standards",
  whoAnaemia: "Anaemia – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/anaemia",
  whoTobacco: "Tobacco – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/tobacco",
  whoCvd: "Cardiovascular diseases (CVDs) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
  whoAdolMh: "Mental health of adolescents – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health",
  whoAgeing: "Ageing and health – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/ageing-and-health",
  whoFalls: "Falls – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/falls",
  whoMedSafety: "Medication Without Harm – World Health Organization, accessed 2026. https://www.who.int/initiatives/medication-without-harm",
  nin: "Dietary Guidelines for Indians 2024 – ICMR-National Institute of Nutrition, 2024. https://www.nin.res.in/dietaryguidelines/",
  au5to17: "Recommendations for children and young people (5 to 17 years) – Australian Government Department of Health, accessed 2026. https://www.health.gov.au/topics/physical-activity-and-exercise/physical-activity-and-exercise-guidelines-for-all-australians/recommendations-for-children-and-young-people-5-to-17-years",
  efhKids: "Healthy eating for infants, children and teenagers – Eat for Health (NHMRC, Australia), accessed 2026. https://www.eatforhealth.gov.au/eating-well/healthy-eating-throughout-all-life/healthy-eating-infants-children-and-teenagers",
  nhsChildWeight: "Children's weight – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/healthy-weight/childrens-weight/",
  nhsEatingDisorders: "Eating disorders – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/eating-disorders/overview/",
  nhsPregnancyDiet: "Have a healthy diet in pregnancy – NHS (UK), accessed 2026. https://www.nhs.uk/pregnancy/keeping-well/have-a-healthy-diet/",
  nhsPnd: "Postnatal depression – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/conditions/postnatal-depression/",
  nhsMenopause: "Menopause and perimenopause – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/menopause-and-perimenopause/",
  nhsOsteoporosis: "Osteoporosis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/osteoporosis/",
  nhsFalls: "Falls – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/falls/",
  hdPelvicFloor: "Pelvic floor exercises – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/female-health/pelvic-floor-exercises",
  hdMale: "Male health – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health",
  hdHelplines: "Mental health helplines – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/mental-health/mental-health-helplines",
  teleManas: "Tele MANAS – National Tele Mental Health Programme, Ministry of Health and Family Welfare, Government of India, accessed 2026. https://telemanas.mohfw.gov.in/home",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Lifestyle Guidance – age-based guidance. General education only; awaiting qualified review. */
export const LIFESTYLE_AGE: SeedArticle<LifestyleCategorySlug>[] = [
  {
    slug: "lifestyle-for-children",
    category: "ls-age-groups",
    sort: 1,
    title: "Healthy lifestyle for children",
    summary: "Simple, family-friendly habits that support a child's growth and development: everyday food, active play, sleep routines, hygiene, screen time and healthy school lunches.",
    seoTitle: "Healthy Lifestyle for Children: A Guide for Families",
    seoDescription: "Everyday food, active play, sleep, hygiene, screen time and school lunch ideas that support healthy growth in children aged 5 to 12.",
    facts: `Active play (5–17 years): at least 60 minutes a day of moderate to vigorous activity (Australian guidelines)
Recreational screen time (5–17 years): no more than 2 hours a day (Australian guidelines)
Growth: checked by a doctor or health worker using growth charts
Weight-loss diets: not for children unless a doctor advises and supervises`,
    body: `Childhood is when lifelong habits begin. Children copy what they see, so the most powerful thing a family can do is eat, move and rest well together. This page is general guidance for families of school-age children.

!> Children are still growing. Never put a child on an adult weight-loss diet, skip their meals or count their calories. If you are worried about your child's growth or weight, talk to their doctor.

## Healthy food habits

Children need a variety of foods from every food group to grow, learn and play.

- **Whole grains** – roti, brown rice, millet (bajra, jowar, ragi), oats, wholegrain bread.
- **Pulses and protein** – dal, rajma, chole, paneer, eggs, tofu, fish or chicken if your family eats them.
- **Vegetables and fruit** – a sabzi at each main meal, seasonal fruit for snacks.
- **Milk, curd and yoghurt** – or calcium-fortified alternatives.
- **Water** – the best everyday drink. Keep sugary drinks, packaged juices and fried snacks for occasional treats.

Eat together when you can, offer regular meals and snacks, and let children decide how much to eat from what you offer. New foods may need to be offered many times before a child accepts them.

## Growth and development

Every child grows at their own pace. Doctors and health workers check growth over time using growth charts, such as the WHO child growth standards. A single measurement says little on its own; the pattern over time matters more.

## Physical activity

[evidence:strong] Australian guidelines recommend that children and young people aged 5 to 17 do at least 60 minutes of moderate to vigorous activity each day, including vigorous activities and activities that strengthen muscle and bone on at least 3 days a week.

It does not need to be all at once. Running games, kho-kho, cricket, cycling, dancing, skipping, swimming and walking to school all count.

## Sleep routines

Children need more sleep than adults. A regular bedtime, a calm wind-down (bath, story, prayer or quiet talk), and no screens in the bedroom help. See [how much sleep by age](/lifestyle-guidance/sleep/how-much-sleep-by-age).

## Personal hygiene

Teach children to [wash their hands](/lifestyle-guidance/healthy-habits/handwashing) with soap before eating and after using the toilet, to [brush their teeth](/lifestyle-guidance/healthy-habits/oral-hygiene) twice a day, and to bathe regularly.

## Screen time

Australian guidelines suggest no more than 2 hours a day of recreational screen time for children and young people. Schoolwork is separate. Keep meals and bedtime screen-free, and choose shows and games together.

## Healthy school lunches

- roti roll with paneer bhurji or egg and salad
- vegetable pulao or poha with curd
- besan chilla or moong dal chilla
- wholegrain sandwich with chutney, cucumber and cheese
- a piece of fruit and a bottle of water

Pack food safely, and keep it cool in hot weather. More ideas: [healthy lunch ideas](/lifestyle-guidance/meal-planning/healthy-lunch-ideas).

## When to get professional advice

See your child's doctor if you notice:

- slow growth, weight loss, or weight changing quickly
- very picky eating that limits what they can eat, or eating that worries you
- tiredness, frequent illness or poor concentration
- snoring, trouble sleeping or daytime sleepiness
- worries about development, mood or behaviour

Never use food as a reward or punishment, and avoid comments about a child's body size. A doctor, paediatric dietitian or school nurse can help.

## Questions people ask

### My child is a fussy eater. Should I worry?

Fussy eating is common and often passes. Keep offering a variety of foods without pressure. If it affects growth or energy, see a doctor.

### Should I put my overweight child on a diet?

No. Focus on family habits: regular meals, more activity, less sugary food and drinks, and good sleep. A doctor can check growth and guide you.

### Are packaged "kids' foods" healthy?

Many are high in sugar or salt. Read the label and choose home-made where you can. See [reading nutrition labels](/lifestyle-guidance/nutrition/reading-nutrition-labels).`,
    references: refs(R.au5to17, R.efhKids, R.whoGrowth, R.nhsChildWeight, R.nin),
    related: ["family-meal-planning", "how-much-sleep-by-age", "healthy-screen-habits", "lifestyle-for-teenagers"],
  },
  {
    slug: "lifestyle-for-teenagers",
    category: "ls-age-groups",
    sort: 2,
    title: "Healthy lifestyle for teenagers",
    summary: "Food, movement, sleep, mental wellbeing, body image and digital habits during the teenage years, plus why tobacco, vaping and alcohol are best avoided and where to get help.",
    seoTitle: "Healthy Lifestyle for Teenagers: Food, Sleep and Mood",
    seoDescription: "Nutrition for growth, activity, sleep, mental wellbeing, body image, screens and avoiding tobacco, vaping and alcohol – a practical guide for teens.",
    facts: `Activity (5–17 years): at least 60 minutes a day (Australian guidelines)
Sleep (14–17 years): 8 to 10 hours a night (Australian guidelines)
Dieting: not recommended for growing teenagers
Help in India: Tele MANAS 14416 · Australia: Lifeline 13 11 14`,
    body: `The teenage years bring fast growth, big emotions, more independence and new pressures. The habits you build now can stay with you for life. This page is for teenagers and the adults who support them.

## Food for a growing body

Your body is still growing, so it needs regular meals with enough energy, protein, calcium and iron.

- Eat breakfast, lunch and dinner, with healthy snacks in between.
- Include dal, pulses, paneer, eggs, curd, nuts and seeds, whole grains and plenty of vegetables and fruit.
- Iron is especially important once periods start: green leafy vegetables, pulses, roasted chana, eggs and meat, plus a source of vitamin C such as amla, lemon or guava.
- Choose water over energy drinks and soft drinks.

!> Dieting, skipping meals and "detox" plans are not right for growing teenagers. They can slow growth, harm your mood and concentration, and can lead to eating problems. If you are worried about your weight, talk to a doctor rather than following social media advice.

## Staying active

[evidence:strong] Australian guidelines recommend that young people aged 5 to 17 do at least 60 minutes of moderate to vigorous activity every day, with vigorous and muscle- and bone-strengthening activity on at least 3 days a week.

Sport, dance, cycling, gym sessions with good supervision, yoga, brisk walking with friends – find something you enjoy.

## Sleep

Australian guidelines suggest 8 to 10 hours of sleep a night for 14 to 17 year olds. Late-night phone use is one of the biggest sleep thieves. Try to keep a regular wake-up time, even on weekends. See [caffeine, screens and sleep](/lifestyle-guidance/sleep/caffeine-screens-and-sleep).

## Mental wellbeing and body image

Feeling stressed by exams, friendships or family is common. Talking to someone you trust, staying active, sleeping well and spending time offline all help.

Your body is changing, and bodies come in many healthy shapes and sizes. Social media images are often edited. Focus on what your body can do, not how it looks.

### Warning signs of an eating disorder

Get help early if you or a friend:

- worry a lot about weight or body shape
- eat very little, skip meals or follow very strict food rules
- make yourself sick or exercise too much to control weight
- avoid eating with others
- feel cold, tired or dizzy, or periods stop

Talk to a parent, school counsellor or doctor. Eating disorders are treatable, and early help makes a big difference.

## Digital wellbeing

- Turn off non-essential notifications.
- Keep phones out of the bedroom at night.
- Notice how apps make you feel, and unfollow accounts that make you feel bad.

More tips: [healthy digital habits](/lifestyle-guidance/mental-wellness/healthy-digital-habits).

## Avoiding harmful habits

Tobacco in any form (cigarettes, bidi, gutka, khaini), vaping and alcohol can harm your developing brain, lungs and heart, and nicotine is very addictive. It is easier never to start than to stop. If friends pressure you, a simple "No thanks, I'm not into it" is enough.

## When to get professional advice

See a doctor or school counsellor if you feel low, anxious or hopeless for more than two weeks, if eating or exercise starts to control your life, or if you are using tobacco, vaping or alcohol and want to stop.

E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS on 14416. In Australia you can call Lifeline on 13 11 14.

[[find-help]]

## Questions people ask

### Is it normal to feel moody as a teenager?

Some ups and downs are normal. If low mood, worry or anger lasts for weeks or stops you doing everyday things, talk to someone.

### Can I go on a diet to lose weight?

Diets are not recommended while you are still growing. A doctor can check your growth and help with healthy habits if needed.

### Is vaping safer than smoking?

Vapes usually contain nicotine, which is addictive, and they are not harmless. The healthiest choice is not to start either.`,
    references: refs(R.whoAdolMh, R.au5to17, R.nhsEatingDisorders, R.whoTobacco, R.teleManas),
    related: ["lifestyle-for-children", "healthy-digital-habits", "when-to-seek-mental-health-support", "quitting-tobacco"],
  },
  {
    slug: "lifestyle-for-adults",
    category: "ls-age-groups",
    sort: 3,
    title: "Healthy lifestyle for adults",
    summary: "Practical habits for working-age adults: balanced meals, staying active around work and family, handling stress, a healthy weight, enough sleep and regular preventive check-ups.",
    seoTitle: "Healthy Lifestyle for Adults: Everyday Habits That Help",
    seoDescription: "Balanced eating, exercise, workplace health, stress, healthy weight, sleep and preventive check-ups for busy adults aged 18 to 64.",
    facts: `Activity (adults): at least 150 minutes of moderate-intensity activity a week (WHO)
Muscle strengthening: benefits everyone (WHO)
Sleep: needs vary by age (see how much sleep by age)
Check-ups: blood pressure, blood sugar and cholesterol as advised by your doctor`,
    body: `Adult life is often busy with work, study, children and ageing parents. Health can slip down the list. Small, steady habits are easier to keep than big changes, and they add up over years.

## Balanced nutrition

[evidence:strong] WHO advises a varied diet with plenty of vegetables, fruit, whole grains and pulses, and less salt, added sugar and unhealthy fats, to help protect against heart disease, diabetes and some cancers.

- Fill half your plate with vegetables and salad, a quarter with whole grains (roti, millets, brown rice) and a quarter with protein (dal, rajma, chana, paneer, curd, eggs, fish or lean meat).
- Cook with less oil and salt; use herbs and spices for flavour.
- Limit fried snacks, sweets and sugary drinks.
- Drink water through the day; how much you need varies with heat, activity and health.

See [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).

## Workplace health

Long hours of sitting, commuting and screen work can affect your back, eyes, weight and mood.

- Break up long periods of sitting: stand, stretch or walk regularly.
- Set up your desk and screen so your neck and shoulders are relaxed.
- Pack a home-made lunch and healthy snacks instead of relying on canteen fried food.
- Take your breaks and leave on time when you can.

More: [workplace wellness](/lifestyle-guidance/healthy-habits/workplace-wellness).

## Exercise

WHO recommends that adults do at least 150 minutes of moderate-intensity physical activity a week, and notes that any amount of activity is better than none and that muscle strengthening benefits everyone. Brisk walking, cycling, swimming, yoga, dancing and sport all count. Add strength exercises such as squats, push-ups against a wall or resistance bands on a couple of days a week. See [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise).

## Managing stress

Some stress is normal, but long-term stress can affect sleep, appetite, blood pressure and relationships. Regular movement, slow breathing, time with friends and family, prayer or meditation, and limiting alcohol can help.

[[tool:breathing]]

## Healthy weight

A healthy weight looks different for different people. Instead of crash diets, focus on regular meals, more vegetables, fewer sugary drinks, more movement and better sleep. Your doctor can check your weight and waist in the context of your overall health. See [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management).

## Sleep

Not getting enough sleep affects mood, concentration, weight and heart health. See [how much sleep by age](/lifestyle-guidance/sleep/how-much-sleep-by-age) for official recommendations. A regular sleep and wake time, a dark, quiet bedroom and less late-night screen use all help.

## Preventive healthcare

Many conditions, such as high blood pressure, diabetes and high cholesterol, cause no symptoms at first. Regular check-ups help find them early.

- Ask your doctor which checks suit your age, sex and family history.
- Keep vaccinations up to date.
- Take part in national screening programmes when invited.

i> In India, ask at your local government health centre or your doctor about checks for common conditions such as high blood pressure and diabetes. In Australia and the UK, ask your GP about health checks and screening.

## When to get professional advice

See your doctor if you have chest pain, breathlessness, unexplained weight change, constant tiredness, ongoing low mood or worry, or if you have a family history of heart disease or diabetes and have not had a check-up.

E> Chest pain, sudden weakness on one side, or trouble speaking are emergencies. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### I have no time to exercise. What can I do?

Break it into short bouts: a 10-minute brisk walk after meals, taking stairs, or cycling to work. It all counts.

### How often should I have a health check?

It depends on your age, health and family history. Ask your doctor to suggest a schedule.

### Is it too late to change my habits in my 40s or 50s?

No. Healthy changes bring benefits at any age.`,
    references: refs(R.whoActivity, R.whoDiet, R.whoCvd, R.nin),
    related: ["preventive-health-and-check-ups", "workplace-wellness", "managing-everyday-stress", "balanced-diet-explained"],
  },
  {
    slug: "womens-health-and-lifestyle",
    category: "ls-age-groups",
    sort: 4,
    title: "Women's health and lifestyle",
    summary: "General lifestyle education for women through life: everyday nutrition, iron, bone health, eating well in pregnancy, wellbeing after birth, menopause and pelvic floor health.",
    seoTitle: "Women's Health and Lifestyle: Nutrition to Menopause",
    seoDescription: "Iron, bone health, pregnancy nutrition, postnatal wellbeing, menopause and pelvic floor health – general lifestyle education for women.",
    facts: `Iron: women and girls are more likely to have anaemia (WHO)
Pregnancy: folic acid is advised – ask your doctor or midwife
Baby blues: usually pass within 2 weeks of the birth (NHS)
Menopause: usually between 45 and 55 (NHS)`,
    body: `Women's bodies go through many changes across life: periods, pregnancy, breastfeeding and menopause. Each stage brings different nutrition and wellbeing needs. This page gives general education only. For anything personal, talk to your doctor, midwife or a qualified dietitian.

## Everyday nutrition

Aim for a varied diet built on whole grains and millets, dal and pulses, vegetables and fruit, milk, curd or paneer, nuts and seeds, and eggs, fish or meat if you eat them. Many women serve the family first and eat last or eat leftovers. Your health matters too: sit down for regular meals.

## Iron

[evidence:strong] WHO reports that iron deficiency is the most common nutritional cause of anaemia, and that women and children in South-East Asia, including India, are among the most affected.

Signs of anaemia can include tiredness, breathlessness, pale skin and dizziness. Iron-rich foods include green leafy vegetables, pulses, chana, rajma, millets such as ragi and bajra, eggs and meat. Eating a vitamin C source (amla, lemon, guava, oranges) with them helps your body absorb iron, and having tea or coffee away from meals helps too. Do not take iron tablets without advice; a blood test shows whether you need them. See [iron](/lifestyle-guidance/nutrition/iron).

## Bone health

Bone strength builds until early adulthood and slowly falls later, especially after menopause. Calcium-rich foods (milk, curd, paneer, ragi, sesame, leafy greens), safe sunlight for vitamin D, weight-bearing activity like walking and dancing, and not smoking all help. See [calcium](/lifestyle-guidance/nutrition/calcium).

## Pregnancy nutrition education

!> Every pregnancy is different. Your doctor or midwife is the right person to advise you on diet, weight gain and supplements during pregnancy.

- Health services such as the NHS advise taking folic acid before and in early pregnancy. Ask your doctor or midwife about the right supplement for you.
- Eat a variety of foods; "eating for two" is a myth.
- Follow food-safety advice about which foods to avoid, such as unpasteurised milk and undercooked eggs or meat.
- Avoid alcohol and tobacco.

## Postnatal wellbeing

After birth, rest, good food, help with the baby and gentle activity (once your doctor agrees) support recovery. Feeling weepy or anxious in the first days is common; the NHS says these "baby blues" usually pass within 2 weeks of the birth.

Postnatal depression is different. It lasts longer and can include ongoing low mood, losing interest, feeling unable to cope, or frightening thoughts. It is common, it is not your fault, and it can be treated. Partners can be affected too.

E> If you are thinking about suicide or self-harm, or harming your baby, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS on 14416. In Australia you can call Lifeline on 13 11 14.

[[find-help]]

## Menopause education

The NHS says menopause usually happens between 45 and 55, though it can be earlier. Hot flushes, sleep problems, mood changes and joint aches are common. Regular activity, strength exercises, a balanced diet, limiting alcohol and caffeine, and good sleep habits can help. Talk to your doctor about symptoms that bother you; treatments are available.

## Pelvic health awareness

The pelvic floor muscles support the bladder, bowel and uterus. Pregnancy, childbirth, ageing and constipation can weaken them. Leaking urine is common but not normal, and pelvic floor exercises can help. A doctor or women's health physiotherapist can teach you how to do them correctly.

## When to get professional advice

See your doctor if you have very heavy or painful periods, constant tiredness, bleeding after menopause, leaking urine, low mood after birth, or if you are planning a pregnancy.

## Questions people ask

### Should all women take iron or calcium tablets?

No. Food comes first. Your doctor can check whether you need a supplement.

### Is it safe to exercise in pregnancy?

For most women, yes, with your doctor or midwife's agreement. Choose gentle activities like walking.

### Is weight gain at menopause inevitable?

Changes in hormones, muscle and activity can make weight gain more likely, but regular activity, strength work and balanced meals help.`,
    references: refs(R.whoAnaemia, R.nhsPregnancyDiet, R.nhsPnd, R.nhsMenopause, R.hdPelvicFloor),
    related: ["iron", "calcium", "vitamin-b9-folate", "when-to-seek-mental-health-support"],
  },
  {
    slug: "mens-health-and-lifestyle",
    category: "ls-age-groups",
    sort: 5,
    title: "Men's health and lifestyle",
    summary: "Lifestyle habits that support men's health: protecting your heart, eating well, staying active, looking after your mental health, sleeping well and having regular check-ups.",
    seoTitle: "Men's Health and Lifestyle: Heart, Mind and Check-ups",
    seoDescription: "Heart health, healthy eating, activity, mental wellbeing, sleep and preventive check-ups – practical lifestyle education for men.",
    facts: `Activity (adults): at least 150 minutes of moderate-intensity activity a week (WHO)
Heart disease: the world's leading cause of death (WHO)
Check-ups: blood pressure, blood sugar and cholesterol as advised by your doctor
Help in India: Tele MANAS 14416 · Australia: Lifeline 13 11 14`,
    body: `Many men put off seeing a doctor until a problem becomes serious, and are less likely to talk about how they feel. Looking after your health is not a weakness. It helps you stay strong for yourself, your work and the people who depend on you.

## Heart health

[evidence:strong] WHO reports that cardiovascular diseases are the leading cause of death globally, and that tobacco use, unhealthy diet, physical inactivity and harmful use of alcohol are among the most important behavioural risk factors.

High blood pressure, high blood sugar and high cholesterol often cause no symptoms. The only way to know is to get checked.

- Do not smoke or chew tobacco. See [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Limit alcohol. See [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Use less salt, ghee and fried food.

## Healthy eating

- Build meals around whole grains, dal and pulses, vegetables and salad, curd, and eggs, fish or lean meat if you eat them.
- Keep portions of rice, roti and parathas in balance with vegetables and protein.
- Cut back on sugary drinks, sweets, namkeen and takeaway meals.
- Drink water rather than soft drinks or energy drinks.

See [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating).

## Staying active

WHO recommends that adults do at least 150 minutes of moderate-intensity physical activity a week and notes that muscle strengthening benefits everyone. Brisk walking, cycling, sport, gym work, yoga or active jobs all count. If you sit most of the day, break it up with short walks.

## Mental wellbeing

Stress, money worries, work pressure, relationship problems and loneliness affect men too. Instead of talking about it, men may become irritable, work longer hours, drink more or withdraw from family and friends.

Things that help:

- talking to a friend, family member or someone you trust
- staying connected through sport, community or religious groups
- regular activity and good sleep
- cutting down on alcohol

Asking for help early is a strong and practical step. Your doctor can help, and free, confidential helplines are available.

E> If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now: 112 in India, 000 in Australia. In India you can call Tele MANAS on 14416. In Australia you can call Lifeline on 13 11 14, 24 hours a day.

[[find-help]]

## Sleep

Poor sleep affects mood, weight, concentration and safety at work and on the road. Loud snoring with pauses in breathing and daytime sleepiness can be signs of sleep apnoea, which is worth checking with a doctor. See [insomnia and sleep problems](/lifestyle-guidance/sleep/insomnia-and-sleep-problems).

## Preventive health

- Have your blood pressure, blood sugar, cholesterol and weight checked as your doctor advises.
- Ask about screening that suits your age and family history.
- Look after your teeth, skin and eyes.
- Learn your family history of heart disease, diabetes and cancer.

## When to get professional advice

See a doctor if you notice chest pain or tightness, breathlessness, changes in passing urine, erection problems (which can be an early sign of heart or blood vessel disease), a new lump, unexplained weight loss, or low mood that lasts more than two weeks.

## Questions people ask

### I feel fine. Do I still need a check-up?

Yes. Many conditions have no symptoms at first. A check-up can find them early.

### Is it a weakness to talk about mental health?

No. Talking about how you feel is a sign of strength. Most problems get easier with support.

### Does waist size matter if my weight is in the healthy range?

Extra fat around the waist is linked to heart disease and diabetes. See [waist circumference](/lifestyle-guidance/weight-management/waist-circumference).`,
    references: refs(R.whoCvd, R.whoActivity, R.hdMale, R.teleManas, R.hdHelplines),
    related: ["heart-healthy-eating", "preventive-health-and-check-ups", "when-to-seek-mental-health-support", "quitting-tobacco"],
  },
  {
    slug: "lifestyle-for-seniors",
    category: "ls-age-groups",
    sort: 6,
    title: "Healthy lifestyle for seniors",
    summary: "Everyday habits that help older adults stay strong, steady and independent: good nutrition and fluids, strength and balance, bone health, preventing falls, staying connected and using medicines safely.",
    seoTitle: "Healthy Lifestyle for Seniors: Strength, Balance, Safety",
    seoDescription: "Nutrition, fluids, strength, balance, bone health, fall prevention, social connection and medicine safety – lifestyle education for older adults.",
    facts: `Falls: most fall deaths happen in adults aged 60 and over (WHO)
Fall prevention: exercise that challenges balance is effective (WHO)
Medicines: never stop or change them without your doctor or pharmacist
Activity: any amount is better than none (WHO)`,
    body: `Getting older does not have to mean losing strength or independence. Healthy habits at any age can help you stay active, steady on your feet and connected with the people and things you enjoy. This page is for older adults and the families who care for them.

## Nutrition

Older adults often need less energy but just as much, or more, protein, calcium and other nutrients. Appetite, taste, teeth and digestion can change.

- Include protein at each meal: dal, pulses, paneer, curd, milk, eggs, fish or soft-cooked meat.
- Choose soft, easy-to-chew foods if needed: khichdi, daliya, idli, upma, soups, stewed fruit.
- Eat smaller meals more often if your appetite is low.
- Share meals with others when you can; eating alone can reduce appetite.

Unplanned weight loss is not a normal part of ageing. Tell your doctor about it.

## Hydration

The feeling of thirst can become weaker with age, so it is easy to drink too little, especially in hot weather. Sip water, buttermilk, soups or weak tea through the day. How much you need varies with heat, activity and health; if your doctor has told you to limit fluids, follow their advice. See [hydration and your body](/lifestyle-guidance/nutrition/hydration-and-your-body).

## Muscle strength and balance

[evidence:strong] WHO reports that exercise that challenges balance is an effective way to prevent falls in older people, and that any amount of physical activity is better than none.

- Walk every day if you can.
- Practise rising from a chair without using your hands, and standing on your toes while holding a support.
- Try gentle yoga, tai chi or balance classes.

Start slowly and build up. See [fitness for older adults](/lifestyle-guidance/exercise/fitness-for-older-adults) and [exercising safely](/physiotherapy/safety/exercising-safely).

## Bone health and mobility

Bones become thinner with age, especially in women after menopause. Calcium-rich foods (milk, curd, paneer, ragi, sesame), some safe sunlight for vitamin D, weight-bearing activity and not smoking help protect bones. Keeping joints moving every day helps you stay mobile.

## Fall prevention at home

According to WHO, most deaths from falls happen in adults aged 60 and over. Simple changes help:

- Keep floors clear and dry, and secure loose rugs and wires.
- Use good lighting, including a night light on the way to the toilet.
- Fit grab rails in the bathroom and near steps; use a non-slip mat.
- Wear well-fitting footwear with a good grip.
- Have your eyesight checked regularly.
- Stand up slowly, especially at night.

## Social wellbeing

Loneliness can affect both mental and physical health. Stay in touch with family and friends, join a satsang, community group, park walking group or senior citizens' club, or share your skills by volunteering. Video calls can help when family lives far away.

## Medication safety education

Many older adults take several medicines. This can raise the risk of side effects, dizziness and falls.

!> Never stop, start or change a prescribed medicine on your own. Always talk to your doctor or pharmacist first, including before adding herbal or over-the-counter products.

- Keep an up-to-date list of all your medicines and show it at every visit.
- Ask your doctor or pharmacist to review your medicines regularly.
- Use a pill organiser and keep medicines in their original packs.

## When to get professional advice

See a doctor if you have had a fall or near-fall, feel dizzy or unsteady, lose weight without trying, have memory changes, feel low or lonely for weeks, or have trouble managing your medicines.

E> After a fall with a head injury, severe pain, or if the person cannot get up, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Questions people ask

### Am I too old to start exercising?

No. Strength and balance can improve at any age. Start gently and ask your doctor or physiotherapist if you have health conditions.

### Why do I feel less thirsty than before?

The thirst signal often weakens with age. Drink regularly through the day rather than waiting to feel thirsty.

### Can herbal remedies interact with my medicines?

Yes, some can. Tell your doctor or pharmacist about everything you take.`,
    references: refs(R.whoAgeing, R.whoFalls, R.nhsFalls, R.whoMedSafety, R.nhsOsteoporosis),
    related: ["fitness-for-older-adults", "hydration-and-your-body", "social-connection-and-relationships", "calcium"],
  },
];
