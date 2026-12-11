// Men's Health – English seed content: general men's health, part B (heart, fatigue, sleep, back, joints, digestion).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  whoCvd: "Cardiovascular diseases (CVDs) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)",
  nhsHeartAttack: "Heart attack – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/heart-attack/",
  nhsCvd: "Cardiovascular disease – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/cardiovascular-disease/",
  hdChestPain: "Chest pain – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/aches-and-pains/chest-pain",
  nhsTiredness: "Tiredness and fatigue – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/tiredness-and-fatigue/",
  hdFatigue: "Fatigue – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/symptoms/fatigue",
  nhsSleepApnoea: "Sleep apnoea – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/sleep-apnoea/",
  nhsInsomnia: "Insomnia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/insomnia/",
  hdOsa: "Obstructive sleep apnoea – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/sleep-disorders/obstructive-sleep-apnoea",
  nhsBackPain: "Back pain – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/back-pain/",
  whoLbp: "Low back pain – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/low-back-pain",
  niceNg59: "Low back pain and sciatica in over 16s: assessment and management (NG59) – NICE (UK), accessed 2026. https://www.nice.org.uk/guidance/ng59",
  nccihBack: "Low back pain and complementary health approaches – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/low-back-pain-and-complementary-health-approaches-what-you-need-to-know",
  nhsJointPain: "Joint pain – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/joint-pain/",
  whoOa: "Osteoarthritis – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/osteoarthritis",
  nhsGout: "Gout – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/gout/",
  nccihTurmeric: "Turmeric – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/turmeric",
  nhsIndigestion: "Indigestion – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/indigestion/",
  nhsIbs: "Irritable bowel syndrome (IBS) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/irritable-bowel-syndrome-ibs/",
  nhsBowelCancer: "Bowel cancer – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/bowel-cancer/",
  nccihPeppermint: "Peppermint oil – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/peppermint-oil",
  nccihHomeopathy: "Homeopathy – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/homeopathy",
  nccihGarlic: "Garlic – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/garlic",
  fdaSexual: "Sexual enhancement and energy product notifications – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  fdaFraud: "Medication health fraud – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/buying-using-medicine-safely/medication-health-fraud",
  nccihAshwagandha: "Ashwagandha – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/ashwagandha",
  nccihValerian: "Valerian – National Center for Complementary and Integrative Health (NIH), accessed 2026. https://www.nccih.nih.gov/health/valerian",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Men's Health – general men's health, part B (sort 7–12). General education only; awaiting qualified review. */
