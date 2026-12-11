// Men's Health – English seed content: Testosterone & hormones (mh-hormones).
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  hmLowT: "Low testosterone (androgen deficiency) – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/low-testosterone",
  hmBreastCa: "Male breast cancer – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/breast-cancer",
  hdT: "Testosterone – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/anatomy/hormones/testosterone",
  hdGyn: "Gynaecomastia – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/hormonal-diseases/gynaecomastia",
  hdSteroids: "Anabolic steroids – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/medicines/anabolic-steroids",
  nhsMaleMeno: "The 'male menopause' – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/male-menopause/",
  nhsGyn: "Gynaecomastia – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/gynaecomastia/",
  nhsTired: "Tiredness and fatigue – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/tiredness-and-fatigue/",
  nhsSteroids: "Anabolic steroid misuse – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/anabolic-steroid-misuse/",
  nhsHypothyroid: "Underactive thyroid (hypothyroidism) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/",
  mlTTest: "Testosterone test – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/003707.htm",
  mlHypogonadism: "Hypogonadism – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/001195.htm",
  mlGyn: "Breast enlargement in males – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/003165.htm",
  mlAgeingMuscle: "Aging changes in the bones, muscles and joints – MedlinePlus Medical Encyclopedia (US National Library of Medicine), accessed 2026. https://medlineplus.gov/ency/article/004015.htm",
  mlHairLoss: "Hair loss – MedlinePlus (US National Library of Medicine), accessed 2026. https://medlineplus.gov/hairloss.html",
  bhcFatigue: "Fatigue – Better Health Channel (Victorian Government, Australia), accessed 2026. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/fatigue",
  fdaTainted: "Sexual enhancement and energy product notifications (products with hidden drug ingredients) – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Men's Health – Testosterone & hormones. General education only; awaiting qualified medical review. */
