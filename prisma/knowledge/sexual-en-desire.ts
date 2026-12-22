import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Sexual desire and libido batch, plus the intimacy and wellbeing pages that sit beside it.

const R = {
  nhsLibido: "Low sex drive (loss of libido) – NHS, 2026. https://www.nhs.uk/conditions/loss-of-libido/",
  hdFemale: "Loss of female libido – healthdirect Australia, 2026. https://www.healthdirect.gov.au/loss-of-female-libido",
  hdMale: "Loss of male libido – healthdirect Australia, 2026. https://www.healthdirect.gov.au/loss-of-male-libido",
  bhcLibido: "Libido – Better Health Channel (Victoria State Government), 2026. https://www.betterhealth.vic.gov.au/health/healthyliving/libido",
  msdFsiad: "Female Sexual Interest/Arousal Disorder (FSIAD) – MSD Manual Professional Version, 2026. https://www.msdmanuals.com/professional/gynecology-and-obstetrics/sexual-dysfunction-in-women/sexual-interest-arousal-disorder",
  aafp: "Female Sexual Dysfunction: Common Questions and Answers (Dalrymple, Hoeg, Thacker) – American Family Physician, 2025. https://www.aafp.org/pubs/afp/issues/2025/0500/female-sexual-dysfunction.html",
  davis: "Global Consensus Position Statement on the Use of Testosterone Therapy for Women (Davis et al.) – Journal of Clinical Endocrinology and Metabolism, 2019. https://pmc.ncbi.nlm.nih.gov/articles/PMC6821450/",
  nhsMeno: "Symptoms of menopause and perimenopause – NHS, 2026. https://www.nhs.uk/conditions/menopause/symptoms/",
  dording: "Female Sexual Dysfunction: Natural and Complementary Treatments (Dording and Sangermano) – Focus, American Psychiatric Publishing, 2018. https://pmc.ncbi.nlm.nih.gov/articles/PMC6519565/",
  nccihHom: "Homeopathy: What You Need To Know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyu: "Ayurvedic Medicine: In Depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihSupp: "Using Dietary Supplements Wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  fda: "Sexual Enhancement and Energy Product Notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud/tainted-sexual-enhancement-products",
  dalal: "Vajikarana: Treatment of sexual dysfunctions based on Indian concepts (Dalal, Tripathi, Gupta) – Indian Journal of Psychiatry, 2013. https://pmc.ncbi.nlm.nih.gov/articles/PMC3705695/",
  kraus: "Compulsive sexual behaviour disorder in the ICD-11 (Kraus et al.) – World Psychiatry, 2018. https://pmc.ncbi.nlm.nih.gov/articles/PMC5775124/",
  briken: "Assessment and treatment of compulsive sexual behavior disorder: a sexual medicine perspective (Briken et al.) – Sexual Medicine Reviews, 2024. https://pmc.ncbi.nlm.nih.gov/articles/PMC11214846/",
  antons: "Treatments and interventions for compulsive sexual behavior disorder with a focus on problematic pornography use: a preregistered systematic review (Antons et al.) – Journal of Behavioral Addictions, 2022. https://pmc.ncbi.nlm.nih.gov/articles/PMC9872540/",
  montgomery: "Sexual Desire Disorders (Montgomery) – Psychiatry (Edgmont), 2008. https://pmc.ncbi.nlm.nih.gov/articles/PMC2695750/",
  reed: "Disorders related to sexuality and gender identity in the ICD-11 (Reed et al.) – World Psychiatry, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC5032510/",
  issm: "Sexual Aversion: A Distinct Disorder or a Consequence of Other Sexual Dysfunctions? – International Society for Sexual Medicine, 2022. https://www.issm.info/sexual-health-headlines/sexual-aversion-a-distinct-disorder-or-a-consequence-of-other-sexual-dysfunctions",
  meston: "Sexual Aversion Disorder – Sexual Psychophysiology Laboratory, University of Texas at Austin, 2026. https://labs.la.utexas.edu/mestonlab/sexual-aversion-disorder/",
  msdOlder: "Intimacy and Older Adults – MSD Manual Consumer Version, 2025. https://www.msdmanuals.com/home/older-people-s-health-issues/social-issues-affecting-older-adults/intimacy-and-older-adults",
  ageuk: "Sex in later life – Age UK, 2026. https://www.ageuk.org.uk/information-advice/health-wellbeing/relationships-family/sex-and-intimacy-in-later-life/sex-in-later-life/",
  cdcCondom: "Condom Use: An Overview – US Centers for Disease Control and Prevention, 2024. https://www.cdc.gov/condom-use/index.html",
  whoSH: "Sexual health (health topic) – World Health Organization, 2026. https://www.who.int/health-topics/sexual-health",
  whoPleasure: "Redefining sexual health for benefits throughout life – World Health Organization, 2022. https://www.who.int/news/item/11-02-2022-redefining-sexual-health-for-benefits-throughout-life",
  whoSTI: "Sexually transmitted infections (STIs) fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
  whoCSE: "Comprehensive sexuality education fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/comprehensive-sexuality-education",
  bhcDecision: "Sexual decision making – Better Health Channel (Victoria State Government), 2023. https://www.betterhealth.vic.gov.au/health/HealthyLiving/sex-are-you-ready",
  hdAssault: "Sexual assault and rape: helplines, definition, reporting – healthdirect Australia, 2023. https://www.healthdirect.gov.au/sexual-assault",
  cdcPep: "Preventing HIV with PEP – US Centers for Disease Control and Prevention, 2024. https://www.cdc.gov/hiv/prevention/pep.html",
};
const refs = (...lines: string[]) => lines.join("\n");

