import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Hormonal health (men): low testosterone and related pages. Rewritten from prisma/knowledge/mens-en-hormones.ts in the
// SRS §7 thirteen-section template. Awaiting editorial and clinical review; never publish without approval.

const R = {
  endo: "Testosterone Therapy in Men With Hypogonadism: An Endocrine Society Clinical Practice Guideline (Bhasin S et al.) – Journal of Clinical Endocrinology & Metabolism, 2018. https://academic.oup.com/jcem/article/103/5/1715/4939465",
  aua: "Evaluation and Management of Testosterone Deficiency (AUA guideline; validity confirmed 2024) – American Urological Association, 2018. https://www.auanet.org/guidelines-and-quality/guidelines/testosterone-deficiency-guideline",
  eau: "EAU Guidelines on Sexual and Reproductive Health (section 3: Male Hypogonadism) – European Association of Urology, 2026. https://uroweb.org/guidelines/sexual-and-reproductive-health",
  fdaLabel: "FDA issues class-wide labeling changes for testosterone products – US Food and Drug Administration, 2025. https://www.fda.gov/drugs/drug-safety-and-availability/fda-issues-class-wide-labeling-changes-testosterone-products",
  fdaTainted: "Sexual Enhancement and Energy Product Notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  boosters: "'Testosterone Boosting' Supplements Composition and Claims Are not Supported by the Academic Literature (Clemesha CG, Thaker H, Samplaski MK) – World Journal of Men's Health, 2020. https://pmc.ncbi.nlm.nih.gov/articles/PMC6920068",
  hdT: "Testosterone – healthdirect Australia, 2024. https://www.healthdirect.gov.au/anatomy/hormones/testosterone",
  mlHypo: "Hypogonadism – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2024. https://medlineplus.gov/ency/article/001195.htm",
  mlTest: "Testosterone test – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2026. https://medlineplus.gov/ency/article/003707.htm",
  nhsMeno: "The 'male menopause' – NHS (UK), 2022. https://www.nhs.uk/conditions/male-menopause/",
  nhsSteroids: "Anabolic steroid misuse – NHS (UK), 2026. https://www.nhs.uk/conditions/anabolic-steroid-misuse/",
  nhsTired: "Tiredness and fatigue – NHS (UK), 2023. https://www.nhs.uk/symptoms/tiredness-and-fatigue/",
  bhcFatigue: "Fatigue – Better Health Channel (Victorian Government, Australia), 2023. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/fatigue",
  nhsThyroid: "Underactive thyroid (hypothyroidism) – NHS (UK), 2025. https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/",
  nhsApnoea: "Sleep apnoea – NHS (UK), 2026. https://www.nhs.uk/conditions/obstructive-sleep-apnoea/",
  mlProlactinoma: "Prolactinoma – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2025. https://medlineplus.gov/ency/article/000336.htm",
  nhsEd: "Erectile dysfunction (impotence) – NHS (UK), 2023. https://www.nhs.uk/conditions/erection-problems-erectile-dysfunction/",
  mlAgeing: "Aging changes in the bones, muscles and joints – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2024. https://medlineplus.gov/ency/article/004015.htm",
  sarcopenia: "Sarcopenia: revised European consensus on definition and diagnosis (Cruz-Jentoft AJ et al.) – Age and Ageing, 2019. https://academic.oup.com/ageing/article/48/1/16/5126243",
  nhsActivity: "Physical activity guidelines for adults aged 19 to 64 – NHS (UK), 2024. https://www.nhs.uk/live-well/exercise/exercise-guidelines/physical-activity-guidelines-for-adults-aged-19-to-64/",
  whoActivity: "Physical activity (fact sheet) – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  nhsKlinefelter: "Klinefelter syndrome – NHS (UK), 2026. https://www.nhs.uk/conditions/klinefelter-syndrome/",
  niamsAlopecia: "Alopecia Areata – National Institute of Arthritis and Musculoskeletal and Skin Diseases (US NIH), 2024. https://www.niams.nih.gov/health-topics/alopecia-areata",
  nhsHairLoss: "Hair loss – NHS (UK), 2024. https://www.nhs.uk/conditions/hair-loss/",
  nhsGyn: "Gynaecomastia – NHS (UK), 2024. https://www.nhs.uk/conditions/gynaecomastia/",
  hdGyn: "Gynaecomastia – healthdirect Australia, 2025. https://www.healthdirect.gov.au/conditions/hormonal-diseases/gynaecomastia",
  mlGyn: "Breast enlargement in males – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2024. https://medlineplus.gov/ency/article/003165.htm",
  nhsBreastCa: "Symptoms of breast cancer in men – NHS (UK), 2024. https://www.nhs.uk/conditions/breast-cancer-in-men/symptoms/",
  nccihHomeo: "Homeopathy: What You Need To Know – National Center for Complementary and Integrative Health (US NIH), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "Ayurvedic Medicine: In Depth – National Center for Complementary and Integrative Health (US NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihAsh: "Ashwagandha: Usefulness and Safety – National Center for Complementary and Integrative Health (US NIH), 2023. https://www.nccih.nih.gov/health/ashwagandha",
  nccihSupp: "Using Dietary Supplements Wisely – National Center for Complementary and Integrative Health (US NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
};
const refs = (...lines: string[]) => lines.join("\n");

const H = "/sexual-health/hormonal-health";
const MH = "/sexual-health/mens-health";

export const SH_MALE_HORMONES: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "low-testosterone",
    summary: "Low testosterone (male hypogonadism) means the testicles make too little testosterone, or the brain's signal to them is not working. It is diagnosed from symptoms plus repeated morning blood tests, and testosterone therapy is a prescription treatment for confirmed deficiency only.",
    seoTitle: "Low testosterone (male hypogonadism): signs, tests and treatment",
    seoDescription: "What male hypogonadism is, its causes, why repeated morning blood tests are needed, and what testosterone therapy involves, including fertility effects.",
    facts: `Also called: male hypogonadism, androgen deficiency, testosterone deficiency
Diagnosis: symptoms or signs plus consistently low morning blood tests, repeated on a different day
Main treatment: treat the cause; testosterone therapy only for confirmed deficiency, with monitoring
Fertility: testosterone therapy lowers sperm production and is not used by men trying for a child`,
    body: `## Overview

**Low testosterone** is the everyday name for **male hypogonadism** (also called androgen deficiency or testosterone deficiency). Testosterone is the main male sex hormone (androgen). It drives the changes of puberty and, in adult men, supports sex drive, mood, muscle and bone strength, the making of red blood cells and sperm production.

Hypogonadism means the testicles (the gonads) produce too little hormone. It belongs to the endocrine (hormone) and reproductive systems. Testosterone production depends on a chain of signals: the hypothalamus and pituitary gland in the brain release hormones (LH and FSH) that tell the testicles to work. A problem anywhere in this chain can lower testosterone.

This page explains the medical condition. Related pages look at specific aspects: [symptoms of testosterone deficiency](${H}/testosterone-deficiency-symptoms), [age-related hormonal changes](${H}/age-related-hormonal-changes), ["andropause"](${H}/andropause) and [hormones and male fertility](/sexual-health/fertility-infertility/male-hormonal-fertility-concerns).

i> A low testosterone result on its own is not a diagnosis. Major guidelines (Endocrine Society, American Urological Association, European Association of Urology) agree that diagnosis needs both symptoms or signs **and** consistently low blood levels measured properly.

## Symptoms

Symptoms often come on gradually and are easy to confuse with stress, poor sleep or other illness. Common ones include:

- low sex drive (libido) and fewer erections, including fewer morning erections
- erection problems
- tiredness, low energy and low mood
- poor concentration and poor sleep
- less muscle and strength, and more body fat
- hot flushes or sweats (in some men)

Physical signs a doctor may notice include swollen or tender breast tissue, less facial and body hair, small or soft testicles, and thinning bones. Sometimes the first clue is difficulty conceiving or a low bone density result.

Symptoms vary a lot between people. A man whose testosterone falls quickly (for example after testicular surgery) may notice more than one whose level drifts down slowly. In boys whose deficiency starts before puberty, puberty may be delayed or incomplete, with less muscle, beard and genital development and a voice that does not deepen.

The detailed list, and how to tell these symptoms apart from common look-alikes, is on [symptoms of testosterone deficiency](${H}/testosterone-deficiency-symptoms).

## Causes

Doctors divide causes into two groups.

### Primary hypogonadism (a problem in the testicles)

- genetic conditions, most commonly **Klinefelter syndrome** (an extra X chromosome)
- undescended testicles
- injury to the testicles, surgery or radiotherapy
- infections affecting the testicles, such as mumps
- iron overload (haemochromatosis)
- some cancer treatments

### Secondary or central hypogonadism (a problem with the brain's signal)

- conditions of the pituitary gland or hypothalamus, including tumours and bleeding
- high prolactin, for example from a prolactinoma (a non-cancerous pituitary growth)
- genetic syndromes such as Kallmann syndrome
- some medicines, especially opioid pain medicines and glucocorticoid (steroid) medicines
- stopping anabolic steroids after a period of use
- rapid weight loss, eating disorders, serious illness

### Functional causes

Obesity, type 2 diabetes and other long-term illnesses can lower testosterone. In these situations the level may improve if the underlying problem improves, which is why guidelines advise treating these causes first.

## Risk factors

- carrying excess weight, especially around the waist
- type 2 diabetes and other long-term conditions such as kidney or liver disease
- long-term opioid or glucocorticoid medicines
- current or past use of anabolic steroids or unprescribed testosterone
- a history of undescended testicles, testicular injury, mumps affecting the testicles, or cancer treatment
- pituitary disease or head injury
- older age: testosterone falls gradually with age, and a larger drop is more likely with long-term health conditions or obesity

## Types and classification

- **Primary** (testicular) or **secondary** (pituitary or hypothalamic). Blood tests for LH and FSH help tell them apart: these are usually high in primary and low or normal in secondary hypogonadism.
- **Congenital** (present from birth, such as Klinefelter or Kallmann syndrome) or **acquired** (developing later).
- **Organic** (a structural or disease cause in the testicles or pituitary) or **functional** (linked to obesity, illness or medicines, and sometimes reversible).
- **Late-onset hypogonadism**: deficiency first appearing in middle or later life, often with obesity or diabetes. It is not the same as normal ageing; see [andropause](${H}/andropause).

There is no single severity scale; doctors look at symptoms, blood levels and the cause together.

## Diagnosis

### History and examination

A doctor will ask about symptoms, sexual health, sleep, mood, weight, medicines, alcohol, and any steroid, supplement or "gym product" use. These questions are routine and confidential. Examination may include body hair, breast tissue, the testicles and body measurements.

### Blood tests

- **Total testosterone measured in the morning**, ideally fasting, because levels are highest early in the day. The European guideline specifies between 7 and 10 in the morning.
- **A repeat test on a different morning** to confirm a low result, because levels vary from day to day and short illnesses can lower them.
- **Free testosterone** in some cases, when total testosterone is borderline or the binding protein (SHBG) may be abnormal.
- **LH and FSH** to find out whether the problem is in the testicles or the pituitary.
- Depending on the findings: prolactin, iron studies, thyroid tests, blood sugar, a full blood count, a chromosome test (karyotype) and a semen analysis.

Laboratory ranges vary, so results must be interpreted by a doctor.

### Imaging and specialist assessment

A pituitary MRI scan may be arranged if secondary hypogonadism or high prolactin is found. Many people are referred to an endocrinologist (hormone specialist) or urologist.

### What else it can be

Depression, sleep apnoea, thyroid disease, anaemia, diabetes, medicine side effects and relationship or work stress can all cause similar symptoms with normal testosterone.

## Conventional medical treatment

**Treating the cause** comes first: reviewing medicines, managing weight and diabetes, treating a pituitary condition or high prolactin.

**Testosterone therapy** may be offered when deficiency is confirmed. It is a prescription medicine available as gels, injections, patches and other forms. A doctor chooses the form and monitors treatment.

- **Monitoring**: guidelines advise checking testosterone levels, red blood cell levels (haematocrit) and prostate health (PSA) during the first year and regularly afterwards.
- **Possible effects** include a rise in red blood cell count (haematocrit) and changes in PSA, which is why they are monitored. In 2025 the US FDA required a warning about raised blood pressure for all testosterone products.
- **Heart safety**: after a large trial (TRAVERSE), the FDA removed the boxed warning about increased cardiovascular risk in men treated for hypogonadism, but blood pressure monitoring still matters.
- **When it is not used**: the Endocrine Society advises against testosterone therapy in men planning fertility in the near term, and in men with breast or prostate cancer, untreated severe sleep apnoea, a raised haematocrit, uncontrolled heart failure or a recent heart attack or stroke.
- **Not for normal ageing**: testosterone products are approved for men with low testosterone caused by a medical condition. The FDA keeps a "limitation of use" for age-related low testosterone, and the Endocrine Society suggests against routinely prescribing it to all men aged 65 or over with low levels.

!> Testosterone therapy **lowers sperm production**. It is not a fertility treatment. If you might want children now or later, tell your doctor before any hormone treatment. Other specialist treatments can stimulate sperm production in secondary hypogonadism.

**Expected outcomes**: guidelines advise reassessing symptoms, side effects and blood levels after treatment starts. If symptoms do not improve, the diagnosis and treatment are reconsidered rather than simply continued.

## Lifestyle and prevention

Not every cause can be prevented, but some steps support healthy hormone levels and overall health:

- reach and keep a healthy waist size; losing excess weight and controlling diabetes can raise testosterone
- be active most days and include muscle-strengthening exercise
- protect sleep and get snoring with pauses in breathing checked
- limit alcohol and avoid smoking
- never use anabolic steroids or unprescribed testosterone
- ask your doctor whether long-term medicines could be affecting hormones (do not stop them on your own)

## Homoeopathy: traditional use and evidence

T> Homoeopathy is a system of medicine that uses highly diluted substances chosen to match a person's overall symptom picture. Practitioners describe an individualised, whole-person approach.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports little evidence that homoeopathy is effective for any specific health condition, and a 2015 Australian government assessment found no reliable evidence of effectiveness for any condition. No good-quality study shows that homoeopathy raises testosterone or treats hypogonadism.

!> Homoeopathy does not treat hypogonadism and should not delay blood tests or medical care. Some products labelled homoeopathic can contain measurable active ingredients, so tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional medicine system of India, links vitality and reproductive strength with *ojas* and *shukra dhatu* (the reproductive tissue). *Vajikarana* is the traditional branch concerned with vitality and reproduction, and *rasayana* with rejuvenation. Practitioners focus on diet, digestion, daily routine and sleep.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches for most conditions. Ashwagandha, a herb used in Ayurveda, has limited evidence from small studies suggesting it may raise testosterone in some men, but preparations vary and it has not been shown to treat hypogonadism.

!> Ayurvedic products are not a substitute for diagnosis and medical treatment of low testosterone. Some Ayurvedic preparations have been found to contain lead, mercury or arsenic. Ashwagandha has been linked to rare liver injury, may interact with thyroid, diabetes and blood-pressure medicines, and is not advised for people with hormone-sensitive prostate cancer.

## Herbal medicine: traditional use and evidence

T> Many herbal and supplement products are sold as "testosterone boosters" or "T boosters", often based on traditional use of plants for male vitality.

S> A study of 50 such supplements found that 90% claimed to boost testosterone, but only about a quarter of their ingredients had published data showing an increase; about 10% had data suggesting a decrease, and for most there were no data at all. Some products exceeded safe upper limits for vitamins or minerals.

!> No herbal product has been shown to treat male hypogonadism, and herbs should not be used instead of medical assessment. The US FDA has repeatedly found "male enhancement" and energy products containing hidden prescription drugs. NCCIH warns that products sold for sexual enhancement and bodybuilding may contain undeclared drugs. Tell your doctor about every supplement you take.

## When to see a doctor

- **Routine visit**: symptoms such as low sex drive, fewer erections, low energy or low mood lasting several weeks; difficulty conceiving; a past history of testicular problems or steroid use.
- **Specialist**: your doctor may refer you to an endocrinologist or urologist to confirm the diagnosis and plan treatment.
- **Prompt review**: headaches with changes in vision, milky nipple discharge, a new breast lump or a change in a testicle.
- **Emergency**: chest pain, sudden weakness or numbness, severe breathlessness, or thoughts of harming yourself. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Can one blood test show that my testosterone is low?

No. Levels change from day to day and are lower later in the day or during illness. Guidelines advise a fasting morning test repeated on a different morning, together with symptoms, before diagnosing deficiency.

### Is low testosterone common?

Testosterone falls slowly with age in most men, but true hypogonadism is less common than advertising suggests. Many men with tiredness or low sex drive have normal levels and another cause.

### Will testosterone therapy help me have a baby?

No. It lowers sperm production and can reduce fertility. If you are trying for a child, a specialist can discuss other approaches. See [male infertility](/sexual-health/fertility-infertility/male-infertility).

### Is testosterone therapy lifelong?

It depends on the cause. Testicular causes often need long-term treatment, while functional causes linked to weight, diabetes or medicines may improve when those are treated.

### Is testosterone therapy safe for the heart?

A large trial (TRAVERSE) in men with hypogonadism did not show more heart attacks or strokes with treatment, and the FDA updated its labelling in 2025. Testosterone can raise blood pressure and red blood cell levels, so monitoring is still needed.

### Can I buy testosterone online or at the gym?

This is unsafe. Unprescribed testosterone and anabolic steroids can shrink the testicles, lower sperm count, cause breast growth and harm the heart and liver, and stopping them can cause a sharp hormone drop.

### Do "testosterone boosters" work?

Evidence for most of their ingredients is weak or absent, and some may lower testosterone. Products marketed for male vitality have been found to contain hidden drugs.

### Does low testosterone affect bones?

Yes. Long-term deficiency can thin the bones (osteoporosis) and raise fracture risk, which is one reason doctors take confirmed deficiency seriously.

### Should I be tested if I feel tired?

Ask your doctor. Testing is usually done when symptoms fit, alongside checks for more common causes such as thyroid problems, anaemia, diabetes, sleep apnoea and depression. See [low energy and vitality](${H}/low-energy-and-vitality).`,
    references: refs(R.endo, R.aua, R.eau, R.fdaLabel, R.hdT, R.mlHypo, R.mlTest, R.boosters, R.nccihHomeo, R.nccihAsh),
    related: ["testosterone-deficiency-symptoms", "male-hormonal-imbalance", "andropause", "male-hormonal-fertility-concerns", "erectile-dysfunction", "low-libido"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "male-hormonal-imbalance",
    summary: "\"Hormonal imbalance\" in men is not one diagnosis: it can mean low testosterone, thyroid disease, high prolactin, a shift in the oestrogen–testosterone balance, blood sugar problems or effects of steroids and medicines. Blood tests chosen by a doctor find the actual cause.",
    seoTitle: "Hormonal imbalance in men: thyroid, prolactin and testosterone",
    seoDescription: "The main hormone problems that affect men, the signs they share, how doctors test for them and why unprescribed hormones can cause imbalance.",
    facts: `Also called: endocrine disorder, hormone disorder
Common types: low testosterone, thyroid disease, high prolactin, oestrogen–testosterone imbalance, diabetes
Diagnosis: blood tests matched to symptoms, interpreted by a doctor
Common hidden cause: anabolic steroids and unprescribed hormones`,
    body: `## Overview

Hormones are chemical messengers made by endocrine glands: the hypothalamus and pituitary gland in the brain, the thyroid in the neck, the adrenal glands, the pancreas and the testicles. They control energy, metabolism, mood, sex drive, sperm production and body shape.

"Hormonal imbalance" is a popular phrase rather than a medical diagnosis. In men it usually refers to one of a handful of conditions, each with its own tests and treatment:

- **low testosterone** (male hypogonadism): see [low testosterone](${H}/low-testosterone)
- **thyroid disease**: an underactive or overactive thyroid
- **high prolactin** (hyperprolactinaemia), sometimes from a prolactinoma
- **a shift in the oestrogen–testosterone balance**, which can cause [gynaecomastia](${H}/gynaecomastia)
- **insulin resistance and type 2 diabetes**
- **effects of anabolic steroids, unprescribed testosterone and some medicines**

This page gives the overview and helps you see how these fit together. For hormonal effects on sex life across all genders, see [hormonal imbalance and sexual health](${H}/hormonal-imbalance-and-sexual-health).

## Symptoms

Different hormone problems share many symptoms, which is why testing matters:

- tiredness that does not improve with rest
- weight gain or unexplained weight loss
- low sex drive or erection problems
- low mood, irritability or poor concentration
- swollen or tender breast tissue
- less body or facial hair, or skin and hair changes
- feeling cold or hot all the time, or a racing heart
- being very thirsty and passing urine often

Some clues point towards a particular gland:

- **Thyroid (underactive)**: tiredness, feeling cold, weight gain, constipation, dry skin and hair, low mood.
- **Prolactin (high)**: low sex drive, erection problems, breast enlargement, headaches, vision changes and infertility; some men have no symptoms.
- **Testosterone (low)**: low libido, fewer morning erections, less muscle, more body fat.
- **Blood sugar (high)**: thirst, passing urine often, tiredness, slow-healing infections.

**Urgent signs**: severe headache with sudden vision loss, chest pain, fainting or severe confusion need emergency care.

## Causes

- **Gland conditions**: disease of the testicles, pituitary, thyroid or adrenal glands, including non-cancerous pituitary growths.
- **Genetic conditions**: for example Klinefelter syndrome.
- **Medicines**: glucocorticoids, opioids, some prostate, heartburn, heart and psychiatric medicines can affect hormones. Do not stop a prescribed medicine yourself; ask your doctor.
- **Anabolic steroids and unprescribed testosterone**: they switch off the body's own testosterone production, can cause breast growth and testicular shrinkage, and stopping them can cause a marked hormone drop that may take months or longer to recover.
- **Body weight and metabolism**: obesity and type 2 diabetes lower testosterone and change hormone balance.
- **Other illness**: liver disease, kidney disease and serious illness; rapid weight loss or under-eating.

## Risk factors

- excess weight around the waist and inactivity
- a family history of thyroid disease or diabetes
- long-term medicines that affect hormones
- steroid or "performance and image enhancing" product use
- past head injury, pituitary surgery or radiotherapy
- older age, which increases the likelihood of diabetes and some gland problems

## Types and classification

Doctors classify hormone problems by the gland involved and whether hormone levels are too low (hypo-) or too high (hyper-):

- **Gonadal**: primary hypogonadism (testicles) or secondary hypogonadism (pituitary or hypothalamus).
- **Thyroid**: hypothyroidism or hyperthyroidism.
- **Pituitary**: hyperprolactinaemia, other pituitary hormone excess or deficiency.
- **Metabolic**: insulin resistance, prediabetes and type 2 diabetes.
- **Drug-induced**: caused by medicines, steroids or supplements.

Many are long-term (chronic) and need ongoing care; some medicine-related changes reverse when the cause is removed under medical supervision.

## Diagnosis

### History and examination

Your doctor will ask about symptoms, weight changes, medicines, supplements, alcohol, steroid or gym products, sleep, mood and sexual health. These questions are routine and confidential. Examination may include weight, blood pressure, the thyroid, breast tissue and testicles, and sometimes the visual fields.

### Laboratory tests

Tests are chosen to match the symptoms rather than "testing everything". They may include:

- morning testosterone, repeated if low, with LH and FSH
- prolactin
- thyroid function
- blood sugar or HbA1c
- full blood count, iron studies, liver and kidney tests

Results depend on time of day, illness and laboratory methods, so they must be interpreted by a doctor.

### Imaging and specialist assessment

A pituitary MRI may be arranged if prolactin is high or other pituitary hormones are abnormal. An endocrinologist usually manages complex hormone problems.

### What else it can be

Depression, anxiety, stress, sleep apnoea, anaemia and medicine side effects can produce similar symptoms with normal hormones.

## Conventional medical treatment

Treatment depends entirely on the cause:

- **Thyroid disease**: thyroid hormone tablets for an underactive thyroid, or medicines and other treatments for an overactive one.
- **High prolactin**: medicines that lower prolactin are usually effective; surgery or radiotherapy are reserved for tumours that do not respond.
- **Low testosterone**: treating the cause, and testosterone therapy only when deficiency is confirmed (see [low testosterone](${H}/low-testosterone)).
- **Diabetes and insulin resistance**: lifestyle change and diabetes medicines.
- **Medicine-related changes**: a medicine review by your doctor.
- **Steroid-related changes**: supported withdrawal and monitoring; specialist care for the hormone drop that can follow.

Hormone treatments are prescription medicines that need regular check-ups and blood tests. Most hormone conditions can be well controlled once correctly identified.

## Lifestyle and prevention

- keep a healthy waist size and stay active, including strength exercise
- follow regular sleep times and get loud snoring with breathing pauses checked
- limit alcohol and avoid smoking
- avoid anabolic steroids, unprescribed hormones and unregulated "hormone balance" products
- keep a list of your medicines and supplements to show your doctor
- if you have diabetes or thyroid disease, keep up regular reviews

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen to match the whole person's symptoms, and practitioners sometimes describe treating "imbalance" in a broad sense.

S> NCCIH reports little evidence that homoeopathy is effective for any specific condition. There is no reliable evidence that it corrects thyroid, prolactin, testosterone or blood sugar problems.

!> Homoeopathy does not treat hormone disorders and must not be used instead of tests or prescribed treatment. Never stop thyroid, diabetes or other hormone medicines in favour of a homoeopathic product.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes health as a balance of the three *doshas* (*vata*, *pitta*, *kapha*) and healthy tissues (*dhatus*), with emphasis on digestion (*agni*), daily routine (*dinacharya*) and sleep.

S> These are traditional concepts, not hormone measurements. NCCIH notes limited good-quality evidence for Ayurvedic treatments in most conditions. Ashwagandha is not recommended for people with thyroid or autoimmune disorders because it may affect them.

!> Ayurvedic approaches are not a substitute for hormone tests and medical care. Some Ayurvedic products contain toxic levels of lead, mercury or arsenic, and some herbs interact with thyroid, diabetes and blood-pressure medicines. Tell your doctor about any products you use.

## Herbal medicine: traditional use and evidence

T> Herbal and supplement products are widely marketed for "hormone balance", "male vitality" or "testosterone support".

S> Research on these products is mostly small and inconsistent. A review of 50 "testosterone booster" supplements found that most of their ingredients had no published data on testosterone, and some had data suggesting a decrease.

!> No herbal product has been shown to treat a hormone disorder. Products sold for sexual enhancement and bodybuilding have been found by the US FDA to contain hidden drugs, and some supplements can interfere with prescribed medicines. Ask your doctor before using any supplement.

## When to see a doctor

- **Routine visit**: symptoms lasting more than a few weeks or affecting daily life, such as tiredness, weight change, low sex drive or mood change.
- **Specialist**: an endocrinologist for confirmed hormone disease, pituitary findings or difficult-to-explain results.
- **Prompt review**: a new breast lump, nipple discharge, a change in a testicle, persistent headaches with vision changes, or unexplained weight loss.
- **Emergency**: sudden severe headache with vision loss, chest pain, severe breathlessness, fainting, severe confusion, or thoughts of harming yourself. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Can I test my hormones with a home kit?

Home kits give numbers without context. Levels vary with time of day, illness and laboratory method, and the right tests depend on your symptoms, so testing through a doctor is more reliable.

### Can stress cause hormonal imbalance?

Long-term stress and poor sleep affect how you feel and can influence hormones, but they also cause similar symptoms without any hormone disease. A doctor can help separate the two. See [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health).

### Do thyroid problems affect men?

Yes. An underactive thyroid is more common in women, but anyone can get it. It can cause tiredness, weight gain, low mood and dry hair, and a simple blood test can check. See [thyroid conditions and sexual health](${H}/thyroid-and-sexual-health).

### What is prolactin and why does it matter?

Prolactin is a pituitary hormone. When it is too high in men it can lower testosterone and cause low sex drive, erection problems, breast enlargement and infertility. Medicines usually control it well.

### Can anabolic steroids cause lasting hormone problems?

They can. Steroids suppress the body's own testosterone, and after prolonged high-dose use recovery can take months to years or may be incomplete. Medical support is important when stopping.

### Does being overweight affect male hormones?

Yes. Obesity and type 2 diabetes are linked with lower testosterone and with breast tissue growth. Losing excess weight and controlling diabetes can improve testosterone levels.

### Are hormone problems a cause of erection problems?

Sometimes. Recurring erection problems can be linked to hormone problems, but also to high blood pressure, high cholesterol, diabetes and mental health. See [erectile dysfunction](${MH}/erectile-dysfunction).

### Should I take supplements for hormone balance?

There is no good evidence that they correct hormone disorders, and some contain hidden drugs or interfere with medicines. It is better to find the cause with a doctor first.`,
    references: refs(R.mlHypo, R.endo, R.nhsThyroid, R.mlProlactinoma, R.mlGyn, R.nhsSteroids, R.nhsEd, R.boosters, R.nccihAyur, R.fdaTainted),
    related: ["low-testosterone", "gynaecomastia", "thyroid-and-sexual-health", "hormonal-imbalance-and-sexual-health", "low-energy-and-vitality"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "testosterone-deficiency-symptoms",
    summary: "The signs that can go with low testosterone, which ones are more specific, why the same symptoms usually have other causes, and how to prepare for a confidential conversation with a doctor who can arrange proper morning blood tests.",
    seoTitle: "Testosterone deficiency symptoms: what they can mean",
    seoDescription: "Signs linked to low testosterone, the more specific ones, common look-alike causes and how doctors confirm deficiency with repeated morning blood tests.",
    facts: `More specific signs: low sex drive, fewer morning erections, breast tenderness, loss of body hair, small testicles
Less specific signs: tiredness, low mood, poor sleep, poor concentration, weight gain
Key point: symptoms alone cannot confirm low testosterone; blood tests are needed
Avoid: online symptom quizzes as a basis for buying hormones or supplements`,
    body: `## Overview

Many men search for "low T symptoms" after feeling tired, flat or less interested in sex. The worry is common and understandable. **Testosterone deficiency** (male hypogonadism, androgen deficiency) does cause real symptoms, but nearly all of them are shared with everyday problems such as poor sleep, stress and depression.

This page focuses on the **symptoms themselves**: what they are, which are more telling, and what else can cause them. The condition, its causes and treatment are explained on [low testosterone](${H}/low-testosterone).

The American Urological Association notes that symptoms linked with low testosterone are non-specific and can reflect other conditions such as chronic fatigue, chronic stress or depression. That is why guidelines require both symptoms **and** consistently low blood levels before diagnosing deficiency.

## Symptoms

### Sexual symptoms (among the more specific)

- low sex drive (libido)
- fewer morning or spontaneous erections
- erection problems

### Physical signs

- loss of facial, underarm or pubic hair, or needing to shave less often: see [reduced body hair](${H}/reduced-body-hair)
- swollen or tender breast tissue: see [gynaecomastia](${H}/gynaecomastia)
- small or soft testicles
- less muscle and strength, and more body fat: see [loss of muscle mass](${H}/loss-of-muscle-mass)
- hot flushes or sweats
- thinning bones, sometimes found after a fracture or on a scan
- difficulty conceiving

### General symptoms (least specific)

- tiredness and low energy: see [low energy and vitality](${H}/low-energy-and-vitality)
- low mood, irritability, poor concentration or forgetfulness
- poor sleep or daytime sleepiness

### How symptoms vary

Some men with low levels notice few symptoms; others with normal levels feel very unwell for other reasons. Symptoms that start after puberty differ from those of deficiency present before puberty, which can cause delayed or incomplete development (less beard growth, less muscle, a voice that does not deepen).

### Symptoms that need urgent attention

Symptoms of low testosterone are not emergencies in themselves. Seek prompt care for headaches with vision changes, milky nipple discharge, a new breast lump or a testicular change, and emergency care for chest pain, sudden weakness or thoughts of self-harm.

## Causes

Two separate questions matter: what causes low testosterone, and what else causes these symptoms.

**Causes of low testosterone** include testicular problems (Klinefelter syndrome, injury, mumps affecting the testicles, cancer treatment), pituitary problems and high prolactin, opioid and glucocorticoid medicines, stopping anabolic steroids, obesity and type 2 diabetes. See [low testosterone](${H}/low-testosterone).

**Look-alike causes** with normal testosterone are much more common:

- sleep problems, including obstructive sleep apnoea (loud snoring, pauses in breathing, daytime sleepiness)
- depression, anxiety, stress and burnout
- an underactive thyroid
- iron-deficiency anaemia
- diabetes
- heavy alcohol use
- side effects of medicines: see [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction)
- relationship difficulties affecting desire

## Risk factors

Symptoms are more likely to reflect true deficiency when there is:

- obesity or type 2 diabetes
- a history of testicular problems, pituitary disease or head injury
- long-term opioid or glucocorticoid use
- past anabolic steroid use
- several of the more specific signs together (for example low libido, fewer morning erections and loss of body hair)

## Types and classification

Doctors sometimes group symptoms as:

- **Sexual**: low libido, fewer morning erections, erection problems.
- **Physical**: changes in hair, breast tissue, testicles, muscle, fat and bone.
- **Psychological**: low mood, poor concentration, irritability.

Questionnaires exist, but they are screening aids, not diagnostic tests: many men without deficiency score positive on them. Symptoms are also described by onset: **pre-pubertal** (affecting development) or **post-pubertal** (adult).

## Diagnosis

### Preparing for the appointment

It can help to note:

- which symptoms you have and how long they have lasted
- whether morning erections have changed
- your sleep pattern and whether anyone has noticed snoring or pauses in breathing
- all medicines, supplements and any steroid use
- whether you hope to have children

Doctors talk about sex drive and erections every day, and the conversation is confidential.

### History, examination and tests

A doctor will ask about symptoms and examine you, including body hair, breast tissue and testicles. If deficiency seems possible, they will arrange a **fasting morning testosterone test**, **repeated on a different morning** if low, plus LH and FSH. They will also look for look-alike causes, for example with thyroid tests, a full blood count, blood sugar and, if suggested, a sleep study.

### What else it can be

Depression, sleep apnoea, thyroid disease, anaemia, diabetes and medicine effects are the main alternatives a doctor will consider.

## Conventional medical treatment

Treatment is aimed at the cause, not the symptom list:

- If a look-alike cause is found (for example sleep apnoea, depression or an underactive thyroid), treating it often improves energy, mood and sex drive.
- If testosterone deficiency is confirmed, the cause is treated where possible, and testosterone therapy may be offered with regular monitoring. Details, risks and who should not use it are on [low testosterone](${H}/low-testosterone).
- Erection problems may also be treated directly, for example with PDE5 inhibitor medicines, after assessment.
- Talking therapies can help with low mood, anxiety and relationship-related loss of desire.

!> Testosterone therapy is not a fertility treatment: it lowers sperm production. Tell your doctor if you might want children before any hormone treatment.

Symptoms that are caused by low testosterone, especially low libido, usually improve once deficiency is properly treated. Symptoms with another cause will not improve with testosterone.

## Lifestyle and prevention

These steps help many of the symptoms above, whatever your hormone levels:

- keep regular sleep times and seek help for snoring with breathing pauses
- be active most days and include strength exercise
- reach a healthy waist size if you are carrying extra weight
- limit alcohol and stop smoking
- look after mental health and seek support for stress or low mood
- talk openly with your partner about desire and intimacy: see [sexual wellbeing](/sexual-health/intimacy-wellness/sexual-wellbeing)

## Homoeopathy: traditional use and evidence

T> Homoeopathy matches highly diluted preparations to a person's overall symptom picture, including energy, mood and libido.

S> There is no good-quality evidence that homoeopathy treats testosterone deficiency or its symptoms. NCCIH advises that homoeopathy should not be used to delay seeing a healthcare provider.

!> Homoeopathy is not a substitute for medical assessment of these symptoms. Using it in place of tests can delay the diagnosis of treatable causes such as thyroid disease, sleep apnoea or depression.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links sexual energy and vitality with *shukra dhatu* and *ojas*, and recommends attention to food, digestion, rest and daily routine. *Vajikarana* is the traditional branch concerned with virility.

S> NCCIH reports that there is little scientific evidence for most uses of Ayurveda. Ashwagandha has limited evidence from small studies on testosterone, with variable preparations, and has not been shown to treat deficiency symptoms.

!> Ayurvedic approaches are not a substitute for diagnosis. Some Ayurvedic products have contained toxic heavy metals, and herbs can interact with medicines. This page is education only and does not promote any remedy.

## Herbal medicine: traditional use and evidence

T> Herbal "testosterone boosters" are often marketed directly at the symptoms on this page: low drive, low energy and loss of muscle.

S> In a study of 50 such products, 90% claimed to boost testosterone and half claimed to improve libido, yet most ingredients had no published data on testosterone and some had data suggesting a fall. Some products contained vitamins or minerals above safe upper limits.

!> Herbal products do not treat testosterone deficiency. The US FDA has repeatedly found products sold for sexual enhancement and energy that contain hidden prescription drugs, which can be dangerous, especially with heart medicines. Talk to a doctor before trying any such product.

## When to see a doctor

- **Routine visit**: symptoms lasting more than a few weeks, getting worse, or affecting relationships, work or mood.
- **Specialist**: if deficiency is confirmed or results are unclear, a referral to an endocrinologist or urologist.
- **Prompt review**: a new breast lump, a change in a testicle, headaches with vision changes, or difficulty conceiving.
- **Emergency**: chest pain, sudden weakness or numbness, severe breathlessness, or thoughts of harming yourself. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Do these symptoms mean my testosterone is low?

Not necessarily. Many men with these symptoms have normal testosterone and another cause. A doctor can look at the whole picture and arrange the right tests.

### Which symptoms are most suggestive of low testosterone?

Low sex drive, fewer morning erections and erection problems are among the more specific, especially with physical signs such as loss of body hair or small testicles. Tiredness and low mood alone are much less specific.

### Are online symptom quizzes reliable?

They can prompt a conversation, but many men without deficiency score positive. They cannot replace examination and blood tests.

### Why do I need a morning blood test?

Testosterone is usually highest in the morning and varies from day to day. A fasting morning sample, repeated if low, gives the most reliable picture.

### Can sleep apnoea cause these symptoms?

Yes. It causes daytime tiredness, poor concentration and mood changes, and is also linked with lower testosterone. Treating it often helps.

### Can depression look like low testosterone?

Yes. Depression can cause tiredness, low drive, poor sleep and low sex drive. It is treatable, and it is worth mentioning mood to your doctor. See [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health).

### Are "T boosters" a safe first step?

No. Their claims are mostly not supported by evidence, and some products contain hidden drugs. Seeing a doctor first is safer and more likely to find the real cause.

### Will testosterone treatment fix all these symptoms?

Only the symptoms caused by deficiency. If tiredness or low mood has another cause, testosterone will not help and may cause side effects.`,
    references: refs(R.aua, R.endo, R.hdT, R.mlTest, R.nhsApnoea, R.nhsThyroid, R.boosters, R.fdaTainted, R.nccihHomeo, R.nccihAyur),
    related: ["low-testosterone", "low-libido", "erectile-dysfunction", "low-energy-and-vitality", "morning-erection-problems"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "low-energy-and-vitality",
    summary: "Feeling tired, flat or 'not yourself' for weeks is common in men. Low testosterone is one possible cause, but sleep problems, stress, depression, thyroid disease, anaemia, diabetes and medicines are far more common. This page explains the causes and when to see a doctor.",
    seoTitle: "Low energy and vitality in men: causes and when to get help",
    seoDescription: "Why men feel persistently tired or low in drive: sleep, stress, depression, thyroid, anaemia, diabetes and hormones, and when to see a doctor.",
    facts: `Also called: fatigue, tiredness, low stamina, lack of drive
Most common causes: poor sleep, stress, low mood, lifestyle, medical conditions such as anaemia or thyroid disease
See a doctor: tired for a few weeks without a clear reason, or with weight loss or mood change
Urgent: chest pain, severe breathlessness, sudden weakness or thoughts of self-harm`,
    body: `## Overview

**Low energy** (fatigue) means feeling tired, drained or lacking drive most of the time, even after rest. Men often describe it as low vitality, low stamina, "running on empty" or losing their spark. It is a **symptom, not a diagnosis**, and it can involve the body, the mind or both.

Advertising often blames low testosterone, but in most men the cause lies elsewhere, and many causes are treatable. Fatigue affects people of every gender; this page focuses on what men commonly experience and on how hormones fit in. For the hormone condition itself, see [low testosterone](${H}/low-testosterone).

## Symptoms

- feeling tired most days, or waking unrefreshed
- low motivation and less enjoyment of usual activities
- poor concentration or memory
- needing more rest after normal tasks
- low sex drive
- irritability or low mood
- falling asleep during the day

Fatigue can be mainly **physical** (muscles tire quickly), mainly **mental** (hard to focus or get started) or both. It may build slowly over months or follow a clear event such as an illness, a new baby, bereavement or a change in work.

**Warning signs** that need prompt or urgent attention include tiredness with unexplained weight loss, breathlessness, chest pain, fainting, being very thirsty and passing urine often, or someone noticing that you gasp, snort or choke in your sleep.

## Causes

Health services such as the NHS and Victoria's Better Health Channel list many causes of tiredness. Several often combine. Most are **not** hormonal.

### Sleep

- too little sleep, insomnia or irregular hours
- shift work
- **obstructive sleep apnoea**: breathing that stops and starts during sleep, loud snoring and daytime sleepiness

### Mental health and life events

- stress, depression, anxiety, grief and burnout
- major life events and caring responsibilities

### Lifestyle

- poor diet, little physical activity, alcohol, drugs and smoking
- too much caffeine or sugary "quick-fix" foods

### Medical conditions

- iron-deficiency anaemia
- thyroid disease (underactive or overactive)
- diabetes
- heart disease
- infections such as glandular fever or COVID-19
- myalgic encephalomyelitis/chronic fatigue syndrome (ME/CFS)

### Medicines and treatments

Some medicines and treatments, such as chemotherapy, cause tiredness.

### Hormones

Low testosterone can cause tiredness and low drive, but it is one cause among many. Obesity, poor sleep and illness can both lower testosterone and cause fatigue, so the two often travel together.

## Risk factors

- long working hours, shift work or unemployment
- caring duties or major stress
- excess weight, which raises the risk of sleep apnoea and diabetes
- heavy drinking, smoking or drug use
- long-term health conditions
- a personal or family history of depression or thyroid disease

## Types and classification

Doctors often describe fatigue by duration and pattern:

- **Short-term**: lasting days to a few weeks, often after illness or stress.
- **Persistent or chronic**: lasting more than a few weeks, which deserves a medical check.
- **ME/CFS**: unexplained fatigue lasting more than about six months that gets worse after activity; a specific condition that needs specialist assessment.

It can also be described as **mainly physical**, **mainly mental** or **mixed**.

## Diagnosis

### History

A doctor will ask about sleep, work, mood, diet, alcohol, medicines and supplements, and may use a short questionnaire about mood. It helps if a partner can describe your snoring or breathing at night. The conversation is confidential.

### Examination

This may include weight, blood pressure, heart, thyroid and signs of anaemia.

### Tests

Blood tests are chosen to suit your symptoms and may include a full blood count (for anaemia), iron studies, thyroid function, blood sugar, and kidney and liver tests. A **morning testosterone test** may be added if symptoms such as low libido or fewer morning erections suggest it, repeated if low. A sleep study may be arranged if sleep apnoea is suspected.

### What else it can be

Because fatigue has so many causes, a doctor works through the common ones first rather than testing hormones alone.

## Conventional medical treatment

Treatment depends on the cause:

- **Sleep apnoea**: lifestyle measures such as weight loss and, often, a breathing device worn at night.
- **Depression or anxiety**: talking therapies such as cognitive behavioural therapy (CBT), and antidepressant medicines where appropriate.
- **Anaemia, thyroid disease or diabetes**: treatment of the condition.
- **Medicine side effects**: a medicine review with your doctor.
- **Confirmed testosterone deficiency**: treatment of the cause, and testosterone therapy with monitoring where appropriate (see [low testosterone](${H}/low-testosterone)).
- **ME/CFS**: specialist support and energy management.

i> Testosterone is not an "energy treatment". In the US Testosterone Trials, a year of treatment in men aged 65 or older with low testosterone and symptoms did not improve vitality, as summarised in the Endocrine Society guideline.

Many people feel better once the main cause is found and treated, though improvement can take weeks.

## Lifestyle and prevention

- keep regular sleep and wake times; the NHS suggests aiming for roughly 6 to 9 hours a night
- wind down before bed and keep the bedroom dark, quiet and cool; avoid screens, caffeine, eating and exercise just before sleep
- eat a healthy diet and be active regularly
- limit sugary "quick-fix" foods and caffeine
- cut down on alcohol and stop smoking
- manage workload and stress where you can, and seek support for low mood or grief

## Homoeopathy: traditional use and evidence

T> Homoeopathic practitioners traditionally select highly diluted remedies to match a person's pattern of tiredness, mood and sleep.

S> NCCIH reports little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that it treats fatigue or its medical causes.

!> Homoeopathy is not a substitute for a medical check. Using it instead of seeing a doctor can delay the diagnosis of treatable causes such as anaemia, thyroid disease, diabetes or sleep apnoea.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally connects energy with *ojas*, strong digestion (*agni*) and a steady daily routine (*dinacharya*), including regular sleep and meals. Ashwagandha is one of the herbs traditionally used in Ayurveda for vitality.

S> Regular routines, sleep and balanced meals are sensible habits. NCCIH reports that some ashwagandha preparations may help with stress and sleep, but studies are small and evidence for other uses is limited. Ayurvedic products have not been shown to treat the medical causes of fatigue.

!> Ayurveda does not take the place of a medical check for ongoing tiredness. Some Ayurvedic products contain lead, mercury or arsenic. Ashwagandha has been linked to rare liver injury, should be avoided in pregnancy and breastfeeding, and may interact with thyroid, diabetes, blood-pressure and sedative medicines.

## Herbal medicine: traditional use and evidence

T> Many herbs are promoted as "energy", "stamina" or "male vitality" products, often drawing on traditional tonic use.

S> Studies are generally small and of mixed quality, and products vary in content. NCCIH notes that "natural" does not always mean safe and that supplements can interact with medicines.

!> Herbal products are no substitute for finding the cause of fatigue. The US FDA warns that many "male energy" and "stamina" products contain dangerous hidden ingredients, and a product not on its list is not necessarily safe. Ask your doctor or pharmacist before using any supplement.

## When to see a doctor

- **Routine visit**: you have felt tired for a few weeks and do not know why; tiredness is affecting daily life; or it comes with weight loss, mood changes or gasping and choking noises during sleep.
- **Specialist**: if the cause remains unclear, or for sleep studies, hormone problems or ME/CFS.
- **Prompt review**: tiredness with being very thirsty and passing urine often, or with new breathlessness on exertion.
- **Emergency**: chest pain, severe breathlessness, fainting, sudden weakness of the face, arm or leg, or thoughts of suicide or self-harm. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Should I ask for a testosterone test?

It is reasonable to ask, especially if you also have low sex drive or fewer morning erections. A doctor will usually look for common causes as well, such as sleep problems, anaemia, thyroid disease, diabetes and depression.

### Can depression show up as tiredness?

Yes. Many men with depression notice tiredness, poor sleep and low drive more than sadness. Depression is treatable, so it is worth mentioning. See [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health).

### How much sleep do I need?

Needs vary, but the NHS suggests roughly 6 to 9 hours a night for adults. Regular timing matters as much as length.

### Can snoring make me tired?

Loud snoring with pauses in breathing can be a sign of sleep apnoea, which disturbs sleep and causes daytime tiredness. It is worth seeing a doctor, and bringing someone who has seen it can help.

### Will energy drinks help?

They may give a short lift, but caffeine close to bedtime can disturb sleep and leave you more tired the next day.

### Can exercise help when I am already tired?

Often, yes. Regular activity at a level that suits you is part of standard self-help advice for tiredness. If activity makes you much worse afterwards, tell your doctor, as this can be a feature of ME/CFS.

### Does low energy affect sex life?

It can lower desire and make intimacy feel like effort. Treating the cause often helps both. See [low libido](/sexual-health/sexual-desire-libido/low-libido).

### Are "male vitality" supplements worth trying?

Evidence is weak, and regulators have found hidden drugs in many such products. A medical check is a safer first step.`,
    references: refs(R.nhsTired, R.bhcFatigue, R.nhsApnoea, R.nhsThyroid, R.endo, R.hdT, R.nccihAsh, R.nccihSupp, R.fdaTainted, R.nccihHomeo),
    related: ["low-testosterone", "testosterone-deficiency-symptoms", "depression-and-sexual-health", "stress-and-sexual-health", "low-libido"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "loss-of-muscle-mass",
    summary: "Men can lose muscle and strength through ageing (sarcopenia), inactivity, under-eating, illness, medicines and sometimes low testosterone. Strength exercise and good nutrition help at any age; unexplained or rapid loss needs a medical check, and steroids are not a safe answer.",
    seoTitle: "Loss of muscle mass and strength in men: causes and safe steps",
    seoDescription: "Why men lose muscle and strength, including sarcopenia, inactivity, illness and hormones, when to see a doctor and how strength can be rebuilt safely.",
    facts: `Also called: muscle wasting; age-related loss is called sarcopenia
Common signs: weaker grip, difficulty with stairs or rising from a chair, thinner limbs, tiring quickly
Best-supported step: regular muscle-strengthening exercise with adequate nutrition
Urgent: sudden weakness of the face, arm or leg is an emergency`,
    body: `## Overview

Muscle keeps us strong, steady on our feet and able to manage daily tasks. **Loss of muscle mass** means the muscles become smaller and usually weaker. When it is linked with ageing and affects strength and function, doctors call it **sarcopenia**, which the European Working Group on Sarcopenia in Older People describes as a progressive and generalised skeletal muscle disorder.

MedlinePlus notes that lean body mass falls with age, partly because muscle tissue shrinks, and that in men these changes often begin in the 20s. Muscle can also be lost more quickly because of illness, inactivity, poor nutrition or hormone problems. The encouraging part is that exercise is one of the best ways to slow or prevent these changes.

This page is about muscle. Low testosterone is one possible contributor; it is explained on [low testosterone](${H}/low-testosterone).

## Symptoms

- weaker grip, or difficulty opening jars or carrying shopping
- difficulty climbing stairs or getting up from a chair without using your arms
- tiring quickly during physical tasks
- thinner arms, legs or shoulders
- poorer balance, slower walking, or falls
- gaining fat while losing muscle, even if weight stays the same

Loss linked to ageing is usually gradual. Faster loss over weeks or months, loss on one side only, or weakness with numbness, pain or twitching suggests another cause and needs prompt assessment.

**Urgent**: sudden weakness of the face, arm or leg, or difficulty speaking, may be a stroke and is an emergency.

## Causes

Doctors divide sarcopenia into **primary** (age-related, with no other specific cause) and **secondary** (where other factors contribute). Many people have several causes at once.

- **Ageing**: gradual loss of muscle tissue.
- **Inactivity**: long periods of sitting, bed rest, injury or a desk-bound lifestyle.
- **Inadequate nutrition**: not enough energy or protein, rapid weight loss or poor appetite.
- **Long-term disease**: for example heart, lung, kidney or liver disease, cancer, inflammatory conditions and diabetes.
- **Medicines and treatments**: some medicines and cancer treatments.
- **Nerve and muscle diseases**: less common, but important to recognise.
- **Low mood and poor sleep**: which reduce activity and appetite.
- **Hormones**: low testosterone can reduce muscle mass and strength. Stopping anabolic steroids can cause a sharp fall in testosterone.

## Risk factors

- older age
- low physical activity and long sitting time
- low protein intake or unplanned weight loss
- long-term health conditions or a recent serious illness or hospital stay
- heavy drinking and smoking
- obesity combined with low muscle (sometimes called sarcopenic obesity)
- low testosterone or past anabolic steroid use

## Types and classification

- **Primary sarcopenia**: age-related, no other cause found.
- **Secondary sarcopenia**: linked to disease, inactivity or poor nutrition.
- **Acute** (often after an illness or hospital stay) or **chronic** (developing over a longer period).
- The European consensus (EWGSOP2) uses **low muscle strength** as the main feature: low strength suggests **probable sarcopenia**, low muscle quantity or quality confirms it, and poor physical performance indicates **severe sarcopenia**.

## Diagnosis

### History

A doctor will ask about activity, diet, weight changes, falls, medicines, alcohol and any steroid or supplement use. The discussion is confidential.

### Examination and simple tests

Strength is commonly measured by **grip strength** and the **chair stand test** (how quickly you can rise from a chair several times). Walking speed and balance may also be checked.

### Measuring muscle

Specialist services may estimate muscle mass with body composition scans.

### Blood tests

Depending on the picture: full blood count, blood sugar, thyroid, kidney and liver tests, nutrition markers, and, if other symptoms fit, a morning testosterone test repeated if low.

### What else it can be

Nerve or muscle diseases, thyroid disease, cancer and inflammatory conditions need to be considered when muscle loss is rapid or unexplained.

## Conventional medical treatment

- **Exercise**: a structured programme of muscle-strengthening exercise, ideally guided by a physiotherapist or exercise professional if you have health conditions or have had falls. The European consensus notes that nutrition and exercise training can slow or reverse the processes that weaken muscle.
- **Nutrition**: advice from a dietitian, particularly for older adults or those with illness or a poor appetite.
- **Treating the underlying condition**: such as diabetes, thyroid or heart disease.
- **Medicine review**: with your doctor, if a medicine may be contributing.
- **Testosterone therapy**: only when deficiency is confirmed. In trials of older men it consistently increased lean mass and reduced fat, but effects on strength were variable, so it is not a general treatment for age-related muscle loss.

With regular exercise, many people can improve strength and function, even later in life.

## Lifestyle and prevention

- do muscle-strengthening activities that work all the major muscle groups on at least two days a week, as the NHS recommends for adults
- aim for at least 150 minutes of moderate activity each week, as the WHO recommends for adults
- break up long periods of sitting with short walks
- include protein foods in meals, such as dal and other pulses, curd, paneer, eggs, fish or chicken
- keep alcohol low and stop smoking
- older adults: include balance activities to reduce the risk of falls
- avoid anabolic steroids and unlabelled gym supplements

## Homoeopathy: traditional use and evidence

T> Homoeopathic practitioners traditionally use individualised, highly diluted remedies for weakness and fatigue.

S> NCCIH reports little evidence that homoeopathy is effective for any specific health condition. No reliable study shows that it prevents or reverses muscle loss.

!> Homoeopathy does not rebuild muscle and is not a substitute for medical assessment, exercise or nutrition. Do not let it delay investigation of rapid or unexplained muscle loss.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes muscle tissue as *mamsa dhatu*, nourished by good digestion, wholesome food and regular exercise (*vyayama*).

S> The emphasis on regular activity and balanced food fits current advice. NCCIH reports little scientific evidence for Ayurvedic products in most conditions, and none has been shown to treat sarcopenia or the medical causes of muscle loss.

!> Ayurvedic products are not a substitute for medical care, structured exercise and adequate protein. Some Ayurvedic preparations contain toxic heavy metals, and some herbs interact with medicines; tell your doctor what you take.

## Herbal medicine: traditional use and evidence

T> Herbal and supplement products are widely marketed for "muscle gain", "strength" or "testosterone support", especially in gyms and online.

S> Research on herbal "testosterone boosters" is limited: in one study of 50 such products, most ingredients had no published data on testosterone, some had data suggesting a fall, and 48% of products claimed to make users feel stronger.

!> Herbal products have not been shown to treat muscle loss. NCCIH warns that products sold for bodybuilding may contain undeclared prescription drugs. The NHS warns that anabolic steroid misuse can lower sperm count, shrink the testicles, cause breast development and raise the risk of heart attack, stroke and liver problems.

## When to see a doctor

- **Routine visit**: you are losing muscle or weight without trying, find everyday tasks harder, or have had a fall.
- **Specialist**: a physiotherapist, dietitian, geriatrician, neurologist or endocrinologist depending on the cause.
- **Prompt review**: weakness that is getting worse over weeks, weakness on one side, muscle pain or cramps that do not settle, or twitching.
- **Emergency**: sudden weakness or numbness of the face, arm or leg, trouble speaking, or chest pain with breathlessness. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Is it too late to build muscle after 50 or 60?

No. Exercise helps maintain strength and balance at any age. Start gently, increase slowly, and talk to a health professional before starting if you have health conditions or have had falls.

### How do I know if I have sarcopenia?

Signs include a weaker grip and difficulty rising from a chair or climbing stairs. A doctor or physiotherapist can measure grip strength, chair-rise time and walking speed.

### Do I need protein powders?

Most people can meet their needs from food. A dietitian can advise if you have a medical condition, a poor appetite or kidney disease.

### Can low testosterone cause muscle loss?

It can contribute, but ageing, inactivity, illness and diet are more common causes. A doctor can check with morning blood tests if other symptoms suggest it.

### Will testosterone therapy build my muscles?

In men with confirmed deficiency it can increase lean mass, but effects on strength in trials were inconsistent. It is not prescribed simply to build muscle and carries risks that need monitoring.

### Are anabolic steroids safe if used carefully?

No. Unprescribed steroids can shrink the testicles, lower sperm count, cause breast growth and harm the heart and liver, and stopping them can cause withdrawal symptoms such as depression, extreme tiredness and low sex drive.

### How much strength exercise should I do?

The NHS recommends strengthening activities for all major muscle groups on at least two days a week, alongside regular aerobic activity.

### Does muscle loss affect sexual health?

Indirectly. Low fitness, low energy and poor body confidence can affect desire and intimacy, and an underlying hormone or medical problem may affect both. See [low energy and vitality](${H}/low-energy-and-vitality).`,
    references: refs(R.sarcopenia, R.mlAgeing, R.nhsActivity, R.whoActivity, R.endo, R.hdT, R.nhsSteroids, R.boosters, R.nccihSupp, R.nccihHomeo),
    related: ["low-testosterone", "age-related-hormonal-changes", "low-energy-and-vitality", "testosterone-deficiency-symptoms"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "reduced-body-hair",
    summary: "How much body and facial hair a man has varies naturally with genes and age. A noticeable loss, or hair that never developed at puberty, can sometimes point to low testosterone, Klinefelter syndrome, thyroid disease or alopecia areata, and is worth checking with a doctor.",
    seoTitle: "Reduced body or facial hair in men: causes and when to check",
    seoDescription: "Why some men have less body or facial hair, normal variation versus a change, hormone, thyroid and autoimmune causes, and when to see a doctor.",
    facts: `Normal variation: body hair differs widely between families and populations
More meaningful: a change from before, or hair that did not develop at puberty
Possible causes: low testosterone, Klinefelter syndrome, thyroid disease, alopecia areata, illness or stress
See a doctor: if loss is new or comes with low sex drive, breast swelling or testicular change`,
    body: `## Overview

Men differ enormously in how much body and facial hair they have. Some have very little all their lives, and that is normal. What matters more is a **change** (hair that used to grow well and is now thinning or falling out) or hair that **never developed** during puberty, especially with other symptoms.

Body and facial hair at puberty is driven by testosterone, together with genes. Reduced body hair is a **sign, not a diagnosis**. It can involve the face (beard), chest, underarms, pubic area, arms or legs. It is different from common scalp balding (male-pattern hair loss), which usually runs in families.

## Symptoms

- needing to shave less often, or a thinner or patchier beard than before
- thinning hair on the chest, underarms or pubic area
- round, coin-sized bald patches in the beard or on the body
- dry hair together with dry skin
- in teenagers: little or no development of facial, underarm or pubic hair, often with other signs of delayed puberty

How it varies:

- Hair loss from **low testosterone** tends to be gradual and widespread, often with other signs such as low sex drive.
- **Alopecia areata** causes coin-sized patches.
- Loss after **illness, stress or weight loss** is usually temporary.

## Causes

- **Normal variation**: genes and family background.
- **Low testosterone (hypogonadism)**: healthdirect lists less facial and body hair among the signs of low testosterone. If deficiency starts before puberty, beard and body hair may not develop properly.
- **Klinefelter syndrome**: a genetic condition (an extra X chromosome) that can cause little or no facial or body hair, small testicles, breast enlargement, low testosterone and infertility.
- **Thyroid problems**: an underactive thyroid can cause dry hair or hair loss.
- **Alopecia areata**: an autoimmune condition in which the immune system attacks hair follicles. It usually affects the head and face, including the beard area in men, but any part of the body can be involved.
- **Temporary shedding**: illness, stress, cancer treatment, weight loss and iron deficiency.
- **Anabolic steroids**: these disrupt the body's own testosterone production and are linked with hair loss.
- **Friction and grooming**: tight clothing, sports gear or repeated hair removal.

## Risk factors

- a family history of sparse body hair (usually normal) or of autoimmune conditions
- symptoms suggesting low testosterone, such as low libido or fewer morning erections
- a history of undescended testicles, testicular injury or delayed puberty
- thyroid disease or other autoimmune conditions
- anabolic steroid use
- recent serious illness, major stress, rapid weight loss or cancer treatment

## Types and classification

- **Lifelong sparse hair** (constitutional): normal variation with no underlying disease.
- **Failure to develop**: hair that never appeared at puberty, which suggests a possible hormone or genetic cause.
- **Acquired, widespread thinning**: gradual loss across the body, which may be hormonal or thyroid-related.
- **Patchy loss**: typical of alopecia areata.
- **Temporary shedding**: after illness, stress or weight loss.

## Diagnosis

### History

A doctor will ask when the change started, whether it is patchy or widespread, about other symptoms (sex drive, erections, energy, weight, skin), medicines, supplements, any steroid use, and family history. The assessment is routine and confidential.

### Examination

The doctor may look at the pattern of hair loss, skin and nails, and, if a hormone cause seems possible, examine breast tissue and testicles.

### Tests

Depending on the findings:

- thyroid function
- morning testosterone, repeated if low, with LH and FSH
- iron studies and a full blood count
- a chromosome test (karyotype) if Klinefelter syndrome is suspected
- referral to a dermatologist for patchy or unusual hair loss

### What else it can be

Male-pattern scalp balding, skin conditions and friction-related loss can be confused with hormone-related loss.

## Conventional medical treatment

Treatment depends on the cause:

- **Normal variation**: no treatment is needed.
- **Low testosterone**: treating the cause and, if deficiency is confirmed, testosterone therapy with monitoring; see [low testosterone](${H}/low-testosterone).
- **Klinefelter syndrome**: testosterone treatment, which may be needed lifelong, and specialist support including fertility treatment options.
- **Underactive thyroid**: thyroid hormone treatment.
- **Alopecia areata**: treatments from a dermatologist can help hair regrow more quickly; hair often regrows by itself, though new patches can appear and episodes can recur.
- **Temporary shedding**: usually improves once the trigger has passed.

## Lifestyle and prevention

- eat a varied, balanced diet; very restrictive diets and rapid weight loss can contribute to hair shedding
- manage stress and sleep well
- be gentle with hair removal and avoid constant friction from tight clothing
- avoid anabolic steroids and unprescribed hormone creams or pills
- maintain a healthy weight and stay active, which supports healthy testosterone levels

## Homoeopathy: traditional use and evidence

T> Homoeopaths traditionally choose individualised, highly diluted remedies for hair complaints based on the whole person's symptoms.

S> NCCIH reports little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that it restores body or facial hair lost through hormone, thyroid or autoimmune problems.

!> Homoeopathy is not a substitute for finding the cause. New loss of body hair with other symptoms should be assessed by a doctor first.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links hair with the health of the body tissues (*dhatus*) and with balanced *doshas*, placing weight on diet, digestion and daily routine.

S> These are traditional explanations rather than measured findings. NCCIH reports little good-quality evidence for most Ayurvedic treatments, and none shows that Ayurvedic products restore hair lost because of hormone, thyroid or autoimmune conditions.

!> Ayurvedic products are not a substitute for medical assessment of a hair change. Some Ayurvedic products contain lead, mercury or arsenic, and herbs can interact with thyroid and other medicines.

## Herbal medicine: traditional use and evidence

T> Herbal oils, tonics and "testosterone support" products are often sold for beard and body hair growth.

S> We found no good-quality evidence that herbal products restore body or facial hair lost through hormone, thyroid or autoimmune causes. A study of herbal "testosterone boosters" found little published support for their claims.

!> Herbal products do not treat the conditions that cause body hair loss. Products sold for sexual enhancement or bodybuilding may contain undeclared drugs, and unprescribed hormones can upset your natural hormone balance. Tell your doctor about any products you use.

## When to see a doctor

- **Routine visit**: body or facial hair loss that is new or noticeable; round bald patches; a teenager who has not developed body hair as expected during puberty.
- **Specialist**: a dermatologist for patchy or unexplained hair loss; an endocrinologist if hormone tests are abnormal.
- **Prompt review**: hair loss together with low sex drive, erection problems, breast swelling, changes in the testicles, or extreme tiredness and weight change.
- **Emergency**: hair loss itself is not an emergency. For chest pain, sudden weakness or thoughts of self-harm, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Is having little body hair a sign of low testosterone?

Not on its own. Many men with normal hormones have little body hair because of their genes. A change from before, or other symptoms such as low sex drive, is more meaningful.

### Does body hair grow back?

It depends on the cause. Hair lost to friction, illness or stress often grows back, and in alopecia areata hair often regrows by itself. Your doctor can explain what to expect once the cause is known.

### Is this related to balding on the scalp?

Usually not. Male-pattern scalp hair loss runs in families and is a different problem from loss of body hair.

### Can thyroid problems cause loss of body hair?

An underactive thyroid can cause dry hair and hair loss, along with tiredness, feeling cold and weight gain. A blood test can check.

### What is alopecia areata?

It is an autoimmune condition in which the immune system attacks hair follicles, causing patchy hair loss. In men it can affect the beard area as well as the scalp.

### Should a teenager with little body hair see a doctor?

If a teenager is not developing body hair along with other signs of puberty at the expected age, a doctor can check for delayed puberty or a hormone or genetic cause such as Klinefelter syndrome.

### Can beard oils or supplements make hair grow?

There is no good evidence that they restore hair lost through hormone or thyroid problems. Some supplements sold to men contain hidden drugs.

### Can anabolic steroids affect body hair?

Steroids disrupt the body's own hormone production and are linked with hair loss and other problems, including shrunken testicles and breast development.`,
    references: refs(R.hdT, R.mlHypo, R.nhsKlinefelter, R.nhsThyroid, R.niamsAlopecia, R.nhsHairLoss, R.endo, R.nhsSteroids, R.boosters, R.nccihHomeo),
    related: ["low-testosterone", "male-hormonal-imbalance", "testosterone-deficiency-symptoms", "gynaecomastia"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "gynaecomastia",
    summary: "Gynaecomastia is growth of breast gland tissue in boys and men. It is common in newborns, during puberty and after 50, and is usually harmless. Some medicines, anabolic steroids and health conditions can cause it, and any new breast lump should be checked by a doctor.",
    seoTitle: "Gynaecomastia (male breast enlargement): causes and treatment",
    seoDescription: "Why breast tissue grows in boys and men, the medicines, steroids and conditions that can cause it, when a lump needs checking, and treatment options.",
    facts: `Also called: male breast enlargement
Common: more than half of boys in puberty; up to 2 in 3 males over 50 (healthdirect)
Usually: harmless; puberty-related cases often settle within 6 months to 2 years
See a doctor: a new lump, nipple discharge or bleeding, skin changes, or growth before puberty`,
    body: `## Overview

**Gynaecomastia** is the growth of breast gland tissue in boys or men. It can affect one or both sides and may feel like a soft or rubbery disc under the nipple. It happens when the balance between the hormones **oestrogen** and **testosterone** shifts, or when the body responds to them differently. It involves the breast tissue and the endocrine (hormone) system.

It is very common and doctors see it often. healthdirect notes that it affects more than half of young males during puberty and up to 2 in 3 males over 50. It is usually harmless, but because breast cancer can occur in men, a new lump should still be checked.

Gynaecomastia is different from **pseudo-gynaecomastia**, where the chest looks fuller because of fat rather than gland tissue.

## Symptoms

- a swelling under and around the nipple, on one or both sides
- breast or nipple tenderness or soreness
- one side larger than the other
- chafing or self-consciousness, for example avoiding swimming or sport

**Signs that need prompt medical review** (they are not typical of gynaecomastia):

- a hard or fixed lump, especially on one side or away from the nipple
- discharge from the nipple, particularly if bloody
- a nipple turning inwards
- skin dimpling, redness, a rash, a sore or an ulcer on the chest
- a lump or swelling in the armpit
- breast growth in a boy who has not yet started puberty

Most of these have harmless causes, but they should be checked by a doctor.

## Causes

### Normal hormone changes

- **Newborn babies**: exposure to the mother's hormones causes breast buds in about half of baby boys; they usually fade within 2 to 6 months.
- **Puberty**: temporary hormone shifts; it often settles within 6 months to 2 years.
- **Older age**: hormone changes, especially in men over 50 or those who are overweight.

### Medicines and substances

MedlinePlus lists many, including some prostate medicines and hormone treatment for prostate cancer, some heart medicines, some heartburn and ulcer medicines, some HIV medicines, some antidepressants and anti-anxiety medicines, some antifungals and antibiotics, corticosteroids, opioids and chemotherapy. **Do not stop a prescribed medicine yourself**; ask your doctor.

- **Anabolic steroids and unprescribed testosterone**: a well-known cause in people who use them for body-building.
- **Alcohol and drugs**: including cannabis, amphetamines, heroin and methadone.

### Health conditions

- obesity
- liver disease (cirrhosis) and kidney disease, including dialysis
- an overactive or underactive thyroid
- low testosterone and genetic conditions such as **Klinefelter syndrome**
- a prolactinoma (a non-cancerous pituitary growth)
- rarely, tumours of the testicles, adrenal glands or pituitary

In about 1 in 4 people no cause is found.

## Risk factors

- age: puberty and over 50
- being overweight
- taking medicines known to affect hormones
- anabolic steroid or unprescribed hormone use
- heavy drinking or drug use
- liver, kidney or thyroid disease
- conditions causing low testosterone

## Types and classification

- **Physiological**: in newborns, puberty and older age, related to normal hormone changes.
- **Drug-induced**: caused by medicines, steroids or other substances.
- **Due to an underlying condition**: such as liver or kidney disease, thyroid disease, hypogonadism or a tumour.
- **Idiopathic**: no cause found.
- **Unilateral** (one side) or **bilateral** (both sides).
- **True gynaecomastia** (gland tissue) versus **pseudo-gynaecomastia** (fat).

## Diagnosis

### History and examination

A doctor will ask how long the swelling has been present, whether it is painful, and about medicines, supplements, steroids, alcohol and drugs. They will examine the chest, armpits, testicles and abdomen. This is a routine, confidential check, and often no further tests are needed.

### Tests

Depending on the findings:

- blood tests for hormones (including testosterone, oestrogen-related hormones, prolactin), liver, kidney and thyroid function
- a breast ultrasound or mammogram
- occasionally a biopsy (a small tissue sample) to rule out breast cancer

### What else it can be

- **pseudo-gynaecomastia** (fat)
- **male breast cancer**, which is uncommon and usually appears as a firm lump on one side, sometimes with nipple changes
- a cyst, abscess or other lump

healthdirect notes that having gynaecomastia does not mean you have an increased chance of male breast cancer.

## Conventional medical treatment

- **Watchful waiting**: gynaecomastia in newborns and puberty usually settles by itself, and most adult cases need no treatment.
- **Treating the cause**: changing a medicine (only with your doctor), supported withdrawal from steroids, or treating thyroid, liver or other conditions.
- **Weight loss** if overweight.
- **Medicines**: a specialist may prescribe hormone-acting medicines (such as anti-oestrogen medicines, or testosterone if levels are low) in some cases.
- **Surgery**: considered if swelling persists and causes distress or discomfort and other treatments have not helped. Availability through public health services varies.
- **Emotional support**: concerns about body image are valid, and counselling can help.

Gynaecomastia is usually harmless: puberty-related cases often settle, treating the cause may help in adults, and surgery remains an option if other treatments do not work.

## Lifestyle and prevention

- aim for a healthy weight with regular activity
- build chest and upper-body strength, which improves chest shape (though it does not remove gland tissue)
- limit alcohol and avoid recreational drugs
- avoid anabolic steroids and unprescribed hormone products
- tell your doctor about all medicines, herbal products, oils and supplements you use
- learn what your chest normally feels like, and report changes

## Homoeopathy: traditional use and evidence

T> Homoeopaths traditionally prescribe individualised, highly diluted remedies for breast swelling and tenderness, chosen according to the whole person's symptoms.

S> NCCIH reports little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that it reduces gynaecomastia.

!> Homoeopathy does not treat gynaecomastia and is not a substitute for medical assessment. A new breast lump must be checked by a doctor first.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes abnormal tissue growth in terms of imbalanced *doshas*, particularly *kapha*-related accumulation, and emphasises diet, activity and digestion.

S> NCCIH notes that few well-designed trials support Ayurvedic treatments for most conditions. There is no reliable evidence that Ayurvedic products reduce gynaecomastia.

!> Ayurvedic products are not a substitute for medical assessment and must never delay checking a breast lump. Some Ayurvedic products contain lead, mercury or arsenic; tell your doctor about anything you use.

## Herbal medicine: traditional use and evidence

T> "Chest-reducing" herbal pills, creams and teas are sold online, often with traditional claims.

S> There is no good evidence that herbal products reduce breast gland tissue. In fact, MedlinePlus lists some herbal products, including lavender oil, tea tree oil and dong quai, among products linked with breast growth in males.

!> Herbal products do not treat gynaecomastia and some may contribute to it. Avoid steroids and "testosterone boosters", which can themselves cause breast growth. Tell your doctor about all herbal products, oils and supplements you use.

## When to see a doctor

- **Routine visit**: you are worried about breast size or appearance, breast or nipple pain persists, or swelling is affecting your wellbeing.
- **Prompt review**: a new lump in the breast or nipple, a lump that is hard or fixed, swelling on one side only, nipple discharge or bleeding, a nipple turning inwards, skin changes such as a rash, dimpling or redness, a lump in the armpit, or breast growth in a boy who has not started puberty.
- **Specialist**: an endocrinologist, breast clinic or surgeon, depending on the findings.
- **Emergency**: gynaecomastia is not an emergency. For chest pain, sudden breathlessness or thoughts of self-harm, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Will it go away by itself?

In newborns and during puberty it usually settles, often within 6 months to 2 years in teenagers. In adults it depends on the cause.

### Is gynaecomastia common?

Very. healthdirect reports that it happens to more than half of young males during puberty and up to 2 in 3 males over 50.

### Can exercise get rid of it?

Exercise and weight loss reduce chest fat and build muscle, which helps pseudo-gynaecomastia. True gland tissue may not shrink with exercise alone.

### Could it be breast cancer?

Breast cancer in men is uncommon, and most lumps are not cancer. Gynaecomastia does not raise the risk of breast cancer, but any new lump, nipple discharge or skin change should be checked by a doctor.

### Can steroids or gym supplements cause it?

Yes. Anabolic steroids and unprescribed testosterone are a well-known cause, and some supplements may contribute. Stopping steroids should be done with medical support.

### Can my medicines cause it?

Several medicines can, including some for the prostate, heart, stomach, HIV and mental health. Do not stop them yourself; ask your doctor whether an alternative is suitable.

### Is it linked to low testosterone?

Sometimes. Low testosterone shifts the hormone balance towards oestrogen. A doctor may check hormone levels. See [low testosterone](${H}/low-testosterone).

### Is surgery an option?

If gynaecomastia persists and causes distress or discomfort after other options have been tried, surgery to remove gland tissue may be considered. Discuss benefits, risks and availability with a specialist.

### Does gynaecomastia affect sexual confidence?

It can affect body image and confidence in intimacy. Talking to a doctor or counsellor can help. See [low sexual confidence](/sexual-health/intimacy-wellness/sexual-confidence).`,
    references: refs(R.nhsGyn, R.hdGyn, R.mlGyn, R.nhsBreastCa, R.nhsSteroids, R.nhsKlinefelter, R.mlProlactinoma, R.nccihHomeo, R.nccihAyur),
    related: ["male-hormonal-imbalance", "low-testosterone", "sexual-confidence", "reduced-body-hair"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "age-related-hormonal-changes",
    summary: "Testosterone falls slowly as men age, by about 1% a year from around 30 to 40 according to the NHS, and in healthy men this gradual change is usually not a medical problem. This page explains what is normal with age, what is not, and why midlife symptoms often have other treatable causes.",
    seoTitle: "Age-related hormonal changes in men: what is normal",
    seoDescription: "How hormones change as men get older, why the slow fall in testosterone is usually not a problem, other causes of midlife symptoms and when to see a doctor.",
    facts: `Normal ageing: testosterone falls gradually, about 1% a year from around age 30 to 40 (NHS)
Usually: not a medical concern in healthy older men (healthdirect)
Larger falls: more likely with obesity and long-term illness
Testosterone therapy: not approved for low levels due to age alone`,
    body: `## Overview

As men get older, many body systems change gradually, including hormones. This page explains the **normal** hormonal changes of ageing in men, which affect the endocrine and reproductive systems as well as muscle, bone and metabolism.

The NHS explains that testosterone levels fall as men age, but steadily, at about 1% a year from around the age of 30 to 40, and that this decline is unlikely to cause problems on its own. healthdirect adds that this natural decline is generally not a medical concern in healthy older men, and that larger drops are more likely in men with long-term health conditions or obesity.

This is very different from the relatively rapid hormone change of menopause in women. The popular idea of a "male menopause" is discussed separately on [andropause](${H}/andropause). A smaller number of men develop a specific medical condition, **late-onset hypogonadism**, explained on [low testosterone](${H}/low-testosterone).

## Symptoms

Normal hormonal ageing on its own often causes few or no symptoms. Changes people in midlife and later life commonly notice, which usually have several causes at once, include:

- less energy and stamina
- more fat around the waist and less muscle
- changes in sex drive and erections
- poorer sleep
- mood changes or irritability
- poorer concentration or memory

Changes that are **not** expected from normal ageing and deserve a medical check include a marked loss of sex drive, loss of morning erections, breast swelling, loss of body hair, shrinking testicles, hot flushes or unexplained weight change.

## Causes

What changes with age:

- **Testosterone**: a slow, steady fall in production.
- **Muscle and bone**: lean body mass falls with age, partly because muscle tissue shrinks; in men these changes often begin in the 20s.
- **Metabolism**: weight gain and type 2 diabetes become more common, and both are linked with lower testosterone.

Why symptoms appear in midlife (often several at once):

- weight gain, type 2 diabetes, high blood pressure and heart disease
- stress from work, money or family, depression or anxiety
- poor sleep, including sleep apnoea
- lack of exercise, alcohol and smoking
- medicines and long-term health conditions
- late-onset hypogonadism in some men

## Risk factors

Factors that make a larger hormone fall, or troublesome symptoms, more likely:

- obesity, especially around the waist
- type 2 diabetes
- long-term illness
- certain medicines, such as opioids
- heavy drinking and inactivity
- poor sleep and untreated sleep apnoea

## Types and classification

- **Normal age-related decline**: gradual and usually not a medical problem in healthy men.
- **Functional low testosterone**: lower levels linked to obesity, diabetes, illness or medicines, which may improve when the underlying problem is treated.
- **Late-onset hypogonadism**: symptoms plus consistently low morning testosterone, confirmed by repeated tests; it is not a normal part of ageing.

## Diagnosis

### History and examination

A doctor will ask about symptoms, work and personal life, mood, sleep, alcohol and medicines. They may check weight, waist, blood pressure and heart health. These conversations are confidential.

### Tests

- blood sugar, cholesterol and thyroid function, because these problems become more common with age and cause similar symptoms
- a **morning testosterone test** where symptoms suggest it, repeated on a different morning to confirm a low result; MedlinePlus notes that testosterone naturally declines with age and that obesity also lowers it, so results need careful interpretation
- other tests as needed, such as a full blood count or a sleep study

### What else it can be

Depression, sleep apnoea, diabetes, heart disease and medicine side effects are common explanations for midlife symptoms.

## Conventional medical treatment

Treatment focuses on what is found:

- support for stress, anxiety or depression, including talking therapies
- treatment of diabetes, high blood pressure, high cholesterol or sleep apnoea
- a review of medicines
- treatment of erection problems, which can be linked to high blood pressure, high cholesterol and diabetes

**Testosterone therapy** is considered only when deficiency is confirmed:

- The US FDA approves testosterone only for men with low testosterone caused by a medical condition, and keeps a "limitation of use" for age-related low testosterone.
- The Endocrine Society suggests against routinely prescribing testosterone to all men aged 65 or over with low levels, and advises individual decisions after discussing risks and benefits for those with symptoms and consistently low levels.
- healthdirect notes that it is unclear whether testosterone therapy benefits older men with low levels but no testicular or pituitary problems.
- Therapy needs monitoring (for example red blood cell levels, PSA and blood pressure) and is not used in men planning to have a child.

## Lifestyle and prevention

Midlife is a good time to review habits. These support energy, sexual health, heart health and mood, whatever your hormone levels:

- be active most days, aiming for at least 150 minutes of moderate activity a week, and include muscle-strengthening exercise
- keep a healthy waist size; losing excess weight and managing diabetes can improve testosterone levels
- protect sleep and get loud snoring with breathing pauses checked
- limit alcohol and stop smoking
- keep up regular health checks for blood pressure, blood sugar and cholesterol
- stay socially connected and seek help for stress or low mood

## Homoeopathy: traditional use and evidence

T> Homoeopathic practitioners traditionally offer individualised, highly diluted remedies for symptoms people associate with ageing, such as tiredness and low mood.

S> NCCIH reports little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that it alters age-related hormone changes or treats their symptoms.

!> Homoeopathy is not a substitute for medical checks in midlife. It should not delay assessment of symptoms that may reflect diabetes, heart disease, depression or hormone deficiency.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes later adulthood as a stage when *vata* becomes more prominent, and recommends regular routines, nourishing food, oil massage and gentle activity. *Rasayana* is the traditional branch concerned with healthy ageing and rejuvenation.

S> Regular routines and gentle activity are sensible. NCCIH notes limited good-quality evidence for Ayurvedic treatments in most conditions. Ashwagandha has limited evidence from small studies on testosterone, but it has not been shown to treat age-related hormone change.

!> Ayurvedic products are not a substitute for medical care. Some contain toxic heavy metals. Ashwagandha may interact with diabetes, blood-pressure and thyroid medicines and is not advised for people with hormone-sensitive prostate cancer; tell your doctor about anything you take.

## Herbal medicine: traditional use and evidence

T> Herbal "anti-ageing", "male vitality" and "testosterone booster" products are widely sold to older men.

S> In a study of 50 "testosterone booster" supplements, only about a quarter of ingredients had published data showing a testosterone increase, about 10% had data suggesting a decrease, and most had none. Product quality and content vary.

!> Herbal products have not been shown to treat age-related hormone change, and they are not a substitute for medical care. The US FDA has repeatedly found "male enhancement" and energy products with hidden prescription drugs, which can be dangerous for people taking heart medicines. Some herbs also interact with blood-pressure, diabetes and blood-thinning medicines.

## When to see a doctor

- **Routine visit**: symptoms affecting daily life, relationships or mood; erection problems; unexplained weight change; or a wish to discuss healthy ageing.
- **Specialist**: an endocrinologist or urologist if testosterone is consistently low or results are unclear.
- **Prompt review**: breast swelling or a breast lump, shrinking testicles, or headaches with vision changes.
- **Emergency**: chest pain, sudden weakness or numbness, severe breathlessness, or thoughts of harming yourself. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Is it normal for testosterone to fall with age?

Yes. A gradual fall is normal, and in healthy men it is usually not a medical problem. Larger falls are more likely with obesity and long-term illness.

### Should every older man have his testosterone checked?

Not routinely. Testing is usually done when symptoms fit, after other common causes have been considered.

### Can lifestyle changes improve testosterone?

healthdirect notes that regular exercise, lower stress, a healthy diet, weight loss if needed and managing diabetes can help testosterone levels.

### Is testosterone an anti-ageing treatment?

No. Testosterone is approved for men with low levels caused by a medical condition, not for low levels due to age alone.

### Why do erection problems matter in midlife?

Recurring erection problems can be linked to high blood pressure, high cholesterol and diabetes, which also affect the heart. Mentioning them can lead to useful health checks. See [erectile dysfunction](${MH}/erectile-dysfunction).

### Does sex drive always fall with age?

Desire and sexual response often change with age, but a marked or distressing change is worth discussing with a doctor. See [age-related changes in sexual desire and function](/sexual-health/sexual-desire-libido/age-related-sexual-changes).

### Do men lose fertility with age?

Fertility questions at any age are best discussed with a doctor, especially before any hormone treatment. See [hormones and male fertility](/sexual-health/fertility-infertility/male-hormonal-fertility-concerns).

### What is the difference between ageing and late-onset hypogonadism?

Normal ageing is a slow, usually harmless fall in testosterone. Late-onset hypogonadism means symptoms plus consistently low morning levels on repeated tests, and it is not a normal part of ageing.`,
    references: refs(R.nhsMeno, R.hdT, R.mlTest, R.mlAgeing, R.fdaLabel, R.endo, R.nhsEd, R.whoActivity, R.boosters, R.nccihAsh),
    related: ["andropause", "low-testosterone", "age-related-sexual-changes", "loss-of-muscle-mass", "erectile-dysfunction"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "andropause",
    summary: "'Andropause' or 'male menopause' is a popular term that doctors consider misleading: men do not have a sudden hormone drop like menopause. Midlife symptoms usually have other causes; a smaller number of men have late-onset hypogonadism, which needs repeated blood tests and a doctor to diagnose.",
    seoTitle: "Andropause ('male menopause'): what the term really means",
    seoDescription: "Why 'male menopause' is a misleading term, how late-onset hypogonadism differs, common causes of midlife symptoms, and what to know about testosterone therapy.",
    facts: `Also called: male menopause; the medical condition doctors look for is late-onset hypogonadism
Key point: testosterone falls gradually with age, not suddenly as at menopause
Common causes of midlife symptoms: stress, depression, poor sleep, weight gain, alcohol, heart disease, diabetes
Testosterone therapy: only for confirmed deficiency, with monitoring; not for ageing alone`,
    body: `## Overview

**"Andropause"** and **"male menopause"** are terms used in magazines and advertisements for changes some men notice in their late 40s and 50s, such as low mood, low sex drive and tiredness. The symptoms are real and can affect quality of life, but the label is misleading.

The NHS calls "male menopause" an unhelpful term, because men do not experience a sudden fall in hormones like women at menopause. Testosterone falls gradually, by about 1% a year from around the age of 30 to 40, and this decline alone is unlikely to cause problems. healthdirect also describes the term as misleading, as there is no clear evidence that lower levels cause problems in healthy older men.

What doctors do recognise is **late-onset hypogonadism (LOH)**: an uncommon medical condition in which the testicles make too little testosterone later in life. It is more likely in men who are obese or have type 2 diabetes, and it is not a normal part of ageing.

This page explains the term and how to get the right help. The normal changes of ageing are covered on [age-related hormonal changes](${H}/age-related-hormonal-changes), and the hormone condition itself on [low testosterone](${H}/low-testosterone).

## Symptoms

The NHS lists symptoms that some men develop in their late 40s to early 50s:

- depression, mood swings and irritability
- loss of sex drive and erection problems
- loss of muscle and reduced ability to exercise
- more fat around the belly, or breast swelling (gynaecomastia)
- lack of energy or enthusiasm
- difficulty sleeping or increased tiredness
- poor concentration and short-term memory

These symptoms can come from many causes, and they vary greatly between men. **Urgent attention** is needed for thoughts of suicide or self-harm, chest pain or sudden weakness.

## Causes

### Psychological and life factors

The NHS notes that these symptoms are often the result of lifestyle factors or psychological problems: stress, depression, anxiety, work or relationship problems, money worries, worry about ageing (sometimes called a "midlife crisis") and low self-esteem.

### Lifestyle

- lack of sleep, poor diet and lack of exercise
- drinking too much alcohol and smoking

### Physical health

- heart disease, high blood pressure and diabetes, which can also cause erection problems
- thyroid problems, sleep apnoea and medicine side effects

### Late-onset hypogonadism

In some men, especially those with obesity or type 2 diabetes, the testicles produce too little testosterone. This is a medical diagnosis made with blood tests, not something assumed from age.

## Risk factors

- obesity, particularly around the waist
- type 2 diabetes and other long-term illness
- high stress, depression or anxiety
- heavy drinking, smoking and inactivity
- poor sleep or untreated sleep apnoea
- medicines that affect hormones, such as opioids

## Types and classification

- **"Andropause" or "male menopause"**: a popular, non-medical label.
- **Normal age-related decline**: a gradual fall in testosterone, usually without health effects.
- **Late-onset hypogonadism**: a recognised medical condition, diagnosed only with symptoms plus consistently low morning testosterone on repeated tests.
- **Functional low testosterone**: lower levels linked with obesity, diabetes, illness or medicines, which may improve when the cause is treated.

## Diagnosis

### History

The NHS advises seeing a GP (family doctor), who will ask about your work and personal life to see whether stress, anxiety or another mental health problem might be involved. Your conversation is private and confidential.

### Examination and tests

- weight, waist, blood pressure, blood sugar, cholesterol and thyroid function
- a **fasting morning testosterone test**, repeated on another morning to confirm a low result, plus LH and FSH if low
- other tests as needed, such as a sleep study

The American Urological Association states that a man should be considered testosterone deficient only when he has **both** low testosterone **and** symptoms or signs. The Endocrine Society guideline gives the same rule.

### Specialist assessment

If deficiency is confirmed, a GP may refer you to an endocrinologist (hormone specialist) or urologist.

### What else it can be

Depression, anxiety, relationship strain, sleep apnoea, diabetes, heart disease and medicine side effects are much more common causes of midlife symptoms.

## Conventional medical treatment

### For stress, anxiety or depression

Talking therapies such as cognitive behavioural therapy (CBT), medicines where appropriate, exercise and relaxation techniques.

### For physical causes

Treating diabetes, heart disease, thyroid problems or sleep apnoea, reviewing medicines, and treating erection problems directly, for example with PDE5 inhibitors after assessment.

### For confirmed late-onset hypogonadism

A specialist may offer testosterone therapy.

- The US FDA approves testosterone only for men with low levels caused by a medical condition, with a "limitation of use" for age-related low testosterone.
- The Endocrine Society suggests against routinely prescribing testosterone to all men aged 65 or over with low levels; for men with symptoms and consistently low levels, decisions should be individual, after discussing risks and benefits.
- In the US Testosterone Trials, a year of testosterone in older men with low levels did not improve vitality, as summarised in the Endocrine Society guideline.
- Therapy needs monitoring of blood levels, red blood cell count, PSA and blood pressure.

!> Testosterone therapy lowers sperm production. The European Association of Urology advises that it should not be used in men wishing to become fathers.

## Lifestyle and prevention

- stay active and include strength exercise
- reach a healthy waist size; weight loss and diabetes control can improve testosterone
- manage stress, and seek help for low mood, anxiety or relationship difficulties
- keep good sleep habits
- limit alcohol and stop smoking
- keep up regular checks of blood pressure, blood sugar and cholesterol

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes offered for "male menopause" symptoms, using individualised, highly diluted remedies chosen to match mood, energy and sleep patterns.

S> NCCIH reports little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that it treats late-onset hypogonadism or "andropause" symptoms.

!> Homoeopathy is not a substitute for seeing a doctor about midlife symptoms. Depression, diabetes, heart disease and true hormone deficiency all need proper assessment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally views midlife and later life as a time of increasing *vata*, and recommends regular routines, balanced food, rest and *rasayana* (traditional rejuvenation practices). *Vajikarana* is the traditional branch concerned with male vitality.

S> These ideas encourage healthy routines. NCCIH reports little scientific evidence for most Ayurvedic treatments. Ashwagandha has limited evidence from small studies on testosterone, but it has not been shown to treat late-onset hypogonadism.

!> Ayurvedic products are not a substitute for diagnosis and medical care. Some Ayurvedic products contain lead, mercury or arsenic, and some herbs interact with heart, blood-pressure, diabetes and thyroid medicines. This page is education only and does not promote any remedy.

## Herbal medicine: traditional use and evidence

T> "Andropause kits", "male menopause" supplements and herbal "testosterone boosters" are widely marketed to men in midlife.

S> A study of 50 "testosterone booster" supplements found that most of their ingredients had no published data on testosterone, some had data suggesting a decrease, and some products exceeded safe upper limits for vitamins or minerals.

!> Herbal products have not been shown to treat "andropause" or late-onset hypogonadism. The US FDA has repeatedly found "male enhancement" and energy products with hidden prescription drugs, which can be dangerous for people taking heart medicines. Talk to your doctor before taking any such product.

## When to see a doctor

- **Routine visit**: symptoms that are affecting everyday life or happiness; erection problems, which can be linked to heart and blood vessel health.
- **Specialist**: an endocrinologist or urologist if testosterone is consistently low.
- **Prompt review**: breast swelling or a breast lump, shrinking testicles, or headaches with vision changes.
- **Emergency**: thoughts of suicide or self-harm, chest pain, sudden weakness or severe breathlessness. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Is "male menopause" real?

Not in the way women experience menopause. Men do not have a sudden hormone drop. Midlife symptoms are real, but they usually have other causes, and only some men have late-onset hypogonadism.

### Do all men go through andropause?

No. Testosterone falls slowly with age in most men, but only a minority develop late-onset hypogonadism.

### What is late-onset hypogonadism?

It is a medical condition in which the testicles make too little testosterone later in life. It is diagnosed from symptoms plus consistently low morning testosterone on repeated tests.

### Is testosterone therapy an anti-ageing treatment?

No. It is a prescription treatment for confirmed deficiency, not a way to slow ageing. The FDA keeps a limitation of use for age-related low testosterone.

### Will testosterone give me more energy?

Not necessarily. In older men with low levels, a year of testosterone did not improve vitality in the US Testosterone Trials. Tiredness often has other causes; see [low energy and vitality](${H}/low-energy-and-vitality).

### Can stress or depression cause these symptoms?

Yes. The NHS notes that stress, depression, anxiety and life pressures are common causes of these midlife symptoms, and that they respond to treatment.

### Who should I see?

Start with your family doctor (GP), who can look for common causes and arrange tests. You can also find confidential support through [private help](/sexual-health/private-help).

### Are "andropause" supplements safe?

Their claims are mostly not supported by evidence, and some products sold for male vitality contain hidden drugs. Ask a doctor or pharmacist before using any.`,
    references: refs(R.nhsMeno, R.hdT, R.endo, R.aua, R.eau, R.fdaLabel, R.boosters, R.fdaTainted, R.nccihHomeo, R.nccihAyur),
    related: ["age-related-hormonal-changes", "low-testosterone", "testosterone-deficiency-symptoms", "erectile-dysfunction", "depression-and-sexual-health"],
  },
];