export const MENS_HORMONES: SeedArticle<MensHealthCategorySlug>[] = [
  {
    slug: "low-testosterone",
    category: "mh-hormones",
    sort: 1,
    title: "Low testosterone (androgen deficiency)",
    summary: "What low testosterone is, the signs people may notice, why it needs repeated morning blood tests and a doctor to diagnose, and why testosterone therapy is a prescribed medicine that needs monitoring.",
    seoTitle: "Low Testosterone in Men: Signs, Tests and Care",
    seoDescription: "Low testosterone explained simply: common signs, causes, why repeated morning blood tests and a doctor are needed, and what treatment involves.",
    facts: `Also called: androgen deficiency, male hypogonadism
Common signs: low energy, low sex drive, fewer erections, low mood, less muscle strength, more body fat
See a doctor: if signs last for weeks or affect daily life; diagnosis needs blood tests
Testosterone therapy: prescription only, needs regular check-ups, not a fertility treatment`,
    body: `Testosterone is the main male sex hormone. It helps with sex drive, sperm production, muscle and bone strength, and making blood cells. Low testosterone is a real, treatable medical condition, but it is easy to confuse with many common problems.

## What is low testosterone?

Doctors call it **androgen deficiency** or **hypogonadism**. It happens when the testicles do not make enough testosterone, or when the signal from the pituitary gland in the brain is not working properly. Healthy Male (Andrology Australia) points out that one lower-than-expected result does **not** necessarily mean androgen deficiency: short-term illness and conditions such as diabetes can lower the level for a while.

## Common signs and symptoms

People with low testosterone may notice one or more of:

- low energy, feeling weak or tired
- low sex drive and fewer erections
- low mood, poor concentration or forgetfulness
- poor sleep or daytime sleepiness
- less muscle mass and strength, and more body fat
- swollen or tender breasts, or less facial and body hair

None of these signs is specific: each can also come from stress, poor sleep, depression or other illness. That is why testing matters.

## Possible causes and contributing factors

- **Problems in the testicles (primary hypogonadism):** genetic conditions such as Klinefelter syndrome, undescended testicles, injury, some infections such as mumps, or iron overload (haemochromatosis).
- **Problems with the brain's signal (secondary hypogonadism):** pituitary conditions, some genetic syndromes, injury.
- **Other factors:** obesity, type 2 diabetes, long-term illness, some medicines (such as opioid pain medicines and corticosteroids) and stopping anabolic steroids.

## Lifestyle and health factors

Carrying extra weight around the waist, poorly controlled diabetes, heavy drinking, very poor sleep and long periods of stress can all affect hormone levels and how a person feels. healthdirect notes that getting diabetes under control and losing weight can improve testosterone levels.

## When to seek medical attention

!> See a doctor if signs such as low energy, low sex drive or low mood last for several weeks or are affecting daily life, relationships or work. Also see a doctor if you notice a breast lump, very small or changing testicles, or difficulty having a child with a partner.

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

Diagnosis is made by a doctor, not by a symptom quiz. A doctor may:

- ask about symptoms, sleep, mood, medicines, alcohol, steroid use and sexual health (routine and confidential)
- examine you, including the testicles and breasts
- arrange a blood test for testosterone, **taken early in the morning** (often fasting), when levels are usually highest
- **repeat the test** on another morning, because levels vary from day to day and one low result is not enough to confirm deficiency
- check other hormones (such as LH and FSH), iron levels, blood sugar and other causes

Laboratory ranges differ, so a doctor needs to interpret results. Some people are referred to an endocrinologist or urologist.

## Available treatment approaches

- **Treating the cause** – for example, reviewing medicines, managing diabetes or weight, or treating a pituitary problem.
- **Testosterone therapy** – gels, injections, patches or capsules, prescribed by a doctor only after deficiency is confirmed. It needs regular blood tests and check-ups. Possible effects include acne, hair loss, higher red blood cell levels and changes in PSA (a prostate blood test).
- **Not a fertility treatment** – testosterone therapy can reduce sperm production and fertility. healthdirect advises it is not prescribed to men planning to have a child; other options exist, so tell your doctor if fertility matters to you.

## Ayurveda – traditional understanding and evidence

T> In Ayurveda, vitality, strength and reproductive health are linked with *ojas* and *shukra dhatu*, and *vajikarana* is the traditional branch concerned with vitality and reproduction. Practitioners traditionally focus on diet, daily routine, sleep and digestion.

[evidence:traditional] These ideas come from traditional texts. They have not been shown to diagnose or correct androgen deficiency, and they are not a substitute for blood tests and a doctor's care.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used with an individualised, whole-person approach. There is no reliable scientific evidence that it treats low testosterone. Please do not delay or replace medical assessment.

## Herbal wellness – research and safety

[evidence:limited] Some herbs have been studied in small trials for hormone levels or energy. Results are inconsistent, products vary in strength and quality, and none has been shown to treat androgen deficiency.

!> Be very careful with "testosterone boosters", "T boosters" and steroids sold online or in gyms. Regulators such as the US FDA have repeatedly found "male enhancement" and energy products that contain hidden prescription drugs. Unprescribed testosterone or anabolic steroids can shrink the testicles, lower sperm count and harm the heart and liver.

## Lifestyle recommendations

- Aim for a healthy waist size: see [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management).
- Build strength with regular exercise: see [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- Protect sleep, limit alcohol, and seek help to [quit tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).

## Questions people ask

### Can a single blood test tell if my testosterone is low?

No. Levels vary, so doctors usually need two morning tests plus symptoms to confirm a diagnosis.

### Will testosterone therapy help me have a baby?

No. It can lower sperm production. If you are trying for a child, talk to a doctor about other approaches. See [male infertility](/mens-health/male-infertility).

### Is it normal for testosterone to fall with age?

A slow decline is normal. Many symptoms in middle age have other causes. See [age-related hormonal changes](/mens-health/age-related-hormonal-changes).`,
    references: refs(R.hmLowT, R.hdT, R.mlTTest, R.mlHypogonadism, R.fdaTainted),
    related: ["testosterone-deficiency-symptoms", "andropause", "male-hormonal-fertility-concerns", "erectile-dysfunction"],
  },
  {
    slug: "male-hormonal-imbalance",
    category: "mh-hormones",
    sort: 2,
    title: "Hormonal imbalance in men",
    summary: "A plain-language guide to hormone problems in men – testosterone, thyroid, prolactin, oestrogen and blood sugar – the signs they can cause, and why blood tests and a doctor are needed to find the real cause.",
    seoTitle: "Hormonal Imbalance in Men: Signs and Assessment",
    seoDescription: "How hormone problems in men can show up, the many possible causes, how a doctor checks hormones with blood tests, and safe next steps.",
    facts: `Also called: endocrine problems, hormone disorders
Common signs: tiredness, weight change, low sex drive, mood changes, breast swelling, hair or skin changes
See a doctor: if symptoms last for weeks; hormone problems need blood tests to confirm
Hormone tests: should be ordered and explained by a doctor`,
    body: `Hormones are chemical messengers made by glands such as the thyroid, the pituitary gland, the adrenal glands, the pancreas and the testicles. They control energy, mood, sex drive, sperm production and how the body uses food.

## What is male hormonal imbalance?

"Hormonal imbalance" is not a single diagnosis; it means one or more hormones is too high or too low. In men, doctors most often look for:

- **low testosterone** (hypogonadism) – from the testicles or the pituitary gland
- **thyroid problems** – an underactive or overactive thyroid
- **high prolactin** – sometimes from a small, usually non-cancerous pituitary growth or from some medicines
- **too much oestrogen activity** relative to testosterone – which can cause breast tissue to grow
- **blood sugar problems** – insulin resistance and type 2 diabetes

## Common signs and symptoms

People with a hormone problem may notice:

- tiredness or low energy that does not improve with rest
- weight gain or unexplained weight loss
- low sex drive or erection problems
- low mood, irritability or poor concentration
- swollen or tender breasts
- less body or facial hair, or skin changes
- feeling cold or hot all the time, or a racing heart
- feeling very thirsty and passing urine often

These signs overlap with stress, poor sleep, depression and many other conditions. Only testing can tell them apart.

## Possible causes and contributing factors

- conditions of the testicles, pituitary gland, thyroid or adrenal glands
- genetic conditions (for example Klinefelter syndrome)
- some medicines, such as corticosteroids, opioid pain medicines, and some heartburn, prostate and antidepressant medicines
- anabolic steroids and unprescribed testosterone, and stopping them
- obesity, type 2 diabetes, liver or kidney disease
- serious illness, rapid weight loss or under-eating

## Lifestyle and health factors

Waist size, sleep, alcohol, activity and stress all influence hormone balance. Improving them will not fix a hormone disease, but helps when weight or diabetes is involved.

## When to seek medical attention

!> See a doctor if symptoms last more than a few weeks, keep getting worse, or are affecting your daily life. See a doctor promptly for a new breast lump, nipple discharge, a change in a testicle, ongoing headaches with vision changes, or unexplained weight loss.

E> Get emergency help (call 112 in India, 000 in Australia, or your local emergency number) for chest pain, severe breathlessness, fainting, or severe confusion.

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about your symptoms, medicines, supplements, alcohol, any steroid or gym products, sleep, mood and sexual health. These questions are routine and confidential. They may examine your weight, blood pressure, thyroid, breasts and testicles.

Blood tests are chosen to match your symptoms. They may include morning testosterone (usually repeated), LH and FSH, prolactin, thyroid function, blood sugar, iron studies and a full blood count. Results must be interpreted by a doctor, because "normal" ranges vary between laboratories and with age, time of day and illness. Some people are referred to an endocrinologist.

## Available treatment approaches

Treatment depends on the cause. It may include treating thyroid disease, adjusting a medicine that affects hormones, managing diabetes or weight, treating a pituitary condition, or prescribing hormone replacement such as testosterone when a deficiency is confirmed. Hormone treatments are prescription medicines that need regular check-ups and blood tests.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes health as a balance of the *doshas* and healthy tissues (*dhatus*), and places weight on digestion (*agni*), daily routine (*dinacharya*) and sleep.

[evidence:traditional] These are traditional concepts, not hormone measurements. There is no reliable evidence that Ayurvedic approaches diagnose or correct hormone disorders. Use them, if at all, alongside medical care, and tell your doctor about any products you take.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used with an individualised approach to the whole person. There is no reliable evidence that it treats hormone disorders. Do not use it in place of tests or prescribed treatment.

## Herbal wellness – research and safety

[evidence:limited] Some herbs and supplements are marketed for "hormone balance". Research is mostly small and inconsistent, and some products can interfere with thyroid tests or with prescribed medicines.

!> Avoid "testosterone boosters" and steroids sold online or in gyms. Regulators such as the US FDA have repeatedly found products with hidden drug ingredients. Unprescribed hormones can themselves cause a hormone imbalance.

## Lifestyle recommendations

- Eat regular, balanced meals: see [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).
- Keep active and check your [waist circumference](/lifestyle-guidance/weight-management/waist-circumference).
- Keep a regular sleep routine: see [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- Limit alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### Can I test my hormones with a home kit?

Home kits give a number without context. Levels vary with time of day and illness, so it is safer to test through a doctor.

### Can stress cause hormone imbalance?

Long-term stress and poor sleep affect how you feel and can influence hormones, but they can also cause similar symptoms without any hormone disease. A doctor can help sort this out.

### Is thyroid disease common in men?

The commonest cause of an underactive thyroid is more frequent in women, but anyone can get it. Thyroid problems can cause tiredness, weight change and low mood. A simple blood test can check.`,
    references: refs(R.mlHypogonadism, R.hdT, R.nhsHypothyroid, R.mlGyn, R.nhsTired),
    related: ["low-testosterone", "gynaecomastia", "low-energy-and-vitality", "fatigue-and-weakness"],
  },
  {
    slug: "testosterone-deficiency-symptoms",
    category: "mh-hormones",
    sort: 3,
    title: "Symptoms of testosterone deficiency",
    summary: "The signs that can go with low testosterone, why the same signs often have other causes, why testing needs a doctor and repeated morning blood tests, and why buying testosterone or 'T boosters' online is risky.",
    seoTitle: "Testosterone Deficiency Symptoms: What They Can Mean",
    seoDescription: "Signs linked to low testosterone, other common causes of the same symptoms, how doctors test properly, and the risks of buying testosterone online.",
    facts: `Common signs: low sex drive, fewer erections, tiredness, low mood, less muscle, more body fat
See a doctor: for symptoms lasting weeks; a doctor arranges and repeats morning blood tests
Testosterone: a prescription medicine; it is not a fertility treatment and can lower sperm production
Avoid: testosterone, steroids or "T boosters" bought online or at gyms`,
    body: `Many men search online for "low T symptoms" after feeling tired, flat or less interested in sex. These worries are common and understandable. The signs of testosterone deficiency are real, but they are also shared with many other everyday problems. This page explains what to look for and how to get a proper answer safely.

## What is testosterone deficiency?

Testosterone deficiency (also called androgen deficiency or hypogonadism) means the body is not making enough testosterone to work normally. It is diagnosed by a doctor using **both** symptoms **and** repeated blood tests. Symptoms alone are not enough, and one low blood result alone is not enough either. See [low testosterone](/mens-health/low-testosterone) for more about the condition.

## Common signs and symptoms

Sexual signs:

- low sex drive (libido)
- fewer morning or spontaneous erections, or erection problems

General signs:

- tiredness and low energy
- low mood, irritability, poor concentration or forgetfulness
- poor sleep or daytime sleepiness
- hot flushes or sweats (less common)

Body changes:

- less muscle bulk and strength, and more body fat
- swollen or tender breasts
- less facial and body hair
- small or soft testicles
- weaker bones over time (osteoporosis)

## Possible causes and contributing factors

Testosterone deficiency can come from problems in the testicles or in the pituitary gland, genetic conditions such as Klinefelter syndrome, injury, some infections, some medicines (such as opioids and corticosteroids), stopping anabolic steroids, and obesity or type 2 diabetes.

The **same symptoms** are very often caused by other things: poor sleep or sleep apnoea, stress, depression or anxiety, thyroid problems, anaemia, diabetes, heavy drinking, relationship strain, or the side effects of medicines.

## Lifestyle and health factors

Weight around the waist, inactivity, alcohol, smoking and short sleep can make people feel tired and less interested in sex, and can affect hormone levels. Improving these is worthwhile whether or not a hormone problem is found.

## When to seek medical attention

!> See a doctor if these signs last for more than a few weeks, are getting worse, or are affecting your relationships, work or mood. See a doctor promptly for a breast lump, a change in a testicle, or headaches with vision changes.

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

Talking about sex drive and erections can feel awkward, but doctors discuss these topics every day, and your conversation is confidential. A doctor may:

- ask about your symptoms, sleep, mood, medicines, alcohol and any supplements or steroids
- examine you, including the testicles and breasts
- arrange a testosterone blood test **early in the morning**, when levels are usually highest
- **repeat** the test on a different day to confirm a low result
- check other hormones and look for other causes, such as thyroid disease, anaemia or diabetes

## Available treatment approaches

If another cause is found, it is treated first. If deficiency is confirmed, a doctor may prescribe testosterone therapy and arrange regular blood tests and reviews.

!> Testosterone therapy is **not** a fertility treatment. It can reduce sperm production. If you hope to have a child now or later, tell your doctor before any hormone treatment.

Testosterone therapy may cause side effects such as acne, hair loss, raised red blood cell levels and changes in PSA, which is why monitoring matters.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links vitality and sexual energy with *shukra dhatu* and *ojas*, and the traditional branch called *vajikarana* is concerned with vitality and reproduction.

[evidence:traditional] These are traditional ideas. There is no reliable evidence that Ayurvedic approaches treat testosterone deficiency, and they should not delay blood tests or medical assessment.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it treats testosterone deficiency or its symptoms. Please see a doctor first.

## Herbal wellness – research and safety

[evidence:limited] A few herbs have been tested in small studies for testosterone levels or sex drive. Findings are mixed and do not show that any herb treats deficiency.

!> Do not buy testosterone, steroids or "testosterone boosters" online, in gyms or from unregistered sellers. Regulators such as the US FDA have repeatedly found "male enhancement" and energy products with hidden prescription drugs, which can be dangerous, especially for people taking heart medicines such as nitrates. Unprescribed testosterone and steroids can shrink the testicles, lower sperm count and harm the heart and liver.

## Lifestyle recommendations

- Move every day and build strength: see [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise).
- Protect sleep: see [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- Manage stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

## Questions people ask

### Do these symptoms mean my testosterone is low?

Not necessarily. Many people with these symptoms have normal testosterone. A doctor can look at the whole picture and arrange the right tests.

### Are online "T boosters" safe?

They are not a safe shortcut. Some products have been found to contain hidden drugs, and their claims are usually not backed by good evidence.

### Can testosterone therapy affect fertility?

Yes. It can lower sperm production. See [hormonal fertility concerns](/mens-health/male-hormonal-fertility-concerns).`,
    references: refs(R.hmLowT, R.hdT, R.nhsSteroids, R.fdaTainted, R.mlTTest),
    related: ["low-testosterone", "low-libido", "male-hormonal-fertility-concerns", "erectile-dysfunction"],
  },
  {
    slug: "low-energy-and-vitality",
    category: "mh-hormones",
    sort: 4,
    title: "Low energy and vitality in men",
    summary: "Feeling tired, flat or 'not yourself' is common. Low testosterone is only one possible cause; sleep, stress, depression, thyroid problems, anaemia, diabetes and medicines are far more common. Learn when to see a doctor.",
    seoTitle: "Low Energy in Men: Common Causes and When to Get Help",
    seoDescription: "Why men feel tired or low in energy – sleep, stress, depression, thyroid, anaemia, diabetes, hormones – and when to see a doctor for tests.",
    facts: `Also called: fatigue, tiredness, lack of drive
Common signs: tired most days, low motivation, poor concentration, needing more rest, low sex drive
See a doctor: if tired for a few weeks without a clear reason, or with weight loss or mood changes
Urgent: chest pain, severe breathlessness or thoughts of suicide need help now`,
    body: `Almost everyone feels tired sometimes. But when tiredness goes on for weeks, or you feel you have lost your "spark", it is worth paying attention. Advertisements often blame low testosterone, but in most people the cause is something else – and often something that can be treated.

## What is low energy and vitality?

Low energy (fatigue) means feeling tired, drained or lacking drive most of the time, even after rest. People may describe it as low vitality, low stamina or "running on empty". It is a symptom, not a diagnosis, so the aim is to find the cause.

## Common signs and symptoms

- feeling tired most days, or waking unrefreshed
- low motivation and less enjoyment of usual activities
- poor concentration or memory
- needing more rest after normal tasks
- low sex drive
- irritability or low mood

## Possible causes and contributing factors

NHS and Better Health Channel guidance lists many common causes of tiredness. Most are **not** hormonal:

- **Sleep problems** – too little sleep, insomnia, shift work, or sleep apnoea (loud snoring, gasping or choking at night, daytime sleepiness).
- **Mental health** – stress, depression, anxiety, grief or burnout.
- **Lifestyle** – irregular meals, little physical activity, alcohol, drugs or smoking.
- **Medical conditions** – iron-deficiency anaemia, an underactive or overactive thyroid, diabetes, infections, heart, kidney or liver disease, and less often cancer or chronic fatigue syndrome.
- **Medicines** – some medicines cause drowsiness.
- **Hormones** – low testosterone can cause tiredness, but it is one cause among many.

## Lifestyle and health factors

Long working hours, caring duties, screen use late at night, heavy meals, dehydration and too much caffeine can all drain energy. Inactivity can feel restful but often makes tiredness worse over time.

## When to seek medical attention

!> See a doctor if you have felt tired for a few weeks and are not sure why, if tiredness is affecting daily life, or if it comes with weight loss, mood changes, feeling very thirsty, passing urine often, or snoring with gasping at night.

E> Call 112 in India, 000 in Australia, or your local emergency number for chest pain, severe breathlessness, fainting, or sudden weakness of the face, arm or leg.

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about your sleep, work, mood, diet, alcohol, medicines and any supplements, and may use a short questionnaire about mood. They may check your weight, blood pressure, heart and thyroid. Blood tests are chosen to suit your symptoms and may include a full blood count (for anaemia), iron studies, thyroid function, blood sugar, kidney and liver tests, and sometimes a morning testosterone test (repeated if low). This conversation is confidential.

## Available treatment approaches

Treatment depends on the cause. It may include treatment for anaemia, thyroid disease or diabetes; support for sleep, including assessment for sleep apnoea; talking therapies such as cognitive behavioural therapy (CBT) or medicines for depression or anxiety; a review of medicines; or hormone treatment if a deficiency is confirmed. A doctor may refer you to a specialist if the cause is unclear.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally connects energy and vitality with *ojas*, strong digestion (*agni*) and a steady daily routine (*dinacharya*), including regular sleep and meals.

[evidence:traditional] Regular routines, sleep and balanced meals are sensible habits. There is no reliable evidence that Ayurvedic products treat the medical causes of fatigue, so they should not replace a medical check.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it treats fatigue or its underlying causes. Please see a doctor so that treatable causes are not missed.

## Herbal wellness – research and safety

[evidence:limited] Some herbs are promoted as "energy" or "stamina" products. Studies are generally small and of mixed quality.

!> Be careful with "energy", "stamina" or "male vitality" products sold online. The US FDA has repeatedly warned about sexual enhancement and energy products with hidden drug ingredients. Iron supplements should only be taken if a blood test shows you need them.

## Lifestyle recommendations

- Keep regular sleep and wake times: see [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- Start gentle activity, such as [walking for health](/lifestyle-guidance/exercise/walking-for-health).
- Eat regular balanced meals: see [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).
- Look after your mind: see [understanding depression](/lifestyle-guidance/mental-wellness/understanding-depression).
- Cut back on alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### Should I ask for a testosterone test?

It is reasonable to ask, but a doctor will usually look for common causes as well, such as sleep problems, anaemia, thyroid disease, diabetes and depression.

### Can depression show up as tiredness?

Yes. Many men with depression notice tiredness, poor sleep and low drive more than sadness. See [depression in men](/mens-health/depression-in-men).

### Will energy drinks help?

They may give a short lift but can disturb sleep and make tiredness worse later.`,
    references: refs(R.nhsTired, R.bhcFatigue, R.nhsHypothyroid, R.hmLowT),
    related: ["fatigue-and-weakness", "low-testosterone", "depression-in-men", "poor-sleep-in-men"],
  },
  {
    slug: "loss-of-muscle-mass",
    category: "mh-hormones",
    sort: 5,
    title: "Loss of muscle mass and strength in men",
    summary: "Why men can lose muscle and strength – ageing, inactivity, under-eating, illness, diabetes, thyroid problems, medicines and sometimes low testosterone – when to see a doctor, and why steroids are not the answer.",
    seoTitle: "Loss of Muscle Mass in Men: Causes and Safe Steps",
    seoDescription: "Common reasons men lose muscle and strength, including ageing, inactivity, illness and hormones, when to see a doctor and how to rebuild safely.",
    facts: `Also called: muscle wasting; age-related muscle loss is called sarcopenia
Common signs: weaker grip, thinner arms or legs, tiring quickly, trouble with stairs or lifting
See a doctor: for unexplained muscle loss, weight loss or weakness that is getting worse
Urgent: sudden weakness of the face, arm or leg is an emergency`,
    body: `Muscle keeps us strong, steady on our feet and able to do everyday tasks. Losing some muscle with age is normal, but faster or unexplained loss can be a sign of a health problem. The good news is that muscle responds to use at any age.

## What is loss of muscle mass?

Loss of muscle mass means the muscles become smaller and weaker. MedlinePlus explains that lean body mass decreases with age, partly because muscle tissue shrinks, and that in men these changes can begin as early as the 20s. Loss linked to ageing is called **sarcopenia**. Muscle can also be lost more quickly because of illness, inactivity, poor nutrition or hormone problems.

## Common signs and symptoms

- thinner arms, legs or shoulders
- weaker grip, or difficulty opening jars or carrying bags
- difficulty climbing stairs or getting up from a chair
- tiring quickly during physical tasks
- poorer balance or more stumbles
- gaining fat while losing muscle, even if weight is stable

## Possible causes and contributing factors

Most causes are **not** hormonal:

- **Ageing** and, above all, **inactivity** – long periods of sitting, bed rest or injury.
- **Not eating enough**, especially not enough protein, or rapid weight loss.
- **Long-term conditions** – diabetes, an overactive thyroid, heart, lung, kidney or liver disease, rheumatoid arthritis, infections and cancer.
- **Medicines** – long courses of corticosteroid (steroid) tablets.
- **Nerve or muscle diseases** – less common, but important.
- **Low mood and poor sleep** – which reduce activity and appetite.
- **Hormones** – low testosterone can reduce muscle bulk and strength, and stopping anabolic steroids can cause a sudden drop.

## Lifestyle and health factors

Sitting for long hours, skipping meals, heavy drinking and smoking all make muscle loss more likely. Regular strength exercise is the most powerful protective habit.

## When to seek medical attention

!> See a doctor if you are losing muscle or weight without trying, if weakness is getting worse, if you have muscle pain or cramps that do not settle, or if you have had falls.

E> Sudden weakness or numbness of the face, arm or leg, trouble speaking, or chest pain with breathlessness is an emergency. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask about your activity, diet, weight changes, medicines, alcohol and any steroid or supplement use. They may check strength, walking speed, balance and weight. Blood tests may include a full blood count, blood sugar, thyroid, kidney and liver function, and sometimes a morning testosterone test (repeated to confirm a low result). The discussion is confidential.

## Available treatment approaches

- treating the underlying condition, such as diabetes or thyroid disease
- reviewing medicines that affect muscle
- referral to a physiotherapist or exercise professional for a safe strength programme
- dietary advice from a dietitian, especially for older adults or people with illness
- testosterone therapy only when a deficiency is confirmed, prescribed and monitored by a doctor

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes muscle tissue as *mamsa dhatu*, nourished by good digestion, wholesome food and regular activity (*vyayama*).

[evidence:traditional] These ideas support regular exercise and balanced meals. There is no reliable evidence that Ayurvedic products rebuild muscle or treat the medical causes of muscle loss.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it prevents or treats muscle loss. Please do not delay medical assessment.

## Herbal wellness – research and safety

[evidence:limited] Some herbal products are marketed for strength or "muscle gain". Research is limited and products vary widely.

!> Avoid anabolic steroids, "testosterone boosters" and unlabelled gym supplements. The NHS warns that steroid misuse can cause reduced sperm count, shrunken testicles, breast development, heart attack, stroke and liver problems. Some "male" products have been found by the US FDA to contain hidden drug ingredients.

## Lifestyle recommendations

- Do muscle-strengthening activity regularly each week: see [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- Include protein in every meal (dal, pulses, curd, paneer, eggs, fish or chicken): see [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).
- Break up long sitting with short walks: see [walking for health](/lifestyle-guidance/exercise/walking-for-health).
- Read more in [muscle building](/mens-health/muscle-building).

## Questions people ask

### Is it too late to build muscle after 50?

No. Muscles respond to strength exercise at any age. Start gently and increase slowly, ideally with guidance if you have health conditions.

### Do I need protein powders?

Most people can meet their needs from food. A dietitian can advise if you have a medical condition or a low appetite.

### Can low testosterone cause muscle loss?

It can contribute, but inactivity, ageing, illness and diet are more common causes. A doctor can check with blood tests.`,
    references: refs(R.mlAgeingMuscle, R.hmLowT, R.hdT, R.nhsSteroids),
    related: ["low-testosterone", "muscle-building", "fatigue-and-weakness", "healthy-ageing-for-men"],
  },
  {
    slug: "reduced-body-hair",
    category: "mh-hormones",
    sort: 6,
    title: "Reduced body or facial hair in men",
    summary: "How much body hair a man has varies naturally with family background and age. A noticeable loss of body or facial hair can sometimes point to low testosterone, thyroid problems or a skin condition, and is worth checking with a doctor.",
    seoTitle: "Reduced Body Hair in Men: Causes and When to Check",
    seoDescription: "Why some men have less body or facial hair, normal variation versus a change, possible hormone and skin causes, and when to see a doctor.",
    facts: `Common signs: thinning chest, leg or facial hair, slower beard growth, patchy hair loss
See a doctor: if hair loss is new or with tiredness, low sex drive, breast swelling or patches
Normal variation: body hair amount differs greatly between families and populations`,
    body: `Men differ hugely in how much body and facial hair they have. Some have very little all their lives, and that is completely normal. What matters more is a **change** – hair that used to grow well but is now thinning or falling out – especially when it comes with other symptoms.

## What is reduced body hair?

Reduced body hair means less hair than before on the face, chest, underarms, pubic area, arms or legs, or hair that grows more slowly. Body and facial hair growth in men depends on androgens such as testosterone, as well as on genes. Reduced body hair is a sign, not a diagnosis.

## Common signs and symptoms

- needing to shave less often, or a thinner beard
- thinning hair on the chest, underarms or pubic area
- smooth, hairless patches on the legs or arms
- round bald patches in the beard or on the body
- dry, brittle hair together with dry skin

## Possible causes and contributing factors

- **Normal variation** – genes and family background.
- **Ageing** – body hair often thins gradually with age.
- **Low testosterone (hypogonadism)** – MedlinePlus lists loss of body hair as a reason to see a doctor, and healthdirect lists less facial and body hair growth among the possible signs of low testosterone.
- **Thyroid problems** – an underactive thyroid can cause dry hair or hair loss.
- **Alopecia areata** – an autoimmune condition causing patchy hair loss, including in the beard.
- **Medicines and treatments** – such as chemotherapy, and some hormone treatments for prostate conditions.
- **Friction and grooming** – tight clothing, sports gear or repeated hair removal.
- **Poor circulation** – hair loss on the lower legs can sometimes go with reduced blood flow.

## Lifestyle and health factors

Smoking, poorly controlled diabetes and inactivity affect circulation and general health. Severe stress, crash dieting or a serious illness can also cause temporary hair shedding.

## When to seek medical attention

!> See a doctor if body or facial hair loss is new or noticeable, or if it comes with tiredness, low sex drive, erection problems, breast swelling, changes in the testicles, round bald patches, or pain in the legs when walking. Also see a doctor if a teenager does not develop body hair as expected during puberty.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask when the change started, about other symptoms, medicines, supplements or steroid use, and family history. They may look at the skin, hair pattern and, if needed, examine the testicles and breasts and check the pulses in the feet. Blood tests may include thyroid function and, where symptoms fit, a morning testosterone test that is repeated to confirm a low result. This is a routine, confidential assessment.

## Available treatment approaches

Treatment depends on the cause: managing thyroid disease, treating alopecia areata with the help of a dermatologist, reviewing medicines, improving circulation, or – if deficiency is confirmed – testosterone therapy prescribed and monitored by a doctor. Normal variation needs no treatment.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links hair with the health of the tissues (*dhatus*) and with balanced *doshas*, and places weight on diet and daily routine.

[evidence:traditional] These are traditional explanations. There is no reliable evidence that Ayurvedic products restore body hair lost because of hormone, thyroid or autoimmune conditions.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it treats loss of body hair or its causes. Please have the cause checked by a doctor.

## Herbal wellness – research and safety

[evidence:none] We found no good-quality evidence that herbal products restore body or facial hair lost through hormone or thyroid problems.

!> Avoid "testosterone boosters", steroids or hormone creams bought online. Unprescribed hormones can upset your natural hormone balance, and some "male" products have been found by regulators to contain hidden drug ingredients.

## Lifestyle recommendations

- Eat a varied, balanced diet: see [balanced diet explained](/lifestyle-guidance/healthy-diet/balanced-diet-explained).
- Stop smoking to protect circulation: see [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Be gentle with hair removal and tight clothing.

## Questions people ask

### Is having little body hair a sign of low testosterone?

Not on its own. Many men with normal hormones have little body hair. A change, plus other symptoms, is more meaningful.

### Does body hair grow back?

It depends on the cause. Hair lost to friction or temporary illness often grows back. A doctor can help find the cause.

### Is this related to balding on the scalp?

Not usually. Common male-pattern scalp hair loss is a different process. See [male hair loss](/mens-health/male-hair-loss).`,
    references: refs(R.mlHypogonadism, R.hdT, R.hmLowT, R.nhsHypothyroid, R.mlHairLoss),
    related: ["low-testosterone", "male-hair-loss", "male-hormonal-imbalance"],
  },
  {
    slug: "gynaecomastia",
    category: "mh-hormones",
    sort: 7,
    title: "Gynaecomastia (enlarged breast tissue in men)",
    summary: "Gynaecomastia is common, especially during puberty and in older men. It is often harmless, but some medicines, anabolic steroids and health conditions can cause it, and any new breast lump should be checked by a doctor.",
    seoTitle: "Gynaecomastia: Causes, Checks and Treatment Options",
    seoDescription: "Enlarged breast tissue in boys and men: why it is common in puberty, medicines and steroids that can cause it, and why a new lump needs a doctor.",
    facts: `Also called: male breast enlargement
Common signs: swelling under the nipple, breast tenderness or soreness, one or both sides
See a doctor: for any new breast lump, nipple discharge or bleeding, or skin changes
Puberty: more than half of boys develop some breast enlargement; it usually settles`,
    body: `Many boys and men feel embarrassed about breast swelling, but it is very common and doctors see it often. Gynaecomastia is often harmless and may settle on its own. It is still important to get any new lump checked, because breast cancer, although rare, can occur in men.

## What is gynaecomastia?

Gynaecomastia is a growth of breast gland tissue in boys or men. It happens when the balance between the hormones oestrogen and testosterone shifts. It can affect one or both breasts. It is different from **pseudo-gynaecomastia**, where the chest looks larger because of extra fat rather than gland tissue.

It is common at three stages of life:

- **Newborn babies** – from the mother's hormones; it fades by itself.
- **Puberty** – MedlinePlus states that more than half of boys develop some breast enlargement during puberty. It often goes away within 6 months to 2 years.
- **Older age** – healthdirect notes it affects as many as 2 out of 3 males aged over 50.

## Common signs and symptoms

- a soft or rubbery swelling under and around the nipple
- breast tenderness or soreness
- chafing or irritation on the chest
- one side larger than the other

## Possible causes and contributing factors

- **Normal hormone changes** in puberty and with ageing.
- **Being overweight**.
- **Medicines** – MedlinePlus lists, among others, some prostate medicines, hormone treatment for prostate cancer, some heart medicines (such as spironolactone), some heartburn and ulcer medicines, some HIV medicines, some antidepressants and anti-anxiety medicines, and corticosteroids. Do **not** stop a prescribed medicine yourself; ask your doctor.
- **Anabolic steroids and unprescribed testosterone** – a well-known cause in gym users.
- **Alcohol and drugs** – including cannabis, amphetamines and opioids.
- **Health conditions** – an overactive thyroid, kidney disease, liver disease (cirrhosis), low testosterone, and rarely tumours that affect hormones.

## Lifestyle and health factors

Excess weight, heavy drinking and steroid use can all play a part. For many people the biggest burden is emotional: embarrassment, avoiding swimming or sport, or low body confidence. These feelings are valid, and support is available.

## When to seek medical attention

!> See a doctor if you notice a **new breast lump**, a lump that feels hard or fixed, swelling on one side only, nipple discharge or bleeding, a nipple turning inwards, skin dimpling, redness or a sore on the breast. Most breast lumps in men are not cancer, but breast cancer can occur in men, so a new lump should not wait.

Also see a doctor if breast pain persists, if swelling develops in a boy who has not yet started puberty, or if it is affecting your wellbeing.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about medicines, supplements, steroids, alcohol and drugs, and will examine the chest, testicles and abdomen. This is a routine, confidential check. Depending on findings, they may arrange blood tests (hormones, liver, kidney and thyroid function), a breast ultrasound or mammogram, and occasionally a biopsy to rule out breast cancer.

## Available treatment approaches

- **Watchful waiting** – puberty-related gynaecomastia usually settles over time.
- **Treating the cause** – such as changing a medicine (only with your doctor), stopping steroid use with medical support, or treating a thyroid or liver condition.
- **Losing weight** if overweight.
- **Medicines** that act on hormones may be prescribed by a specialist in some cases.
- **Surgery** may be considered if the swelling persists and other treatments have not helped.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally views abnormal tissue growth in terms of imbalanced *doshas* and *kapha*-related accumulation, and emphasises diet, activity and digestion.

[evidence:none] There is no reliable evidence that Ayurvedic products reduce gynaecomastia. Never use them to delay checking a breast lump.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it treats gynaecomastia. A new breast lump must be checked by a doctor first.

## Herbal wellness – research and safety

[evidence:limited] MedlinePlus notes that some herbal products, such as lavender and tea tree oils and dong quai, have been linked with breast growth in males. Tell your doctor about all herbal products, oils and supplements you use.

!> "Chest-reducing" creams and pills sold online are not proven. Avoid steroids and "testosterone boosters", which can themselves cause breast growth.

## Lifestyle recommendations

- Aim for a healthy weight: see [sustainable weight management](/lifestyle-guidance/weight-management/sustainable-weight-management).
- Build chest and upper-body strength safely: see [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- Limit alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).

## Questions people ask

### Will it go away by itself?

In puberty it usually settles within months to a couple of years. In adults it depends on the cause.

### Can exercise get rid of it?

Exercise reduces fat and builds chest muscle, which helps pseudo-gynaecomastia. True gland tissue may not shrink with exercise alone.

### Could it be breast cancer?

Breast cancer in men is rare and most lumps are not cancer. It usually appears as a firm, painless lump on one side, often behind the nipple. That is why any new lump needs a doctor.`,
    references: refs(R.nhsGyn, R.hdGyn, R.mlGyn, R.hmBreastCa, R.nhsSteroids),
    related: ["male-hormonal-imbalance", "low-testosterone", "weight-gain-in-men"],
  },
  {
    slug: "age-related-hormonal-changes",
    category: "mh-hormones",
    sort: 8,
    title: "Age-related hormonal changes in men",
    summary: "Testosterone falls slowly as men age, but this gradual change rarely causes problems by itself. Learn what is normal, what is not, and why symptoms in midlife often have other causes worth checking.",
    seoTitle: "Hormone Changes With Age in Men: What Is Normal",
    seoDescription: "How hormones change as men get older, why the slow fall in testosterone is usually not a problem, other causes of midlife symptoms, and when to check.",
    facts: `Common signs: less energy, more belly fat, less muscle, lower sex drive, poorer sleep
See a doctor: if symptoms affect daily life; tests can look for treatable causes
Normal ageing: testosterone falls gradually, by about 1% a year from around age 30 to 40 (NHS)`,
    body: `As men get older, many body systems change gradually, including hormones. These changes are a normal part of life. Some men notice changes in energy, body shape, sleep or sex drive in midlife and wonder whether hormones are to blame. Sometimes they are, but often other, very treatable causes are involved.

## What are age-related hormonal changes?

The NHS explains that testosterone levels fall as men age, but the decline is steady – about 1% a year from around the age of 30 to 40 – and is unlikely to cause problems in itself. This is very different from the relatively quick hormone change of menopause in women. Other hormones also shift with age, for example growth hormone, and the body tends to handle blood sugar less efficiently. Muscle and bone also change: MedlinePlus notes that lean body mass decreases with age.

A smaller number of men develop **late-onset hypogonadism**, a specific medical condition in which the testicles make too little testosterone. It is more likely in men who are obese or have type 2 diabetes, and it is not a normal part of ageing.

## Common signs and symptoms

Changes people in midlife and later life commonly notice include:

- less energy and stamina
- more fat around the belly, and less muscle
- lower sex drive or erection problems
- poorer sleep
- mood changes, irritability or low mood
- poorer concentration or memory

## Possible causes and contributing factors

These changes can come from many sources at once:

- the gradual effects of ageing on muscles, bones and metabolism
- weight gain, type 2 diabetes, high blood pressure and heart disease
- stress from work, money or family, depression or anxiety
- lack of sleep, poor diet, lack of exercise, alcohol and smoking
- medicines and long-term health conditions
- late-onset hypogonadism in some men

## Lifestyle and health factors

Midlife is a good time to review habits. Regular activity, strength exercise, a balanced diet, healthy weight, good sleep, limited alcohol and not smoking support energy, sexual health, heart health and mood – whatever your hormone levels.

## When to seek medical attention

!> See a doctor if symptoms are affecting your daily life, relationships or mood, or if you have erection problems (which can be an early sign of heart or blood vessel disease), unexplained weight change, breast swelling or a breast lump.

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will ask about symptoms, work and personal life, mood, sleep, alcohol and medicines. They may check weight, waist, blood pressure and heart health. Blood tests may include blood sugar, cholesterol, thyroid function and, where symptoms suggest it, a morning testosterone test, repeated to confirm. MedlinePlus notes that testosterone results in older men and men with obesity can be hard to interpret, so they should be discussed with a doctor, sometimes a hormone specialist. All of this is confidential.

## Available treatment approaches

Treatment focuses on what is found: support for stress, anxiety or depression (such as talking therapies), treatment of diabetes, blood pressure or sleep problems, and review of medicines. Testosterone therapy is considered only when deficiency is confirmed. healthdirect notes that it is unclear whether testosterone therapy has any benefit for older men with low testosterone but no testicular or pituitary problems. Therapy needs regular monitoring and is not suitable for men planning a child.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes later adulthood as a stage when *vata* becomes more prominent, and recommends regular routines, nourishing food, oil massage and gentle activity. *Rasayana* is the traditional branch concerned with healthy ageing.

[evidence:traditional] Regular routines and gentle activity are sensible. There is no reliable evidence that Ayurvedic products correct age-related hormone changes.

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it treats age-related hormone changes or their symptoms. Please do not delay medical checks.

## Herbal wellness – research and safety

[evidence:limited] Herbal "anti-ageing" and "male vitality" products are widely sold. Research is limited and product quality varies. Some can interact with heart, blood pressure or diabetes medicines.

!> Avoid testosterone, steroids and "male enhancement" or "T booster" products bought online. The US FDA has repeatedly found such products with hidden prescription drugs, which can be dangerous with heart medicines such as nitrates.

## Lifestyle recommendations

- Build strength and balance: see [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- Keep your waist in a healthy range: see [waist circumference](/lifestyle-guidance/weight-management/waist-circumference).
- See [men's health and lifestyle](/lifestyle-guidance/age-based-guidance/mens-health-and-lifestyle) and [healthy ageing for men](/mens-health/healthy-ageing-for-men).

## Questions people ask

### Is there a "male menopause"?

Not in the way women experience menopause. See [andropause](/mens-health/andropause) for why the term is debated.

### Should every older man have his testosterone checked?

Not routinely. Testing is usually done when there are symptoms that fit, after other causes are considered.

### Can lifestyle changes improve testosterone?

healthdirect notes that controlling diabetes and losing weight can improve testosterone levels.`,
    references: refs(R.nhsMaleMeno, R.hdT, R.mlHypogonadism, R.mlAgeingMuscle, R.fdaTainted),
    related: ["andropause", "low-testosterone", "healthy-ageing-for-men", "heart-health-for-men"],
  },
  {
    slug: "andropause",
    category: "mh-hormones",
    sort: 9,
    title: "Andropause ('male menopause')",
    summary: "'Andropause' or 'male menopause' is a popular term, but doctors consider it misleading. Midlife symptoms usually have other causes; a small number of men have late-onset hypogonadism, which needs blood tests and a doctor to diagnose.",
    seoTitle: "Andropause and 'Male Menopause': What It Really Means",
    seoDescription: "Why 'male menopause' is a debated term, how late-onset hypogonadism differs, common causes of midlife symptoms, and when to see a doctor.",
    facts: `Also called: male menopause; the medical condition doctors look for is late-onset hypogonadism
Common signs: low sex drive, erection problems, low mood, tiredness, belly fat, poor sleep
See a doctor: if symptoms affect daily life; a doctor can look for the real cause
Testosterone therapy: only after confirmed deficiency, with monitoring`,
    body: `"Andropause" and "male menopause" are terms often used in magazines and advertisements to describe changes some men notice in their late 40s and 50s. The symptoms are real and can affect quality of life, but the label can be misleading. Understanding why helps you get the right help.

## What is andropause?

The term suggests that men go through a sudden drop in hormones in midlife, like women do at menopause. The NHS calls "male menopause" an unhelpful and misleading term, because this is not what happens. Testosterone falls gradually – about 1% a year from around the age of 30 to 40 – and this is unlikely to cause problems in itself.

What doctors do recognise is **late-onset hypogonadism**: a specific, uncommon medical condition in which the testicles make too little testosterone later in life. It is more likely in men who are obese or have type 2 diabetes. In many men with midlife symptoms, though, the cause has nothing to do with hormones.

## Common signs and symptoms

The NHS lists symptoms that some men develop in their late 40s to early 50s:

- low mood, mood swings and irritability
- loss of sex drive and erection problems
- loss of muscle and reduced ability to exercise
- more fat around the belly, or breast swelling (gynaecomastia)
- lack of energy or enthusiasm
- difficulty sleeping or increased tiredness
- poor concentration and short-term memory

## Possible causes and contributing factors

- **Psychological and personal factors** – stress, depression, anxiety, work or relationship pressures, money worries, caring for ageing parents, or a "midlife crisis".
- **Lifestyle** – lack of sleep, poor diet, lack of exercise, alcohol and smoking.
- **Physical health** – heart disease, diabetes, thyroid problems and medicines.
- **Late-onset hypogonadism** – in some men, especially with obesity or type 2 diabetes.

## Lifestyle and health factors

Midlife often brings heavy responsibilities and less time for exercise and sleep. Weight gain, especially around the waist, is linked with both lower testosterone and type 2 diabetes. Improving these areas often helps symptoms whatever the cause.

## When to seek medical attention

!> See a doctor if these symptoms are affecting your everyday life or happiness. Erection problems are worth mentioning, as they can be linked with heart and blood vessel health.

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

The NHS advises seeing a GP, who will ask about work and personal life to see whether stress, anxiety or another mental health issue may be involved. A doctor may also check weight, blood pressure, blood sugar and thyroid function. Late-onset hypogonadism is diagnosed from symptoms **plus** blood tests: testosterone is measured in the morning and repeated to confirm a low result. Your conversation is private and confidential.

## Available treatment approaches

- **For stress, anxiety or depression** – talking therapies such as cognitive behavioural therapy (CBT), medicines where appropriate, exercise and relaxation.
- **For physical causes** – treating diabetes, heart disease, thyroid problems or sleep problems, and reviewing medicines.
- **For confirmed late-onset hypogonadism** – a doctor may discuss testosterone therapy. It needs regular blood tests and check-ups, may cause side effects (such as acne and raised red blood cell levels), and is not suitable for men planning a child because it can lower sperm production.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally views midlife and later life as a time of increasing *vata*, and recommends regular routines, balanced food, rest and *rasayana* (traditional rejuvenation practices) to support wellbeing.

[evidence:traditional] These traditional ideas encourage healthy routines. There is no reliable evidence that Ayurvedic products treat late-onset hypogonadism or "andropause".

## Homoeopathy – traditional use and evidence limitations

S> Homoeopathy is traditionally used as an individualised approach. There is no reliable evidence that it treats "andropause" or low testosterone. Please see a doctor about ongoing symptoms.

## Herbal wellness – research and safety

[evidence:limited] Some herbs are marketed for "male menopause". Studies are small and inconsistent, and product quality varies.

!> Be cautious of "andropause kits", "T boosters" and testosterone sold online. The US FDA has repeatedly found "male enhancement" products with hidden prescription drugs, which can be dangerous with heart medicines such as nitrates.

## Lifestyle recommendations

- Stay active and build strength: see [strength training basics](/lifestyle-guidance/exercise/strength-training-basics).
- Manage stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Keep good sleep habits and limit alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Read [age-related hormonal changes](/mens-health/age-related-hormonal-changes).

## Questions people ask

### Do all men go through andropause?

No. Testosterone falls slowly with age in most men, but only some develop late-onset hypogonadism.

### Is testosterone therapy an anti-ageing treatment?

No. It is a prescription treatment for confirmed deficiency, not a way to slow ageing.

### Who should I see?

Start with your family doctor (GP). You can also [find a practitioner](/practitioners) or visit [private help](/mens-health/private-help).`,
    references: refs(R.nhsMaleMeno, R.hdT, R.hmLowT, R.mlHypogonadism, R.fdaTainted),
    related: ["age-related-hormonal-changes", "low-testosterone", "depression-in-men", "stress-and-anxiety-in-men"],
  },
];