export const SH_DESIRE: ShSeedArticle[] = [
  // ---------------------------------------------------------------- low-libido
  {
    slug: "low-libido",
    summary:
      "Low libido means less interest in sex than is usual for you. It can affect people of any gender and is often linked to stress, tiredness, relationships, mental health, hormone changes, medicines or long-term illness. It only needs attention if it bothers you or your relationship, and a doctor can help look for a cause.",
    seoTitle: "Low libido (low sex drive): causes, help and when to see a doctor",
    seoDescription: "Why sexual desire can fall in men, women and everyone else: stress, relationships, mood, hormones, medicines and illness, and how a doctor can help.",
    facts: `Also called: low sex drive, loss of libido, low sexual desire, hypoactive sexual desire
Who it affects: people of any gender and any age
Common causes: stress, tiredness, relationship difficulties, depression or anxiety, some medicines, hormone changes, long-term illness
See a doctor: if it worries you, lasts for months, started after a new medicine, or comes with other symptoms`,
    body: `## Overview

**Low libido** (also called low sex drive, loss of libido or low sexual desire) means having less interest in sex, fewer sexual thoughts, or less wish for sexual contact than is usual for you. When low desire is long-lasting and causes personal distress, doctors may use the medical terms **hypoactive sexual desire disorder** (in men) or **female sexual interest/arousal disorder** (in women; see [female sexual interest/arousal disorder](/sexual-health/womens-health/female-sexual-interest-arousal-disorder)).

Sexual desire involves the brain, hormones, the nervous system, emotions and relationships, so it is shaped by both body and mind. It can affect anyone: men, women, transgender and non-binary people, and people in any kind of relationship or none.

Desire naturally varies between people and changes over a lifetime. Health services describe a lower interest in sex as a concern only when it causes distress for you or a partner, or creates difficulties in a relationship. Healthdirect Australia notes that low libido is the most common sexual concern in women.

## Symptoms

Low libido is a change in interest rather than a physical symptom. People may notice:

- fewer sexual thoughts or fantasies
- less wish to start sex, or to respond when a partner starts it
- less response to things that used to feel arousing
- avoiding closeness or feeling that sex has become a chore
- feeling generally flat, tired or low

Some people notice it gradually; others notice a sudden change, for example after a new medicine, a birth, a bereavement or a period of stress. Low desire can come with other sexual difficulties, such as [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction), [vaginal dryness](/sexual-health/womens-health/vaginal-dryness) or [pain during sex](/sexual-health/sexual-pain-disorders/dyspareunia), and each can make the other worse.

Low libido on its own is not an emergency. However, low mood that does not lift, loss of interest in things you used to enjoy, or thoughts of self-harm need prompt help (see "When to see a doctor").

## Causes

There is often more than one cause. NHS, healthdirect and Better Health Channel information lists:

- **Relationship factors**: conflict, poor communication, emotional distance, lack of privacy, or a partner's own sexual difficulty.
- **Psychological factors**: stress, anxiety, depression, low self-esteem, body image worries, performance anxiety, and past unwanted sexual experiences or trauma.
- **Tiredness and life pressures**: long working hours, caring roles, money worries, and pregnancy and caring for a baby.
- **Hormonal factors**: menopause and perimenopause, pregnancy and breastfeeding, some forms of hormonal contraception, low testosterone in men, and an underactive thyroid.
- **Medicines**: including some antidepressants, some blood pressure medicines, some medicines for pain and anxiety, and hormonal contraception.
- **Long-term conditions**: such as diabetes, heart disease, obesity, kidney disease, anaemia, arthritis and cancer.
- **Alcohol, smoking and drugs**: heavy drinking, smoking and illegal drug use.
- **Other sexual difficulties**: erection problems, early ejaculation, pain during sex or difficulty reaching orgasm.

## Risk factors

- **Age**: desire may decline with age, although this does not happen to everyone (see [age-related changes in sexual desire](/sexual-health/sexual-desire-libido/age-related-sexual-changes)).
- **Life stage**: after childbirth, during breastfeeding, and around menopause.
- **Mental health conditions**: depression and anxiety, and some of the medicines used to treat them.
- **Long-term illness**: diabetes, heart disease, cancer and conditions causing pain or fatigue.
- **Lifestyle**: heavy alcohol use, smoking, too much or too little exercise, and poor sleep.
- **Relationship strain** and stressful life events.

## Types and classification

Doctors sometimes describe low desire as:

- **lifelong** (always present) or **acquired** (developing after a time of normal desire)
- **generalised** (in all situations and with all partners) or **situational** (only in some situations or with some partners)

In women, low desire and difficulty becoming aroused are grouped together as female sexual interest/arousal disorder. A diagnosis requires symptoms for at least six months that cause significant distress, and that are not better explained by another condition, a medicine or relationship problems alone. A difference in desire between partners ("mismatched desire") is common and is not in itself a disorder.

## Diagnosis

There is no single test for low libido. A doctor will usually:

- ask about your desire, how long it has changed, your relationship, mood, stress, sleep, alcohol and drug use, and any other sexual difficulties
- review your medicines, including contraception and anything bought online
- ask about your general health, and for women, periods, pregnancy, breastfeeding and menopause symptoms
- examine you if needed

Blood tests may be suggested depending on your symptoms, for example a morning testosterone level in men with other signs of low testosterone, thyroid function, or blood sugar. In women, a testosterone blood level is not used to diagnose low desire. Everything you discuss is confidential.

What else it can be: depression, anxiety, a medicine side effect, [low testosterone](/sexual-health/hormonal-health/low-testosterone), thyroid disease, or a physical problem such as pain or vaginal dryness that is making sex unpleasant.

## Conventional medical treatment

Treatment depends on the cause, and sometimes no treatment is needed. Options include:

- **Talking therapies**: relationship counselling, sex therapy, cognitive behavioural therapy (CBT), psychotherapy and mindfulness-based approaches.
- **Treating mental health conditions**: talking therapy and, where appropriate, medicines. If an antidepressant is the likely cause, a doctor may discuss alternatives.
- **Medicine review**: your doctor may adjust a dose or suggest an alternative. Do not stop or change prescribed medicine without medical advice.
- **Treating related sexual problems**: lubricants or vaginal moisturisers for dryness, or treatment for erectile dysfunction.
- **Hormonal treatment**: menopausal hormone therapy (HRT) can help some women around menopause. Testosterone treatment is recommended for men only when blood tests confirm low testosterone and a doctor advises it. For women, testosterone is supported only for postmenopausal women diagnosed with low desire after a full assessment, under medical supervision.
- **Managing long-term conditions** and lifestyle factors.

Healthdirect notes that there are no approved medicines for low libido in men, and limited medicine options for women. Many people improve once the underlying cause is addressed.

!> Do not buy testosterone, "libido boosters" or "testosterone boosters" online. Regulators have found many sexual enhancement products contain hidden prescription drugs that can be dangerous.

## Lifestyle and prevention

- **Sleep and rest**: tiredness is one of the most common reasons for low desire.
- **Stress**: regular relaxation, time together and realistic expectations can help.
- **Activity and weight**: regular exercise and, if relevant, losing excess weight support energy, mood and circulation.
- **Alcohol, smoking and drugs**: cutting down alcohol, stopping smoking and avoiding illegal drugs.
- **Communication**: talking openly with a partner, focusing on intimacy rather than performance, and making time and privacy for closeness.
- **Education**: understanding that desire varies, and that for many people (particularly many women) desire grows in response to closeness and setting rather than appearing out of the blue, can reduce pressure.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen to match a person's overall symptoms and temperament. Homoeopaths have traditionally offered individual remedies for low desire linked to grief, exhaustion or emotional strain.

S> Reviews of the evidence have found little support for homoeopathy for any specific health condition. A 2015 assessment by Australia's National Health and Medical Research Council found no reliable evidence that homoeopathy is effective for any health condition.

i> There is no good clinical evidence that homoeopathy improves low libido. It is not a substitute for a medical assessment, which can find treatable causes such as depression, medicine side effects or hormone problems.

## Ayurveda: traditional understanding and evidence

T> Ayurveda links sexual vitality to overall strength, digestion and the tissue it calls *shukra dhatu*. The traditional branch *vajikarana* deals with sexual function and reproduction, combining diet, daily conduct and herbal or herbo-mineral preparations chosen for the individual.

S> A review in the Indian Journal of Psychiatry notes that experimental studies of vajikarana are scarce and generally lack scientific rigour, and calls for proper randomised trials. The US National Center for Complementary and Integrative Health (NCCIH) reports that some Ayurvedic preparations have been found to contain lead, mercury or arsenic.

!> There is no reliable evidence that Ayurvedic preparations treat low libido, and some products carry heavy-metal risks. Ayurvedic advice on rest, routine and balanced food may support general wellbeing, but it is not a substitute for medical assessment or treatment. Tell your doctor about anything you take.

## Herbal medicine: traditional use and evidence

T> Many plants have a traditional reputation as aphrodisiacs (substances believed to increase desire), including ginseng, maca, tribulus and ginkgo.

S> Reviews describe few well-designed, placebo-controlled trials. Small studies of some products have shown possible benefit, others have been negative, and placebo responses in sexual health trials are high, so uncontrolled reports can mislead. Product quality and content also vary widely.

!> Herbal products are not proven to treat low libido. "Natural" does not mean safe: some herbs interact with prescribed medicines (for example ginkgo with blood thinners), and many have not been tested in pregnancy or breastfeeding. The US FDA warns that many products sold for sexual enhancement contain hidden prescription drugs. Herbal products are not a substitute for medical care.

## When to see a doctor

See a GP or family doctor if:

- low libido worries you or is affecting your relationship
- it has lasted for several months, or came on suddenly
- it started after a new medicine or contraception
- your desire has not returned after pregnancy
- you have other symptoms, such as tiredness, low mood, erection problems, pain during sex, vaginal dryness, hot flushes or loss of body hair

A doctor may refer you to a sexual health specialist, counsellor, psychologist, gynaecologist, urologist or endocrinologist.

!> If you are thinking about suicide or self-harm, get help now: call 112 in India, 000 in Australia, or your local emergency number. Crisis support is also available from Tele-MANAS on 14416 in India and Lifeline on 13 11 14 in Australia.

[[find-help]]

## Frequently asked questions

### Is low libido normal?

Changes in desire are very common and are part of normal life. Desire varies between people and over time with stress, health and relationships. It only needs attention if it bothers you or your relationship.

### Can women have low libido?

Yes. Healthdirect Australia describes low libido as the most common sexual concern in women. Hormone changes around pregnancy, breastfeeding and menopause, as well as tiredness, stress and relationship factors, often play a part.

### Is it all in the mind?

No. Physical causes such as hormone changes, medicines and long-term illness are common. Often body and mind both play a part, which is why a full assessment helps.

### Can my medicine lower my sex drive?

Yes, some can, including some antidepressants, blood pressure medicines and hormonal contraception. Talk to your doctor, who may be able to adjust or change the medicine. Do not stop it on your own.

### Will testosterone fix low libido?

Only if you have a medically confirmed testosterone problem and your doctor advises treatment. For women, testosterone is supported only for some postmenopausal women with diagnosed low desire, under supervision. Testosterone bought online can be harmful.

### What if my partner and I want sex at different times?

Differences in desire between partners are common. Talking openly, focusing on closeness without pressure, and relationship or sex counselling can help couples find a balance that suits both.

### Does age always reduce libido?

Desire may decline with age, but this does not happen to everyone, and many people stay sexually interested throughout life. Changes linked to menopause or health conditions can often be helped.

### Are libido supplements safe?

Many are untested, and regulators have found hidden prescription drugs in products sold for sexual enhancement. Talk to a doctor or pharmacist before taking any supplement, especially if you take other medicines.

### Who can I talk to?

A GP or family doctor is a good first step. They may refer you to a sexual health clinic, counsellor, psychologist or other specialist. Conversations are confidential.`,
    references: refs(R.nhsLibido, R.hdFemale, R.hdMale, R.bhcLibido, R.msdFsiad, R.davis, R.nccihHom, R.dalal, R.dording, R.fda),
    related: ["female-sexual-interest-arousal-disorder", "age-related-sexual-changes", "depression-and-sexual-health", "medication-induced-sexual-dysfunction", "low-testosterone", "relationship-wellbeing"],
  },
  // ---------------------------------------------------------------- compulsive-sexual-behaviour
  {
    slug: "compulsive-sexual-behaviour",
    summary:
      "Compulsive sexual behaviour disorder is a persistent pattern of failing to control intense, repeated sexual urges, so that sexual activity continues despite causing marked distress or harm to daily life. It is recognised by the World Health Organization and can be helped with psychological therapy.",
    seoTitle: "Compulsive sexual behaviour: signs, causes and treatment",
    seoDescription: "What compulsive sexual behaviour disorder is (and is not), common signs, linked conditions, how it is assessed and the talking therapies that can help.",
    facts: `Also called: compulsive sexual behaviour disorder (CSBD), hypersexuality; sometimes called "sex addiction"
Key feature: loss of control over sexual urges and behaviour, with marked distress or harm, for six months or more
Not the same as: a high sex drive, or feeling guilty only because of moral or religious beliefs
Help: psychological therapy (often CBT-based); treatment of linked conditions`,
    body: `## Overview

**Compulsive sexual behaviour disorder (CSBD)**, also called hypersexuality and sometimes "sex addiction", is a mental health condition in which a person repeatedly fails to control intense sexual urges or impulses. The behaviour continues over a long period, typically six months or more, and causes marked distress or significant problems in personal, family, social, work or other important areas of life.

The World Health Organization includes CSBD in the International Classification of Diseases (ICD-11), where it is grouped with impulse control disorders. Researchers still debate whether it is best understood as an impulse control problem or a behavioural addiction.

CSBD can affect people of any gender and sexual orientation. Research suggests men are affected more often, although data on women and sexual minorities are limited.

It is important to know what CSBD is **not**. A high level of sexual interest or activity is not a disorder if the person feels in control and it causes no significant harm. Distress that comes only from moral or religious disapproval of one's own sexual thoughts or behaviour is also not, on its own, enough for a diagnosis.

## Symptoms

The ICD-11 description includes one or more of the following, over an extended period:

- sexual activity becoming a central focus of life, to the point of neglecting health, self-care, work or other responsibilities
- many unsuccessful attempts to cut down or control the behaviour
- carrying on despite harmful consequences, such as relationship breakdown, problems at work or health risks
- carrying on even when it brings little or no satisfaction

The behaviour varies between people. It may involve pornography use (the most commonly reported problem among people seeking treatment), masturbation, paid sex, online sexual activity or multiple partners. Many people describe using sex to escape stress, loneliness, low mood or anxiety, followed by guilt or regret.

Seek urgent help if you have thoughts of harming yourself, or if behaviour is putting you or others at serious risk.

## Causes

The exact cause is not known. Contributing factors may include:

- **Psychological factors**: using sexual behaviour to cope with stress, anxiety, low mood or loneliness.
- **Other mental health conditions**: anxiety, depression, substance use problems, attention deficit hyperactivity disorder (ADHD) and some personality difficulties often occur alongside CSBD.
- **Past experiences**: a history of trauma, including sexual trauma, is reported by some people.
- **Medical causes of uncontrolled sexual behaviour**: these are not CSBD but can look similar. They include periods of mania or hypomania in bipolar disorder, conditions affecting the brain such as dementia, and the effects of some medicines or drugs that act on the brain.

## Risk factors

- Alcohol or drug use, including drugs used during sex ("chemsex")
- Other mental health conditions such as anxiety, depression or ADHD
- A history of trauma or abuse
- Being male (based on current, limited research)

## Types and classification

ICD-11 lists CSBD as a single diagnosis among impulse control disorders. It is not a separate diagnosis in the American DSM-5-TR. Clinicians distinguish it from:

- **High sexual desire** without loss of control or harm
- **Moral incongruence**, where distress comes from a conflict between behaviour and personal or religious values rather than from loss of control
- **Paraphilic disorders** (persistent unusual sexual interests), which can occur alongside CSBD in some people
- **Obsessive-compulsive disorder (OCD)**: CSBD is not a type of OCD, because the behaviour is usually experienced as rewarding rather than as a response to unwanted anxious thoughts

## Diagnosis

Diagnosis is made by a mental health professional or sexual health specialist through a careful, non-judgemental conversation. It usually includes:

- a sexual history, covering the behaviour, how long it has been a problem, attempts to control it and its effects
- a mental health history, looking for anxiety, depression, substance use, ADHD and trauma
- a medical history and medicine review, to rule out physical or medicine-related causes
- questionnaires sometimes used to measure severity

Clinicians do not rely on how often someone has sex. Some people with frequent sexual activity report no problems with control, while others with less frequent activity feel very distressed.

What else it can be: mania or hypomania, effects of drugs or medicines, dementia or other brain conditions, OCD, or moral distress without loss of control.

## Conventional medical treatment

- **Psychological therapy** is the main treatment. Approaches based on cognitive behavioural therapy (CBT) have the most research support. They include learning about triggers, managing urges, mindfulness, building other ways of coping and relapse prevention. Acceptance and commitment therapy (ACT) has also been studied.
- **Treating linked conditions** such as depression, anxiety, ADHD or substance use.
- **Couples or relationship therapy** where a relationship has been affected.
- **Medicines**: specialists sometimes prescribe certain antidepressants or other medicines off-label (outside their licensed use), particularly when other conditions are present. The research on medicines for CSBD is limited.

Reviews describe the overall evidence as encouraging but based on small studies, mostly in men. Modern approaches aim for balance and control, not giving up sexuality or imposing moral values.

## Lifestyle and prevention

- **Notice triggers**: stress, boredom, loneliness, alcohol and late-night screen use are common triggers.
- **Healthy coping**: regular exercise, enough sleep, social connection and relaxation techniques.
- **Alcohol and drugs**: reducing or avoiding them, especially in sexual settings.
- **Sexual health**: using condoms and having regular sexual health checks if you have multiple partners.
- **Honest communication** with a trusted person or professional, rather than secrecy, which can make the problem worse.

## Homoeopathy: traditional use and evidence

T> Homoeopathic practitioners have traditionally selected individual remedies for restlessness, emotional strain or strong sexual urges, based on a person's overall symptom picture.

S> There is no clinical research showing that homoeopathy helps compulsive sexual behaviour. NCCIH summarises that there is little evidence to support homoeopathy as an effective treatment for any specific health condition.

i> Homoeopathy has no proven role in CSBD and is not a substitute for assessment by a mental health professional or for psychological therapy.

## Ayurveda: traditional understanding and evidence

T> Ayurveda views balance of mind and body as central to health, and emphasises daily routine, diet, meditation and practices aimed at calming the mind.

S> There are no clinical trials of Ayurvedic approaches for compulsive sexual behaviour. NCCIH notes that few well-designed trials support Ayurvedic approaches generally, and that some Ayurvedic products contain toxic levels of lead, mercury or arsenic.

!> Ayurvedic approaches have no proven effect on CSBD and are not a substitute for professional mental health care. Calming practices such as meditation may support wellbeing alongside proper treatment.

## Herbal medicine: traditional use and evidence

T> Various herbs are traditionally described as calming or as reducing sexual desire in different herbal traditions.

S> There is no good clinical evidence that any herbal product helps compulsive sexual behaviour.

!> No herbal product is proven to help CSBD. Herbs can interact with prescribed medicines, including antidepressants, and "natural" does not mean safe. Herbal products are not a substitute for medical or psychological care. Tell your doctor about any supplement you use.

## When to see a doctor

See a GP, family doctor or mental health professional if:

- you feel unable to control sexual urges or behaviour, despite trying
- the behaviour is harming your relationships, work, finances or health
- you use sex mainly to escape stress, loneliness or low mood
- you also have symptoms of depression, anxiety or substance use

Get a sexual health check if you have had condomless sex with new or multiple partners.

!> If you are thinking about suicide or self-harm, or feel you may harm someone else, get help now: call 112 in India, 000 in Australia, or your local emergency number. Crisis support is also available from Tele-MANAS on 14416 in India and Lifeline on 13 11 14 in Australia.

[[find-help]]

## Frequently asked questions

### Is "sex addiction" a real diagnosis?

The World Health Organization recognises compulsive sexual behaviour disorder in ICD-11, as an impulse control disorder. Whether it is a true addiction is still debated. Either way, loss of control that causes distress or harm deserves help.

### Does having a high sex drive mean I have CSBD?

No. A high level of sexual interest or activity is not a disorder if you feel in control and it does not cause significant harm. CSBD is about loss of control and its consequences.

### I feel guilty about watching pornography. Do I have CSBD?

Not necessarily. Distress that comes only from moral or religious disapproval is not enough for a diagnosis. A professional can help you understand whether there is a loss of control or a conflict with your values, and both can be talked through.

### Can women have compulsive sexual behaviour?

Yes. It is reported more often in men, but women can be affected too, and research on women is limited. Help is available for everyone.

### What treatment works best?

Psychological therapy, particularly approaches based on cognitive behavioural therapy, has the most research support. Treating linked conditions such as depression or anxiety also helps. The research base is still small.

### Are there medicines for it?

Specialists sometimes use certain medicines off-label, especially when other conditions are present. Evidence for medicines is limited, and they are prescribed only after a full assessment.

### Can medicines cause uncontrolled sexual behaviour?

Yes, some medicines and drugs that act on the brain can. This is not CSBD, so a medicine review is part of assessment. Do not stop a prescribed medicine without talking to your doctor.

### Will my conversation with a doctor be confidential?

Yes. Health professionals discuss sexual concerns regularly and keep them confidential, within the law. They aim to be non-judgemental.

### Can it get better?

Many people improve with treatment. The goal is regaining control and a healthy balance, not giving up sexuality.`,
    references: refs(R.kraus, R.briken, R.antons, R.nccihHom, R.nccihAyu, R.nccihSupp),
    related: ["low-libido", "depression-and-sexual-health", "stress-and-sexual-health", "relationship-wellbeing", "sexually-transmitted-infections"],
  },
  // ---------------------------------------------------------------- sexual-aversion
  {
    slug: "sexual-aversion",
    summary:
      "Sexual aversion means strong anxiety, fear or disgust about sexual contact with a partner, leading a person to avoid it. It can affect anyone, is often linked to anxiety or past experiences, and can be helped by psychological therapies that gradually reduce fear.",
    seoTitle: "Sexual aversion: signs, causes and psychological help",
    seoDescription: "Sexual aversion is strong fear, anxiety or disgust about sexual contact. Learn the signs, possible causes, how it is assessed and the therapies that help.",
    facts: `Also called: sexual aversion disorder (an older diagnostic term)
What it is: persistent, strong avoidance of sexual contact with a partner because of anxiety, fear or disgust
Who it affects: people of any gender
Help: psychological therapy, especially gradual anxiety-reduction approaches; treatment of linked anxiety, depression or pain`,
    body: `## Overview

**Sexual aversion** (formerly diagnosed as **sexual aversion disorder**) is a persistent, extreme dislike of and avoidance of all or almost all genital sexual contact with a partner. The reaction is closer to a phobia (an intense, irrational fear) than to a simple lack of interest: people often feel strong anxiety, fear or disgust when sex is possible, and avoid situations that might lead to it.

It is different from [low libido](/sexual-health/sexual-desire-libido/low-libido). A person with low desire may feel neutral about sex; a person with sexual aversion feels distress at the prospect of it. Some people have both.

Sexual aversion can affect anyone. A 2022 online survey of 1,935 Canadian adults, reported by the International Society for Sexual Medicine, found symptoms of sexual aversion in 9.7% of participants: 6.9% of cisgender men, 11.3% of cisgender women and 17.1% of transgender or non-binary participants. It is a recognised source of distress and is not a personal failing.

## Symptoms

- strong anxiety, fear, panic or disgust when sexual contact is expected or suggested
- avoiding situations that might lead to sex, such as going to bed at the same time as a partner
- the aversion sometimes extending to non-sexual touch, such as hugging or holding hands
- the aversion sometimes focusing on one aspect of sex, such as genital contact or body fluids, and later spreading more widely
- relationship strain, guilt or low self-esteem as a result

Symptoms vary in strength. Some people can tolerate affection but not genital contact; others avoid almost all physical closeness. The same survey linked sexual aversion symptoms with psychological distress, sexual performance anxiety, depression, anxiety and lower sexual satisfaction.

Sexual aversion is not an emergency. If you are in danger, or are being pressured or forced into sexual activity, that is never acceptable and urgent help is available (see "When to see a doctor").

## Causes

Researchers say little is known for certain about why sexual aversion develops. Factors that are linked to sexual difficulties and avoidance include:

- **Anxiety**: general anxiety, panic attacks and performance anxiety.
- **Past experiences**: unwanted sexual contact or sexual trauma is a recognised cause of sexual difficulties (see [trauma and sexual difficulties](/sexual-health/intimacy-wellness/trauma-and-sexual-difficulties)).
- **Pain**: avoidance can follow repeated painful sex, as in [vaginismus](/sexual-health/womens-health/vaginismus) or [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).
- **Other sexual difficulties**: avoidance can develop after repeated problems with erections, ejaculation or orgasm.
- **Beliefs and upbringing**: messages that sex is shameful, dirty or dangerous.
- **Relationship factors**: conflict, pressure or loss of trust.
- **Depression**, which can reduce interest and increase avoidance.

## Risk factors

- anxiety disorders or a tendency to panic attacks
- a history of sexual abuse or assault
- painful sex or another long-standing sexual difficulty
- depression
- strict or shaming messages about sex earlier in life
- being a woman, or transgender or non-binary (based on survey findings)

## Types and classification

Sexual aversion disorder was a diagnosis in the older DSM-IV-TR. It was removed from the DSM-5 because of a lack of research; clinicians can still record it as an "other specified sexual dysfunction". The World Health Organization's ICD-11 also removed the separate category: depending on the symptoms, it is now classified under sexual pain-penetration disorder or, when it is a phobic response, under anxiety and fear-related disorders.

Clinicians may describe it as:

- **lifelong** or **acquired** (after a period without aversion)
- **generalised** (all sexual contact) or **situational** (specific partners, activities or settings)

## Diagnosis

Assessment is by a doctor, psychologist, psychiatrist or sex therapist and is based on conversation, not tests. It usually covers:

- what situations cause distress, and how long this has been happening
- anxiety, panic, depression and any past trauma (you choose how much to share)
- any pain or physical problem during sex
- relationship factors and what you hope to change
- medicines and general health

A physical examination may be suggested if pain is part of the problem, but it should only happen with your full consent and at your pace.

What else it can be: [low libido](/sexual-health/sexual-desire-libido/low-libido), a pain disorder such as vaginismus, post-traumatic stress disorder (PTSD), general anxiety or panic disorder, depression, or relationship problems.

## Conventional medical treatment

- **Psychological therapy** is the main treatment. Anxiety-reduction approaches are common, particularly **systematic desensitisation**: building a list of situations from least to most anxiety-provoking, learning relaxation skills, and working through the list step by step, first in imagination and later in real life, alone or with a partner.
- **Cognitive behavioural therapy (CBT)** to work with fearful thoughts and beliefs about sex.
- **Trauma-focused therapy** when past trauma is involved.
- **Couples or sex therapy** to reduce pressure and rebuild trust and closeness.
- **Treatment of linked problems**, such as pain during sex, anxiety, panic or depression. Medicines may be used for severe anxiety or panic, or for depression, when a doctor advises.

A review notes that sexual aversion can be persistent and rarely improves without help, but that behavioural therapy can be effective. Progress is usually gradual.

## Lifestyle and prevention

- **No pressure**: agreeing with a partner to pause sexual expectations can lower anxiety and is often part of therapy.
- **Relaxation skills**: slow breathing, mindfulness and muscle relaxation support therapy.
- **Non-sexual closeness**: rebuilding comfortable touch at your own pace.
- **Stress, sleep and activity**: looking after general mental health.
- **Alcohol and drugs**: avoiding using them to cope with anxiety about sex.
- **Reliable information**: learning how the body responds can reduce fear and myths.

## Homoeopathy: traditional use and evidence

T> Homoeopathy has traditionally offered individually selected remedies for fear, anxiety and emotional shock.

S> There are no clinical studies of homoeopathy for sexual aversion. A 2015 Australian government assessment, summarised by NCCIH, found no reliable evidence that homoeopathy is effective for any health condition.

i> Homoeopathy has no proven role in sexual aversion and is not a substitute for psychological assessment and therapy.

## Ayurveda: traditional understanding and evidence

T> Ayurveda considers the mind and emotions central to sexual health and traditionally emphasises a calm mind, regular routine and supportive relationships.

S> There are no clinical trials of Ayurvedic treatment for sexual aversion. NCCIH notes that some Ayurvedic preparations have been found to contain lead, mercury or arsenic.

!> Ayurvedic approaches are not proven to help sexual aversion and are not a substitute for psychological care. Practices such as meditation may support relaxation alongside therapy.

## Herbal medicine: traditional use and evidence

T> Some herbs are traditionally used for anxiety or to promote calm.

S> There is no clinical evidence that any herbal product helps sexual aversion. Some herbs taken for anxiety have known risks; NCCIH notes, for example, that kava has been linked to liver disease and that St John's wort makes many medicines less effective.

!> Herbal products are not a substitute for medical or psychological care. They can interact with prescribed medicines, including antidepressants and anti-anxiety medicines. Check with a doctor or pharmacist first.

## When to see a doctor

See a GP, family doctor, psychologist or sexual health service if:

- fear, anxiety or disgust about sex is causing you distress
- avoidance is affecting your relationship or your wellbeing
- you have pain during sex
- you have symptoms of anxiety, panic, depression or trauma

!> If you have been sexually assaulted, or are being pressured or forced into sex, you can get confidential help. If you are in danger, call 112 in India, 000 in Australia, or your local emergency number. In Australia, 1800RESPECT (1800 737 732) offers support at any time.

[[find-help]]

## Frequently asked questions

### Is sexual aversion the same as low libido?

No. Low libido is reduced interest in sex. Sexual aversion involves active fear, anxiety or disgust about sexual contact. Some people have both, and a professional can help tell them apart.

### Is it common?

It is more common than many people think. One 2022 survey of Canadian adults found symptoms in about 1 in 10 participants, with higher rates in women and in transgender and non-binary people.

### Is it my fault?

No. Sexual aversion is a recognised difficulty with understandable causes such as anxiety, pain or past experiences. It is not a character flaw.

### Do I have to talk about past trauma to get help?

You choose what to share and when. A good therapist will go at your pace. Some treatments focus on present-day anxiety and do not require detailed discussion of the past.

### Can it be treated?

Yes. Psychological therapies, especially gradual anxiety-reduction approaches, can help. Treating pain, anxiety or depression also makes a difference. Progress is usually step by step.

### Should my partner be involved?

It can help. Couples therapy can reduce pressure, improve communication and support a gradual return to closeness. Some people prefer to start therapy on their own, which is also fine.

### Can men have sexual aversion?

Yes. It is reported in men as well as women and in transgender and non-binary people. Help is available for everyone.

### Is it still a medical diagnosis?

It was removed as a separate diagnosis in the DSM-5 and ICD-11 because research was limited. Clinicians still recognise and treat the symptoms, usually as an anxiety-related problem or as part of another sexual difficulty.`,
    references: refs(R.montgomery, R.reed, R.issm, R.meston, R.hdFemale, R.hdAssault, R.nccihHom, R.nccihAyu, R.nccihSupp),
    related: ["low-libido", "trauma-and-sexual-difficulties", "vaginismus", "performance-anxiety", "relationship-wellbeing"],
  },
  // ---------------------------------------------------------------- age-related-sexual-changes
  {
    slug: "age-related-sexual-changes",
    summary:
      "Sexual desire and function often change with age, through hormone changes, health conditions, medicines and life events. Many people stay sexually active and interested throughout life, and many age-related changes, such as vaginal dryness or erection problems, can be helped.",
    seoTitle: "Age-related changes in sexual desire and function",
    seoDescription: "How desire and sexual function can change with age in women and men, what helps, safer sex in later life, and when to talk to a doctor.",
    facts: `Common changes: lower desire, vaginal dryness, erection changes, slower arousal
Who it affects: people of all genders as they get older
Often helped by: treating health conditions, reviewing medicines, lubricants or vaginal moisturisers, HRT, erection treatments, counselling
Remember: a new partner at any age means safer sex matters`,
    body: `## Overview

**Age-related changes in sexual desire and function** are the shifts in sexual interest, arousal and response that many people notice as they get older. They are not an illness. Sexual desire and function often change over time, but experiences vary widely, and many older adults keep a satisfying sexual relationship.

Changes involve hormones, blood vessels, nerves, general health and emotional life. They affect women, men and people of all genders. Choosing not to be sexually active is also a normal choice at any age; the changes only need attention if they cause you distress or you want things to be different.

Related pages: [menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health) and [age-related hormonal changes in men](/sexual-health/hormonal-health/age-related-hormonal-changes).

## Symptoms

Changes people commonly notice include:

- **Lower or less frequent desire**, though this does not happen to everyone
- **In women**: vaginal dryness, burning or discomfort, sex that feels painful, slower arousal or difficulty reaching orgasm, especially around and after menopause
- **In men**: erections that take longer, are less firm or are harder to keep, and delayed ejaculation
- **For everyone**: tiredness, stiffness or pain that makes some positions uncomfortable, and worries about body image or a partner's interest

Symptoms that need a doctor's attention, rather than being "just age", include pain during sex, bleeding after sex or after menopause, new erection problems (which can be linked to heart disease, high blood pressure or diabetes), and low mood.

## Causes

- **Hormones**: falling oestrogen around menopause can thin the vaginal lining and reduce lubrication, and can affect desire. In men, testosterone levels fall gradually with age, which some researchers think may be linked to lower desire.
- **Health conditions**: heart and blood vessel disease and diabetes can cause erection problems; arthritis can limit movement and cause pain; cancer and its treatment can affect desire and function.
- **Medicines**: including some medicines for high blood pressure and some that act on the brain, such as some antidepressants.
- **Emotional and social factors**: loss of a partner (described as the most common age-related barrier to intimacy), caring for a partner who is unwell, lack of privacy, depression, and reluctance to talk about changes.
- **Cognitive impairment and dementia**, which can complicate consent and comfort with intimacy.

## Risk factors

- long-term conditions such as diabetes, heart disease, high blood pressure and arthritis
- taking several medicines
- menopause, especially early menopause
- smoking, heavy drinking, inactivity and excess weight
- depression, bereavement and caring responsibilities
- living in shared or residential settings with little privacy

## Types and classification

Age-related change is not a diagnosis in itself. Doctors look at which part of sexual response is affected:

- **Desire**: see [low libido](/sexual-health/sexual-desire-libido/low-libido)
- **Arousal and lubrication**: see [vaginal dryness](/sexual-health/womens-health/vaginal-dryness) and [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause)
- **Erections**: see [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction)
- **Pain**: see [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)

Changes can be gradual and expected, or sudden, which more often points to a specific cause such as a new medicine or illness.

## Diagnosis

A doctor will usually ask about:

- what has changed, when, and how much it bothers you
- general health, long-term conditions and all medicines
- menopause symptoms, or erection and ejaculation changes
- mood, relationships and any recent losses

They may examine you and suggest tests such as blood pressure, blood sugar and cholesterol checks (because erection problems can be linked to heart disease and diabetes), thyroid tests, or a testosterone level in men with symptoms. Sexual health tests for infections may be offered if you have a new partner.

What else it can be: depression, a medicine side effect, an untreated condition such as diabetes or thyroid disease, or a specific sexual problem that can be treated.

## Conventional medical treatment

Many changes can be helped:

- **Vaginal dryness and discomfort**: lubricants and vaginal moisturisers; a doctor may prescribe hormonal treatment such as HRT or vaginal oestrogen.
- **Menopause symptoms**: HRT can help some women with symptoms including low desire, after discussing benefits and risks with a doctor.
- **Erection problems**: medicines (such as PDE5 inhibitors), vacuum devices and other treatments, after a health check.
- **Medicine review**: a doctor may change a dose or type of medicine. Do not stop or change medicine without advice.
- **Treating health conditions** such as diabetes, heart disease, arthritis or depression.
- **Counselling or sex therapy**, alone or as a couple.
- **Testosterone** only for men with symptoms and medically confirmed low testosterone, or, for women, only for postmenopausal women with diagnosed low desire after a full assessment, under medical supervision.

If you have a heart condition or another serious illness, ask your doctor whether sex is safe for you.

## Lifestyle and prevention

- **Stay active**: regular movement supports circulation, mood, flexibility and energy.
- **Heart-healthy habits**: not smoking, limiting alcohol, a balanced diet and a healthy weight protect blood vessels, including those involved in erections and arousal.
- **Adapt**: more time for arousal, different positions, cushions or sex aids can help with stiffness, arthritis or mobility.
- **Broaden intimacy**: kissing, touch, massage and affection are valued forms of closeness.
- **Talk**: discuss changes openly with your partner and your doctor.
- **Safer sex**: older adults can and do get sexually transmitted infections, including HIV. Use condoms with a new partner and consider a sexual health check.

## Homoeopathy: traditional use and evidence

T> Homoeopathy has traditionally offered individual remedies for menopausal symptoms and for loss of vitality in later life.

S> There is no good clinical evidence that homoeopathy helps age-related sexual changes. A 2015 Australian government assessment, summarised by NCCIH, found no reliable evidence that homoeopathy is effective for any health condition.

i> Homoeopathy is not a substitute for medical assessment. Changes such as new erection problems or bleeding after menopause can signal conditions that need medical care.

## Ayurveda: traditional understanding and evidence

T> Ayurveda links sexual vitality to overall strength and wellbeing. Its traditional branch *vajikarana* addresses sexual function and reproduction through diet, conduct and individually chosen preparations.

S> A review in the Indian Journal of Psychiatry notes that experimental studies of vajikarana are scarce and lack scientific rigour. NCCIH notes that few well-designed trials support Ayurvedic approaches and that some Ayurvedic products contain lead, mercury or arsenic.

!> There is no reliable evidence that Ayurvedic preparations improve age-related sexual changes. Older adults often take several medicines, so interactions are a real concern. Ayurvedic approaches are not a substitute for medical assessment or treatment.

## Herbal medicine: traditional use and evidence

T> Herbs such as ginseng and maca are traditionally promoted for vitality, and plant products such as red clover and black cohosh for menopause symptoms.

S> Reviews find limited and mixed evidence from small trials. Ginseng showed benefit in some menopausal women in small studies; ginkgo trials were largely negative; and data for several other botanicals are limited or inconclusive.

!> Herbal products are not proven to treat age-related sexual changes and are not a substitute for medical care. Some interact with common medicines, for example ginkgo with blood thinners. Products sold for sexual enhancement may contain hidden prescription drugs, which can be dangerous. Talk to your doctor or pharmacist first.

## When to see a doctor

See a GP or family doctor if:

- changes in desire or function bother you or your partner
- sex is painful, or you have vaginal dryness that does not settle
- you have new erection problems
- you have bleeding after sex or after menopause
- you think a medicine is affecting your sex life
- you have low mood, or have recently lost a partner and are struggling

!> Chest pain, breathlessness or feeling faint during or after sex needs urgent care: call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Is it normal for sexual desire to change with age?

Yes. Desire and function often change over time, but experiences vary and many people stay interested and active. Changes only need attention if they bother you.

### Does menopause always lower sex drive?

Not always. Many women notice reduced desire and vaginal dryness around menopause, but treatments such as lubricants, moisturisers and HRT can help. A doctor can discuss options.

### Are erection problems just part of getting older?

They are more common later in life, but they can also be linked to heart disease, high blood pressure or diabetes. A doctor's check is worthwhile, and effective treatments exist.

### Is sex safe if I have a heart condition?

Many people with long-term conditions continue to have sex, but ask your doctor whether it is safe for you, and whether any treatment for erections is safe with your heart medicines.

### Do older people need to think about STIs?

Yes. Older adults can get sexually transmitted infections, including HIV. Condoms and sexual health checks matter with any new partner, at any age.

### Can my medicines affect my sex life?

Yes, including some medicines for blood pressure and depression. Ask your doctor about alternatives, and do not stop any medicine without advice.

### What if my partner and I want different things now?

This is common. Talking openly, exploring other forms of closeness such as touch and affection, and couples counselling can help.

### Does testosterone help older men's sex drive?

Testosterone treatment is only recommended for men with symptoms and blood tests confirming low testosterone. It is not right for everyone and needs medical supervision.

### Is it all right not to want sex any more?

Yes. Choosing not to have sex is normal at any age. It only matters if it causes you distress or strain in your relationship.`,
    references: refs(R.msdOlder, R.ageuk, R.bhcLibido, R.nhsMeno, R.hdMale, R.davis, R.cdcCondom, R.nccihHom, R.dalal, R.dording),
    related: ["low-libido", "menopause-and-sexual-health", "age-related-hormonal-changes", "erectile-dysfunction", "vaginal-dryness", "genitourinary-syndrome-of-menopause"],
  },
  // ---------------------------------------------------------------- female-sexual-interest-arousal-disorder
  {
    slug: "female-sexual-interest-arousal-disorder",
    summary:
      "Female sexual interest/arousal disorder (FSIAD) is long-lasting, distressing loss of interest in sex or difficulty becoming aroused in women. It has many possible causes, including hormone changes, medicines, mood, relationships and pain, and talking therapies are the first-line treatment.",
    seoTitle: "Female sexual interest/arousal disorder (FSIAD)",
    seoDescription: "Distressing low desire or difficulty with arousal in women: signs, causes, how FSIAD is diagnosed, talking therapies, medical options and when to seek help.",
    facts: `Also called: hypoactive sexual desire disorder (HSDD), female sexual arousal disorder, low libido in women
Diagnosis: symptoms for at least six months that cause significant distress
First-line treatment: education and talking therapies such as CBT and mindfulness
See a doctor: if low desire or arousal distresses you, or comes with pain, dryness or low mood`,
    body: `## Overview

**Female sexual interest/arousal disorder (FSIAD)** is the medical term for a long-lasting absence or marked reduction in sexual interest (desire) and/or sexual arousal in women, which causes significant personal distress. Older terms include **hypoactive sexual desire disorder (HSDD)** and **female sexual arousal disorder**. Everyday terms include low libido and difficulty becoming aroused or sexually excited.

It involves the brain, hormones, nerves and blood flow to the genitals, as well as emotions and relationships. The condition described here affects women; for desire problems in anyone, see [low libido](/sexual-health/sexual-desire-libido/low-libido).

Low desire is common. The MSD Manual reports that about 30–60% of women report chronic low desire, and about 6–32% report low desire that causes them distress. Distressing problems are most common in midlife. Low desire that does not bother a woman is not a disorder.

## Symptoms

Doctors look for at least three of the following being absent or markedly reduced:

- interest in sexual activity
- sexual thoughts or fantasies
- starting sex, or responding when a partner starts it
- excitement or pleasure during most sexual activity
- interest or arousal in response to sexual or erotic cues
- genital or other physical sensations during most sexual activity

Experiences vary. Many women have **responsive desire**, meaning desire appears in response to closeness, a partner, the setting or erotic cues rather than spontaneously. This is normal and is not a disorder.

Low desire or arousal is not an emergency. Pain, bleeding after sex, or low mood with thoughts of self-harm need prompt attention.

## Causes

FSIAD usually has several contributing factors (a "biopsychosocial" picture):

- **Biological**: menopause and perimenopause, pregnancy and breastfeeding, some medicines (particularly some antidepressants), hormonal contraception for some women, hormonal, nerve and other medical conditions, and pain or dryness during sex.
- **Psychological**: depression, anxiety, stress, body image worries, "spectatoring" (watching and judging oneself during sex), performance anxiety, and low desire developing after another sexual problem such as painful sex.
- **Relationship**: conflict, loss of affection, infidelity, a partner's sexual difficulty, or mismatched desire.
- **Cultural and social**: religious or cultural messages that cause guilt or shame about sex, lack of privacy, and tiredness from work and caring roles.
- **Past experiences**: a history of unwanted sexual contact.

## Risk factors

- menopause, including early or surgical menopause
- after childbirth and while breastfeeding
- depression or anxiety, and some antidepressants
- long-term conditions such as diabetes, high blood pressure, cancer and arthritis
- painful sex or vaginal dryness
- relationship difficulties
- alcohol, smoking or drug use
- tiredness and stress

## Types and classification

FSIAD is a diagnosis in the American DSM-5-TR. It can be described as:

- **lifelong** or **acquired**
- **generalised** or **situational**

The diagnosis requires symptoms for at least six months that cause significant distress, and that are not better explained by another mental health or medical condition, severe relationship distress, or a medicine or substance. It often occurs alongside [female orgasmic disorder](/sexual-health/womens-health/female-orgasmic-disorder), [vaginal dryness](/sexual-health/womens-health/vaginal-dryness) or [pain during sex](/sexual-health/sexual-pain-disorders/dyspareunia).

## Diagnosis

Diagnosis is based on a conversation with a doctor rather than a test. It usually includes:

- a sexual history: what has changed, for how long and how distressing it is
- medical, gynaecological and pregnancy history, and menopause symptoms
- a review of all medicines, including contraception
- mood, stress, relationships and past experiences (you decide how much to share)
- a pelvic examination and tests, if needed, mainly to look into pain or dryness

Questionnaires such as the Female Sexual Function Index may support the diagnosis. Blood hormone levels are not used to diagnose FSIAD: research has not found that testosterone or oestrogen levels match how much sexual difficulty a woman has.

What else it can be: depression, a medicine side effect, menopause-related vaginal changes, a pain condition, thyroid disease, or relationship difficulties.

## Conventional medical treatment

A combined approach works best, sometimes involving a team of doctors, sex therapists, psychologists and pelvic floor physiotherapists.

- **Education and talking therapies (first line)**: cognitive behavioural therapy (CBT), mindfulness-based approaches, sex therapy, sexual skills training, and individual or couples therapy. These can be used with or without medicines.
- **Addressing contributing factors**: treating depression or anxiety, pain or dryness, and tiredness or stress.
- **Medicine review**: if an antidepressant is the likely cause, a doctor may discuss switching to one with fewer sexual side effects. Do not stop prescribed medicine on your own.
- **Menopause treatment**: HRT and vaginal treatments for dryness can help symptoms around menopause.
- **Testosterone for postmenopausal women**: an international consensus statement found that testosterone, at levels similar to before menopause, can improve desire, arousal, orgasm and pleasure and reduce distress in postmenopausal women diagnosed with low desire after a full assessment. Safety data beyond two years are not available, it is not recommended for premenopausal women, and it is stopped if there is no benefit after about six months. It needs medical supervision.
- **Medicines for premenopausal women**: some countries have approved specific prescription medicines for low desire in premenopausal women. Reviews describe their benefit as modest, and they have side effects and restrictions.

!> Do not use testosterone products or "female libido" products bought online. Many are unregulated, and some sexual enhancement products have been found to contain hidden prescription drugs.

## Lifestyle and prevention

- **Time and privacy** for intimacy without pressure.
- **Communication**: talking with a partner about what feels good, what does not, and what each of you needs.
- **Understanding responsive desire**: starting with closeness and touch, without expecting desire to come first.
- **Mindfulness**: focusing on sensations rather than on judging performance.
- **Sleep, stress and activity**: tiredness and stress are common contributors.
- **Alcohol, smoking and drugs**: cutting down can help.
- **Lubricants and moisturisers** if dryness makes sex uncomfortable.

## Homoeopathy: traditional use and evidence

T> Homoeopathy has traditionally offered individually selected remedies for low desire in women, often linked to menopause, exhaustion or emotional strain.

S> There is no good clinical evidence that homoeopathy improves FSIAD. NCCIH summarises that there is little evidence to support homoeopathy for any specific health condition.

i> Homoeopathy is not a substitute for medical assessment, which can find treatable contributors such as medicine side effects, menopause changes, pain or depression.

## Ayurveda: traditional understanding and evidence

T> Ayurveda links sexual vitality to overall strength, digestion and emotional balance, and its branch *vajikarana* traditionally addresses sexual function through diet, conduct and individually chosen herbal preparations.

S> Experimental studies of Ayurvedic sexual-health therapy (*vajikarana*) are scarce and generally lack scientific rigour, according to a review in the Indian Journal of Psychiatry. NCCIH notes that some Ayurvedic products contain lead, mercury or arsenic.

!> Ayurvedic preparations are not proven to treat FSIAD and are not a substitute for medical assessment or treatment. Avoid them in pregnancy and breastfeeding unless a doctor advises, and tell your doctor about anything you take.

## Herbal medicine: traditional use and evidence

T> Plants traditionally promoted for women's desire include maca, ginseng, ginkgo, tribulus and blends containing the amino acid L-arginine.

S> A review of natural treatments for female sexual dysfunction found few well-designed, placebo-controlled trials. Small trials of maca and an L-arginine blend suggested some benefit; ginkgo trials were largely negative; ginseng helped some menopausal women but not premenopausal women; and data for tribulus, red clover, black cohosh, chasteberry and dong quai are limited or inconclusive. Placebo responses in this field are high.

!> Herbal products are not proven to treat FSIAD and are not a substitute for medical care. Ginkgo can increase bleeding risk with blood thinners, and maca is not advised for women with a history of breast or other hormone-sensitive cancers. Avoid herbal products in pregnancy and breastfeeding unless a doctor advises.

## When to see a doctor

See a GP, family doctor, gynaecologist or sexual health service if:

- low desire or difficulty with arousal distresses you or affects your relationship
- it has lasted six months or more
- you have pain during sex, vaginal dryness or bleeding after sex
- you think a medicine or contraception is affecting your desire
- you have menopause symptoms, or low mood or anxiety

!> If you are thinking about suicide or self-harm, get help now: call 112 in India, 000 in Australia, or your local emergency number. Crisis support is also available from Tele-MANAS on 14416 in India and Lifeline on 13 11 14 in Australia.

[[find-help]]

## Frequently asked questions

### Is low desire in women a medical problem?

Only if it lasts and causes you distress. Many women have low desire at times without being bothered by it, and that is not a disorder.

### What is responsive desire?

It means desire appears after closeness or touch begins, rather than beforehand. Many women experience desire this way, and it is normal.

### Will a blood test show if my hormones are the cause?

Usually not. Hormone levels do not match the degree of sexual difficulty in women, and a testosterone level is not used to diagnose low desire. A doctor may still order tests for other reasons.

### Can my antidepressant affect my desire?

Yes, some antidepressants commonly affect desire and arousal. Your doctor may be able to change the medicine. Do not stop it on your own.

### Does testosterone help women?

It can help some postmenopausal women diagnosed with low desire after a full assessment, under medical supervision. It is not recommended for premenopausal women, and long-term safety is not known.

### What is the first treatment usually offered?

Education and talking therapies such as CBT, mindfulness and sex therapy are first-line. Treating contributing factors such as pain, dryness or depression is also important.

### Does menopause cause FSIAD?

Menopause can lower desire and cause vaginal dryness, which can make sex uncomfortable. Treatments such as HRT, vaginal moisturisers and lubricants can help.

### Should my partner come to appointments?

It can help, especially for couples therapy, but it is your choice. Many women start by talking to a doctor alone.

### Are herbal "female libido" products effective?

Evidence is limited and mixed, and placebo effects are high. Some products have safety concerns, and some sold for sexual enhancement contain hidden drugs. Talk to a doctor or pharmacist first.`,
    references: refs(R.msdFsiad, R.aafp, R.davis, R.hdFemale, R.nhsMeno, R.dording, R.nccihHom, R.dalal, R.nccihAyu, R.fda),
    related: ["low-libido", "female-orgasmic-disorder", "menopause-and-sexual-health", "vaginal-dryness", "medication-induced-sexual-dysfunction", "relationship-wellbeing"],
  },
  // ---------------------------------------------------------------- reduced-sexual-satisfaction
  {
    slug: "reduced-sexual-satisfaction",
    summary:
      "Reduced sexual satisfaction means sex or intimacy feels less fulfilling than you would like. It is common, can affect anyone, and usually has understandable causes such as stress, relationship strain, low desire, pain, health conditions or medicines, many of which can be helped.",
    seoTitle: "Reduced sexual satisfaction: causes and what can help",
    seoDescription: "Why sex and intimacy can feel less satisfying, from stress and relationships to pain, health and medicines, what helps, and when to talk to a professional.",
    facts: `What it is: sex or intimacy feeling less fulfilling than you want
Who it affects: anyone, at any age, single or in a relationship
Common causes: stress, tiredness, relationship strain, low desire, pain, erection or orgasm difficulties, medicines, health conditions
Help: open communication, treating underlying problems, counselling or sex therapy`,
    body: `## Overview

**Reduced sexual satisfaction** means that sex or intimacy feels less enjoyable, pleasurable or emotionally fulfilling than you would like. It is not a diagnosis in itself but a common experience that often signals something worth looking at, such as stress, relationship strain, or a specific sexual difficulty.

The World Health Organization describes sexual health as a state of physical, emotional, mental and social wellbeing in relation to sexuality, including the possibility of pleasurable and safe sexual experiences, free of coercion, discrimination and violence. Satisfaction is therefore a recognised part of sexual health, not a luxury.

Reduced satisfaction can affect men, women and people of all genders, whether single or in a relationship, and at any age.

## Symptoms

People describe:

- sex that feels routine, rushed or disconnected
- less pleasure, or difficulty reaching orgasm
- feeling emotionally distant from a partner during or after sex
- disappointment, frustration or worry after sex
- avoiding sex, or going along with it without wanting it
- a gap between what you want sexually and what happens

The experience differs from person to person. Some people notice a gradual change; others notice a clear shift after an event such as childbirth, illness, a new medicine or relationship conflict.

It is not an emergency. However, sex that is painful, or any sexual activity that involves pressure or force, needs attention (see "When to see a doctor").

## Causes

Satisfaction depends on body, mind and relationship together. Common contributors include:

- **Stress and tiredness**: work, money worries, caring roles and poor sleep.
- **Relationship factors**: conflict, poor communication, loss of closeness, or mismatched desire.
- **Specific sexual difficulties**: [low libido](/sexual-health/sexual-desire-libido/low-libido), [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction), early or delayed ejaculation, [female orgasmic disorder](/sexual-health/womens-health/female-orgasmic-disorder), vaginal dryness or [pain during sex](/sexual-health/sexual-pain-disorders/dyspareunia).
- **Mental health**: depression, anxiety, performance anxiety and body image concerns.
- **Hormone changes**: pregnancy and breastfeeding, menopause, and falling testosterone in some men.
- **Medicines**: including some antidepressants, blood pressure medicines and hormonal contraception.
- **Health conditions**: diabetes, heart disease, arthritis, cancer and chronic pain.
- **Alcohol, smoking and drugs**.
- **Unrealistic expectations**, for example from pornography, about how sex "should" be.

## Risk factors

- ongoing stress, overwork or caring responsibilities
- relationship difficulties
- depression or anxiety
- long-term illness or pain
- life stages such as new parenthood or menopause
- medicines with sexual side effects
- heavy drinking or drug use

## Types and classification

Doctors do not classify reduced satisfaction as a disorder. Instead, they look for which part of sexual experience is affected and whether a recognised condition is present:

- **desire**: low libido or [sexual aversion](/sexual-health/sexual-desire-libido/sexual-aversion)
- **arousal**: erection problems or [female sexual interest/arousal disorder](/sexual-health/womens-health/female-sexual-interest-arousal-disorder)
- **orgasm**: delayed, early or absent orgasm
- **pain**: pain during or after sex
- **relationship and emotional factors**: see [relationships and sexual wellbeing](/sexual-health/intimacy-wellness/relationship-wellbeing)

It can be short-term (linked to a stressful period) or longer-lasting.

## Diagnosis

There is no test for sexual satisfaction. A doctor, counsellor or sex therapist may:

- ask what has changed, when it started and what you would like to be different
- ask about desire, arousal, orgasm and any pain
- review medicines, alcohol and drug use
- ask about mood, stress and the relationship
- examine you or arrange tests if a physical problem is suspected, for example blood tests for diabetes or hormone problems

What else it can be: a specific sexual dysfunction, depression, a medicine side effect, an untreated health condition, or relationship difficulties.

## Conventional medical treatment

Help depends on what is behind it:

- **Treating a specific sexual problem**, such as erectile dysfunction, vaginal dryness, pain or orgasm difficulties.
- **Medicine review**: a doctor may adjust or change a medicine with sexual side effects. Do not stop medicines without advice.
- **Talking therapies**: relationship counselling, sex therapy, cognitive behavioural therapy (CBT) and mindfulness approaches. Counselling can help with communication, tension, intimacy without sex, and talking about desires.
- **Treating mental health conditions** such as depression and anxiety.
- **Managing health conditions and hormone changes**, for example HRT for menopause symptoms where appropriate.

Many people find that satisfaction improves once they understand the cause and feel able to talk about it.

## Lifestyle and prevention

- **Make time**: tiredness and lack of time and privacy are common barriers.
- **Talk openly**: share what feels good, what does not and what you would like to try, outside the bedroom as well as during intimacy.
- **Focus on connection rather than performance**: closeness, touch and pleasure matter more than "getting it right".
- **Look after general health**: sleep, regular activity, limiting alcohol, not smoking and managing stress.
- **Realistic expectations**: pornography is not a guide to real sex.
- **Self-exploration**: masturbation and fantasy are normal and can help people understand what they enjoy.

## Homoeopathy: traditional use and evidence

T> Homoeopathy offers individually chosen remedies based on a person's overall emotional and physical state, and practitioners have used it for loss of sexual enjoyment linked to stress or emotional strain.

S> There is no clinical evidence that homoeopathy improves sexual satisfaction. NCCIH notes that a 2015 Australian government assessment found no reliable evidence that homoeopathy is effective for any health condition.

i> Homoeopathy is not a substitute for medical or psychological assessment, which can identify treatable causes such as pain, low desire, erection problems or medicine side effects.

## Ayurveda: traditional understanding and evidence

T> Ayurveda sees sexual fulfilment as part of overall wellbeing, and its branch *vajikarana* traditionally aims to support sexual function and pleasure through diet, conduct, a supportive setting and herbal preparations.

S> A review in the Indian Journal of Psychiatry notes that experimental studies of vajikarana are scarce and lack scientific rigour. NCCIH reports that some Ayurvedic products contain lead, mercury or arsenic.

!> Ayurvedic preparations are not proven to improve sexual satisfaction and are not a substitute for medical assessment or treatment. Ayurvedic emphasis on routine, rest and a calm setting may support general wellbeing.

## Herbal medicine: traditional use and evidence

T> Many herbs are traditionally sold as aphrodisiacs to enhance sexual pleasure.

S> Reviews of natural products for sexual function describe few well-designed, placebo-controlled trials, mixed results, and high placebo responses.

!> Herbal products are not proven to improve sexual satisfaction and are not a substitute for medical care. "Natural" does not mean safe: some herbs interact with prescribed medicines, and the US FDA warns that many sexual enhancement products contain hidden prescription drugs. Check with a doctor or pharmacist first.

## When to see a doctor

See a GP, family doctor, counsellor or sexual health service if:

- reduced satisfaction is distressing you or straining your relationship
- you have pain during sex, erection problems, vaginal dryness or orgasm difficulties
- you think a medicine is affecting your sex life
- you have low mood or anxiety

!> Sexual activity must always be consensual. If you are being pressured or forced, or are in danger, call 112 in India, 000 in Australia, or your local emergency number. In Australia, 1800RESPECT (1800 737 732) offers support at any time.

[[find-help]]

## Frequently asked questions

### Is it normal for sex to feel less satisfying sometimes?

Yes. Satisfaction naturally varies with stress, health, tiredness and relationships. It is worth looking into if it lasts or bothers you.

### Is reduced satisfaction a medical condition?

Not on its own. It can be a sign of a specific problem such as low desire, pain, erection difficulties or depression, which a doctor can help identify.

### Can stress really affect sex?

Yes. Stress and tiredness are among the most common reasons for reduced desire and enjoyment. Managing stress and making time for each other often helps.

### Can medicines make sex less enjoyable?

Yes, some medicines, including some antidepressants and blood pressure medicines, can affect desire, arousal and orgasm. Your doctor may be able to suggest alternatives.

### How do I talk to my partner about it?

Choose a calm moment outside the bedroom, use "I" statements, and focus on what you would like rather than criticism. A counsellor can help if conversations are difficult.

### Does pornography affect satisfaction?

Pornography is made for entertainment and does not reflect most people's real sex lives. Comparing yourself or a partner with it can create unrealistic expectations.

### Is sex therapy only for couples?

No. Sex therapists and counsellors work with individuals as well as couples, and with people of all genders and orientations.

### Does satisfaction always fall with age?

No. Many older adults keep a satisfying sexual relationship, often by communicating openly and adapting to body changes. Specific problems such as dryness or erection difficulties can often be treated.`,
    references: refs(R.whoSH, R.whoPleasure, R.bhcLibido, R.nhsLibido, R.hdFemale, R.hdMale, R.issm, R.dording, R.nccihHom, R.fda),
    related: ["low-libido", "relationship-wellbeing", "female-orgasmic-disorder", "erectile-dysfunction", "sexual-wellbeing", "performance-anxiety"],
  },
  // ---------------------------------------------------------------- sexual-wellbeing
  {
    slug: "sexual-wellbeing",
    summary:
      "Sexual wellbeing is more than the absence of problems: it includes physical health, emotional comfort, respectful relationships, consent, pleasure and protection from infections. This page explains what affects it, how to look after it, and when a concern is worth discussing with a professional.",
    seoTitle: "Sexual wellbeing: a plain-language guide for everyone",
    seoDescription: "What sexual wellbeing means, what affects it, consent and safer sex, sexual health checks, and when to talk to a doctor or counsellor.",
    facts: `What it means: physical, emotional, mental and social wellbeing in relation to sexuality (WHO)
Includes: consent, respect, safer sex, pleasure, freedom from coercion and violence
Good habits: condoms with new partners, regular sexual health checks, open communication
See a professional: for any lasting change, pain, discharge, sores, or worry about sex`,
    body: `## Overview

**Sexual wellbeing** means feeling healthy, safe, comfortable and respected in relation to your sexuality and sexual relationships. The World Health Organization (WHO) defines sexual health as "a state of physical, emotional, mental and social well-being in relation to sexuality; it is not merely the absence of disease, dysfunction or infirmity". WHO adds that sexual health needs a positive and respectful approach to sexuality and relationships, and the possibility of pleasurable and safe sexual experiences, free of coercion, discrimination and violence.

Sexual wellbeing applies to everyone: men, women, transgender and non-binary people, people of every sexual orientation, people with disabilities or long-term illness, and people who are single, partnered or not sexually active. It involves the whole body, including the heart, blood vessels, nerves and hormones, as well as the mind and relationships.

## Symptoms

Sexual wellbeing is not an illness, so it has no symptoms. Signs that it may be affected include:

- changes in desire, arousal, erections, lubrication, orgasm or ejaculation
- ongoing worry, guilt or shame about sex
- tension, pressure or poor communication with a partner
- genital symptoms such as pain, discharge, itching, sores or lumps
- sexual behaviour, pornography use or substance use during sex that feels out of control
- sex that feels unsafe, pressured or unwanted

Genital symptoms after sex can indicate a sexually transmitted infection (STI), but most STIs cause no symptoms at all, so testing matters even when you feel well.

## Causes

Many things influence sexual wellbeing:

- **Physical health**: heart disease, diabetes, hormone changes, infections, pain, disability and medicines.
- **Mental health**: stress, anxiety, depression and past trauma.
- **Relationships**: communication, trust, respect, conflict and major life changes.
- **Life stages**: puberty, pregnancy and parenthood, menopause and ageing.
- **Information**: myths and unrealistic expectations, including from pornography.
- **Culture and upbringing**: feeling unable to talk about sex, or shame about sexuality.
- **Safety**: coercion, violence or discrimination, which seriously harm sexual wellbeing.

## Risk factors

Sexual wellbeing is more likely to be affected by:

- long-term illness, disability or chronic pain
- depression, anxiety or a history of sexual violence
- relationship conflict or controlling relationships
- condomless sex with new or multiple partners, which raises STI risk
- heavy alcohol or drug use
- lack of access to reliable information or confidential health services

## Types and classification

Sexual wellbeing is not classified like a disease. It is helpful to think of its parts:

- **Physical**: sexual function, reproductive health and freedom from infection
- **Emotional and mental**: confidence, comfort and freedom from shame or fear
- **Relational**: consent, respect, communication and trust
- **Social and rights-based**: freedom from coercion, discrimination and violence, and access to information and care

Problems in any of these areas can affect the others. Specific concerns have their own pages, such as [low libido](/sexual-health/sexual-desire-libido/low-libido), [low sexual confidence](/sexual-health/intimacy-wellness/sexual-confidence) and [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).

## Diagnosis

There is no single test for sexual wellbeing. A health professional may:

- ask about general health, medicines, mood and relationships
- ask about any sexual concerns or symptoms
- offer a sexual health check, which may include urine tests, swabs and blood tests for infections
- check blood pressure, blood sugar and cholesterol, which also matter for sexual function

Sexual health clinics and family doctors are used to these conversations, and your visit is confidential.

## Conventional medical treatment

Support depends on the concern:

- **Specific sexual problems**: medical treatment for problems such as [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction), vaginal dryness or pain during sex.
- **Infections**: prescribed treatment for STIs, and testing for partners.
- **Talking therapies**: counselling, relationship therapy, sex therapy and CBT.
- **Mental health care**: treatment for anxiety, depression or trauma.
- **Prevention**: condoms, vaccination against some infections (such as hepatitis B and human papillomavirus) as advised by your doctor, and contraception.
- **Emergency prevention**: after a possible exposure to HIV, a prescription medicine called PEP (post-exposure prophylaxis) must be started within 72 hours, and sooner is better.

## Lifestyle and prevention

- **Consent every time**: all sexual activity needs the free agreement of everyone involved, and anyone can change their mind at any time.
- **Safer sex**: used correctly and consistently, condoms are among the most effective ways to protect against STIs, including HIV. They protect less well against infections spread by skin contact, such as herpes and syphilis.
- **Regular sexual health checks**, especially with a new partner.
- **Heart-healthy habits**: not smoking, limiting alcohol, regular activity, a healthy weight and good sleep support sexual function.
- **Mental wellbeing**: managing stress and staying connected with others.
- **Open communication** about wants, boundaries, protection and worries.
- **Reliable information** from health services rather than myths or pornography.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is traditionally used with the aim of supporting overall wellbeing, with remedies chosen for a person's individual symptoms.

S> There is no clinical evidence that homoeopathy improves sexual wellbeing. NCCIH summarises that there is little evidence to support homoeopathy for any specific health condition.

!> Homoeopathy cannot treat sexually transmitted infections and is not a substitute for testing, medical treatment, vaccination or condoms.

## Ayurveda: traditional understanding and evidence

T> Ayurveda treats sexual health as part of whole-person wellbeing, emphasising daily routine, diet, rest and emotional balance. Its branch *vajikarana* deals with sexual function and reproduction.

S> A review in the Indian Journal of Psychiatry notes that experimental studies of vajikarana are scarce and lack scientific rigour. NCCIH notes that some Ayurvedic products contain lead, mercury or arsenic.

!> Ayurvedic preparations are not proven to improve sexual function, cannot treat infections, and are not a substitute for medical assessment, testing or treatment.

## Herbal medicine: traditional use and evidence

T> Many herbs are traditionally promoted for vitality and sexual health.

S> Reviews find limited and mixed evidence from small trials, with high placebo responses.

!> Herbal products cannot treat sexually transmitted infections and are not a substitute for medical care. Some interact with prescribed medicines, and the US FDA warns that many sexual enhancement products contain hidden prescription drugs.

## When to see a doctor

See a GP, family doctor or sexual health clinic if you have:

- any lasting change in sexual function or desire
- pain during sex, genital sores, lumps, discharge, itching or burning when passing urine
- condomless sex with a new partner, or a partner with an STI
- ongoing worry, guilt or shame about sex
- sexual behaviour that feels out of control

!> After a possible exposure to HIV, for example condomless sex or a broken condom, seek care urgently: PEP must be started within 72 hours. If you have been sexually assaulted or are in danger, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### What does sexual wellbeing actually mean?

It means feeling physically healthy, emotionally comfortable, safe and respected in relation to sex and relationships. WHO describes it as more than the absence of disease, and includes the possibility of pleasurable and safe experiences free of coercion and violence.

### Does sexual wellbeing matter if I am not sexually active?

Yes. It includes comfort with your body, sexuality and relationships, whether or not you are having sex. Not having sex is a valid choice.

### How often should I have a sexual health check?

It depends on your situation. A check is sensible before a new relationship, after condomless sex, or if you or a partner have symptoms. A doctor or clinic can advise you.

### Can I have an STI without symptoms?

Yes. WHO notes that most common curable STIs cause no symptoms. Testing is the only way to know.

### Do condoms protect against all STIs?

Used correctly and consistently, condoms greatly reduce the risk of many STIs, including HIV. They protect less well against infections spread by skin contact, such as herpes and syphilis.

### What is consent?

Consent is free, clear agreement to sexual activity, given every time. It can be withdrawn at any point, and a person who is very drunk, drugged, asleep, pressured or tricked cannot consent.

### Is pleasure part of sexual health?

Yes. WHO includes the possibility of pleasurable and safe sexual experiences in its description of sexual health, and research it reported found that programmes acknowledging pleasure can improve safer sex practices.

### Who can I talk to about sexual concerns?

A family doctor, sexual health clinic, counsellor or sex therapist. Conversations are confidential, and professionals discuss these topics regularly.`,
    references: refs(R.whoSH, R.whoPleasure, R.whoSTI, R.cdcCondom, R.cdcPep, R.bhcDecision, R.hdAssault, R.nccihHom, R.dalal, R.fda),
    related: ["sexual-wellness-education", "relationship-wellbeing", "sexual-confidence", "sexually-transmitted-infections", "reduced-sexual-satisfaction", "low-libido"],
  },
  // ---------------------------------------------------------------- sexual-wellness-education
  {
    slug: "sexual-wellness-education",
    summary:
      "Respectful, practical information on consent, safer sex, STI testing, contraception, talking with a partner and healthy expectations, so that sexual experiences can be safe, respectful and mutual. Good sexuality education supports informed choices and does not encourage earlier sex.",
    seoTitle: "Sexual wellness education: consent, safer sex and STI testing",
    seoDescription: "Plain-language education on consent, condoms and safer sex, STI testing, contraception, healthy communication and realistic expectations, for everyone.",
    facts: `Consent: freely given, every time, and can be withdrawn at any moment
Condoms: among the most effective ways to protect against STIs, including HIV, when used correctly and consistently
Testing: most STIs cause no symptoms, so testing is the only way to know
After a possible HIV exposure: PEP must be started within 72 hours`,
    body: `## Overview

**Sexual wellness education** (also called sexuality education or sex education) means accurate, age-appropriate information about bodies, relationships, consent, sexual health and rights. It helps people of every gender and orientation make informed, safe and respectful choices. This page is general education, written respectfully and without explicit detail.

The World Health Organization (WHO) describes comprehensive sexuality education as scientifically accurate learning about bodies, relationships, rights, gender equality, consent and safety, puberty, contraception and HIV and STI prevention. WHO reports that the evidence shows it does **not** increase sexual activity or encourage earlier sex; instead it supports informed decision-making, and high-quality programmes are linked with more condom and contraceptive use, less sexual risk-taking and fewer unintended pregnancies.

Many adults learned about sex from friends or online content rather than reliable sources. It is never too late to learn, and it is normal to have questions.

## Symptoms

Education is not a condition and has no symptoms. Signs that more reliable information or support may help include:

- feeling unsure about consent or how to talk about it
- not knowing your STI risk, or never having had a sexual health check
- worry about sexual performance or your body, often driven by comparison with pornography
- difficulty talking with a partner about sex, protection or boundaries
- genital symptoms such as a sore, blister, lump, rash, discharge or burning when passing urine, which need a medical check

## Causes

Gaps in sexual knowledge and confidence usually come from:

- limited or no sexuality education at school or at home
- cultural or family silence around sex
- myths shared by friends or online
- pornography, which is made for entertainment and rarely shows consent, communication or safer sex
- embarrassment about asking health professionals

## Risk factors

Without reliable information, people are more likely to:

- have condomless sex or rely on methods that do not protect against STIs, such as withdrawal
- not get tested, because most STIs cause no symptoms
- misunderstand consent
- buy unsafe "performance" products online
- feel anxious or ashamed about normal variations in bodies and desire

## Types and classification

Sexual wellness education covers several areas:

- **Consent and respect**
- **Safer sex and STI prevention**, including condoms, testing and vaccination
- **Contraception** and pregnancy planning
- **Bodies and sexual function**, including normal variation and changes across life
- **Communication and healthy relationships**
- **Rights and safety**, including freedom from coercion and violence, and how to get help

## Diagnosis

There is nothing to diagnose, but a **sexual health check** is a practical step. Depending on your situation, it may include urine tests, swabs and blood tests for infections such as chlamydia, gonorrhoea, syphilis, HIV and hepatitis. Get a check:

- before a new relationship, or with a new partner
- after condomless sex or a broken condom
- if a partner has an STI or symptoms
- if you notice any genital sore, discharge, itching, burning or pain

Family doctors and sexual health clinics offer confidential testing. See [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).

## Conventional medical treatment

- **STIs need medical treatment**, such as antibiotics or antiviral medicines prescribed by a doctor. Partners may need testing and treatment too.
- **Vaccination**: WHO notes that safe and highly effective vaccines are available against two sexually transmitted viruses, hepatitis B and human papillomavirus (HPV). Ask a doctor whether you are protected.
- **PEP (post-exposure prophylaxis)**: after a possible HIV exposure, such as condomless sex, a broken condom or sexual assault, a prescription medicine called PEP must be started within 72 hours, and sooner is better. It is taken daily for 28 days and is for emergencies only.
- **Contraception and emergency contraception**: a doctor, pharmacist or clinic can advise on options.
- **Counselling or sex therapy** for ongoing worries about sex, performance or relationships.

## Lifestyle and prevention

### Consent comes first

- Every sexual activity needs the free, clear agreement of everyone involved, every time, including within a relationship.
- Anything other than a clear, enthusiastic "yes" should be treated as a "no". If someone hesitates, is silent or seems unsure, stop and check in.
- Consent can be withdrawn at any moment, even after activity has started, and both people must stop.
- A person who is asleep, very drunk, affected by drugs, tricked, forced or pressured cannot consent. Removing or damaging a condom without the other person knowing ("stealthing") means consent was not given.

### Safer sex

- Used correctly and consistently, condoms are among the most effective ways to protect against STIs, including HIV. They protect less well against infections spread by skin contact, such as herpes and syphilis, and do not give absolute protection against pregnancy.
- Talk about STI testing and contraception before sex with a new partner.
- Withdrawal does not protect against STIs.

### Healthy expectations and communication

- Talk with your partner about what you both want, boundaries, protection and any worries.
- It is normal for desire and sexual response to vary. Discussing it calmly reduces pressure.
- Pornography is not a realistic guide to bodies, sex or how partners behave.

## Homoeopathy: traditional use and evidence

T> Some people turn to homoeopathy for sexual health concerns.

S> There is no clinical evidence that homoeopathy prevents or treats sexually transmitted infections or improves sexual function. NCCIH summarises that there is little evidence to support homoeopathy for any specific health condition.

!> Homoeopathy cannot treat or prevent STIs and is not a substitute for condoms, testing, vaccination, PEP or medical treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda includes guidance on sexual conduct, diet and daily routine as part of healthy living, and its branch *vajikarana* deals with sexual function and reproduction.

S> A review in the Indian Journal of Psychiatry notes that experimental studies of vajikarana are scarce and lack scientific rigour. NCCIH notes that some Ayurvedic products contain lead, mercury or arsenic.

!> Ayurvedic preparations cannot treat or prevent STIs and are not a substitute for condoms, testing, vaccination or medical treatment.

## Herbal medicine: traditional use and evidence

T> Many herbal products are marketed for sexual "performance" or vitality.

S> Evidence for these products is limited, and regulators have repeatedly found problems with them. The US FDA reports that many products sold for sexual enhancement contain hidden prescription drugs and pose a serious health risk.

!> Herbal products cannot treat or prevent STIs and are not a substitute for medical care. Avoid "performance" products bought online, which may contain undeclared drugs that interact dangerously with other medicines.

## When to see a doctor

See a doctor or sexual health clinic if you have:

- a genital sore, blister, lump, rash, discharge, itching or pain, or burning when passing urine
- had condomless sex, a broken condom, or a partner with an STI
- questions about contraception or vaccination
- ongoing worries about sex, performance or relationships

!> If you have had condomless sex or a condom broke and there is a risk of HIV, seek care urgently: PEP must be started within 72 hours. If you have been sexually assaulted or are in danger, call 112 in India, 000 in Australia, or your local emergency number. In Australia, 1800RESPECT (1800 737 732) offers support at any time.

[[find-help]]

## Frequently asked questions

### Does sex education encourage people to have sex earlier?

No. WHO reports that the evidence shows comprehensive sexuality education does not increase sexual activity or lead to earlier sex. It supports informed choices and is linked with safer behaviour.

### What counts as consent?

Consent is free, clear and enthusiastic agreement, given every time. It can be withdrawn at any moment, and a person who is very drunk, drugged, asleep, tricked or pressured cannot consent.

### Do I need consent if we are in a relationship?

Yes. Being in a relationship or married does not remove the need for consent. It is needed every time.

### How do I know if I have an STI?

Most STIs cause no symptoms, so testing is the only way to know. Get tested with a new partner, after condomless sex, or if you notice any symptoms.

### Do condoms protect against everything?

No method is perfect, but used correctly and consistently, condoms greatly reduce the risk of many STIs, including HIV, and of pregnancy. They protect less well against infections spread by skin contact.

### What is PEP?

PEP is a prescription medicine taken after a possible exposure to HIV. It must be started within 72 hours, ideally as soon as possible, and is taken daily for 28 days.

### Can natural products treat an STI?

No. STIs need medical treatment, such as antibiotics or antivirals prescribed by a doctor. Natural products cannot treat them, and delays can lead to complications and passing the infection on.

### Is pornography a good way to learn about sex?

No. It is made for entertainment and rarely shows consent, communication or safer sex. It can create unrealistic expectations about bodies and performance.

### Where can I get confidential advice?

Family doctors, sexual health clinics and pharmacists can help. Conversations about sexual health are confidential.`,
    references: refs(R.whoCSE, R.whoSTI, R.cdcCondom, R.cdcPep, R.bhcDecision, R.hdAssault, R.whoPleasure, R.nccihHom, R.dalal, R.fda),
    related: ["sexual-wellbeing", "sexually-transmitted-infections", "hiv", "relationship-wellbeing", "sexual-confidence"],
  },
];
