import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: shared pages (all genders): mental health, relationships, nerve and spinal conditions, medicines, heart
// disease, long-term illness and diabetes.

const R = {
  nccihHom: "Homeopathy: What You Need To Know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyu: "Ayurvedic Medicine: In Depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihSupp: "Using Dietary Supplements Wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  nccihSjw: "St. John's Wort: Usefulness and Safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/st-johns-wort",
  nccihRelax: "Relaxation Techniques: What You Need To Know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/relaxation-techniques-what-you-need-to-know",
  nccihAshwa: "Ashwagandha: Usefulness and Safety – National Center for Complementary and Integrative Health (NIH), 2023. https://www.nccih.nih.gov/health/ashwagandha",
  fda: "Sexual Enhancement and Energy Product Notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud/tainted-sexual-enhancement-products",
  dalal: "Vajikarana: Treatment of sexual dysfunctions based on Indian concepts (Dalal, Tripathi, Gupta) – Indian Journal of Psychiatry, 2013. https://pmc.ncbi.nlm.nih.gov/articles/PMC3705695/",
  nhsLibido: "Low sex drive (loss of libido) – NHS (UK), 2026. https://www.nhs.uk/conditions/loss-of-libido/",
  hdMale: "Loss of male libido – healthdirect Australia, 2026. https://www.healthdirect.gov.au/loss-of-male-libido",
  hdFemale: "Loss of female libido – healthdirect Australia, 2026. https://www.healthdirect.gov.au/loss-of-female-libido",
  bhcLibido: "Libido – Better Health Channel (Victoria State Government), 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/libido",
  nhsDep: "Depression in adults: overview – NHS (UK), 2023. https://www.nhs.uk/mental-health/conditions/depression-in-adults/overview/",
  whoDep: "Depressive disorder (depression) fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/depression",
  hdDep: "Depression – healthdirect Australia, 2025. https://www.healthdirect.gov.au/depression",
  nhsAd: "Antidepressants: side effects – NHS (UK), 2025. https://www.nhs.uk/mental-health/talking-therapies-medicine-treatments/medicines-and-psychiatry/antidepressants/side-effects/",
  chokka: "Assessment and management of sexual dysfunction in the context of depression (Chokka and Hankey) – Therapeutic Advances in Psychopharmacology, 2017. https://pmc.ncbi.nlm.nih.gov/articles/PMC5761906/",
  montejo: "Management Strategies for Antidepressant-Related Sexual Dysfunction: A Clinical Approach (Montejo et al.) – Journal of Clinical Medicine, 2019. https://pmc.ncbi.nlm.nih.gov/articles/PMC6832699/",
  nhsStress: "Stress – NHS (UK), 2026. https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/",
  whoStress: "Stress: questions and answers – World Health Organization, 2026. https://www.who.int/news-room/questions-and-answers/item/stress",
  hamilton: "Chronic stress and sexual function in women (Hamilton and Meston) – Journal of Sexual Medicine, 2013. https://pmc.ncbi.nlm.nih.gov/articles/PMC4199300/",
  nhsPtsd: "PTSD (post-traumatic stress disorder) – NHS (UK), 2026. https://www.nhs.uk/mental-health/conditions/post-traumatic-stress-disorder-ptsd/overview/",
  hdAssault: "Sexual assault and rape: helplines, definition, reporting – healthdirect Australia, 2023. https://www.healthdirect.gov.au/sexual-assault",
  nhsRape: "Help after rape and sexual assault – NHS (UK), 2024. https://www.nhs.uk/live-well/sexual-health/help-after-rape-and-sexual-assault/",
  bird: "Relationship Between Post-Traumatic Stress Disorder and Sexual Difficulties: A Systematic Review of Veterans and Military Personnel (Bird et al.) – Journal of Sexual Medicine, 2021. https://pmc.ncbi.nlm.nih.gov/articles/PMC8726013/",
  whoVaw: "Violence against women fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/violence-against-women",
  hdRel: "Building and maintaining healthy relationships – healthdirect Australia, 2025. https://www.healthdirect.gov.au/healthy-living/emotional-wellbeing/building-and-maintaining-healthy-relationships",
  bhcComm: "Relationships and communication – Better Health Channel (Victoria State Government), 2022. https://www.betterhealth.vic.gov.au/health/healthyliving/relationships-and-communication",
  nhsDv: "Domestic violence and abuse: getting help – NHS (UK), 2026. https://www.nhs.uk/live-well/getting-help-for-domestic-violence/",
  nhsPn: "Peripheral neuropathy – NHS (UK), 2026. https://www.nhs.uk/conditions/peripheral-neuropathy/",
  nhsMs: "Multiple sclerosis: symptoms – NHS (UK), 2024. https://www.nhs.uk/conditions/multiple-sclerosis/symptoms/",
  niddkDm: "Diabetes, Sexual, & Bladder Problems – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), 2018. https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/sexual-bladder-problems",
  bhcPd: "Parkinson's disease and sexual issues – Better Health Channel (Victoria State Government), 2021. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/parkinsons-disease-and-sexual-issues",
  shridharani: "The treatment of erectile dysfunction in patients with neurogenic disease (Shridharani and Brant) – Translational Andrology and Urology, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC4739980/",
  thomas: "Neurogenic Erectile Dysfunction. Where Do We Stand? (Thomas and Konstantinidis) – Medicines (Basel), 2021. https://pmc.ncbi.nlm.nih.gov/articles/PMC7825654/",
  msktcSex: "Sexuality and Sexual Functioning After Spinal Cord Injury – Model Systems Knowledge Translation Center (MSKTC), 2015. https://msktc.org/sci/factsheets/sexuality",
  msktcPreg: "Pregnancy and Women with Spinal Cord Injury – Model Systems Knowledge Translation Center (MSKTC), 2015. https://msktc.org/sci/factsheets/Pregnancy",
  issmSci: "Why Might Spinal Cord Injuries Affect Sexual Health? – International Society for Sexual Medicine, 2022. https://www.issm.info/sexual-health-qa/why-might-spinal-cord-injuries-affect-sexual-health",
  ggcAd: "Autonomic Dysreflexia – Queen Elizabeth National Spinal Injuries Unit, NHS Greater Glasgow and Clyde, 2024. https://www.rightdecisions.scot.nhs.uk/the-queen-elizabeth-national-spinal-injuries-unit/education/autonomic-dysreflexia",
  nhsEd: "Erectile dysfunction (impotence) – NHS (UK), 2023. https://www.nhs.uk/conditions/erection-problems-erectile-dysfunction/",
  czyzewski: "The Impact of Commonly Used Medications on Erectile Dysfunction: Which Drugs Deserve Particular Attention? (Czyzewski et al.) – Cureus, 2025. https://pmc.ncbi.nlm.nih.gov/articles/PMC12554092/",
  aha: "Sexual Activity and Heart Disease – American Heart Association, 2024. https://www.heart.org/en/health-topics/consumer-healthcare/what-is-cardiovascular-disease/sex-and-heart-disease",
  bhf: "Is sex safe with a heart condition? – British Heart Foundation, 2026. https://www.bhf.org.uk/informationsupport/heart-matters-magazine/wellbeing/sex-when-you-have-a-heart-condition/faqs-about-sex-and-heart-disease",
  hfa: "Relationships and sex after a heart attack – Heart Foundation (Australia), 2025. https://www.heartfoundation.org.au/bundles/support/relationships-sex-after-a-heart-attack",
  princeton: "The Princeton III Consensus Recommendations for the Management of Erectile Dysfunction and Cardiovascular Disease (Nehra et al.) – Mayo Clinic Proceedings, 2012. https://pmc.ncbi.nlm.nih.gov/articles/PMC3498391/",
  nascimento: "Sexual dysfunction and cardiovascular diseases: a systematic review of prevalence (Nascimento et al.) – Clinics (São Paulo), 2013. https://pmc.ncbi.nlm.nih.gov/articles/PMC3812559/",
  niddkEd: "Symptoms and Causes of Erectile Dysfunction – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), 2024. https://www.niddk.nih.gov/health-information/urologic-diseases/erectile-dysfunction/symptoms-causes",
  leemans: "Sexual Dysfunction in Patients with Chronic Non-Genital Physical Disease: An Umbrella Review (Leemans, Van den Broucke, Jeitani) – International Journal of Environmental Research and Public Health, 2025. https://pmc.ncbi.nlm.nih.gov/articles/PMC11855788/",
  bhcDis: "Disability and sexuality – Better Health Channel (Victoria State Government), 2026. https://www.betterhealth.vic.gov.au/health/servicesandsupport/disability-and-sexuality",
  cca: "Sexuality and intimacy – Cancer Council Australia, 2026. https://www.cancer.org.au/cancer-information/screening-tests-and-treatments/cancer-side-effects/sexuality-and-intimacy",
  whoDm: "Diabetes fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/diabetes",
  dukWomen: "Diabetes and sexual problems in women – Diabetes UK, 2025. https://www.diabetes.org.uk/about-diabetes/complications/sexual-problems-women",
};
const refs = (...lines: string[]) => lines.join("\n");

const CRISIS = "!> If you are thinking about suicide or self-harm, get help now: contact emergency services on 112 in India, 000 in Australia, or your local emergency number, or a crisis line. Crisis support is available from Tele-MANAS on 14416 in India and Lifeline on 13 11 14 in Australia.";