export const MENS_GENERAL_B: SeedArticle<MensHealthCategorySlug>[] = [
  {
    slug: "heart-health-for-men",
    category: "mh-general",
    sort: 7,
    title: "Heart health for men",
    summary: "Heart disease is a leading cause of death worldwide, and many risk factors can be checked and improved. Learn the warning signs, when chest pain is an emergency, and how doctors assess heart health.",
    seoTitle: "Heart Health for Men: Warning Signs and Check-ups",
    seoDescription: "Heart disease in men: warning signs, risk factors, when chest pain is an emergency, heart check-ups and everyday habits that support a healthy heart.",
    facts: `Also called: cardiovascular health, heart and blood vessel health
Common signs: chest pain or tightness, breathlessness, tiredness on exertion, palpitations, swollen ankles
See a doctor: for a heart check-up, or any new chest discomfort or breathlessness
Urgent: chest pain, pressure or tightness – call 112 (India), 000 (Australia) or your local emergency number`,
    body: `Heart and blood vessel problems are common in men and often develop quietly over years. The good news is that the main risk factors can be checked simply and often improved.

## What is heart health?

"Heart health" means how well your heart and blood vessels are working. The most common problem is **coronary heart disease**, where fatty deposits narrow the arteries that supply the heart muscle. This can cause chest pain (angina) or a heart attack. Related problems include stroke, heart failure and irregular heartbeat.

The World Health Organization reports that cardiovascular diseases are the leading cause of death globally, with an estimated 19.8 million deaths in 2022, mostly from heart attack and stroke.
## Common signs and symptoms

Heart disease may cause no symptoms for years. When symptoms happen, people may notice:

- chest pain, pressure, tightness or heaviness, sometimes spreading to the arm, neck, jaw or back;
- breathlessness with activity, or when lying flat;
- unusual tiredness, sweating or feeling sick with exertion;
- palpitations (a fast, pounding or irregular heartbeat);
- swollen ankles or dizziness.

## Possible causes and contributing factors

- high blood pressure and high cholesterol;
- diabetes;
- smoking or chewing tobacco;
- a family history of early heart disease;
- increasing age, and being male.

## Lifestyle and health factors

Low activity, a diet high in salt, sugar and fried foods, extra weight around the waist, heavy drinking, long-term stress and poor sleep all add to heart risk. Heart disease can start earlier than many people expect, so early check-ups are worthwhile.

## When to seek medical attention

E> **Chest pain is an emergency.** Call 112 in India, 000 in Australia, or your local emergency number if you have chest pain, pressure or tightness (especially if it spreads to your arm, neck or jaw), severe breathlessness, sweating, or feel faint. Do not drive yourself and do not wait to see if it settles.

[[find-help]]

See a doctor soon if you get chest discomfort or breathlessness with activity that goes away on rest, palpitations, or swelling of the ankles. Book a routine heart check if you are over 40, or younger with risk factors.

## Diagnosis and standard medical assessment

A doctor may ask about symptoms, smoking, family history and medicines, and will check blood pressure, pulse, weight and waist size. Tests may include blood cholesterol and blood sugar, an ECG (heart tracing), and sometimes an exercise test, an echocardiogram (heart ultrasound) or a heart scan. Some doctors use a risk calculator to estimate your chance of a heart attack or stroke. Your information is kept confidential.

## Available treatment approaches

Treatment depends on the cause and is decided by a doctor. It may include lifestyle changes, medicines to lower blood pressure or cholesterol, medicines that reduce the risk of clots, and treatment for diabetes. Some people need procedures such as a stent or bypass surgery. If you are prescribed nitrates for angina, never take erection medicines (PDE5 inhibitors) without your doctor's advice, as the combination can cause a dangerous fall in blood pressure.

## Ayurveda – traditional understanding and evidence

Ayurveda traditionally views the heart (*hridaya*) as a seat of vitality and links its health to balanced digestion, daily routine (*dinacharya*), diet and a calm mind.

T> Traditional Ayurvedic teaching emphasises regular routines, moderate eating and mental calm for heart wellbeing. These ideas fit well with modern lifestyle advice, but traditional preparations are not a replacement for medical heart care.

[evidence:limited] Research on specific Ayurvedic preparations for heart disease is limited and of mixed quality.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used by people looking for a gentle, whole-person approach.

S> There is no reliable evidence that Homoeopathy treats or prevents heart disease. Heart symptoms need prompt medical assessment, and prescribed heart medicines should not be replaced or delayed.

## Herbal wellness – research and safety

[evidence:limited] Research summarised by the US National Institutes of Health suggests garlic supplements may lower cholesterol and blood pressure only to a small extent; garlic can increase bleeding risk, especially with blood thinners.

Always tell your doctor and pharmacist about any herbal product, as some interact with heart medicines. Be wary of "heart tonics" and "sexual enhancement" or "male performance" products sold online: the US Food and Drug Administration has repeatedly warned that such products can contain hidden prescription medicines, which can be dangerous, especially for people taking heart medicines such as nitrates.

## Lifestyle recommendations

- Stop smoking and chewing tobacco – see [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Eat more vegetables, fruit, pulses and whole grains, and less salt – see [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating).
- Move most days; [walking](/lifestyle-guidance/exercise/walking-for-health) counts.
- Keep alcohol low and manage stress and sleep.
- Know your blood pressure, cholesterol and blood sugar numbers.

## Questions people ask

### Can I have heart disease and feel completely well?

Yes. High blood pressure and high cholesterol usually cause no symptoms, which is why regular checks matter.

### Is chest pain always my heart?

No – muscles, the oesophagus and anxiety can cause chest pain too. But you cannot tell the difference at home, so treat new or severe chest pain as an emergency.

### Are erection problems linked to the heart?

They can be. The same blood vessel changes can affect both, so a doctor may check your heart health if you have [erectile dysfunction](/mens-health/erectile-dysfunction).`,
    references: refs(R.whoCvd, R.nhsHeartAttack, R.hdChestPain, R.nccihGarlic, R.fdaSexual),
    related: ["high-blood-pressure-in-men", "high-cholesterol-in-men", "erectile-dysfunction", "diabetes-and-sexual-health"],
  },
  {
    slug: "fatigue-and-weakness",
    category: "mh-general",
    sort: 8,
    title: "Fatigue and weakness in men",
    summary: "Feeling tired all the time is very common and often linked to sleep, stress or lifestyle, but it can also be a sign of a health problem such as anaemia, diabetes or thyroid disease. Learn when to get checked.",
    seoTitle: "Fatigue and Weakness in Men: Causes and When to Get Help",
    seoDescription: "Why men feel tired all the time: common causes, warning signs, the tests a doctor may do, and everyday habits that support energy levels.",
    facts: `Also called: tiredness, exhaustion, lack of energy
Common signs: tired all the time, low energy, poor concentration, heavy or weak muscles, low mood
See a doctor: if tiredness lasts more than a few weeks or comes with other symptoms
Urgent: sudden weakness of the face, arm or leg – call 112 (India), 000 (Australia) or your local emergency number`,
    body: `Almost everyone feels tired at times. When tiredness goes on for weeks, does not improve with rest, or gets in the way of work and family life, it is worth looking into. Many men put off talking about it, but it is one of the most common reasons people see a doctor, and the cause can often be found.

## What is fatigue and weakness?

**Fatigue** is a lasting feeling of tiredness or lack of energy that is not fully relieved by sleep. **Weakness** means your muscles feel less strong than usual. The two often go together but are not the same: true muscle weakness, especially if it is sudden or on one side of the body, needs urgent attention.

## Common signs and symptoms

People with ongoing fatigue may notice:

- feeling tired all the time, even after a night's sleep;
- low energy or motivation;
- poor concentration or memory;
- heavy, aching or weak muscles;
- low mood, irritability or loss of interest in sex.

## Possible causes and contributing factors

Fatigue usually has more than one cause. Common ones include:

- poor or too little sleep, including [sleep problems such as sleep apnoea](/mens-health/poor-sleep-in-men);
- stress, anxiety or [depression](/mens-health/depression-in-men);
- iron deficiency anaemia or low vitamin B12;
- diabetes, an underactive or overactive thyroid, or kidney or liver problems;
- infections, including those that linger after an illness;
- side effects of some medicines;
- [low testosterone](/mens-health/low-testosterone) in some men.

## Lifestyle and health factors

Long working hours, shift work, irregular meals, too much caffeine or alcohol, little physical activity, extra body weight and heavy screen use at night can all drain energy. Smoking and some recreational drugs also affect sleep and stamina.

## When to seek medical attention

E> **Call 112 in India, 000 in Australia, or your local emergency number** if weakness comes on suddenly – especially in the face, arm or leg on one side, with slurred speech or confusion (possible stroke) – or if tiredness comes with chest pain or severe breathlessness.

[[find-help]]

See a doctor if tiredness lasts more than a few weeks, or comes with unexplained weight loss, fever or night sweats, breathlessness, very low mood, or bleeding. If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

## Diagnosis and standard medical assessment

A doctor may ask about your sleep, work, mood, diet, alcohol, medicines and any other symptoms. They will usually examine you and may suggest blood tests, for example to check for anaemia, diabetes, thyroid problems, and kidney and liver function. Depending on your symptoms, they may also check vitamin levels or testosterone. The conversation is confidential, and it is fine to mention stress, mood or sexual concerns.

## Available treatment approaches

Treatment depends on what the doctor finds. It may include treating anaemia, diabetes or thyroid problems, reviewing medicines that cause tiredness, treating sleep apnoea, or support for stress, anxiety or depression through talking therapies and, where needed, prescribed medicines. Sometimes no single cause is found, and a gradual plan to improve sleep, activity and routine helps most.

## Ayurveda – traditional understanding and evidence

Ayurveda traditionally links low energy to weak digestion (*agni*), poor sleep and imbalanced routines, and describes vitality as *ojas*.

T> Traditional teaching focuses on regular meals, adequate rest and daily routine to support vitality. These are sensible habits, but ongoing fatigue still needs a medical check to rule out treatable causes.

[evidence:limited] There is limited good-quality research on Ayurvedic approaches for fatigue.

## Homoeopathy – traditional use and evidence limitations

Some people use Homoeopathy for general tiredness as part of a whole-person approach.

S> There is no reliable evidence that Homoeopathy treats fatigue or its underlying causes. Do not let it delay a medical check, especially if tiredness is new or getting worse.

## Herbal wellness – research and safety

[evidence:limited] Ashwagandha is often promoted for stress, sleep and energy. The US National Institutes of Health notes that evidence is limited and that rare cases of liver injury have been linked to ashwagandha supplements.

"Energy" products sold online may contain hidden stimulants or prescription medicines; the US Food and Drug Administration has issued warnings about such products. Tell your doctor about any supplement you take.

## Lifestyle recommendations

- Keep regular sleep and wake times – see [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- Build up activity slowly; [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise) can boost energy over time.
- Eat regular, [balanced meals](/lifestyle-guidance/healthy-diet/balanced-diet-explained) and drink enough water.
- Limit caffeine late in the day and keep alcohol low.
- Make time to [manage everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

## Questions people ask

### Is it normal to feel tired as I get older?

Energy can change with age, but constant exhaustion is not something you should simply accept. A check-up can look for treatable causes.

### Will vitamins or "energy" supplements fix my tiredness?

Only if a deficiency is found. Taking supplements without a test may hide the real cause.

### Could my tiredness be depression?

Low mood and tiredness often go together. Talking to a doctor or counsellor is a normal, confidential step.`,
    references: refs(R.nhsTiredness, R.hdFatigue, R.nccihAshwagandha, R.fdaSexual, R.nccihHomeopathy),
    related: ["low-energy-and-vitality", "poor-sleep-in-men", "depression-in-men", "low-testosterone"],
  },
  {
    slug: "poor-sleep-in-men",
    category: "mh-general",
    sort: 9,
    title: "Poor sleep in men (insomnia and sleep apnoea)",
    summary: "Trouble sleeping, waking unrefreshed or loud snoring can affect mood, energy, work and heart health. Learn about insomnia and sleep apnoea, and why loud snoring with pauses in breathing needs a doctor.",
    seoTitle: "Poor Sleep in Men: Insomnia, Snoring and Sleep Apnoea",
    seoDescription: "Poor sleep in men: insomnia, loud snoring and sleep apnoea, common causes, when to see a doctor, sleep tests and practical habits for better sleep.",
    facts: `Also called: insomnia, sleeplessness, obstructive sleep apnoea (OSA)
Common signs: trouble falling or staying asleep, waking unrefreshed, loud snoring, daytime sleepiness
See a doctor: for loud snoring with pauses in breathing, or poor sleep lasting more than a few weeks
Urgent: never drive or operate machinery if you feel very sleepy`,
    body: `Good sleep is as important for health as food and exercise. Poor sleep is common in men of all ages, and two problems come up often: **insomnia** (difficulty getting enough sleep) and **obstructive sleep apnoea** (breathing that stops and starts during sleep). Both can be assessed and helped.

## What is poor sleep?

Poor sleep means not getting enough good-quality sleep to feel rested. **Insomnia** is when you regularly find it hard to fall asleep, stay asleep, or you wake too early. **Sleep apnoea** happens when the throat narrows or closes during sleep, briefly stopping breathing many times a night. It often goes unnoticed by the person, but a partner may hear it.

## Common signs and symptoms

People with poor sleep may notice:

- lying awake for a long time, or waking during the night and not getting back to sleep;
- waking up tired, or with a headache or dry mouth;
- daytime sleepiness, irritability and poor concentration;
- loud snoring, gasping, snorting or choking noises in sleep;
- a partner noticing that breathing stops and starts;
- needing to pass urine often at night.

## Possible causes and contributing factors

- stress, worry, anxiety or low mood;
- shift work, jet lag or irregular sleep times;
- caffeine, alcohol, nicotine or heavy meals late at night;
- pain, breathing problems, reflux or frequent urination at night;
- some medicines;
- for sleep apnoea: extra weight, especially around the neck, a large neck size, alcohol before bed, smoking, and increasing age.

## Lifestyle and health factors

Screens in bed, an uncomfortable or noisy bedroom, long daytime naps and little daylight or physical activity can all make sleep worse. Untreated sleep apnoea is linked with high blood pressure, heart problems, type 2 diabetes and road accidents caused by sleepiness.

## When to seek medical attention

!> **Loud snoring with pauses in breathing, gasping or choking at night, or feeling very sleepy in the day needs a doctor** – these can be signs of sleep apnoea. Do not drive or operate machinery if you feel very sleepy.

See a doctor too if poor sleep lasts more than a few weeks or affects your work, relationships or mood. If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask about your sleep pattern, snoring, daytime sleepiness, work hours, mood, alcohol, caffeine and medicines, and may ask your partner what they notice. They may check your weight, neck size, blood pressure, nose and throat. A sleep diary can help. If sleep apnoea is suspected, you may be referred for a **sleep study**, which records breathing and oxygen levels overnight, sometimes at home. Your information is kept confidential.

## Available treatment approaches

For **insomnia**, the main recommended treatment is cognitive behavioural therapy for insomnia (CBT-I), a structured talking therapy that changes sleep habits and thoughts. Sleeping tablets are usually prescribed only for short periods, if at all, because of side effects and dependence. For **sleep apnoea**, options include weight loss, cutting down alcohol, a CPAP machine (which gently keeps the airway open with air pressure), mouth devices, and occasionally surgery – decided by a doctor or sleep specialist.

## Ayurveda – traditional understanding and evidence

Ayurveda regards sleep (*nidra*) as one of the pillars of health, and links poor sleep to an imbalance that is calmed by regular routines, a light evening meal and relaxation.

T> Traditional Ayurvedic guidance on regular bedtimes, calming evening routines and avoiding heavy late meals overlaps with modern sleep-hygiene advice. It does not treat sleep apnoea.

[evidence:limited] There is limited good-quality research on Ayurvedic approaches to insomnia.

## Homoeopathy – traditional use and evidence limitations

Some people try Homoeopathy for sleeplessness.

S> There is no reliable evidence that Homoeopathy treats insomnia or sleep apnoea. Loud snoring with pauses in breathing needs medical assessment, so do not delay seeing a doctor.

## Herbal wellness – research and safety

[evidence:limited] Valerian is often promoted for sleep. The US National Institutes of Health reports that the evidence is inconsistent, and a sleep medicine guideline advised against it for long-term insomnia. It should not be combined with alcohol or sedative medicines.

Tell your doctor or pharmacist about any herbal sleep product, especially if you take other medicines.

## Lifestyle recommendations

- Keep the same sleep and wake times, even at weekends – see [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- Avoid caffeine in the afternoon and alcohol close to bedtime.
- Keep the bedroom dark, quiet and cool, and screens out of bed.
- Be active during the day; get some morning daylight.
- If extra weight is a factor, see [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management).
- Learn ways of [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

## Questions people ask

### Is snoring always a problem?

No. Many people snore without harm. Snoring that is very loud, or comes with pauses in breathing, gasping or daytime sleepiness, should be checked.

### Can alcohol help me sleep?

Alcohol may make you drowsy, but it disturbs sleep later in the night and can make snoring and sleep apnoea worse.

### How much sleep do adults need?

Needs vary from person to person. A good sign is waking up refreshed and staying alert through the day; quality matters as much as the number of hours.`,
    references: refs(R.nhsInsomnia, R.nhsSleepApnoea, R.hdOsa, R.nccihValerian, R.nccihHomeopathy),
    related: ["sleep-improvement-for-men", "fatigue-and-weakness", "stress-and-anxiety-in-men", "heart-health-for-men"],
  },
  {
    slug: "back-pain-in-men",
    category: "mh-general",
    sort: 10,
    title: "Back pain in men",
    summary: "Back pain is very common and usually improves within a few weeks with gentle activity. Learn the common causes, the red flags that need emergency care, and how doctors and physiotherapists help.",
    seoTitle: "Back Pain in Men: Causes, Red Flags and Recovery",
    seoDescription: "Back pain in men: common causes, emergency red flags such as loss of bladder control, how it is assessed, physiotherapy and everyday habits for recovery.",
    facts: `Also called: low back pain, lumbago, sciatica (when pain spreads down the leg)
Common signs: aching or stiff lower back, muscle spasm, pain spreading to buttock or leg, pain on bending
See a doctor: if pain is severe, lasts more than a few weeks or keeps coming back
Urgent: loss of bladder or bowel control, or numbness around the genitals or bottom – call 112, 000 or your local emergency number`,
    body: `Back pain is one of the most common health problems in men, especially those who sit for long hours, lift heavy loads or do physical work. It can be very painful and worrying, but most back pain is not caused by anything serious and gets better within a few weeks.

## What is back pain?

Back pain is pain, stiffness or tension anywhere along the spine, most often in the lower back. The World Health Organization reports that low back pain is the leading cause of disability worldwide, affecting an estimated 619 million people in 2020. In most people no single cause is found; this is called **non-specific** back pain. When a nerve is irritated, pain can spread down one leg (**sciatica**).

## Common signs and symptoms

People with back pain may notice:

- an ache, stiffness or muscle spasm in the back;
- pain that is worse when bending, lifting, sitting for long or getting up;
- pain spreading to the buttock or down the leg, sometimes with tingling;
- difficulty standing straight or moving freely.

## Possible causes and contributing factors

- muscle or ligament strain from lifting, twisting or sudden movement;
- age-related wear of the spine's discs and joints;
- a bulging (slipped) disc pressing on a nerve;
- less often, conditions such as inflammatory arthritis, a fracture, infection or cancer.

## Lifestyle and health factors

Long periods of sitting, heavy or awkward lifting, little physical activity, weak core muscles, extra body weight, smoking, poor sleep and stress can all make back pain more likely or slower to settle. Worry and fear of movement can also keep pain going.

## When to seek medical attention

E> **Call 112 in India, 000 in Australia, or your local emergency number** if you have back pain with **loss of bladder or bowel control** or difficulty passing urine, **numbness around the genitals, bottom or inner thighs (the "saddle" area)**, new weakness or numbness in both legs, or new problems getting or keeping an erection. These can be signs of pressure on the nerves at the base of the spine (cauda equina syndrome), which needs urgent surgery to prevent lasting damage.

[[find-help]]

See a doctor urgently too if back pain follows a fall or injury, comes with fever or feeling very unwell, unexplained weight loss, a history of cancer, or is severe and constant, including at night. Book an appointment if pain lasts more than a few weeks or keeps returning.

## Diagnosis and standard medical assessment

A doctor or physiotherapist will ask how the pain started, where it spreads, how it affects your work and sleep, and check for red flags. They will examine your back, legs, reflexes and strength. Most people do **not** need an X-ray or scan; imaging is mainly used when a serious cause is suspected or before surgery. Your information is kept confidential.

## Available treatment approaches

Most back pain improves with staying active, gentle exercise and short-term pain relief advised by a doctor or pharmacist. Guidelines recommend exercise programmes and, for some people, manual therapy and psychological support as part of a wider plan. A [physiotherapist](/physiotherapy) can teach exercises and safe movement. A doctor may suggest stronger treatment or a specialist referral if pain is severe or a nerve is trapped; surgery is needed only for a small number of people.

## Ayurveda – traditional understanding and evidence

Ayurveda traditionally links back pain (*katishoola*) to an imbalance of *vata* and uses diet, rest, oil massage and routines to restore balance.

T> Traditional approaches such as gentle oil massage and warmth are used for comfort. They may help some people feel better, but they do not replace assessment for red flags or for pain that is not improving.

[evidence:limited] Good-quality research on Ayurvedic treatments for back pain is limited.

## Homoeopathy – traditional use and evidence limitations

Some people use Homoeopathy alongside other care for back pain.

S> There is no reliable evidence that Homoeopathy treats back pain. Do not let it delay medical assessment, especially if you have any red-flag symptoms.

## Herbal wellness – research and safety

[evidence:limited] The US National Institutes of Health reports that some topical preparations of cayenne may help relieve low back pain, and that practices such as yoga, tai chi and massage may help some people with long-term back pain.

Natural products can still cause side effects or interact with medicines. The US Food and Drug Administration has warned about pain and arthritis products sold with "natural" claims that contain hidden ingredients, which can be harmful.

## Lifestyle recommendations

- Stay as active as you can; bed rest usually slows recovery.
- Try [walking](/lifestyle-guidance/exercise/walking-for-health) and gentle [strength training](/lifestyle-guidance/exercise/strength-training-basics) as pain allows.
- Break up long periods of sitting and lift with your knees bent, keeping loads close.
- Work towards a [healthy weight](/lifestyle-guidance/weight-management/sustainable-weight-management) and [stop smoking](/lifestyle-guidance/special-topics/quitting-tobacco).

## Questions people ask

### Should I rest in bed until my back pain goes?

No. Gentle movement and normal activity, within comfort, usually help recovery more than bed rest.

### Do I need an X-ray or MRI?

Usually not. Scans often show age-related changes that are not causing the pain. A doctor will advise if one is needed.

### Will my back pain come back?

It can. Staying active and building strength are among the best ways to reduce the chance of further episodes.`,
    references: refs(R.nhsBackPain, R.whoLbp, R.niceNg59, R.nccihBack, R.fdaFraud),
    related: ["joint-pain-in-men", "exercise-and-fitness-for-men", "weight-management-for-men"],
  },
  {
    slug: "joint-pain-in-men",
    category: "mh-general",
    sort: 11,
    title: "Joint pain in men",
    summary: "Joint pain is common, especially in the knees, hips, hands and feet. It can come from injury, wear and tear (osteoarthritis), gout or inflammation. Learn the warning signs and how doctors assess it.",
    seoTitle: "Joint Pain in Men: Causes, Warning Signs and Care",
    seoDescription: "Joint pain in men: osteoarthritis, gout, injury and inflammatory arthritis, when a hot swollen joint is urgent, assessment and everyday joint care.",
    facts: `Also called: arthralgia, arthritis (when there is inflammation or joint damage)
Common signs: aching or stiff joints, swelling, reduced movement, pain on walking or using the joint
See a doctor: if pain lasts more than a few weeks, keeps returning, or a joint is swollen
Urgent: a hot, swollen joint with fever, or being unable to bear weight after injury`,
    body: `Joint pain can make everyday tasks, work and exercise harder. It is common, particularly as men get older or after years of sport or physical work. Many causes can be managed well, and keeping active is usually part of the answer.

## What is joint pain?

Joint pain is discomfort where two bones meet, such as the knee, hip, shoulder, hand or big toe. It may affect one joint or many, come on suddenly or build up slowly. The most common long-term cause is **osteoarthritis**, which the World Health Organization describes as affecting the whole joint, most often the knees, hips, spine and small joints of the hands.

## Common signs and symptoms

People with joint pain may notice:

- aching or sharp pain in a joint, often worse with use;
- stiffness, especially in the morning or after rest;
- swelling, warmth or redness;
- reduced movement, clicking or grinding;
- weakness or the joint "giving way".

## Possible causes and contributing factors

- **osteoarthritis** – gradual wear of the cartilage and changes in the joint;
- **gout** – sudden, very painful attacks, often in the big toe, caused by uric acid crystals;
- injuries such as sprains, strains or torn cartilage;
- **inflammatory arthritis**, such as rheumatoid arthritis or psoriatic arthritis;
- infections, including a joint infection or arthritis after some infections;
- overuse from repetitive work or sport.

## Lifestyle and health factors

Extra body weight puts more load on the knees and hips. Previous injuries, heavy physical work, little exercise and weak muscles add to risk. For gout, alcohol (especially beer and spirits), sugary drinks and large amounts of red meat or seafood can trigger attacks in some people. Smoking increases the risk of some types of inflammatory arthritis.

## When to seek medical attention

E> **Get urgent medical help** if a joint is suddenly hot, red and swollen and you feel unwell or have a fever (a joint infection needs same-day treatment), or if you cannot walk or put weight on a joint after a fall or injury, or a joint looks out of place. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

See a doctor if joint pain lasts more than a few weeks, keeps coming back, affects several joints, or comes with morning stiffness lasting more than about half an hour, a rash, or tiredness.

## Diagnosis and standard medical assessment

A doctor may ask which joints hurt, how it started, your work, sport and family history, and about alcohol and diet. They will examine the joint for swelling, movement and strength. Tests may include blood tests (for inflammation, uric acid or rheumatoid factors), an X-ray or ultrasound, and sometimes removing a little fluid from a swollen joint to check for crystals or infection. Your information is kept confidential.

## Available treatment approaches

Treatment depends on the cause and is decided by a doctor. Exercise and weight management are central for osteoarthritis, often with pain relief advised by a doctor or pharmacist and physiotherapy. Gout may be treated with medicines for attacks and, for frequent attacks, uric acid-lowering medicine taken regularly. Inflammatory arthritis is usually managed by a rheumatologist with medicines that calm the immune system. Joint injections or joint replacement surgery are options for some people.

## Ayurveda – traditional understanding and evidence

Ayurveda traditionally describes some joint conditions as *sandhivata* (associated with *vata*) and *amavata*, and uses diet, routines, oil massage and warmth.

T> Traditional joint care emphasises gentle movement, warmth and a balanced diet. These measures may help comfort, but swollen, hot or worsening joints need medical assessment.

[evidence:limited] Research on Ayurvedic preparations for arthritis is limited and of variable quality.

## Homoeopathy – traditional use and evidence limitations

Some people use Homoeopathy for joint aches.

S> There is no reliable evidence that Homoeopathy treats arthritis or gout. Do not delay medical care, especially for a hot, swollen joint.

## Herbal wellness – research and safety

[evidence:limited] Turmeric and curcumin are widely promoted for osteoarthritis. The US National Institutes of Health says there is not enough evidence to conclude they help, and that turmeric supplements have been linked to rare cases of liver injury.

The US Food and Drug Administration has warned about pain and arthritis products with "natural" claims that contain hidden ingredients. Tell your doctor about any supplement, especially if you take blood thinners.

## Lifestyle recommendations

- Keep moving: [low-impact activity such as walking](/lifestyle-guidance/exercise/walking-for-health) and [strength training](/lifestyle-guidance/exercise/strength-training-basics) support the joints.
- Work towards a [healthy weight](/lifestyle-guidance/weight-management/sustainable-weight-management) to reduce load on knees and hips.
- If you have gout, drink plenty of water and [keep alcohol low](/lifestyle-guidance/special-topics/alcohol-and-health).
- Warm up before sport and build up training slowly.

## Questions people ask

### Should I stop exercising if my joints hurt?

Usually not. Gentle, regular exercise often reduces pain over time. A doctor or physiotherapist can suggest what suits you.

### Is joint pain just part of getting older?

Osteoarthritis becomes more common with age, but pain can often be eased, and new or swollen joints should be checked.

### Is gout caused only by diet?

No. Genes, kidney function, some medicines and weight also play a part. Diet can trigger attacks in some people.`,
    references: refs(R.nhsJointPain, R.whoOa, R.nhsGout, R.nccihTurmeric, R.fdaFraud),
    related: ["back-pain-in-men", "weight-management-for-men", "exercise-and-fitness-for-men", "healthy-ageing-for-men"],
  },
  {
    slug: "digestive-problems-in-men",
    category: "mh-general",
    sort: 12,
    title: "Digestive problems in men",
    summary: "Indigestion, acid reflux, bloating, constipation and irritable bowel syndrome are common and often linked to diet, stress and lifestyle. Learn the red flags, such as blood in your stool, that need prompt care.",
    seoTitle: "Digestive Problems in Men: Symptoms and Red Flags",
    seoDescription: "Common digestive problems in men: indigestion, reflux, bloating, constipation and IBS, red flags that need prompt care, tests and everyday gut habits.",
    facts: `Also called: indigestion (dyspepsia), acid reflux, heartburn, irritable bowel syndrome (IBS)
Common signs: heartburn, bloating, tummy pain, burping, constipation, diarrhoea, feeling full quickly
See a doctor: if symptoms keep returning, or you notice any red flag
Urgent: blood in stool or vomit, unexplained weight loss, difficulty swallowing – see a doctor promptly`,
    body: `Almost everyone has an upset stomach from time to time. Ongoing digestive problems can affect sleep, work, appetite and mood, yet many men put off talking about them. Most causes are common and manageable, but a few symptoms should always be checked promptly.

## What is a digestive problem?

"Digestive problems" covers symptoms anywhere from the food pipe (oesophagus) to the bowel. Common examples are:

- **indigestion** – discomfort or burning in the upper tummy, often after eating;
- **acid reflux and heartburn** – stomach acid rising into the oesophagus, causing a burning feeling in the chest;
- **irritable bowel syndrome (IBS)** – a long-term condition with tummy pain, bloating and changes in bowel habit;
- **constipation** and **diarrhoea**.

## Common signs and symptoms

People with digestive problems may notice:

- heartburn, a sour taste or burping;
- bloating, wind or feeling full quickly;
- tummy pain or cramps, often eased by opening the bowels (common in IBS);
- constipation, diarrhoea, or switching between the two;
- nausea.

## Possible causes and contributing factors

- large, fatty, spicy or late-night meals;
- excess alcohol, caffeine or fizzy drinks;
- smoking;
- stress and anxiety, which affect the gut;
- some medicines, especially anti-inflammatory painkillers;
- infections, including *Helicobacter pylori* in the stomach;
- food intolerances, coeliac disease, ulcers or, less commonly, cancer.

## Lifestyle and health factors

Irregular meal times, eating quickly, low-fibre diets, not drinking enough water, extra weight around the tummy and lack of activity all contribute. Shift work and poor sleep can upset digestion too.

## When to seek medical attention

E> **See a doctor promptly** if you notice **blood in your stool** (red or black, tarry stools), **vomiting blood**, **unexplained weight loss**, **difficulty swallowing**, ongoing vomiting, a lump in your tummy, or a lasting change in bowel habit. These are not always serious, but they need checking without delay. Call 112 in India, 000 in Australia, or your local emergency number for severe tummy pain, heavy bleeding, or chest pain – chest pain can be a heart problem rather than heartburn.

[[find-help]]

See a doctor too if indigestion keeps returning, symptoms do not improve with simple changes, or you need antacids most days.

## Diagnosis and standard medical assessment

A doctor may ask about your symptoms, diet, alcohol, smoking, medicines, weight, stress and family history, and will usually examine your tummy. Tests may include blood tests (for example for anaemia or coeliac disease), a stool test, a breath or stool test for *H. pylori*, and sometimes an endoscopy or colonoscopy (a camera test) if a red flag is present. It is normal to feel embarrassed about bowel symptoms, but doctors discuss them every day, and your information is kept confidential.

## Available treatment approaches

Treatment depends on the cause. Doctors may recommend diet and lifestyle changes, and may prescribe medicines that reduce stomach acid, treat *H. pylori* infection with a course of antibiotics, or suggest treatments for IBS symptoms such as constipation, diarrhoea or cramps. Talking therapies can help some people with IBS. A medicine review may stop painkillers that irritate the stomach.

## Ayurveda – traditional understanding and evidence

Ayurveda places great importance on digestion, describing a "digestive fire" (*agni*) and linking poor digestion to many health problems.

T> Traditional advice includes eating at regular times, not overeating, eating freshly cooked food and avoiding heavy meals late at night. Much of this is consistent with modern advice, but red-flag symptoms still need medical tests.

[evidence:limited] There is limited good-quality research on Ayurvedic preparations for indigestion or IBS.

## Homoeopathy – traditional use and evidence limitations

Some people use Homoeopathy for indigestion or bowel symptoms.

S> There is no reliable evidence that Homoeopathy treats indigestion, reflux or IBS. Do not delay seeing a doctor, especially if you have blood in your stool, weight loss or difficulty swallowing.

## Herbal wellness – research and safety

[evidence:moderate] Peppermint oil has been studied for IBS. A review summarised by the US National Institutes of Health found it eased overall IBS symptoms and tummy pain better than a placebo, but it can cause side effects such as heartburn, acid reflux and nausea. It does not treat red-flag symptoms, which need a doctor.

Tell your doctor or pharmacist about any herbal or digestive product you use, as some can interact with medicines.

## Lifestyle recommendations

- Eat regular, smaller meals and avoid eating 3 to 4 hours before bed.
- Increase [dietary fibre](/lifestyle-guidance/nutrition/dietary-fibre) gradually and drink enough water.
- Keep [alcohol low](/lifestyle-guidance/special-topics/alcohol-and-health) and [stop smoking](/lifestyle-guidance/special-topics/quitting-tobacco).
- Be active most days and aim for a [healthy waist size](/lifestyle-guidance/weight-management/waist-circumference).
- Practise ways of [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

## Questions people ask

### Is blood in my stool always cancer?

No. Piles (haemorrhoids) are a common cause. But you cannot tell the cause yourself, so see a doctor promptly.

### Can stress really upset my stomach?

Yes. The gut and brain are closely linked, and stress can worsen indigestion and IBS.

### Is it safe to take antacids every day?

Occasional use is common, but needing them most days is a reason to see a doctor.`,
    references: refs(R.nhsIndigestion, R.nhsIbs, R.nhsBowelCancer, R.nccihPeppermint, R.nccihHomeopathy),
    related: ["weight-management-for-men", "healthy-eating-for-men", "stress-and-anxiety-in-men"],
  },
];