export const SH_SHARED: ShSeedArticle[] = [
  // ---------------------------------------------------------------- depression-and-sexual-health
  {
    slug: "depression-and-sexual-health",
    summary:
      "Depression often lowers interest in sex and can make arousal, erections and orgasm harder, and some antidepressants can have sexual side effects too. Both are common and can be helped. Talking therapies, treatment for depression and a medicine review with your prescriber can all make a difference.",
    seoTitle: "Depression and sexual health: what helps",
    seoDescription: "How depression and some antidepressants can affect desire, arousal and orgasm in people of any gender, what treatment involves, and where to get support.",
    facts: `Who it affects: people of any gender and any age
Common effects: less interest in sex, difficulty with arousal, erections or orgasm, feeling disconnected
Two-way link: depression can affect sex, and sexual problems can affect mood
Medicines: never stop an antidepressant suddenly; talk to your prescriber first
Urgent: thoughts of suicide or self-harm – contact emergency services or a crisis line now`,
    body: `## Overview

**Medical terms:** depression-associated sexual dysfunction; antidepressant-associated (or treatment-emergent) sexual dysfunction. **Common names:** low sex drive with depression, loss of interest in sex.

Depression is a common mental health condition in which low mood, or a loss of interest and pleasure, lasts most of the day, nearly every day, for at least two weeks. The World Health Organization (WHO) estimates that about 322 million people worldwide had depression in 2023, and that it is about one and a half times as common in women as in men.

Sexual health is closely linked to mental health. The NHS and healthdirect Australia both list reduced sex drive as a symptom of depression. Depression can also make it harder to become aroused, to get or keep an erection, to become lubricated or to reach orgasm. Some medicines used to treat depression can cause sexual side effects of their own.

This page is for everyone: men, women, transgender and non-binary people, whether in a relationship or not. It involves the brain and nervous system, hormones and the emotional side of relationships.

i> Sexual problems linked to depression are common, are not a personal failing, and can usually be improved. Telling a doctor about them is an ordinary part of good care.

## Symptoms

Depression affects people differently. Common symptoms listed by the NHS and WHO include:

- persistent low mood, sadness, irritability or emptiness;
- losing interest or pleasure in things you used to enjoy;
- feeling hopeless, guilty or worthless;
- tiredness, poor sleep or sleeping too much;
- changes in appetite or weight;
- poor concentration;
- thoughts of death or suicide.

Sexual changes that may come with depression include:

- less interest in sex or fewer sexual thoughts;
- feeling emotionally distant from a partner or avoiding closeness;
- difficulty becoming aroused, vaginal dryness or erection difficulties;
- delayed orgasm, a weaker orgasm, or not reaching orgasm;
- feeling that sex has lost its pleasure.

These changes may start before treatment, or may start or change after a new medicine. They vary greatly: some people notice little change in their sex life, others notice a lot.

${CRISIS}

## Causes

Researchers describe a **two-way link**. A 2017 review by Chokka and Hankey explains that depression substantially raises the chance of sexual difficulties, and that sexual difficulties also raise the risk of depression. Several factors contribute:

- **The condition itself.** Depression affects the brain's reward and pleasure systems, energy and motivation. Loss of interest in pleasurable activities often includes sex.
- **Tiredness and sleep problems**, which lower energy for intimacy.
- **Low self-esteem and body image worries**, which can make closeness feel difficult.
- **Relationship strain.** Withdrawal, irritability and low energy can affect a partnership, and relationship difficulties can in turn worsen mood.
- **Medicines.** The NHS lists sexual problems as a common side effect of antidepressants, including low sex drive, difficulty reaching orgasm, vaginal dryness and erection difficulties. Montejo and colleagues (2019) report that these effects are more common with SSRIs (selective serotonin reuptake inhibitors) and some related medicines, and less common with some other classes. Other medicines, such as some blood pressure medicines, can also contribute (see [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction)).
- **Other health factors.** Alcohol, drugs, long-term illness and hormone changes can affect both mood and sexual function.

## Risk factors

- a past episode of depression or a family history of depression;
- stressful life events such as bereavement, job loss or giving birth, which the NHS notes can trigger depression;
- long-term physical illness or chronic pain;
- anxiety, which often occurs alongside depression;
- heavy alcohol or drug use;
- taking a medicine known to have sexual side effects;
- relationship difficulties or isolation.

## Types and classification

Doctors describe depression as **mild, moderate or severe**, depending on the number and impact of symptoms. It can be a single episode or recurrent.

Sexual difficulties that occur with depression are grouped by the area affected:

- **desire** (low interest in sex; see [low libido](/sexual-health/sexual-desire-libido/low-libido));
- **arousal** (erection difficulties or reduced lubrication and genital response);
- **orgasm** (delayed, reduced or absent orgasm);
- **satisfaction** (sex feeling less rewarding).

Doctors also try to separate problems that were present **before** treatment (more likely linked to depression itself) from problems that **started with a medicine** (more likely a side effect). Chokka and Hankey note this distinction can be difficult, which is why they recommend asking about sexual function before treatment begins.

## Diagnosis

A GP, psychiatrist or other qualified clinician will usually:

- ask about mood, sleep, energy, appetite and thoughts of self-harm;
- ask about sexual function, preferably before and during any treatment (reviews recommend asking directly, because many people do not raise it themselves);
- review all medicines, including over-the-counter products and supplements;
- check general health, including blood pressure and, where relevant, blood tests such as blood sugar or thyroid function;
- ask about alcohol, drugs, relationships and stress.

**What else it can be:** other causes of low desire or sexual difficulty include [low testosterone](/sexual-health/hormonal-health/low-testosterone), thyroid problems, [diabetes](/sexual-health/sexual-performance/diabetes-and-sexual-health), heart disease, menopause, pain during sex, relationship problems and the effects of other medicines.

## Conventional medical treatment

Treatment aims to improve the depression and the sexual difficulty together.

- **Talking therapies.** WHO describes psychological treatments, such as behavioural activation, cognitive behavioural therapy (CBT), interpersonal therapy and problem-solving therapy, as first-line for depression. Sex therapy, couples therapy and mindfulness-based approaches can help with sexual concerns specifically.
- **Antidepressants.** For moderate or severe depression, antidepressants may be offered alongside talking therapy. When sexual function matters to you, tell your prescriber before you start, as medicines differ in how often they cause sexual side effects.
- **If side effects occur.** Reviews by Chokka and Hankey and by Montejo and colleagues describe options a prescriber may consider: waiting to see whether effects ease, adjusting the dose, switching to a different medicine, or adding a treatment for a specific problem such as an erection medicine or a vaginal lubricant. These decisions must be made with the prescriber.
- **Treating other causes**, such as hormone problems, diabetes or pain.

!> Do not stop or change an antidepressant on your own. The NHS advises against stopping suddenly; your doctor can help you plan any change gradually to reduce withdrawal symptoms and the risk of depression returning. Talk to your prescriber before changing any medicine.

Many people find that their sex life improves as their mood improves, although not always straight away.

## Lifestyle and prevention

- **Stay active.** The NHS lists exercise as helpful for depression.
- **Sleep and routine.** Regular sleep and meals support mood and energy.
- **Alcohol and drugs.** Cutting down helps both mood and sexual function.
- **Stop smoking.** This helps general and sexual health.
- **Stay connected.** Talking with a partner, friend or support group reduces isolation.
- **Take pressure off sex.** Affection, touch and closeness without expectations can help rebuild intimacy.
- **Talk openly.** Explaining to a partner that depression or a medicine is affecting desire can prevent misunderstandings.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances, chosen to match a person's symptoms. Some people use it for low mood or low energy.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific condition, and that Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any health condition in 2015. There is no good evidence that it helps depression or sexual difficulties linked to depression.

!> Homoeopathy is not a substitute for assessment and treatment of depression. Depression can be serious, and delaying effective care can be harmful. Do not use it in place of prescribed treatment, and tell your doctor about anything you take.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional medicine system of India, views mental and sexual wellbeing as linked to balance in the body and mind, and uses diet, daily routine, yoga, meditation and herbal preparations. Its branch called *vajikarana* is concerned with sexual vitality.

S> A 2013 review in the Indian Journal of Psychiatry (Dalal and colleagues) found that research on vajikarana is scarce and generally lacks scientific rigour, and that the claim that these preparations are free of side effects has never been tested. NCCIH notes that few well-designed trials support Ayurvedic approaches.

!> Ayurvedic products do not take the place of treatment for depression. NCCIH warns that some Ayurvedic preparations have been found to contain lead, mercury or arsenic. Some herbs may interact with antidepressants and other medicines, so speak to your doctor or pharmacist before using any product.

## Herbal medicine: traditional use and evidence

T> St John's wort has a long history of traditional use in Europe for low mood. Other herbs are promoted for desire or energy.

S> NCCIH reports that St John's wort may help mild or moderate depression in studies, but it is uncertain whether it works for severe depression. It can weaken the effect of many important medicines, including some antidepressants, the contraceptive pill and blood thinners, and combining it with antidepressants may cause serious serotonin-related side effects. It may be unsafe in pregnancy.

!> Never combine St John's wort or other herbal products with an antidepressant without your doctor's advice, and do not use herbs in place of prescribed treatment. Regulators such as the US FDA have found hidden prescription drugs in many "sexual enhancement" products, which can be dangerous.

## When to see a doctor

- **Routine appointment:** if low mood, loss of interest or sexual changes last more than a couple of weeks, or if sexual side effects are bothering you.
- **Before starting or changing treatment:** if sexual function matters to you, mention it so your prescriber can take it into account.
- **Specialist:** a GP may refer you to a mental health team, psychologist, sex therapist or couples counsellor.
- **Urgent help:** if depression is getting worse quickly, or you cannot look after yourself.
- **Emergency:** thoughts of suicide or self-harm. Contact emergency services on 112 in India, 000 in Australia, or your local emergency number, or a crisis line such as Tele-MANAS (14416) in India or Lifeline (13 11 14) in Australia.

## Frequently asked questions

### Is it normal to lose interest in sex when depressed?

Yes. Reduced sex drive is a recognised symptom of depression, listed by the NHS and healthdirect Australia. It usually reflects the condition rather than anything about your partner or relationship.

### Can antidepressants affect my sex life?

They can. The NHS lists sexual problems such as low desire, difficulty with orgasm, vaginal dryness and erection difficulties as a common side effect. Not everyone is affected, and medicines differ, so talk to your prescriber if it happens.

### Should I stop my antidepressant if it is affecting sex?

No, not on your own. Stopping suddenly can cause withdrawal symptoms and the depression may return. Talk to your prescriber, who can discuss options such as adjusting the dose or switching medicine.

### Will my sex drive come back when the depression lifts?

Often it improves as mood improves, though not always immediately. If difficulties continue, there are treatments and therapies that can help.

### Can sexual problems cause depression?

Research suggests the link works both ways: sexual difficulties can raise the risk of depression, and depression can cause sexual difficulties. Treating one often helps the other.

### Does this affect women as well as men?

Yes. Depression is more common in women, and it can affect desire, arousal, lubrication and orgasm in women as well as erections and orgasm in men. It can affect people of any gender.

### How do I talk to my partner about it?

Choose a calm moment and explain that depression or a medicine is affecting your interest or response, not your feelings for them. Couples counselling or sex therapy can help if it feels hard to talk.

### Can therapy help with sexual problems as well as mood?

Yes. Talking therapies such as CBT, sex therapy and mindfulness-based approaches can help with sexual concerns as well as depression, and they do not have medicine-type side effects.

### Are herbal remedies a safe alternative?

There is no good evidence that herbal, homoeopathic or Ayurvedic remedies treat depression-related sexual difficulties. St John's wort can interact dangerously with antidepressants and other medicines, so always ask your doctor first.

### Where can I get help in a crisis?

If you are thinking about suicide or self-harm, contact emergency services or a crisis line now. In India, Tele-MANAS on 14416 offers free support; in Australia, Lifeline on 13 11 14 is available at any time.`,
    references: refs(R.nhsDep, R.whoDep, R.hdDep, R.nhsAd, R.nhsLibido, R.chokka, R.montejo, R.nccihSjw, R.nccihHom, R.dalal),
    related: ["low-libido", "medication-induced-sexual-dysfunction", "stress-and-sexual-health", "relationship-wellbeing", "erectile-dysfunction", "female-orgasmic-disorder"],
  },
  // ---------------------------------------------------------------- stress-and-sexual-health
  {
    slug: "stress-and-sexual-health",
    summary:
      "Stress is a natural response to pressure, but when it builds up or lasts a long time it can lower desire, make arousal, erections or orgasm harder, and strain relationships. Managing the causes of stress, looking after sleep and health, and talking openly usually help, and a doctor or counsellor can support you.",
    seoTitle: "Stress and sexual health: effects and what helps",
    seoDescription: "How everyday and long-term stress can affect desire, arousal and relationships in people of any gender, practical ways to cope, and when to get help.",
    facts: `Who it affects: anyone, at any age
Common effects: lower desire, tiredness, difficulty relaxing or becoming aroused, erection or orgasm difficulties
Often helped by: dealing with the causes of stress, sleep, activity, relaxation, talking and counselling
See a doctor: if stress is hard to cope with, lasts for weeks, or affects mood, sleep or sex
Urgent: thoughts of suicide or self-harm – contact emergency services or a crisis line now`,
    body: `## Overview

**Medical term:** stress-associated sexual dysfunction. **Common names:** stress affecting sex drive, being "too stressed for sex".

The World Health Organization (WHO) describes stress as a state of worry or mental tension caused by a difficult situation. It is a natural human response that helps us meet challenges, and everyone experiences it. A little stress can be useful, but too much, or stress that goes on for a long time, can affect physical and mental health.

Sexual response depends on the brain, nerves, hormones and blood flow, and on feeling relaxed and safe enough to enjoy closeness. Stress affects all of these. The NHS lists sexual problems among the physical symptoms of stress, and healthdirect Australia and the Better Health Channel list stress and tiredness as common reasons for lower libido in both men and women.

This page is for people of any gender, in any kind of relationship or none.

i> Stress-related changes in sex are very common and often improve once the source of stress eases or is better managed.

## Symptoms

The NHS describes stress symptoms in three groups:

- **Physical:** headaches or dizziness, muscle tension or pain, stomach problems, chest pain or a faster heartbeat, and sexual problems.
- **Mental:** difficulty concentrating, struggling to make decisions, feeling overwhelmed, constant worry and forgetfulness.
- **Behaviour:** irritability, sleeping or eating too much or too little, avoiding people or places, and drinking or smoking more.

Sexual effects of stress can include:

- less interest in sex or fewer sexual thoughts;
- finding it hard to switch off, relax or stay "in the moment" during sex;
- difficulty becoming aroused, reduced lubrication or erection difficulties;
- delayed orgasm or [early ejaculation](/sexual-health/mens-health/premature-ejaculation);
- worry about sexual performance, which can create more stress (see [performance anxiety](/sexual-health/sexual-performance/performance-anxiety));
- less time or energy for intimacy, and more tension with a partner.

People react differently: some notice lower desire, others notice changes in arousal or orgasm, and some notice nothing at all.

!> Chest pain is listed by the NHS as a possible symptom of stress, but chest pain can also be a sign of a heart attack. If you have chest pain that is severe, spreading or comes with breathlessness, sweating or feeling faint, call 112 in India, 000 in Australia, or your local emergency number.

## Causes

The NHS lists common causes of stress:

- **work** pressure, unemployment or retirement;
- **family**: relationship difficulties, divorce or caring for someone;
- **money** problems;
- **health**: illness, injury or bereavement;
- **big life events**, even happy ones such as moving house, a wedding or a new baby.

Stress can affect sex in several ways:

- **Distraction.** A study by Hamilton and Meston (2013) found that women with high levels of chronic stress had lower genital arousal in a laboratory setting than women with average stress, and that being distracted was the strongest factor linked to this. The study was small, so the findings are a guide rather than proof.
- **Stress hormones.** The Better Health Channel notes that research shows stress hormones can affect desire and sexual response.
- **Tiredness and poor sleep**, which lower energy and interest.
- **Coping habits** such as drinking, smoking or using drugs, which can themselves affect sexual function.
- **Relationship tension**, which can make intimacy feel harder.

WHO notes that chronic stress can worsen existing health conditions and can lead to anxiety and depression (see [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health)).

## Risk factors

- several stressful events at once, or stress that lasts months;
- caring responsibilities or long working hours;
- money worries or job insecurity;
- long-term health conditions or pain;
- anxiety or depression;
- heavy alcohol use, smoking or drug use;
- little time for rest or support from others.

## Types and classification

Stress is not a medical diagnosis in itself. Clinicians often distinguish:

- **short-term (acute) stress**, linked to a specific event, which usually settles;
- **long-term (chronic) stress**, which builds up over weeks or months and is more likely to affect health and sex.

Sexual difficulties linked to stress are described by the area affected: desire, arousal, erection, orgasm or satisfaction. They are often **situational**, meaning they occur at stressful times and improve when stress eases (see [situational erectile dysfunction](/sexual-health/mens-health/situational-erectile-dysfunction)).

## Diagnosis

A GP or other health professional will usually:

- ask about sources of stress, sleep, mood, alcohol, drugs and relationships;
- ask about the sexual difficulty: when it started, whether it happens in all situations, and whether it is affecting you or your partner;
- check for signs of anxiety or depression;
- review medicines and general health, and may suggest tests such as blood pressure, blood sugar or hormone tests if a physical cause is possible.

**What else it can be:** [low libido](/sexual-health/sexual-desire-libido/low-libido) from other causes, [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction) linked to heart disease or diabetes, hormone changes such as menopause, [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), depression, or relationship difficulties.

## Conventional medical treatment

- **Talking therapies.** Counselling or cognitive behavioural therapy (CBT) can help you manage stress and anxious thinking. Sex therapy or couples counselling can help with sexual and relationship concerns. In the UK, the NHS notes that adults can often refer themselves to NHS talking therapies; in India and Australia, a GP can advise on local services.
- **Treating related conditions**, such as anxiety, depression or sleep problems.
- **Treating a specific sexual difficulty** where needed, for example erection medicines (PDE5 inhibitors) prescribed after a doctor's check, or vaginal lubricants.
- **Practical support**, such as advice on work, money or caring roles.

Outcomes are usually good. Many people find that sexual function improves once stress is better managed.

## Lifestyle and prevention

WHO and the NHS suggest practical ways to manage stress:

- **Keep a routine** with regular meals, sleep, exercise and time for things you enjoy.
- **Be active.** Daily activity, including walking, can reduce stress.
- **Sleep well.** Keep regular sleep times and limit screens, caffeine and large meals before bed.
- **Connect with others.** Talk to people you trust.
- **Avoid unhelpful coping.** The NHS advises against using alcohol, cigarettes, gambling or drugs to cope.
- **Plan ahead** and focus on what you can change.
- **Try relaxation.** NCCIH reports that relaxation techniques such as slow breathing, progressive muscle relaxation and guided imagery may reduce stress and anxiety, although much of the research is small.
- **Make time for intimacy without pressure.** Touch, affection and closeness without expecting sex can help you reconnect.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances selected for a person's individual symptoms. Some people use it for stress, tension or poor sleep.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no good evidence that it helps stress-related sexual difficulties.

!> Homoeopathy is not a substitute for medical assessment, especially if stress comes with low mood, chest pain or sleep problems. NCCIH notes that some products labelled homoeopathic contain substantial amounts of active ingredients that can cause side effects and interactions.

## Ayurveda: traditional understanding and evidence

T> Ayurveda emphasises daily routine (*dinacharya*), diet, sleep, yoga, breathing practices and meditation to support balance of mind and body. Herbs such as ashwagandha are traditionally used for vitality and stress.

S> NCCIH reports that some ashwagandha preparations may help with stress and sleep, but many studies are small and use different products, so firm conclusions are not possible. Long-term safety is not established; rare cases of liver injury have been reported, and it should be avoided in pregnancy and breastfeeding and by people with thyroid or autoimmune conditions. It may interact with medicines for diabetes, blood pressure, thyroid conditions, seizures and sedatives. NCCIH also notes that few well-designed trials support Ayurveda overall.

!> Ayurvedic products do not take the place of medical assessment or treatment for stress, anxiety or sexual difficulties. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic. Check with your doctor or pharmacist before using any product, particularly if you take other medicines.

## Herbal medicine: traditional use and evidence

T> Many cultures use calming herbal teas and plant remedies for tension and sleep, and some herbs are marketed for libido.

S> Evidence for herbal products for stress-related sexual difficulties is limited. NCCIH advises that "natural" does not always mean safe, that supplements can interact with medicines, and that many have not been tested in pregnancy or breastfeeding.

!> Herbal products are no substitute for addressing the causes of stress or for medical care. The US FDA warns that many products sold for "sexual enhancement" contain hidden drug ingredients that can cause serious harm. Tell your doctor about any supplement you use.

## When to see a doctor

- **Routine appointment:** if stress is hard to cope with, your own efforts are not helping, or sexual changes last more than a few weeks or worry you.
- **Specialist:** a counsellor, psychologist, sex therapist or couples counsellor can help with stress and its effects on sex.
- **Urgent care:** if stress comes with panic attacks, very low mood or you cannot manage daily life.
- **Emergency:** chest pain with breathlessness or sweating, or thoughts of suicide or self-harm.

${CRISIS}

## Frequently asked questions

### Can stress really affect my sex drive?

Yes. The NHS lists sexual problems among the physical symptoms of stress, and health services in Australia list stress and tiredness as common causes of low libido in men and women.

### Why can't I relax during sex when I'm stressed?

Stress keeps the mind busy and alert, which makes it hard to focus on pleasure. Research suggests that distraction is one of the main ways stress lowers arousal.

### Will my sex life return to normal when the stress passes?

Often it does, especially when stress is short-term. If difficulties continue after the stress has eased, it is worth seeing a doctor to check for other causes.

### Can stress cause erection problems?

Yes. The NHS notes that occasional erection problems are often caused by stress, tiredness or drinking too much. If problems happen often, see a doctor, as they can also be linked to conditions such as heart disease or diabetes.

### Does stress affect women's sexual response?

Yes. Stress can lower desire and arousal and reduce lubrication in women. A laboratory study found that women with high chronic stress had lower genital arousal than women with average stress.

### What can I do at home?

Regular activity, good sleep, limiting alcohol, relaxation exercises, talking to people you trust and planning ahead can all help. Making time for affection without pressure to have sex can also help.

### Should I tell my partner?

Usually, yes. Explaining that stress is affecting your interest or response can prevent your partner feeling rejected and can help you support each other.

### Is ashwagandha safe to take for stress?

Some studies suggest certain preparations may help stress and sleep, but the evidence is limited. It is not suitable in pregnancy, breastfeeding or with thyroid or autoimmune conditions, and it can interact with medicines, so ask your doctor first.

### When does stress need professional help?

If stress is hard to cope with, lasts for weeks, or affects your mood, sleep, work or relationships, speak to a doctor or counsellor. Talking therapies are effective.`,
    references: refs(R.nhsStress, R.whoStress, R.hamilton, R.bhcLibido, R.hdMale, R.hdFemale, R.nccihRelax, R.nccihAshwa, R.nccihHom, R.nccihAyu),
    related: ["performance-anxiety", "low-libido", "depression-and-sexual-health", "relationship-wellbeing", "situational-erectile-dysfunction"],
  },
  // ---------------------------------------------------------------- trauma-and-sexual-difficulties
  {
    slug: "trauma-and-sexual-difficulties",
    summary:
      "Frightening or distressing experiences, including sexual assault or abuse, can affect how safe the body and mind feel during closeness and sex. This is a common and understandable response, not a personal failing. Trauma-focused therapy and gentle, paced support can help, and help after sexual assault is available.",
    seoTitle: "Trauma and sexual difficulties: support and recovery",
    seoDescription: "How trauma, including sexual assault and abuse, can affect desire, arousal and closeness, how trauma-focused therapy helps, and where to find support.",
    facts: `Who it affects: people of any gender and any age
Common effects: avoiding closeness, fear or numbness during sex, flashbacks, low desire, pain
It is not your fault: sexual assault is never the fault of the person assaulted
Helps: trauma-focused therapy, going at your own pace, supportive partners
Help after assault: 1800RESPECT 1800 737 732 (Australia); in danger call 112 in India, 000 in Australia`,
    body: `## Overview

**Medical term:** trauma-associated sexual difficulties. **Common names:** sexual problems after trauma, sex after sexual assault or abuse.

Trauma is the effect of going through, witnessing or learning about something very frightening, distressing or threatening. The NHS lists events such as serious accidents, physical or sexual assault, childhood or domestic abuse, serious illness, a difficult birth and war. Some people go on to develop post-traumatic stress disorder (PTSD), a mental health condition that can develop after such events.

Trauma can affect sexual wellbeing even when it was not sexual. Sex involves vulnerability, touch and physical sensations that can sometimes remind the body of danger. A 2021 systematic review by Bird and colleagues found that PTSD was linked to a higher risk of at least one sexual difficulty, most consistently with desire, satisfaction and sexual distress.

This page is for people of any gender. Women, men, transgender and non-binary people can all be affected. The World Health Organization (WHO) estimates that about 1 in 3 women worldwide have experienced physical or sexual violence from a partner, or sexual violence from someone else, in their lifetime.

i> If something on this page brings up difficult feelings, it is fine to stop reading, take a break or reach out to someone you trust. You do not have to work through this alone.

## Symptoms

Not everyone who has been through trauma has sexual difficulties, and difficulties can appear soon after or many years later. Experiences people describe include:

- avoiding sex, touch or intimacy, or feeling anxious beforehand;
- feeling numb, "switched off" or disconnected from the body during sex (dissociation);
- flashbacks or intrusive memories triggered by certain touch, positions, smells or words;
- low desire or loss of pleasure;
- difficulty becoming aroused, erection difficulties or reduced lubrication;
- pain during sex or involuntary tightening of the vaginal muscles (see [vaginismus](/sexual-health/womens-health/vaginismus));
- feelings of shame, guilt or disgust linked to sex;
- for some people, sex that feels driven or out of control rather than chosen.

The NHS lists other PTSD symptoms, including nightmares, avoiding reminders, feeling constantly on alert, sleep problems, irritability and low mood.

!> If you have just been sexually assaulted, you deserve care and support now. If you are in danger, call 112 in India, 000 in Australia, or your local emergency number. Medical services can treat injuries, offer emergency contraception and protection against some infections, and test for sexually transmitted infections. You do not have to report to the police to get medical help.

## Causes

The body's threat response is designed to protect us. After trauma, it can stay on alert, so situations that involve closeness, vulnerability or certain sensations may set off fear, freezing or numbness even when you are safe.

Factors that can contribute:

- **the trauma itself**, especially sexual assault or childhood sexual abuse;
- **PTSD symptoms**, particularly avoidance and negative changes in mood and thinking, which Bird and colleagues found were most often linked with sexual difficulties;
- **depression and anxiety**, which often occur alongside trauma;
- **medicines**, such as some antidepressants used for PTSD and depression, which can have sexual side effects;
- **injuries or pain** from the event;
- **feelings of shame or self-blame**, even though the trauma was not your fault.

healthdirect Australia lists a history of unwanted sexual contact among the possible causes of low libido in women.

## Risk factors

- sexual assault or abuse at any age;
- repeated or long-lasting trauma, such as ongoing domestic abuse, which the NHS links with complex PTSD;
- current PTSD, depression or anxiety;
- lack of support after the event;
- ongoing stress, unsafe relationships or reminders of the trauma.

## Types and classification

Doctors may use these terms:

- **PTSD**: flashbacks, nightmares, avoidance, being on alert, and changes in mood after trauma.
- **Complex PTSD**: PTSD symptoms plus difficulty managing emotions, dissociation, persistent shame or guilt and ongoing relationship difficulties, linked to prolonged or repeated trauma.

Sexual difficulties are described by the area affected (desire, arousal, orgasm, pain or satisfaction) and may also be linked to [sexual aversion](/sexual-health/sexual-desire-libido/sexual-aversion), [vaginismus](/sexual-health/womens-health/vaginismus) or [compulsive sexual behaviour](/sexual-health/sexual-desire-libido/compulsive-sexual-behaviour).

## Diagnosis

A GP, psychologist, psychiatrist or sexual health clinician will go at your pace. You can choose what to share, ask for a clinician of a particular gender where possible, and bring a support person.

- **Conversation:** about your symptoms, how they affect you, and what support you have. You do not need to describe the trauma in detail to get help.
- **Questionnaires** for PTSD, depression or anxiety may be used.
- **Physical examination** only if needed and only with your consent; you can ask to stop at any time.
- **Medicine review**, as some medicines affect sexual function.

**What else it can be:** physical causes of pain or low desire (such as infections, skin conditions, hormone changes or [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain)), depression, relationship difficulties or [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).

## Conventional medical treatment

- **Trauma-focused psychological therapy.** The NHS lists trauma-focused cognitive behavioural therapy (CBT) and eye movement desensitisation and reprocessing (EMDR) as treatments for PTSD.
- **Medicines.** Antidepressants may be used for PTSD or depression. If sexual side effects occur, talk to your prescriber before changing anything.
- **Sex therapy and couples therapy.** Once you feel ready, a therapist trained in trauma and sexual health can help you rebuild comfort with touch gradually. Bird and colleagues recommend that clinicians ask about sexual health as part of PTSD care.
- **Physiotherapy.** Pelvic health physiotherapy can help with pain or muscle tightness.
- **Care after sexual assault.** Sexual assault services, hospitals and sexual health clinics provide medical care, emergency contraception, testing and protection against some infections, emotional support and, if you choose, help with reporting.

The NHS notes that PTSD usually improves for most people, although for some it takes longer. Recovery is possible, and you set the pace.

## Lifestyle and prevention

- **Go at your own pace.** It is always okay to say no, to stop, or to take sex off the table for a while.
- **Build safety first.** Some people find it helps to agree with a partner on a word or signal to pause, and to keep the lights on or eyes open to stay grounded.
- **Focus on non-sexual closeness** such as holding hands or cuddling, if and when that feels comfortable.
- **Grounding and relaxation.** Slow breathing and noticing your surroundings can help during flashbacks. NCCIH notes that relaxation techniques are generally safe, but rarely may worsen symptoms in people with a history of trauma, so stop if a technique feels distressing and consider learning it with a therapist.
- **Look after sleep, activity and alcohol**, which affect mood and anxiety.
- **Supportive relationships.** Respect, consent and patience are essential.

!> Every sexual activity needs freely given consent, every time. If you are being pressured, controlled or harmed in a relationship, confidential help is available. In Australia, 1800RESPECT (1800 737 732) offers support at any time.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms, and some people use it for emotional distress or sleep.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it helps PTSD or trauma-related sexual difficulties.

!> Homoeopathy is not a substitute for trauma-focused therapy or medical care after an assault. Please seek support from a qualified health professional.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view and uses daily routine, diet, yoga, breathing and meditation alongside herbal preparations to support emotional balance.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations help trauma-related sexual difficulties. Gentle movement and breathing practices may help some people feel calmer, but they are not a treatment for PTSD.

!> Ayurvedic care does not take the place of trauma-focused therapy or medical care. Some Ayurvedic products have been found to contain lead, mercury or arsenic, so speak to a doctor or pharmacist before using any product.

## Herbal medicine: traditional use and evidence

T> Calming herbal teas and remedies are used in many cultures for sleep and anxiety.

S> There is no good evidence that herbal products treat PTSD or trauma-related sexual difficulties. NCCIH advises that "natural" does not always mean safe and that supplements can interact with medicines such as antidepressants.

!> Herbal products are no substitute for professional support. Tell your doctor about any supplement, especially if you take antidepressants or other medicines.

## When to see a doctor

- **Routine appointment:** if trauma is affecting your sex life, relationships, sleep or mood, or if symptoms continue weeks after an event.
- **Specialist:** a psychologist or psychiatrist experienced in trauma, a sex therapist, or a pelvic health physiotherapist.
- **Urgent care:** after a recent sexual assault, for injuries, emergency contraception, infection testing and protection, and support. Medical evidence is best collected as soon as possible, but you can seek help at any time, and healthdirect notes there is no time limit on seeking help.
- **Emergency:** if you are in danger, call 112 in India, 000 in Australia, or your local emergency number.

${CRISIS}

## Frequently asked questions

### Is it normal to have sexual difficulties after trauma?

Yes. Research shows that PTSD is linked with a higher risk of sexual difficulties, particularly low desire and sexual distress. These are understandable responses to what happened, not a sign that something is wrong with you.

### Was the assault my fault?

No. healthdirect Australia and the NHS are clear that sexual assault is never the fault of the person who was assaulted, whatever the circumstances.

### Do I have to report to the police to get medical help?

No. You can get medical care and emotional support without reporting. Reporting is your choice, and in many places you can decide later.

### Can trauma that was not sexual affect my sex life?

Yes. Any trauma can affect the body's sense of safety, and PTSD symptoms such as avoidance and low mood are linked with sexual difficulties whatever the type of trauma.

### Will I have to talk about the trauma in detail?

Not unless you want to. A good clinician will let you share at your own pace. Some therapies work on the effects of trauma without needing every detail.

### Can men be affected?

Yes. People of any gender can experience sexual assault, abuse and trauma, and can have sexual difficulties afterwards. Support services are for everyone.

### How can my partner help?

By being patient, respecting your limits, checking in, and never pressuring you. Partners can also seek support for themselves, and couples therapy can help when you are both ready.

### What if I freeze or dissociate during sex?

This can be a trauma response. It is okay to stop. Grounding techniques and trauma-focused therapy can help, and a therapist can work with you on feeling safe again.

### Can therapy really help?

Yes. Trauma-focused CBT and EMDR are recognised treatments for PTSD, and the NHS notes that PTSD usually improves for most people. Sex therapy can help rebuild comfort with intimacy.

### Where can I get help after sexual assault?

Contact a hospital emergency department, sexual health clinic, sexual assault service or your doctor. In Australia, 1800RESPECT (1800 737 732) provides support at any time. If you are in danger, call 112 in India or 000 in Australia.`,
    references: refs(R.nhsPtsd, R.hdAssault, R.nhsRape, R.bird, R.whoVaw, R.hdFemale, R.nccihRelax, R.nccihHom, R.nccihAyu, R.nccihSupp),
    related: ["sexual-aversion", "vaginismus", "low-libido", "depression-and-sexual-health", "relationship-wellbeing", "genito-pelvic-pain-penetration-disorder"],
  },
  // ---------------------------------------------------------------- relationship-wellbeing
  {
    slug: "relationship-wellbeing",
    summary:
      "Respect, trust and open communication help relationships stay healthy, and they also shape sexual wellbeing. Stress, health problems, differences in desire and poor communication can all strain intimacy. Talking openly, couples counselling and sex therapy can help, and abuse is never acceptable.",
    seoTitle: "Relationships and sexual wellbeing: communication and support",
    seoDescription: "How relationship health and sexual wellbeing affect each other, ways to communicate about sex, when couples counselling helps, and where to get help for abuse.",
    facts: `Who it affects: people of any gender and any relationship
Healthy signs: respect, trust, kindness, fair sharing and open communication
Common strains: stress, illness, new baby, differences in desire, sexual difficulties, poor communication
Helps: listening, "I" statements, time together, couples counselling, sex therapy
Abuse: never acceptable; in danger call 112 in India, 000 in Australia`,
    body: `## Overview

**Medical term:** relationship-associated sexual difficulties. **Common names:** relationship problems affecting sex, intimacy problems.

Close relationships are one of the strongest supports for health and happiness, and sexual wellbeing is closely tied to how partners feel about each other. healthdirect Australia describes healthy relationships as ones where both people feel safe to share thoughts, disagree and speak honestly, with trust, respect and time together. Better Health Channel notes that intimacy is more than sex: it is built through feeling close, comforting each other and being open and honest.

When a relationship is under strain, sex often changes. The NHS lists relationship problems as a common cause of low sex drive, and healthdirect Australia lists emotional disconnection, difficulty communicating sexual needs, lack of privacy and changes in a partner's sexual function as reasons for lower libido. In turn, sexual difficulties can put pressure on a relationship.

This page is for people of any gender and any relationship, including same-sex and opposite-sex couples, married and unmarried partners, and people who are dating.

i> All relationships have ups and downs. Changes in desire or sexual activity over time are normal and do not by themselves mean something is wrong.

## Symptoms

Signs that a relationship may be affecting sexual wellbeing, or the other way round, include:

- frequent arguments, or avoiding difficult conversations;
- feeling distant, lonely or unappreciated in the relationship;
- one partner wanting sex much more or less often than the other (a desire difference);
- sex feeling like a duty or a source of tension;
- avoiding closeness because of worries about sexual performance or pain;
- resentment about unequal sharing of housework, childcare or money;
- stress spilling over into home life.

healthdirect Australia lists warning signs of an unhealthy relationship: concerns that go unresolved, communication breaking down, feeling unsupported, feeling worried or unsafe, or having decisions, money or social life controlled.

!> A relationship is not healthy if someone uses control, manipulation, abuse or violence. Abuse can be emotional, financial, sexual or physical, and it can happen to anyone. If anyone is in immediate danger, call 112 in India, 000 in Australia, or your local emergency number. In Australia, 1800RESPECT (1800 737 732) offers confidential support.

## Causes

Common sources of strain on relationships and intimacy include:

- **Communication difficulties**, such as not listening, criticism, or not talking about needs.
- **Stress and tiredness** from work, money, caring roles or a new baby.
- **Health problems and medicines**, such as depression, diabetes, heart disease, menopause, pain or medicine side effects, which can affect desire and function.
- **Sexual difficulties** such as [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction), [early ejaculation](/sexual-health/mens-health/premature-ejaculation), [vaginal dryness](/sexual-health/womens-health/vaginal-dryness) or [pain during sex](/sexual-health/sexual-pain-disorders/dyspareunia).
- **Differences in desire**, which are common and can lead to misunderstandings.
- **Life changes** such as pregnancy, children, retirement, illness or moving.
- **Trust issues**, such as infidelity or broken promises.
- **Alcohol and drugs**, which affect mood, behaviour and sexual function.

## Risk factors

- long-term stress or money worries;
- a new baby or young children;
- caring for a family member;
- physical or mental health conditions in either partner;
- past trauma, including sexual trauma;
- heavy drinking or drug use;
- lack of time together;
- different expectations about sex, family or roles.

## Types and classification

Relationship difficulties are not a medical diagnosis, but clinicians may describe:

- **communication or conflict problems**;
- **desire discrepancy** (partners wanting different amounts of sex);
- **sexual difficulties in one or both partners** that affect the relationship;
- **relationship distress after a major life event** such as illness, bereavement or infidelity;
- **unsafe or abusive relationships**, which need a different response focused on safety.

## Diagnosis

There is no test for relationship wellbeing. A GP, counsellor, psychologist or sex therapist may:

- talk with you alone, as a couple, or both;
- ask about communication, conflict, intimacy, stress and support;
- ask about sexual concerns in each partner;
- check for physical causes such as hormone problems, diabetes, heart disease, pain or medicines if a sexual difficulty is part of the picture;
- ask about safety, including whether anyone feels afraid or controlled.

**What else it can be:** [low libido](/sexual-health/sexual-desire-libido/low-libido) from physical or hormonal causes, [depression](/sexual-health/intimacy-wellness/depression-and-sexual-health), [stress](/sexual-health/intimacy-wellness/stress-and-sexual-health), [trauma](/sexual-health/intimacy-wellness/trauma-and-sexual-difficulties) or [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).

## Conventional medical treatment

- **Couples counselling.** Better Health Channel suggests seeing a relationship counsellor if communication does not improve. Counsellors can identify harmful patterns, suggest strategies and provide a safe space to talk. Some counsellors also see one partner alone.
- **Sex therapy.** A therapist trained in sexual health can help with desire differences, performance worries, pain and rebuilding intimacy.
- **Medical treatment for a sexual difficulty**, such as erection medicines (PDE5 inhibitors) prescribed after a doctor's check, vaginal lubricants or moisturisers, or treatment for menopause symptoms. The NHS lists relationship counselling alongside these options.
- **Treating health conditions** that affect mood, energy or sexual function.
- **Individual therapy** for depression, anxiety or trauma.

Better Health Channel advises acting early rather than waiting for things to get worse. Going to counselling is a sign of commitment, not failure.

## Lifestyle and prevention

healthdirect Australia and Better Health Channel suggest:

- **Make time to talk** without distractions, and think about what you want to say.
- **Listen to understand.** Check you have understood your partner before replying.
- **Use "I" statements** to describe your own feelings and needs, for example "I feel close to you when…".
- **Watch tone and body language**, which can say more than words.
- **Take a break** if you are very angry, and come back when calm.
- **Show appreciation** and affection in everyday ways.
- **Share the load** fairly at home.
- **Talk about sex openly.** Discuss what you each enjoy, what has changed and what you would like. Changes in desire or function are common and often linked to stress or health.
- **Build intimacy without pressure**: cuddling, massage and kissing that do not have to lead to sex.
- **Look after yourselves**: sleep, activity, limiting alcohol and managing stress help both partners.
- **Safer sex and sexual health checks** protect both partners.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances selected for a person's individual symptoms. Some people use it for emotional stress or low desire.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it improves relationship or sexual difficulties.

!> Homoeopathy is not a substitute for counselling, sex therapy or medical assessment of a sexual difficulty.

## Ayurveda: traditional understanding and evidence

T> Ayurveda views sexual wellbeing as part of overall health. Its branch called *vajikarana* is concerned with sexual vitality and uses lifestyle and diet advice, cleansing practices and herbal or herbo-mineral preparations.

S> A 2013 review in the Indian Journal of Psychiatry (Dalal and colleagues) found that studies of vajikarana are scarce and generally lack scientific rigour, that the preparations are not standardised, and that they may be adulterated or contain toxic substances. The authors reported seeing serious complications in some people after using Ayurvedic medicines.

!> Ayurvedic preparations do not take the place of counselling or medical care for relationship or sexual concerns. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Speak to a doctor or pharmacist before using any product.

## Herbal medicine: traditional use and evidence

T> Many herbs and "natural" products are marketed to boost desire or sexual performance.

S> Good-quality evidence for herbal products for relationship-related sexual concerns is lacking. The US FDA reports that many products sold for "sexual enhancement" are contaminated with hidden prescription drug ingredients that can cause serious harm and hospitalisation.

!> Herbal products are no substitute for talking with your partner, counselling or a medical check. Do not take "sexual enhancement" products without advice from a doctor or pharmacist, especially if you take heart or blood pressure medicines.

## When to see a doctor

- **Routine appointment:** if sexual difficulties are causing distress, or relationship stress is affecting your mood, sleep, drinking or work. A doctor can check for health causes and refer you.
- **Specialist:** a couples counsellor, sex therapist or psychologist.
- **Urgent help:** if you feel unsafe, controlled or afraid in your relationship.
- **Emergency:** if anyone is in immediate danger, call 112 in India, 000 in Australia, or your local emergency number.

${CRISIS}

## Frequently asked questions

### Is it normal for desire to change in a long relationship?

Yes. Desire naturally varies between people and over time. It is only a concern if it causes distress for you or your partner.

### What if my partner and I want sex at different times or amounts?

Desire differences are very common. Talking openly, finding other ways to be close, and sometimes seeing a sex therapist can help you find a balance that works for you both.

### Does couples counselling mean the relationship is failing?

No. Many couples use counselling to improve communication or get through a hard time. Acting early usually works better than waiting.

### What if my partner will not go to counselling?

You can still see a counsellor on your own. Changes in how one person communicates can help the whole relationship.

### Can health problems affect our sex life?

Yes. Conditions such as depression, diabetes, heart disease and menopause, and some medicines, can affect desire and function. A doctor can help, and talking about it reduces pressure.

### How do I start talking about sex with my partner?

Choose a relaxed time, not straight after sex or during an argument. Use "I" statements, be curious about your partner's view, and focus on what you would like rather than criticism.

### Can sexual problems damage a relationship?

They can add strain, especially if no one talks about them. Most sexual difficulties can be helped, and working on them together often brings couples closer.

### Can abuse happen in any relationship?

Yes. Abuse can happen to anyone, including men and people in same-sex relationships. Forced sex is rape, even within a relationship. Confidential help is available.

### What if I am worried about my own anger or behaviour?

Help is available to change it. Speak to a doctor or counsellor, or a service for people concerned about their own behaviour.`,
    references: refs(R.hdRel, R.bhcComm, R.nhsDv, R.nhsLibido, R.hdFemale, R.hdMale, R.dalal, R.nccihHom, R.nccihAyu, R.fda),
    related: ["sexual-wellbeing", "reduced-sexual-satisfaction", "low-libido", "performance-anxiety", "stress-and-sexual-health", "sexual-confidence"],
  },
  // ---------------------------------------------------------------- nerve-damage-and-sexual-function
  {
    slug: "nerve-damage-and-sexual-function",
    summary:
      "Sexual response depends on nerves that carry signals between the brain, spinal cord and genitals. Conditions that damage these nerves, such as diabetes, multiple sclerosis, Parkinson's disease, stroke or pelvic surgery, can affect sensation, arousal, erections, lubrication, ejaculation and orgasm. Many treatments and practical adaptations can help.",
    seoTitle: "Nerve damage and sexual function: causes and help",
    seoDescription: "How nerve conditions such as diabetes, MS, Parkinson's and pelvic surgery can affect sexual function in men and women, how it is assessed, and treatments.",
    facts: `Also called: neurogenic sexual dysfunction
Who it affects: people of any gender with nerve conditions or nerve injury
Common causes: diabetes, multiple sclerosis, Parkinson's disease, stroke, spinal cord injury, pelvic surgery
Common effects: reduced sensation, erection or lubrication difficulties, ejaculation and orgasm changes
See a doctor: for any new numbness, weakness or change in sexual, bladder or bowel function`,
    body: `## Overview

**Medical name:** neurogenic sexual dysfunction (sexual difficulties caused by a condition of the nervous system). **Common names:** nerve-related sexual problems, nerve damage affecting sex.

Arousal, erection, vaginal lubrication, ejaculation and orgasm all depend on the nervous system. Signals travel from the brain, down the spinal cord and through nerves in the pelvis to the genitals, and sensations travel back the other way. Some of these nerves are part of the autonomic nervous system, which controls body functions we do not consciously direct, such as blood flow, bladder control and sexual response.

When disease or injury affects any part of this pathway, sexual function can change. The NHS lists difficulty getting an erection among the symptoms of peripheral neuropathy (damage to nerves outside the brain and spinal cord), and lists sexual problems including vaginal dryness and erection difficulties among the symptoms of multiple sclerosis. The US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) explains that high blood sugar can damage nerves and blood vessels, leading to sexual problems in men and women.

This page covers people of any gender. For spinal cord injury in detail, see [spinal cord injury and sexual health](/sexual-health/sexual-performance/spinal-cord-injury-and-sexual-health).

## Symptoms

Symptoms depend on which nerves are affected. They may include:

- **reduced or changed genital sensation**, or numbness;
- **erection difficulties** (see [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction));
- **reduced lubrication** and arousal (see [vaginal dryness](/sexual-health/womens-health/vaginal-dryness) and [reduced genital sensitivity](/sexual-health/womens-health/reduced-genital-sensitivity));
- **ejaculation changes**, such as [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation), where semen goes back into the bladder, or being unable to ejaculate;
- **difficulty reaching orgasm** or a changed orgasm;
- **lower desire**, sometimes due to fatigue, pain or low mood.

Other nerve symptoms often occur at the same time. The NHS lists numbness or tingling in the hands and feet, burning or shooting pain, loss of balance, muscle weakness, bladder urgency and bowel changes among the symptoms of peripheral neuropathy.

!> Sudden numbness or weakness of the face, arm or leg, sudden confusion, difficulty speaking, or sudden loss of bladder or bowel control with back pain or numbness around the bottom can be signs of a stroke or a serious spinal problem. Call 112 in India, 000 in Australia, or your local emergency number straight away.

## Causes

Reviews by Shridharani and Brant (2016) and by Thomas and Konstantinidis (2021) group causes by where the nerve damage is:

- **Brain:** multiple sclerosis (MS), Parkinson's disease, stroke, epilepsy, brain injury and some rarer conditions such as multiple system atrophy.
- **Spinal cord:** spinal cord injury, MS affecting the spinal cord, and spina bifida.
- **Peripheral nerves:** diabetes (the most common cause of peripheral neuropathy, according to the NHS), heavy long-term alcohol use, vitamin B12 deficiency, kidney disease, some infections, and some medicines such as certain chemotherapy.
- **Surgery and radiotherapy in the pelvis**, for example for prostate, bladder, bowel or gynaecological cancer, which can affect the nerves to the genitals. NIDDK lists nerve damage from pelvic surgery as a cause of erectile dysfunction.

In MS and Parkinson's disease, clinicians describe three levels of effect:

- **primary**: the nerve damage itself affects sexual response;
- **secondary**: other symptoms such as fatigue, stiffness, spasms, tremor, pain or bladder problems get in the way of sex;
- **tertiary**: emotional and social effects such as low mood, body image worries and changes in relationships.

Better Health Channel notes that in Parkinson's disease, reduced dopamine affects the nerves involved in sexual response, and that some medicines can reduce, or rarely increase, sexual desire.

## Risk factors

- diabetes, particularly when blood sugar has been high for a long time;
- neurological conditions such as MS, Parkinson's disease or stroke;
- spinal cord injury or spinal surgery;
- pelvic surgery or radiotherapy;
- heavy alcohol use;
- vitamin B12 deficiency;
- older age;
- medicines that affect nerves or sexual function.

## Types and classification

Neurogenic sexual dysfunction is usually described by:

- **the level of nerve damage**: brain, spinal cord or peripheral nerves;
- **the function affected**: desire, arousal, erection, lubrication, ejaculation, orgasm or sensation;
- **primary, secondary or tertiary effects** (above);
- **course**: stable (for example after an injury), relapsing (as in some types of MS) or gradually progressive (as in Parkinson's disease or some neuropathies).

## Diagnosis

A GP, neurologist, urologist, gynaecologist or sexual medicine specialist may:

- take a medical and sexual history, including when the problem started, other nerve symptoms, bladder and bowel function, and medicines;
- examine sensation and reflexes, including around the genitals and bottom, which Thomas and Konstantinidis describe as part of the assessment;
- check blood sugar, cholesterol, kidney function, vitamin B12 and, where relevant, hormone levels such as testosterone;
- use questionnaires about sexual function;
- arrange specialist tests, such as nerve conduction studies or penile blood flow scans, in selected cases.

**What else it can be:** blood vessel disease (often alongside nerve damage in diabetes and heart disease), [low testosterone](/sexual-health/hormonal-health/low-testosterone), menopause, [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), depression or relationship difficulties.

## Conventional medical treatment

Treatment depends on the cause and on what matters to you.

- **Treat the underlying condition.** The NHS advises treating the cause where possible to stop further nerve damage, such as improving diabetes control or correcting vitamin B12 deficiency.
- **Erection treatments.** Reviews describe PDE5 inhibitors (erection tablets) as first-line for nerve-related erectile dysfunction, with the most evidence in spinal cord injury. They work best when some erectile function remains. They are not safe for everyone, particularly with some heart medicines, so a doctor must check first. Second-line options include medicines injected into the penis, vacuum devices and penile implants. Thomas and Konstantinidis caution that people with reduced sensation should avoid prolonged use of vacuum devices because of the risk of tissue damage.
- **Lubrication and arousal.** Water-based lubricants and vaginal moisturisers can help dryness. Better Health Channel notes that oestrogen or lubricants may ease vaginal dryness in Parkinson's disease. Vibrators can help some people with reduced sensation.
- **Ejaculation and fertility.** Specialists can help with retrograde ejaculation or inability to ejaculate, including fertility treatments if you want children.
- **Symptom management.** Managing fatigue, spasticity, pain and bladder symptoms (secondary effects) often makes sex easier.
- **Medicine review.** A neurologist may adjust medicines that affect desire or function. If desire becomes unusually strong or hard to control with Parkinson's medicines, tell your specialist.
- **Psychological and sexual therapy**, alone or with a partner, for tertiary effects such as low mood, body image and communication.

## Lifestyle and prevention

- **Keep blood sugar, blood pressure and cholesterol** within the targets your doctor sets, which helps protect nerves and blood vessels.
- **Limit alcohol**, as heavy long-term drinking damages nerves.
- **Do not smoke.**
- **Stay active**: regular exercise can reduce fatigue.
- **Plan for intimacy** at times of day when you have more energy, or when symptoms are milder (for example during "on" periods in Parkinson's disease).
- **Prepare practically**: empty the bladder before sex, use pillows for comfortable positions, and explore new types of touch.
- **Talk openly** with your partner about what feels good and what has changed.
- **Broaden intimacy**: kissing, massage and touch can be satisfying whether or not intercourse is possible.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms. Some people with long-term nerve conditions use it for general wellbeing.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it improves nerve-related sexual difficulties.

!> Homoeopathy is not a substitute for assessment and treatment of nerve damage or its cause. New nerve symptoms always need a medical assessment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes disorders of movement and sensation in terms of imbalance and uses massage with medicated oils, diet, yoga and herbal preparations to support nerve and sexual health.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations restore nerve function or treat neurogenic sexual dysfunction.

!> Ayurvedic care does not take the place of medical treatment for diabetes, MS, Parkinson's disease or other nerve conditions. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic, and some herbs may affect blood sugar or interact with medicines. Speak to your doctor before using any product.

## Herbal medicine: traditional use and evidence

T> Various herbs and supplements are promoted for nerve health or sexual performance.

S> There is no good evidence that herbal products treat nerve-related sexual difficulties. NCCIH advises that supplements can interact with medicines and that "natural" does not always mean safe. The US FDA has found hidden prescription drug ingredients in many "sexual enhancement" products.

!> Herbal products are no substitute for medical care. Hidden erection drugs in some products can be dangerous with heart medicines. Tell your doctor about any supplement you take.

## When to see a doctor

- **Routine appointment:** for any change in sensation, erections, lubrication, ejaculation or orgasm, especially with tingling, numbness, or bladder or bowel changes.
- **Specialist:** a neurologist, urologist, gynaecologist, MS or Parkinson's nurse, or sexual medicine specialist.
- **Urgent care:** rapidly worsening weakness or numbness, or difficulty passing urine.
- **Emergency:** signs of stroke or sudden loss of bladder or bowel control with back pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can nerve damage really affect sex?

Yes. Arousal, erection, lubrication, ejaculation and orgasm all depend on nerves. The NHS lists sexual problems as symptoms of peripheral neuropathy and MS.

### Does diabetes cause nerve-related sexual problems?

It can. NIDDK explains that high blood sugar can damage nerves and blood vessels, leading to erection difficulties, reduced sensation, lubrication problems and difficulty with orgasm. See [diabetes and sexual health](/sexual-health/sexual-performance/diabetes-and-sexual-health).

### Do erection tablets work if the problem is nerve damage?

They often help, particularly if some erectile function remains, and they are the usual first treatment. They are not safe for everyone, so a doctor must check your heart health and medicines.

### What can help women with nerve-related sexual difficulties?

Lubricants, vaginal moisturisers, vibrators, treating fatigue and other symptoms, and sex therapy can help. Research on medical treatments for women is more limited than for men.

### Can Parkinson's medicines change sex drive?

Yes. Some can reduce desire, and rarely some can increase it in a way that feels hard to control. Tell your specialist about any change rather than altering medicines yourself.

### Will things get better?

It depends on the cause. Some nerve damage improves, especially after an injury or when the cause is treated; other conditions change gradually. Many people find satisfying ways to be intimate with practical adjustments and treatment.

### Is it safe to use a vacuum device if I have reduced sensation?

Ask a specialist first. Reviews caution that people with reduced sensation should avoid prolonged use because they may not notice tissue damage.

### Who should I talk to first?

Your GP, neurologist or specialist nurse is a good start. They can refer you to a urologist, gynaecologist, sexual medicine specialist or sex therapist.`,
    references: refs(R.nhsPn, R.nhsMs, R.niddkDm, R.niddkEd, R.bhcPd, R.shridharani, R.thomas, R.nccihHom, R.nccihAyu, R.fda),
    related: ["spinal-cord-injury-and-sexual-health", "diabetes-and-sexual-health", "erectile-dysfunction", "retrograde-ejaculation", "reduced-genital-sensitivity", "chronic-illness-and-sexual-health"],
  },
  // ---------------------------------------------------------------- spinal-cord-injury-and-sexual-health
  {
    slug: "spinal-cord-injury-and-sexual-health",
    summary:
      "A spinal cord injury can change sensation, arousal, erections, lubrication, ejaculation, orgasm and fertility, depending on the level of injury and whether it is complete. Many people go on to have satisfying sex lives and children, with treatments, adaptations and support from their rehabilitation team.",
    seoTitle: "Spinal cord injury and sexual health: what to know",
    seoDescription: "How spinal cord injury can affect sex, orgasm and fertility in men and women, autonomic dysreflexia during sex, treatments and practical adaptations.",
    facts: `Who it affects: people of any gender with a spinal cord injury
Effects depend on: the level of injury and whether it is complete or incomplete
Common changes: sensation, erection, lubrication, ejaculation and orgasm
Fertility: many people have children after injury, sometimes with medical help
Urgent: a pounding headache during sex with an injury at T6 or above may be autonomic dysreflexia – stop and act at once`,
    body: `## Overview

**Medical term:** spinal cord injury-associated sexual dysfunction. **Common names:** sex after spinal cord injury.

The spinal cord carries messages between the brain and the body, including those for sexual arousal, sensation, erection, lubrication, ejaculation and orgasm. A spinal cord injury (SCI) is damage to the cord, from an accident, illness or surgery. The Model Systems Knowledge Translation Center (MSKTC) explains that loss of movement, touch sensation and sexual reflexes often occurs, and that how this affects arousal, orgasm and fertility depends on the **level** of injury and whether it is **complete or incomplete**.

The International Society for Sexual Medicine (ISSM) describes the changes as a major emotional blow for many people, often bringing grief, loss or anger, but notes that many people go on to build satisfying sex lives, often by finding new ways to be intimate.

This page is for people of any gender. Sexuality is more than intercourse: hugging, kissing, massage and sharing fantasies are also ways to connect.

## Symptoms

Changes vary greatly from person to person.

**Soon after injury.** ISSM notes that reflex sexual responses are temporarily lost in both men and women and often improve over time. Desire may be low at first and often returns as people learn to manage their bodies and self-care.

**Arousal.** MSKTC describes two pathways: **reflex** arousal from touch, and **psychogenic** arousal from thoughts, sights or sounds. An injury may block one or both. Most people with SCI can respond to touch; people with incomplete injuries may also respond to thoughts.

**Men** may notice:

- erections that are harder to get or keep; ISSM reports that about 80% regain some erectile function within two years;
- ejaculation difficulties, which are more common than erection problems, including [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation) (semen going into the bladder) and [anejaculation](/sexual-health/mens-health/anejaculation) (being unable to ejaculate);
- orgasm that takes longer or feels different; ISSM reports that about half can still reach orgasm.

**Women** may notice:

- reduced vaginal lubrication;
- changed genital sensation;
- orgasm that takes longer or feels different; ISSM reports that about half still report orgasm;
- periods that pause for a while after injury and then return.

**Everyone** may experience bladder or bowel leakage, spasms, pain, fatigue, and worries about body image or relationships.

E> Autonomic dysreflexia is a medical emergency. With an injury at T6 or above, a pounding headache, flushing or blotchy skin, sweating above the injury, a stuffy nose or a slow pulse during sex can mean dangerously high blood pressure. Stop sexual activity, sit up, look for and relieve the cause (such as a full bladder, a blocked catheter or pressure on the skin), and follow your care plan. If symptoms do not settle quickly, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Causes

- **Interrupted nerve pathways.** The level of injury affects which responses remain. Injuries higher in the spinal cord may leave reflex responses to touch, while injuries lower down may affect the reflex centre in the lower spine.
- **Completeness.** Incomplete injuries usually leave more sensation and function.
- **Other effects of injury**, such as spasticity, pain, bladder and bowel changes and fatigue.
- **Medicines** for spasticity, pain or depression, which MSKTC notes can reduce desire.
- **Emotional and relationship changes**, including grief, low mood, body image concerns and changes in roles if a partner becomes a carer.

## Risk factors

The effect on sexual function is influenced by:

- the level and completeness of the injury;
- time since injury (function often changes in the first year or two);
- other health conditions, such as diabetes or heart disease;
- medicines;
- mood, confidence and support.

## Types and classification

Clinicians describe SCI by:

- **level** (cervical, thoracic, lumbar or sacral);
- **completeness** (complete or incomplete);
- **type of erection or arousal possible**: reflex, psychogenic or mixed.

Injuries at **T6 or above** carry a risk of autonomic dysreflexia, which matters for sex, vibrator use, pregnancy and childbirth.

## Diagnosis

Sexual health is part of rehabilitation. Your rehabilitation team, a urologist, gynaecologist or sexual medicine specialist may:

- ask about sensation, arousal, erection, lubrication, ejaculation, orgasm and fertility goals;
- examine sensation and reflexes around the genitals and bottom;
- review medicines, bladder and bowel management, and blood pressure responses;
- arrange semen analysis or fertility tests if you are planning a family.

**What else it can be:** other causes of sexual difficulty may also be present, such as [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), [low testosterone](/sexual-health/hormonal-health/low-testosterone), diabetes, depression or relationship difficulties.

## Conventional medical treatment

- **Erection treatments.** MSKTC notes that many men can get an erection with touch after taking a PDE5 inhibitor (erection tablet). Reviews describe these as first-line, with the most evidence in SCI, but caution is needed in high injuries because they can lower blood pressure. Other options include constriction rings, vacuum devices, medicines injected into the penis and penile implants.
- **Lubrication.** Water-based lubricants help vaginal dryness.
- **Vibrators** can help with arousal, orgasm and, for men, ejaculation. MSKTC notes that vibratory stimulation may trigger autonomic dysreflexia in people with high injuries, so discuss it with your team first.
- **Fertility for men.** MSKTC explains that many men with SCI cannot conceive through intercourse because of ejaculation difficulties or reduced sperm movement. Urologists experienced in SCI can offer options such as in-home insemination or medically assisted conception.
- **Fertility and pregnancy for women.** MSKTC states that SCI does not affect the ability to become pregnant naturally, and women with injuries at all levels have had children. Pregnancy carries a higher risk of complications such as urinary infections, pressure sores and autonomic dysreflexia during labour, so care from an obstetrician familiar with SCI and an autonomic dysreflexia plan are recommended. SCI alone is not a reason for a caesarean section.
- **Contraception.** MSKTC suggests discussing options with your doctor; condoms are often recommended.
- **Counselling and sex therapy**, for adjustment, body image and communication.
- **Symptom management**: spasticity, pain, bladder and bowel care.

## Lifestyle and prevention

- **Prepare.** Empty the bladder and manage the bowel before sex, and keep towels nearby.
- **Protect your skin.** Check for pressure or friction, as reduced sensation means injuries may go unnoticed.
- **Explore.** MSKTC and ISSM encourage exploring touch over the whole body, including areas such as the ears, neck and nipples; masturbation can help you learn what feels good.
- **Positioning.** Pillows, wedges and trying different positions can help with comfort and spasms.
- **Communicate.** MSKTC suggests understanding your own wants, discussing needs openly (writing them down can help), listening and staying flexible.
- **Give it time.** MSKTC suggests couples do not give up too soon, as it can take time and practice.
- **Know the warning signs** of autonomic dysreflexia and carry your medical alert card.
- **Stay healthy**: avoid smoking, limit alcohol and keep active within your abilities.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms. Some people use it for general wellbeing after injury.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it improves sexual function after SCI.

!> Homoeopathy is not a substitute for rehabilitation, medical treatment or fertility care. Autonomic dysreflexia always needs immediate action as set out in your care plan.

## Ayurveda: traditional understanding and evidence

T> Ayurveda uses massage with medicated oils, diet, yoga and herbal preparations to support strength and vitality, and its branch *vajikarana* focuses on sexual vitality.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches. There is no reliable evidence that Ayurvedic preparations restore sexual function after SCI. Massage needs care where sensation is reduced, to avoid skin damage.

!> Ayurvedic care does not take the place of rehabilitation or medical treatment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Check with your rehabilitation team before using any product or treatment.

## Herbal medicine: traditional use and evidence

T> Many herbal and "natural" products are sold for sexual performance.

S> There is no good evidence that herbal products improve sexual function after SCI. The US FDA has found hidden prescription drug ingredients in many "sexual enhancement" products.

!> Herbal products are no substitute for medical care. Hidden drugs that lower blood pressure may be especially risky after a high spinal cord injury. Talk to your team before taking any supplement.

## When to see a doctor

- **Routine appointment:** to discuss sexual concerns at any stage; your rehabilitation team expects these questions.
- **Specialist:** a urologist or sexual medicine specialist for erections, ejaculation and male fertility; a gynaecologist or obstetrician experienced in SCI for female sexual health, contraception and pregnancy.
- **Urgent care:** skin injury, signs of urinary infection or a blocked catheter.
- **Emergency:** symptoms of autonomic dysreflexia that do not settle quickly. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can I still have sex after a spinal cord injury?

Yes. Many people with SCI have satisfying sex lives. It may take time, practice and some adaptations, and sex can include many kinds of touch and intimacy.

### Can I still have an orgasm?

Many people can. ISSM reports that about half of men and women with SCI still report orgasm, although it may take longer or feel different.

### Will I be able to get an erection?

Many men can, through touch, thoughts or both, depending on the injury. ISSM reports that about 80% regain some erectile function within two years, and treatments such as erection tablets often help.

### Can I have children?

Many people do. MSKTC states that women with SCI can become pregnant naturally, and men often can father children with help from specialists.

### What is autonomic dysreflexia and why does it matter during sex?

It is a sudden, dangerous rise in blood pressure that can happen with injuries at T6 or above, triggered by things like a full bladder or strong stimulation. A pounding headache or flushing during sex means stop and act at once.

### Is it safe to use a vibrator?

Vibrators can help with arousal and orgasm, but they may trigger autonomic dysreflexia in people with high injuries. Discuss them with your rehabilitation team first.

### How do I manage bladder or bowel worries during sex?

Emptying the bladder and managing the bowel beforehand, keeping towels nearby and talking openly with your partner help many people feel more relaxed.

### Will my desire come back?

Desire is often low at first and frequently returns over time. If it does not, medicines for spasticity, pain or mood may be a factor, and your doctor can review them.

### Who can I talk to?

Your rehabilitation team, GP, urologist, gynaecologist, sexual medicine specialist or a sex therapist. Peer support from others with SCI can also help.`,
    references: refs(R.msktcSex, R.msktcPreg, R.issmSci, R.ggcAd, R.shridharani, R.thomas, R.nccihHom, R.nccihAyu, R.fda),
    related: ["nerve-damage-and-sexual-function", "erectile-dysfunction", "retrograde-ejaculation", "anejaculation", "male-infertility", "chronic-illness-and-sexual-health"],
  },
  // ---------------------------------------------------------------- medication-induced-sexual-dysfunction
  {
    slug: "medication-induced-sexual-dysfunction",
    summary:
      "Many common medicines, including some antidepressants, blood pressure medicines, antipsychotics, strong painkillers and hormonal contraceptives, can affect desire, arousal, erections, lubrication or orgasm. These side effects are common and often manageable. Talk to your prescriber before changing any medicine.",
    seoTitle: "Sexual side effects of medicines: what you can do",
    seoDescription: "Which types of medicine can affect desire, arousal, erections and orgasm in people of any gender, how doctors manage it, and why not to stop medicines alone.",
    facts: `Also called: medication-induced sexual dysfunction, drug-related sexual side effects
Who it affects: people of any gender taking certain medicines
Common culprits: some antidepressants, blood pressure medicines, antipsychotics, opioid painkillers, hormonal contraception
Key advice: talk to your prescriber before changing any medicine
Often helped by: a medicine review, a different medicine or dose, or a treatment for the specific problem`,
    body: `## Overview

**Medical name:** medication-induced (or substance/medication-induced) sexual dysfunction. **Common names:** sexual side effects of medicines, drug-related sexual problems.

Many widely used medicines can affect sexual desire, arousal, erections, vaginal lubrication, ejaculation or orgasm. The NHS lists certain medicines, such as those for high blood pressure and antidepressants, and hormonal contraception, among the causes of low sex drive. The US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) lists antidepressants, blood pressure medicines and diuretics, antihistamines, chemotherapy and hormone medicines, some painkillers, sedatives and ulcer medicines among medicines that can contribute to erectile dysfunction.

These side effects affect people of any gender. They are often under-reported: a 2019 review by Montejo and colleagues notes that people mention them spontaneously only about 15 to 20% of the time, so they may be missed unless a clinician asks directly.

i> A sexual side effect is a reason to talk to your prescriber, not to stop treatment. Stopping some medicines suddenly can be dangerous, and there are often alternatives.

## Symptoms

Effects depend on the medicine and the person, and may include:

- **lower desire** (see [low libido](/sexual-health/sexual-desire-libido/low-libido));
- **difficulty becoming aroused**, reduced lubrication or [vaginal dryness](/sexual-health/womens-health/vaginal-dryness);
- **erection difficulties** (see [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction));
- **delayed, weaker or absent orgasm**, or [delayed ejaculation](/sexual-health/mens-health/delayed-ejaculation);
- **reduced genital sensation**;
- rarely, **prolonged erections** with some medicines (see [priapism](/sexual-health/mens-health/priapism)).

Clues that a medicine may be involved include symptoms starting soon after a new medicine or a dose change. The NHS notes that, for some people, sexual side effects of antidepressants may continue after stopping the medicine.

E> An erection that will not go down for hours, especially if it is painful (priapism), is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Causes

Medicines can affect sexual function by changing brain chemicals (such as serotonin and dopamine), hormones, blood flow, nerve signals or energy levels. Reviews by Czyzewski and colleagues (2025), Montejo and colleagues (2019) and Chokka and Hankey (2017), together with NHS and NIDDK information, describe these groups:

- **Antidepressants.** Sexual side effects are more common with SSRIs (selective serotonin reuptake inhibitors), some SNRIs and some older antidepressants, and less common with some other classes.
- **Blood pressure and heart medicines.** Older beta-blockers, centrally acting blood pressure medicines and spironolactone are linked to erection difficulties in research. Czyzewski and colleagues report that ACE inhibitors, angiotensin receptor blockers and calcium channel blockers are generally neutral or possibly beneficial, and that evidence for thiazide diuretics is inconsistent.
- **Antipsychotics**, partly by raising the hormone prolactin.
- **Opioid painkillers**, especially with long-term use.
- **Sedatives and anxiety medicines** such as benzodiazepines.
- **Some anti-seizure medicines**, lithium and digoxin.
- **Hormonal medicines**, including hormonal contraception (pill, patch or implant), which the NHS lists as a possible cause of low sex drive, and hormone treatments used for some cancers.
- **Chemotherapy**, antihistamines and some ulcer medicines (NIDDK).

Recreational drugs, alcohol and smoking also affect sexual function.

!> The illness being treated can cause sexual difficulties too. Depression, high blood pressure, diabetes, heart disease and pain all affect sexual function, so the medicine is not always the cause.

## Risk factors

- taking several medicines at once;
- higher doses or long-term use;
- older age;
- health conditions that already affect sexual function;
- alcohol or drug use;
- previous sexual side effects with a similar medicine.

## Types and classification

Doctors describe medication-related sexual difficulties by:

- **the function affected**: desire, arousal, erection, lubrication, ejaculation, orgasm or sensation;
- **timing**: starting with a new medicine or dose, or continuing after stopping;
- **the medicine group** involved.

## Diagnosis

A doctor or pharmacist will:

- review every medicine you take, including over-the-counter medicines, supplements and recreational drugs;
- ask when the sexual change started and whether it began after a new medicine or dose;
- ask about sexual function before the medicine, where possible (Chokka and Hankey recommend asking before starting antidepressants);
- check for other causes, such as depression, diabetes, heart disease, low testosterone or menopause.

**What else it can be:** the condition being treated, [depression](/sexual-health/intimacy-wellness/depression-and-sexual-health), [diabetes](/sexual-health/sexual-performance/diabetes-and-sexual-health), [heart disease](/sexual-health/sexual-performance/cardiovascular-disease-and-sexual-health), [low testosterone](/sexual-health/hormonal-health/low-testosterone), menopause, stress or relationship difficulties.

## Conventional medical treatment

Options are decided with your prescriber, balancing the benefit of the medicine against its side effects. Reviews describe:

- **Waiting**, as some side effects ease with time.
- **Adjusting the dose**, with monitoring to make sure the condition stays controlled.
- **Switching** to a medicine with a lower risk of sexual side effects, for example from the same or a different class.
- **Adding a treatment for the specific problem**, such as an erection medicine (PDE5 inhibitor) prescribed after a doctor's check, or a vaginal lubricant.
- **Changing contraception** if hormonal contraception seems to be affecting desire.
- **Talking therapies**: sex therapy, CBT or couples counselling.

!> Talk to your prescriber before changing any medicine. Czyzewski and colleagues warn that stopping some medicines, such as blood pressure medicines or antipsychotics, can be dangerous, and the NHS advises against stopping antidepressants suddenly. The Heart Foundation (Australia) advises never stopping or changing a dose without talking to your doctor first.

Montejo and colleagues also caution against unplanned "drug holidays" (skipping doses before sex), which can cause withdrawal symptoms or relapse.

## Lifestyle and prevention

- **Ask before you start.** If sexual function matters to you, mention it when a new medicine is suggested.
- **Report changes early** to your doctor or pharmacist.
- **Keep a list** of all your medicines and supplements.
- **Limit alcohol, stop smoking and avoid recreational drugs**, which add to sexual side effects.
- **Look after general health**: activity, sleep and a balanced diet.
- **Talk to your partner** so they understand the change is due to a medicine.
- **Use lubricants** for dryness and allow more time for arousal.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms. Some people use it hoping to ease side effects of medicines.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it relieves sexual side effects of medicines.

!> Homoeopathy is not a substitute for a medicine review with your prescriber. Do not use it as a reason to stop or change prescribed medicine.

## Ayurveda: traditional understanding and evidence

T> Ayurveda includes a branch, *vajikarana*, concerned with sexual vitality, using lifestyle advice and herbal or herbo-mineral preparations.

S> A 2013 review (Dalal and colleagues) found that studies of vajikarana are scarce and lack scientific rigour, and that preparations are not standardised and may be adulterated. NCCIH notes that few well-designed trials support Ayurveda.

!> Ayurvedic preparations do not take the place of a medicine review. Some herbs may interact with prescribed medicines, and NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Ask your doctor or pharmacist before combining any product with your medicines.

## Herbal medicine: traditional use and evidence

T> Herbal products are often marketed to restore desire or sexual performance.

S> Evidence for herbal products for medicine-related sexual difficulties is limited. NCCIH warns that St John's wort can weaken many important medicines, including some antidepressants, the contraceptive pill, blood thinners and some heart and HIV medicines, and can cause serious serotonin-related side effects with some antidepressants. The US FDA has found hidden prescription drugs in many "sexual enhancement" products.

!> Herbal products are no substitute for advice from your prescriber, and some can interact dangerously with your medicines. Always tell your doctor and pharmacist about any supplement.

## When to see a doctor

- **Routine appointment:** if a sexual change started after a new medicine or dose, or is bothering you.
- **Before starting a medicine:** if sexual function is important to you.
- **Specialist:** a sexual medicine specialist, psychiatrist, cardiologist or other specialist who manages your condition.
- **Emergency:** an erection that will not go down for hours, chest pain, or thoughts of suicide or self-harm. Call 112 in India, 000 in Australia, or your local emergency number, or contact a crisis line.

## Frequently asked questions

### Which medicines most often cause sexual side effects?

Commonly reported groups include some antidepressants (especially SSRIs), some blood pressure medicines, antipsychotics, opioid painkillers, sedatives and hormonal medicines including some contraceptives. Not everyone taking them is affected.

### Should I stop my medicine if it is affecting my sex life?

No, not on your own. Stopping some medicines suddenly can be dangerous or cause the illness to return. Talk to your prescriber, who can discuss alternatives.

### Will the side effects go away?

Some ease with time or after a change of dose or medicine. The NHS notes that, for some people, sexual side effects of antidepressants may continue after stopping, so report them early.

### Can the contraceptive pill lower my sex drive?

The NHS lists hormonal contraception, including the pill, patch and implant, as a possible cause of low sex drive. If you think this is happening, ask about other contraceptive options.

### Are all blood pressure medicines the same?

No. Research suggests some older types are more often linked with erection difficulties, while others appear neutral. Your doctor can advise whether a change is suitable for you.

### Can I take an erection medicine with my other medicines?

Sometimes, but only after a doctor or pharmacist checks, because some combinations, including with certain heart medicines, can be dangerous.

### Is it the medicine or my illness?

It can be either or both. Depression, diabetes, heart disease and pain can all affect sexual function. Noting when symptoms began helps your doctor work it out.

### Do women get sexual side effects from medicines too?

Yes. Women can experience lower desire, reduced lubrication and difficulty with orgasm from medicines such as some antidepressants and hormonal medicines.

### How do I bring it up with my doctor?

You could say, "Since starting this medicine, I've noticed changes in my sex life." Doctors are used to these questions, and the conversation is confidential.`,
    references: refs(R.nhsLibido, R.nhsAd, R.niddkEd, R.czyzewski, R.montejo, R.chokka, R.hfa, R.nccihSjw, R.dalal, R.fda),
    related: ["low-libido", "erectile-dysfunction", "depression-and-sexual-health", "delayed-ejaculation", "vaginal-dryness", "female-orgasmic-disorder"],
  },
  // ---------------------------------------------------------------- cardiovascular-disease-and-sexual-health
  {
    slug: "cardiovascular-disease-and-sexual-health",
    summary:
      "Heart and blood vessel disease can affect sexual function, and erection problems can be an early warning sign of heart disease. For most people with stable heart disease, sex is reasonably safe after a check with their doctor. Cardiac rehabilitation, treatment and open conversations help many people return to a satisfying sex life.",
    seoTitle: "Heart disease and sexual health: safety and support",
    seoDescription: "Is sex safe with heart disease? How heart conditions and their medicines affect sex in men and women, erection problems as a warning sign, and when to get help.",
    facts: `Who it affects: people of any gender with heart or blood vessel disease
Warning sign: erection problems can appear years before heart disease is diagnosed
Rough guide: if you can climb two flights of stairs without chest pain or breathlessness, sex is usually manageable
Never: take erection medicines with nitrate medicines for chest pain
Urgent: chest pain during or after sex that does not settle with rest – call emergency services`,
    body: `## Overview

**Medical term:** cardiovascular disease-associated sexual dysfunction. **Common names:** sex and heart disease, sex after a heart attack.

Cardiovascular disease means conditions of the heart and blood vessels, such as coronary heart disease, heart attack, heart failure, high blood pressure and stroke. Healthy blood flow and nerves are essential for sexual arousal, erections and lubrication, so these conditions can affect sexual function. A 2013 systematic review by Nascimento and colleagues found that sexual dysfunction was common in both men and women with cardiovascular disease, and was linked to how severe the disease was.

The link works in another way too. The Princeton III consensus (2012) describes erectile dysfunction as a marker of increased cardiovascular risk, noting a time window of about 2 to 5 years between erection problems starting and a coronary event.

Many people with heart disease worry that sex might trigger a heart attack. The American Heart Association (AHA) states that it is probably safe to have sex if your heart disease is stable, and that heart attacks during sex are rare.

## Symptoms

Sexual changes with heart disease can include:

- **erection difficulties**; Nascimento and colleagues found erectile dysfunction was the most common problem in men with heart disease;
- **lower desire, arousal, lubrication and orgasm** in women; the same review found every area of sexual function could be affected;
- **fear or anxiety about sex** after a heart attack or surgery;
- **tiredness or breathlessness** limiting activity;
- **less frequent sex and lower satisfaction**, sometimes linked to depression.

The Heart Foundation (Australia) notes that feeling less interested in sex for a while after a heart attack is common, as is worry about strain on the heart.

E> Stop straight away if you get chest pain, pressure or tightness, pain spreading to the arm, jaw or back, severe breathlessness, sweating or feeling faint during or after sex. If symptoms are severe, getting worse or do not settle within a few minutes of rest, call 112 in India, 000 in Australia, or your local emergency number. Even if symptoms settle, see your doctor.

[[find-help]]

## Causes

- **Narrowed or damaged blood vessels** (atherosclerosis) reduce blood flow to the genitals. NIDDK lists heart and blood vessel diseases, including atherosclerosis, high blood pressure and stroke, as causes of erectile dysfunction.
- **Shared risk factors** such as smoking, diabetes, high cholesterol, high blood pressure and obesity damage blood vessels throughout the body.
- **Medicines.** The British Heart Foundation (BHF) and the Heart Foundation note that some heart medicines can lower sex drive or cause erection difficulties. Nascimento and colleagues report an association between beta-blocker use and erection difficulties in one study.
- **Fatigue and breathlessness**, especially in heart failure.
- **Emotional effects**: fear of another heart attack, anxiety, low mood and changes in body image.
- **Relationship changes**, such as a partner's worry or a shift towards a caring role.

## Risk factors

- smoking;
- diabetes;
- high blood pressure or high cholesterol;
- being overweight or physically inactive;
- older age;
- a family history of early heart disease;
- depression or anxiety after a heart event.

## Types and classification

Sexual difficulties with heart disease are described by the area affected (desire, arousal, erection, lubrication, orgasm, satisfaction) and by the heart condition, for example:

- **coronary heart disease and after a heart attack**;
- **heart failure**, where breathlessness and fatigue are common;
- **high blood pressure**, where both the condition and some medicines can contribute;
- **after heart surgery**, when the chest needs time to heal.

The Princeton III consensus groups people into **low, intermediate or high cardiac risk** to guide when sexual activity is safe. People at high risk should wait until their heart condition is stabilised.

## Diagnosis

A GP, cardiologist or sexual medicine specialist may:

- ask about symptoms during activity, such as chest pain or breathlessness when climbing stairs;
- ask about sexual function, mood and relationships;
- review medicines;
- check blood pressure, cholesterol, blood sugar, kidney function and weight;
- recommend an exercise test if it is unclear whether sexual activity is safe.

**Erection problems as a warning sign.** The Princeton III panel recommends that a man with erectile dysfunction from a physical cause should be considered at increased cardiovascular risk until checks suggest otherwise. If you have erection problems without known heart disease, a heart health check is worthwhile.

**What else it can be:** [diabetes](/sexual-health/sexual-performance/diabetes-and-sexual-health), [low testosterone](/sexual-health/hormonal-health/low-testosterone), [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), depression or anxiety, menopause or relationship difficulties.

## Conventional medical treatment

- **Treat the heart condition**, including blood pressure, cholesterol and diabetes.
- **Cardiac rehabilitation and regular activity.** The AHA reports that cardiac rehabilitation and regular physical activity can reduce the risk of complications related to sexual activity after a heart attack or heart failure.
- **Keep taking heart medicines.** The AHA advises not stopping heart medicines because of concerns about sexual side effects. If you think a medicine is affecting you, ask your doctor or pharmacist whether it can be changed.
- **Erection medicines (PDE5 inhibitors).** The AHA states they are generally safe for people with stable heart disease, but they must not be used with nitrate medicines for chest pain, and nitrates should not be given for 24 to 48 hours after an erection medicine, depending on the medicine. Always tell emergency staff if you have taken one.
- **Vaginal oestrogen** may help painful sex in postmenopausal women with heart disease, according to the AHA.
- **Counselling or sex therapy** for fear, anxiety and relationship concerns.

The Heart Foundation advises checking with your doctor before using any over-the-counter product for sex drive, as it may interact with heart medicines.

## Lifestyle and prevention

- **Return gradually.** The BHF says people can usually resume sex about 2 to 8 weeks after a heart attack or surgery, once they feel well. Ask your doctor when it is right for you.
- **Use the stairs test.** The BHF and Heart Foundation suggest that if you can climb two flights of stairs without pain or breathlessness, you should be able to manage sex.
- **Choose a good time**: when rested, not after a large meal or alcohol, as the Heart Foundation advises.
- **Take it slowly** and let your partner take the more active role at first.
- **Stay close in other ways**: kissing, cuddling and touch.
- **Heart-healthy habits**: stop smoking, be active, eat well, limit alcohol, sleep well and keep a healthy weight. The Princeton III panel notes these changes may improve erectile function as well as heart health.
- **Keep your chest pain spray nearby** if prescribed, but never use a nitrate after an erection medicine.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms. Some people use it for general wellbeing.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it treats heart disease or related sexual difficulties.

!> Homoeopathy is not a substitute for heart care. Chest pain and other heart symptoms always need medical assessment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda emphasises diet, daily routine, yoga and herbal preparations for heart health and vitality.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations improve sexual function in heart disease.

!> Ayurvedic preparations do not take the place of heart treatment. Some may interact with blood thinners and other heart medicines, and NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Ask your cardiologist or pharmacist first.

## Herbal medicine: traditional use and evidence

T> Many herbal products are marketed for heart health or sexual performance.

S> Evidence for herbal products for sexual difficulties in heart disease is lacking. The US FDA has found hidden prescription drug ingredients in many "sexual enhancement" products and warns these can cause serious harm. This is a particular risk for people who take nitrate medicines for chest pain, which the AHA says must never be combined with erection medicines.

!> Herbal and "sexual enhancement" products are no substitute for medical care and can be dangerous with heart medicines. Check with your doctor before taking any supplement.

## When to see a doctor

- **Routine appointment:** before resuming sex after a heart event, if sexual difficulties are bothering you, or if you have erection problems without known heart disease (a heart health check is worthwhile).
- **Specialist:** a cardiologist, cardiac rehabilitation team, sexual medicine specialist or counsellor.
- **Urgent care:** new or worsening breathlessness, swelling or reduced ability to exercise.
- **Emergency:** chest pain or heart attack symptoms that do not settle with rest. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is sex safe if I have heart disease?

For most people with stable heart disease, yes. The AHA says it is probably safe once heart disease has stabilised, and heart attacks during sex are rare. Check with your doctor first.

### How soon can I have sex after a heart attack?

The BHF says many people can resume after about 2 to 8 weeks, once they feel well enough. Your doctor or cardiac rehabilitation team can advise you.

### Can erection problems be a sign of heart disease?

Yes. Erectile dysfunction can appear years before heart disease is diagnosed, because they share causes. A heart health check is worthwhile if you have erection problems.

### Can I take erection tablets with heart disease?

Many people with stable heart disease can, after a doctor checks. They must never be taken with nitrate medicines for chest pain.

### Do heart medicines affect sex?

Some can lower desire or affect erections. Do not stop them; ask your doctor or pharmacist whether a different medicine or dose is possible.

### Does heart disease affect women's sexual health?

Yes. Research shows that women with heart disease can have lower desire, arousal, lubrication and orgasm, and more pain. Vaginal oestrogen may help some postmenopausal women with painful sex.

### What if I am too anxious to have sex after a heart attack?

This is common. Cardiac rehabilitation, gradually returning to activity and talking with your partner, doctor or a counsellor can help rebuild confidence.

### Is it safe to have sex with a pacemaker or defibrillator?

The BHF states that sex is safe even with an implanted defibrillator or pacemaker. Ask your heart team if you have specific concerns.

### What symptoms during sex mean I should stop?

Chest pain, pressure, severe breathlessness, dizziness or an irregular heartbeat. Stop, rest, and call emergency services if symptoms are severe or do not settle.`,
    references: refs(R.aha, R.bhf, R.hfa, R.princeton, R.nascimento, R.niddkEd, R.nhsEd, R.nccihHom, R.nccihAyu, R.fda),
    related: ["erectile-dysfunction", "diabetes-and-sexual-health", "medication-induced-sexual-dysfunction", "chronic-illness-and-sexual-health", "performance-anxiety", "low-libido"],
  },
  // ---------------------------------------------------------------- chronic-illness-and-sexual-health
  {
    slug: "chronic-illness-and-sexual-health",
    summary:
      "Long-term conditions such as arthritis, kidney disease, lung disease, cancer, diabetes and heart disease can affect sex through pain, tiredness, body changes, medicines and mood. Sexuality does not disappear with illness, and with support, treatment and some adaptations, many people keep a satisfying sex life.",
    seoTitle: "Long-term illness and sexual health: what can help",
    seoDescription: "How long-term conditions, their treatments, pain, fatigue and mood can affect sex and intimacy in people of any gender, and practical ways to get support.",
    facts: `Also called: chronic disease-associated sexual dysfunction
Who it affects: people of any gender living with a long-term condition, and their partners
Common reasons: pain, fatigue, body changes, medicines, low mood, anxiety, changes in relationship roles
Good to know: sexuality does not disappear with illness or disability
Helps: telling your health team, treating symptoms, medicine reviews, counselling and practical adaptations`,
    body: `## Overview

**Medical term:** chronic disease-associated sexual dysfunction. **Common names:** sex and long-term illness, intimacy with a chronic condition.

A long-term (chronic) illness is a health condition that lasts a long time and usually needs ongoing care, such as arthritis, chronic kidney disease, chronic lung disease, inflammatory bowel disease, cancer, diabetes, heart disease, multiple sclerosis or chronic pain. These conditions, and their treatments, can affect desire, arousal, comfort and confidence.

A 2025 umbrella review by Leemans and colleagues, which brought together 43 systematic reviews, found that many long-term physical conditions are linked to sexual difficulties: mainly erectile dysfunction in men, and lower desire, arousal, lubrication, orgasm and satisfaction, and more pain, in women. Depression, anxiety and fatigue were common in both. The NHS lists long-term conditions such as heart disease, diabetes, an underactive thyroid and cancer among causes of low sex drive.

Better Health Channel stresses that having a disability, including one caused by a chronic illness, does not change a person's sexuality or their wish to express it. This page is for people of any gender and their partners.

i> Sexual concerns are a normal part of living with a long-term condition. Your health team can help, even if the condition does not involve the genitals.

## Symptoms

Common sexual changes with long-term illness include:

- **lower desire**, often linked to tiredness, pain or low mood;
- **difficulty with arousal**: erection difficulties, reduced lubrication or [vaginal dryness](/sexual-health/womens-health/vaginal-dryness);
- **pain during sex** (see [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)) or pain in joints and muscles that makes some positions difficult;
- **difficulty reaching orgasm**;
- **worries about body image**, for example after surgery, weight change, a stoma or scars;
- **fear** that sex might worsen the condition or cause pain;
- **changes in the relationship**, such as a partner becoming a carer.

Effects vary with the condition, its stage and the person. Some people notice few changes; others notice many.

!> If you have chest pain, severe breathlessness, sudden weakness on one side or a sudden severe headache during or after sex, call 112 in India, 000 in Australia, or your local emergency number.

## Causes

The Leemans review and other sources describe several overlapping causes:

- **Symptoms of the condition**: pain, fatigue, breathlessness, stiffness, bladder or bowel problems.
- **Effects on blood vessels, nerves or hormones**, for example in diabetes, heart disease, kidney disease or thyroid disease.
- **Treatments**: some medicines, including antidepressants, corticosteroids and blood pressure medicines, as well as surgery, radiotherapy, chemotherapy and hormone treatments for cancer.
- **Body changes**: scars, weight change, hair loss, stomas or changes in the genitals after treatment.
- **Mental health**: depression and anxiety, which are common with long-term illness and can work in both directions.
- **Relationship changes**: shifts in roles, tiredness from caring, communication difficulties.

Cancer Council Australia explains that cancer and its treatment can change the body and self-image, and that some treatments directly affect the physical ability to have or enjoy sex.

## Risk factors

- having more than one long-term condition;
- longer duration or more severe disease;
- persistent pain or fatigue;
- taking several medicines;
- depression or anxiety;
- older age, obesity and smoking;
- limited support or difficulty talking about sex with health professionals.

## Types and classification

Sexual difficulties with long-term illness can be grouped by:

- **the function affected**: desire, arousal, erection, lubrication, orgasm, pain or satisfaction;
- **the main cause**: direct effects of the disease, effects of other symptoms (such as pain or fatigue), treatment effects, or emotional and relationship effects;
- **the condition**: Leemans and colleagues found associations with cardiovascular, endocrine (including diabetes and thyroid), respiratory, gastrointestinal, kidney, rheumatological (such as rheumatoid arthritis and fibromyalgia), neurological, skin and cancer conditions.

## Diagnosis

Your GP or specialist team may:

- ask how the condition and its treatment affect your sex life, relationships and wellbeing;
- review medicines and treatments that may contribute;
- check for depression and anxiety;
- examine you and arrange tests if a specific cause is possible, such as hormone levels, blood sugar or a check for infection;
- refer you to a specialist, such as a sexual medicine doctor, gynaecologist, urologist, physiotherapist, occupational therapist or psychologist.

The Leemans review recommends that health professionals routinely ask about sexual function in people with long-term conditions, and that a whole-person approach including the partner is used. If your health professional seems uncomfortable discussing sex, Cancer Council Australia suggests asking for a referral to someone else.

**What else it can be:** [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), [depression](/sexual-health/intimacy-wellness/depression-and-sexual-health), [low testosterone](/sexual-health/hormonal-health/low-testosterone), menopause, [thyroid conditions](/sexual-health/hormonal-health/thyroid-and-sexual-health) or relationship difficulties.

## Conventional medical treatment

- **Manage the condition and its symptoms.** Better control of pain, fatigue, breathlessness and bladder or bowel symptoms often makes intimacy easier.
- **Medicine review.** Your doctor may adjust the timing, dose or type of a medicine. Do not stop or change prescribed medicine without talking to your doctor.
- **Specific treatments**, such as erection medicines (PDE5 inhibitors) after a doctor's check, vaginal lubricants and moisturisers, or treatment of menopause symptoms.
- **Treat sleep problems**, such as sleep apnoea; Leemans and colleagues list CPAP treatment among measures that can help.
- **Psychological support**: counselling, CBT, sex therapy and couples therapy.
- **Rehabilitation**: physiotherapy and occupational therapy can suggest positions, aids and energy-saving strategies.

Cancer Council Australia notes that most people can have a fulfilling sex life after cancer, though finding new ways to give and receive pleasure may take time and practice.

## Lifestyle and prevention

- **Plan around energy and pain.** Choose times when you feel best, and consider taking pain relief beforehand if your doctor agrees.
- **Try different positions** and use pillows for support.
- **Widen your idea of intimacy**: touching, massage, kissing and closeness can be satisfying whether or not intercourse happens.
- **Talk with your partner** about what feels good, what has changed and any fears.
- **Stay as active as you can** within the limits your team advises.
- **Do not smoke and limit alcohol.**
- **Look after mood**: seek help early for low mood or anxiety.
- **Protect sexual health**: Cancer Council Australia notes that sexual activity will not make cancer worse and cancer cannot be caught by a partner, but condoms may be advised after some treatments.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms. Some people with long-term conditions use it for general wellbeing.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015.

!> Homoeopathy is not a substitute for treatment of your long-term condition or for medical assessment of sexual difficulties. NCCIH notes that some homoeopathic products contain substantial amounts of active ingredients that can cause side effects or interactions.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person approach to long-term illness, combining diet, daily routine, yoga, massage and herbal preparations.

S> NCCIH reports that some small studies suggest possible benefits of Ayurvedic approaches for knee osteoarthritis and type 2 diabetes symptoms, but trials are often small or poorly designed, and there is little evidence for other uses. There is no reliable evidence that Ayurvedic preparations treat sexual difficulties linked to long-term illness.

!> Ayurvedic preparations do not take the place of treatment for your condition. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic, which is a particular concern for people with kidney or liver disease. Speak to your doctor or pharmacist before using any product.

## Herbal medicine: traditional use and evidence

T> Many herbal supplements are used by people with long-term conditions, including products marketed for energy or sexual function.

S> Evidence for herbal products for sexual difficulties in long-term illness is limited. NCCIH advises that "natural" does not always mean safe, that supplements can interact with medicines, and that you should tell all your health providers about any supplement, especially before surgery.

!> Herbal products are no substitute for medical care, and interactions are more likely if you take several medicines. Always check with your doctor or pharmacist first.

## When to see a doctor

- **Routine appointment:** if your condition or its treatment is affecting your sex life or relationship, or if you notice new sexual changes after a new medicine.
- **Specialist:** your condition's specialist team, a sexual medicine doctor, physiotherapist, occupational therapist, psychologist or sex therapist.
- **Urgent care:** new pain, bleeding or discharge from the genitals, or signs of infection.
- **Emergency:** chest pain, severe breathlessness, signs of stroke, or thoughts of suicide or self-harm. Call 112 in India, 000 in Australia, or your local emergency number, or contact a crisis line.

## Frequently asked questions

### Is it normal for a long-term illness to affect my sex life?

Yes. Research shows sexual difficulties are common with many long-term conditions, in both men and women. They are a recognised part of living with illness and can be discussed with your health team.

### Will sex make my condition worse?

For most conditions, no. For example, Cancer Council Australia states that sexual activity will not make cancer worse. Ask your team about any specific precautions after surgery or treatment.

### My partner has become my carer. How do we keep intimacy?

Many couples find it helps to separate caring time from couple time, talk openly about feelings, and get support from a counsellor. Better Health Channel suggests finding a new "normal" together.

### Could my medicines be affecting my sex drive?

They could. Some medicines, including some antidepressants, corticosteroids and blood pressure medicines, can affect sexual function. Talk to your doctor before changing anything.

### What if I feel too tired or sore for sex?

Plan intimacy for times when you have more energy, try comfortable positions and supports, and remember that closeness does not have to mean intercourse. Treating pain and fatigue can also help.

### How can I talk to my doctor about sex?

You could say, "I've noticed changes in my sex life since my diagnosis." If your health professional seems uncomfortable, you can ask for a referral to someone else.

### Does long-term illness affect women's sexual health as much as men's?

Yes. Research has focused more on men, but women with long-term conditions often have lower desire, arousal and lubrication and more pain, and are more affected by body image worries.

### Can I still have a fulfilling sex life?

Many people do. It may take time, experimenting and support, and some people find that changes lead to new ways of being intimate and closer communication.`,
    references: refs(R.leemans, R.bhcDis, R.cca, R.nhsLibido, R.hdFemale, R.niddkEd, R.nccihHom, R.nccihAyu, R.nccihSupp),
    related: ["diabetes-and-sexual-health", "cardiovascular-disease-and-sexual-health", "nerve-damage-and-sexual-function", "medication-induced-sexual-dysfunction", "depression-and-sexual-health", "relationship-wellbeing"],
  },
  // ---------------------------------------------------------------- diabetes-and-sexual-health
  {
    slug: "diabetes-and-sexual-health",
    summary:
      "Over time, high blood sugar can damage the nerves and blood vessels needed for sexual response, leading to erection problems, vaginal dryness, reduced sensation, lower desire and more genital infections. Sexual problems are common in people with diabetes and can be helped. Good diabetes care helps protect sexual health.",
    seoTitle: "Diabetes and sexual health in men and women",
    seoDescription: "How diabetes can affect erections, ejaculation, lubrication, sensation, desire and infections in men and women, why diabetes care helps, and treatment options.",
    facts: `Also called: diabetes-associated sexual dysfunction
Who it affects: people of any gender with type 1 or type 2 diabetes
Common problems: erection difficulties, vaginal dryness, reduced sensation, low desire, thrush
Good to know: men with diabetes may develop erection problems 10 to 15 years earlier than men without diabetes
Helps: keeping blood sugar, blood pressure and cholesterol near target, and talking to your diabetes team`,
    body: `## Overview

**Medical term:** diabetes-associated sexual dysfunction. **Common names:** diabetes and sex, erection problems with diabetes.

Diabetes means blood sugar (glucose) is higher than it should be, either because the body makes little or no insulin (type 1) or cannot use it properly (type 2). The World Health Organization (WHO) reports that about 830 million people were living with diabetes in 2022, and that type 2 accounts for more than 95% of cases.

Over time, high blood sugar can damage blood vessels and nerves throughout the body, including those needed for sexual arousal, erections, lubrication, sensation and orgasm. The US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) explains that sexual and bladder problems are common in people with diabetes and can sometimes be early signs of diabetes. A 2025 umbrella review by Leemans and colleagues found that diabetes had the strongest link with erectile dysfunction of the long-term conditions studied.

This page is for people of any gender. Diabetes UK notes that sexual problems in women with diabetes are under-researched and that, unlike men, women are not routinely asked about them at diabetes reviews.

i> Sexual problems are a recognised complication of diabetes, not a personal failing. Raising them is a normal, confidential part of diabetes care.

## Symptoms

**Men** may notice (NIDDK):

- **erection difficulties**: men with diabetes are more likely to develop erectile dysfunction, often 10 to 15 years earlier than men without diabetes (see [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction));
- **retrograde ejaculation**, where semen goes back into the bladder; NIDDK describes this as rare (see [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation));
- **penile curvature** from scar tissue ([Peyronie's disease](/sexual-health/mens-health/peyronies-disease));
- **low testosterone**, which can contribute to low desire, tiredness and low mood (see [low testosterone](/sexual-health/hormonal-health/low-testosterone));
- possible effects on sperm quality.

**Women** may notice (NIDDK and Diabetes UK):

- low desire and difficulty becoming aroused;
- reduced genital sensation and difficulty reaching orgasm;
- vaginal dryness and pain during sex;
- more frequent thrush (yeast infections) and urinary tract infections (see [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis)).

**Everyone** may notice bladder symptoms, such as needing to pass urine often or urgently, leaking, or not emptying fully, as well as tiredness and worries that affect intimacy.

!> Hypoglycaemia (low blood sugar) can happen during or after sex, as sex is physical activity. NIDDK advises checking blood glucose before and after sex, especially if you use insulin. Severe hypoglycaemia with confusion, seizures or unconsciousness is an emergency: call 112 in India, 000 in Australia, or your local emergency number.

## Causes

- **Nerve damage** (diabetic neuropathy), affecting sensation and the signals needed for erections, lubrication, ejaculation and orgasm (see [nerve damage and sexual function](/sexual-health/sexual-performance/nerve-damage-and-sexual-function)).
- **Blood vessel damage**, reducing blood flow to the genitals.
- **Hormone changes**, such as low testosterone in men, and menopause in women, which Diabetes UK notes can make blood sugar harder to manage and increase dryness.
- **Infections**: high sugar levels make thrush and urinary infections more likely, which can make sex painful.
- **Emotional factors**: Diabetes UK highlights diabetes distress (burnout from managing a long-term condition) and anxiety.
- **Other conditions and medicines**: high blood pressure, high cholesterol, heart disease and some medicines can add to the problem.

## Risk factors

NIDDK's advice on preventing sexual and bladder problems focuses on these factors:

- blood sugar that has been above target for a long time;
- high blood pressure or high cholesterol;
- being overweight;
- smoking and heavy alcohol use;
- lack of physical activity.

Diabetes UK notes that other factors, such as relationship difficulties, caring responsibilities and medicine side effects, can also cause sexual problems in women with diabetes.

## Types and classification

Sexual problems in diabetes are described by:

- **the function affected**: desire, arousal, erection, lubrication, ejaculation, orgasm, sensation or pain;
- **the main cause**: nerve, blood vessel, hormonal, infection-related or emotional (often more than one);
- **the type of diabetes**: type 1, type 2 or diabetes in pregnancy.

## Diagnosis

Your GP or diabetes team may:

- ask about sexual function, mood, relationships and medicines;
- check blood sugar control (for example HbA1c, a measure of average blood sugar over recent months), blood pressure and cholesterol;
- examine the genitals and check sensation and circulation in the feet;
- check testosterone if low testosterone is suspected;
- test for thrush or urinary infections.

Because erection problems can be an early sign of blood vessel disease, a heart health check may be recommended (see [heart disease and sexual health](/sexual-health/sexual-performance/cardiovascular-disease-and-sexual-health)).

**What else it can be:** [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), [heart disease](/sexual-health/sexual-performance/cardiovascular-disease-and-sexual-health), [low testosterone](/sexual-health/hormonal-health/low-testosterone), [menopause](/sexual-health/womens-health/menopause-and-sexual-health), depression, stress or relationship difficulties.

## Conventional medical treatment

- **Improve diabetes care.** Keeping blood sugar, blood pressure and cholesterol near target helps protect nerves and blood vessels. Your diabetes team may adjust your care plan.
- **Erection treatments.** PDE5 inhibitors (erection tablets) are often the first treatment, prescribed after checking they are safe for you; they must not be taken with nitrate medicines for chest pain. The NHS lists vacuum pumps as another option, and specialists can offer injections or implants.
- **Lubricants and moisturisers.** Diabetes UK recommends water-based lubricants for vaginal dryness. Hormone replacement therapy (HRT) may be offered for menopause symptoms.
- **Testosterone treatment**, only if blood tests confirm low levels, after discussing risks with a doctor (NIDDK).
- **Treating infections** such as thrush or urinary infections promptly.
- **Medicine review.** Your doctor may change a medicine that contributes. Do not stop or change prescribed medicine on your own.
- **Counselling or sex therapy**, and support for diabetes distress, anxiety or depression. NIDDK notes counselling can help.
- **Fertility advice**: NIDDK advises planning pregnancy with blood sugar near target.

## Lifestyle and prevention

NIDDK and Diabetes UK suggest:

- **Keep blood sugar, blood pressure and cholesterol** near the targets your team sets.
- **Be active.** WHO recommends at least 150 minutes of moderate activity a week to help prevent type 2 diabetes, and activity helps manage it.
- **Keep a healthy weight** and eat a balanced diet with less sugar and saturated fat.
- **Stop smoking** and **limit alcohol**.
- **Attend annual diabetes reviews**, and raise sexual concerns there.
- **Check blood sugar before and after sex** if you use insulin, and keep a quick source of sugar nearby.
- **Help prevent thrush and urinary infections**: Diabetes UK suggests good hygiene and drinking enough fluids.
- **Talk openly** with your partner and seek support for diabetes distress.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's individual symptoms. Some people with diabetes use it for general wellbeing.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There is no evidence that it treats diabetes or diabetes-related sexual problems.

!> Homoeopathy is not a substitute for diabetes treatment. Never reduce or stop insulin or other diabetes medicines in favour of an alternative remedy, as this can be life-threatening.

## Ayurveda: traditional understanding and evidence

T> Ayurveda uses diet, exercise, daily routine and herbal preparations in the long-term care of conditions such as diabetes. Its branch *vajikarana* is concerned with sexual vitality.

S> NCCIH reports that a few small studies suggest possible benefits of some Ayurvedic approaches for managing type 2 diabetes symptoms, but the trials are often small or poorly designed. A 2013 review (Dalal and colleagues) found that research on vajikarana is scarce and lacks scientific rigour. There is no reliable evidence that Ayurvedic preparations treat diabetes-related sexual problems.

!> Ayurvedic preparations do not take the place of diabetes care. Some may lower blood sugar and interact with diabetes medicines, risking hypoglycaemia, and NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Tell your diabetes team about any product you use.

## Herbal medicine: traditional use and evidence

T> Many herbal products are marketed to control blood sugar or improve sexual performance.

S> Evidence for herbal products for diabetes-related sexual problems is limited. NCCIH advises that "natural" does not always mean safe and that supplements can interact with medicines. The US FDA reports that many "sexual enhancement" products contain hidden prescription drug ingredients that can cause serious harm.

!> Herbal products are no substitute for diabetes treatment or medical care for sexual problems. Hidden erection drugs can be dangerous with heart medicines. Check with your doctor or pharmacist before taking any supplement.

## When to see a doctor

- **Routine appointment:** if you notice erection problems, vaginal dryness, pain during sex, reduced sensation, low desire or repeated thrush. These are common and treatable, and may be early signs of diabetes or blood vessel disease.
- **At your annual diabetes review:** raise any sexual concerns, as women in particular may not be asked.
- **Specialist:** a urologist, gynaecologist, endocrinologist, sexual medicine specialist or counsellor.
- **Urgent care:** signs of a kidney infection, such as fever with back pain, or blood sugar that stays very high.
- **Emergency:** severe hypoglycaemia, chest pain, or an erection that will not go down for hours. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Does diabetes always cause sexual problems?

No. Many people with diabetes do not develop them, and keeping blood sugar, blood pressure and cholesterol near target lowers the risk.

### Can sexual problems be a sign of diabetes?

Yes. NIDDK notes that sexual and bladder problems can be early signs of diabetes, so it is worth seeing a doctor if you notice them.

### Is it safe to take erection medicines if I have diabetes?

Many people with diabetes can use them, but only after a doctor checks your heart health and other medicines. They must not be taken with nitrate medicines for chest pain.

### Can women with diabetes have sexual problems?

Yes. Women may have low desire, reduced arousal and sensation, vaginal dryness, pain during sex and more thrush. Diabetes UK notes these are under-recognised, so raise them with your team.

### Why do I keep getting thrush?

High blood sugar makes thrush more likely. Keeping blood sugar near target, good hygiene and prompt treatment help. See a doctor if it keeps coming back.

### Can sex cause a hypo?

It can, because sex is physical activity. NIDDK advises checking blood glucose before and after sex, especially if you use insulin.

### Do diabetes medicines cause sexual problems?

Some medicines used alongside diabetes treatment, such as some blood pressure medicines, can contribute. Talk to your doctor before changing anything.

### Can improving my diabetes help my sex life?

Better control of blood sugar, blood pressure and cholesterol helps protect nerves and blood vessels and may stop problems getting worse. Weight loss, activity and stopping smoking also help.

### Who should I talk to?

Your GP or diabetes team is a good place to start. They can refer you to a specialist or counsellor if needed.`,
    references: refs(R.niddkDm, R.whoDm, R.dukWomen, R.nhsEd, R.leemans, R.niddkEd, R.nccihHom, R.nccihAyu, R.dalal, R.fda),
    related: ["erectile-dysfunction", "nerve-damage-and-sexual-function", "cardiovascular-disease-and-sexual-health", "low-testosterone", "vaginal-dryness", "vulvovaginal-candidiasis"],
  },
];
