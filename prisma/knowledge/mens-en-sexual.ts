// Men's Health – English seed content: sexual health (mh-sexual), 10 condition pages.
// Body format: see the comment at the top of src/lib/knowledge.ts.
// Every reference URL below was checked (HTTP 200 after redirects) in December 2026.

import type { SeedArticle, MensHealthCategorySlug } from "./types";

/** General education only: no diagnosis, prescription, remedy promotion or guaranteed results. Awaiting qualified medical review. */

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nhsEd: "Erectile dysfunction (impotence) – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/erection-problems-erectile-dysfunction/",
  hdEd: "Erectile dysfunction – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/erectile-dysfunction",
  hmEd: "Erectile dysfunction – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/erectile-dysfunction",
  niddkEd: "Symptoms and causes of erectile dysfunction – NIDDK, National Institutes of Health (US), accessed 2026. https://www.niddk.nih.gov/health-information/urologic-diseases/erectile-dysfunction/symptoms-causes",
  fdaTainted: "Sexual enhancement and energy product notifications – US Food and Drug Administration, accessed 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  nhsEjac: "Ejaculation problems – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/ejaculation-problems/",
  hdPe: "Premature ejaculation – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/premature-ejaculation",
  hmPe: "Premature ejaculation – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/premature-ejaculation",
  hdDe: "Delayed ejaculation – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/conditions/male-health/delayed-ejaculation",
  hmDe: "Delayed ejaculation – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/delayed-ejaculation",
  nhsLibido: "Low sex drive (loss of libido) – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/loss-of-libido/",
  mlpSexMen: "Sexual problems in men – MedlinePlus, US National Library of Medicine, accessed 2026. https://medlineplus.gov/sexualproblemsinmen.html",
  nhsPriapism: "Priapism (painful erections) – NHS (UK), accessed 2026. https://www.nhs.uk/symptoms/priapism-painful-erections/",
  hmPainEj: "Painful ejaculation – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/painful-ejaculation",
  nhsProstatitis: "Prostatitis – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/prostatitis/",
  nhsPeyronie: "Peyronie's disease – NHS (UK), accessed 2026. https://www.nhs.uk/conditions/peyronies-disease/",
  whoSexual: "Sexual health – World Health Organization, accessed 2026. https://www.who.int/health-topics/sexual-health",
  nhsSexHealth: "Sexual health – NHS (UK), accessed 2026. https://www.nhs.uk/live-well/sexual-health/",
  nhsGad: "Generalised anxiety disorder (GAD) – NHS (UK), accessed 2026. https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder-gad/",
  whoDepression: "Depressive disorder (depression) – World Health Organization, accessed 2026. https://www.who.int/news-room/fact-sheets/detail/depression",
  hdHelplines: "Mental health helplines – healthdirect Australia, accessed 2026. https://www.healthdirect.gov.au/healthcare-and-services/mental-health/mental-health-helplines",
  teleManas: "Tele MANAS – National Tele Mental Health Programme, Ministry of Health and Family Welfare, Government of India, accessed 2026. https://telemanas.mohfw.gov.in/home",
};
const refs = (...lines: string[]) => lines.join("\n");

/** Men's Health – sexual health. General education only; awaiting qualified medical review. */
export const MENS_SEXUAL: SeedArticle<MensHealthCategorySlug>[] = [
  {
    slug: "erectile-dysfunction",
    category: "mh-sexual",
    sort: 1,
    title: "Erectile dysfunction (ED)",
    summary: "Erectile dysfunction means regularly finding it hard to get or keep an erection firm enough for sex. It is common and treatable, and it can be an early warning sign of heart disease or diabetes, so a confidential doctor check matters.",
    seoTitle: "Erectile Dysfunction (ED): Causes, Checks and Care",
    seoDescription: "What erectile dysfunction is, common causes, why it can be an early sign of heart disease or diabetes, and how doctors assess and treat it.",
    facts: `Also called: ED, impotence, erection problems
Common signs: hard to get an erection, hard to keep it, softer erections, less confidence about sex
See a doctor: if it happens often or lasts more than a few weeks
Urgent: an erection lasting 4 hours or more, or chest pain during sex – emergency`,
    body: `Erection trouble now and then is normal, especially when tired, stressed or after alcohol. When it keeps happening, it is called erectile dysfunction (ED). It is common, and doctors help with it every day.

## What is erectile dysfunction?

Erectile dysfunction means regularly finding it hard to get an erection, or to keep it long enough and firm enough for satisfying sex. An erection depends on healthy blood vessels, nerves, hormones and a relaxed state of mind all working together. A problem with any of these can affect erections.

!> ED can be an **early warning sign of heart disease, diabetes or high blood pressure**. The small blood vessels of the penis may show damage before those of the heart, so a doctor check matters even if the erection problem itself does not bother you.

## Common signs and symptoms

People with ED may notice:

- trouble getting an erection, even when aroused
- losing an erection before or during sex
- erections that are softer than before
- worry or avoiding intimacy because of the problem

## Possible causes and contributing factors

ED often has more than one cause:

- **Blood vessel problems** – narrowed arteries, high blood pressure, high cholesterol.
- **Diabetes** – can damage blood vessels and nerves.
- **Hormone problems** – such as low testosterone or thyroid problems.
- **Nerve problems** – after injury, surgery (for example prostate surgery) or conditions like multiple sclerosis.
- **Medicines** – including some medicines for blood pressure, depression and other conditions.
- **Emotional factors** – stress, anxiety, depression and relationship difficulties.

## Lifestyle and health factors

Smoking, heavy drinking, extra weight around the waist, inactivity, poor sleep and recreational drugs all raise the risk. Many of these also harm the heart.

## When to seek medical attention

See a doctor if erection problems happen often or last more than a few weeks. It is a normal, confidential conversation for doctors.

E> **Emergency:** an erection that lasts 4 hours or more, especially if painful (priapism), needs emergency care. Chest pain, severe breathlessness or feeling faint during sex is also an emergency. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask about your health, morning erections, medicines, alcohol, smoking and stress, and check your blood pressure, weight and genitals. Common tests include blood sugar, cholesterol and sometimes a morning testosterone level. Everything you share is confidential.

## Available treatment approaches

Treatment depends on the cause and is decided with your doctor:

- treating underlying problems such as diabetes, high blood pressure or high cholesterol
- reviewing medicines that may be contributing (never change a prescribed medicine yourself)
- talking therapy or sex therapy, alone or with a partner
- **PDE5 inhibitors** such as sildenafil or tadalafil, prescribed by a doctor after checking they are safe for you
- other options a specialist may offer, such as vacuum devices, injections or, rarely, surgery

!> **Never take PDE5 inhibitors with nitrate medicines** (often used for chest pain, such as glyceryl trinitrate sprays or tablets). Together they can cause a dangerous fall in blood pressure. Tell your doctor about every medicine you use.

## Ayurveda – traditional understanding and evidence

T> In Ayurveda, sexual health is linked to overall vitality, digestion and balance. A traditional branch called *vajikarana* is concerned with vitality and reproduction, and the concept of *shukra dhatu* describes reproductive tissue.

[evidence:limited] There is no reliable evidence that Ayurvedic preparations treat erectile dysfunction. Ayurveda's focus on routine, diet, sleep and stress can support general wellbeing alongside medical care, never instead of a medical check.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is used traditionally for many complaints, including sexual concerns.

S> There is no reliable scientific evidence that homoeopathy treats erectile dysfunction. Because ED can signal heart disease or diabetes, do not delay a medical assessment.

## Herbal wellness – research and safety

Several herbs have been studied for sexual function, but trials are small and products vary in quality and content.

!> "Sexual enhancement" and "male performance" products sold online have repeatedly been found by regulators, such as the US FDA, to contain **hidden prescription medicines**. These can be dangerous, especially with nitrates or other heart medicines.

## Lifestyle recommendations

- Stop smoking: see [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Keep alcohol low: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Move most days: [walking for health](/lifestyle-guidance/exercise/walking-for-health) is a good start.
- Eat for your heart: [heart-healthy eating](/lifestyle-guidance/healthy-diet/heart-healthy-eating).
- Manage stress and sleep well.

## Questions people ask

### Is erectile dysfunction just part of getting older?

It becomes more common with age, but it can be assessed and treated at any age.

### Can young men get ED?

Yes. Stress, anxiety and lifestyle are common contributors, but a doctor check is still worthwhile.

### Is it safe to buy ED tablets online without seeing a doctor?

No. They may be fake or contain the wrong ingredients, and a doctor must check they are safe for you. See [private help](/mens-health/private-help).`,
    references: refs(R.nhsEd, R.hdEd, R.hmEd, R.niddkEd, R.fdaTainted),
    related: ["erection-problems", "performance-anxiety", "diabetes-and-sexual-health", "heart-health-for-men"],
  },
  {
    slug: "premature-ejaculation",
    category: "mh-sexual",
    sort: 2,
    title: "Premature ejaculation (PE)",
    summary: "Premature ejaculation means regularly ejaculating sooner than you or your partner would like, with little control, causing distress. It is one of the most common sexual concerns in men, and doctors and therapists can help.",
    seoTitle: "Premature Ejaculation: Causes, Assessment and Help",
    seoDescription: "What premature ejaculation is, why it happens, how a doctor assesses it and the treatment approaches available. Plain-language, confidential guidance.",
    facts: `Also called: PE, early ejaculation, rapid ejaculation
Common signs: ejaculating very soon after sex starts, little sense of control, worry or frustration
See a doctor: if it happens most of the time and causes distress for you or your partner`,
    body: `Almost every man ejaculates sooner than he wanted at some point. When it happens most of the time and causes distress, it is called premature ejaculation (PE). It is one of the most common sexual concerns in men, and effective help is available.

## What is premature ejaculation?

Premature ejaculation means regularly reaching orgasm and ejaculating sooner than you or your partner would like, often with little sense of control. Some men have had it since their first sexual experiences (lifelong PE). Others develop it after years without problems (acquired PE). What matters most is whether it causes distress, not a stopwatch.

## Common signs and symptoms

People with PE may notice:

- ejaculating very soon after sexual activity starts, sometimes before penetration
- feeling unable to delay ejaculation
- frustration, embarrassment or avoiding intimacy
- tension in the relationship

## Possible causes and contributing factors

There is often no single cause. Factors include:

- **Psychological** – anxiety about performance, stress, depression, guilt or early sexual experiences that were rushed.
- **Relationship** – conflict, poor communication or a new partner.
- **Physical** – erectile dysfunction (some men rush to ejaculate before losing an erection), inflammation of the prostate, thyroid problems.
- **Biology** – differences in brain chemicals such as serotonin may play a part in lifelong PE.

## Lifestyle and health factors

Stress, tiredness, alcohol, recreational drugs and long gaps between sexual activity can all make PE more likely. Anxiety tends to feed itself: worrying about ejaculating early can make it happen sooner.

## When to seek medical attention

!> See a doctor if PE happens most of the time, has lasted several months, or is affecting your confidence or relationship. Also see a doctor if PE is new and comes with pain, burning when passing urine or erection problems, as these can point to another condition that needs treatment.

## Diagnosis and standard medical assessment

PE is usually diagnosed by talking. A doctor may ask how long the problem has been present, whether it happens with every partner and during masturbation, about erections, stress, relationships and medicines. A physical examination may be offered. Tests are not always needed, but a doctor may check for infection or hormone problems if something suggests it. The conversation is confidential.

## Available treatment approaches

A doctor will suggest options based on the cause:

- **Behavioural techniques** such as the "stop–start" and "squeeze" methods, often taught by a doctor or sex therapist
- **Pelvic floor exercises**, which some men find helpful
- **Counselling or sex therapy**, alone or with a partner, to ease anxiety and improve communication
- **Medicines prescribed by a doctor after assessment**, such as certain antidepressants (SSRIs) used to delay ejaculation, or numbing creams or sprays
- treating related problems such as erectile dysfunction or prostatitis

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links early ejaculation to imbalance of the doshas, especially *vata*, and to stress and depleted vitality. The traditional branch *vajikarana* deals with vitality and reproductive health.

[evidence:limited] There is no reliable evidence that Ayurvedic preparations treat premature ejaculation. Ayurvedic ideas about routine, rest and calm can support wellbeing, but should not replace a medical or psychological assessment.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for sexual concerns, based on matching remedies to the whole person.

S> There is no reliable scientific evidence that homoeopathy treats premature ejaculation. Do not delay seeing a doctor or therapist, as proven approaches exist.

## Herbal wellness – research and safety

Some plant products have been studied for ejaculation control, but studies are small and of low quality.

!> "Delay sprays", "stamina pills" and "male performance" products sold online have repeatedly been found by regulators to contain hidden prescription medicines or undeclared ingredients. These can be dangerous, especially with heart medicines (nitrates). Please avoid them and speak to a doctor.

## Lifestyle recommendations

- Practise relaxation and slow breathing: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Keep alcohol low: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Talk openly with your partner; reducing pressure often helps.
- Be active and sleep well to lower overall stress.

## Questions people ask

### How quick is "too quick"?

There is no fixed time that applies to everyone. Doctors focus on whether ejaculation happens soon, with little control, and causes distress.

### Will premature ejaculation go away by itself?

Sometimes it improves with experience, a settled relationship or less stress. If it continues, treatment usually helps.

### Can I talk about this privately?

Yes. Doctors discuss PE often, and you can ask for a confidential appointment. See [private help](/mens-health/private-help).`,
    references: refs(R.nhsEjac, R.hdPe, R.hmPe, R.fdaTainted),
    related: ["performance-anxiety", "erectile-dysfunction", "sexual-confidence"],
  },
  {
    slug: "delayed-ejaculation",
    category: "mh-sexual",
    sort: 3,
    title: "Delayed ejaculation",
    summary: "Delayed ejaculation means it takes a very long time, or is not possible, to ejaculate during sex despite enough arousal. Medicines, health conditions and emotional factors can all play a part, and a doctor can help find the cause.",
    seoTitle: "Delayed Ejaculation: Causes, Medicines and Help",
    seoDescription: "What delayed ejaculation is, common causes including some medicines such as antidepressants, how doctors assess it and the support available.",
    facts: `Also called: retarded ejaculation, inhibited ejaculation
Common signs: taking a very long time to ejaculate, being unable to ejaculate, frustration or tiredness during sex
See a doctor: if it keeps happening or causes distress; ask about your medicines – do not change them yourself`,
    body: `Delayed ejaculation is less talked about than premature ejaculation, but it can be just as upsetting. It is a recognised medical problem, and a doctor can help find out what is behind it.

## What is delayed ejaculation?

Delayed ejaculation means it takes a long time to reach orgasm and ejaculate, or it does not happen at all, even with enough sexual stimulation and desire. Some men can ejaculate during masturbation but not with a partner. It may have been present for a long time or may start after a change such as a new medicine.

## Common signs and symptoms

People with delayed ejaculation may notice:

- needing a long time of stimulation to ejaculate
- being unable to ejaculate during sex, or only sometimes
- tiredness, soreness or frustration for one or both partners
- worry about fertility when trying for a baby

## Possible causes and contributing factors

Causes are often mixed:

- **Medicines** – some antidepressants, some strong pain relievers and some medicines for blood pressure or heart disease can delay ejaculation.
- **Health conditions** – diabetes, nerve damage, spinal cord problems, prostate surgery, low testosterone or thyroid problems.
- **Alcohol and drugs** – heavy drinking and some recreational drugs.
- **Psychological and relationship factors** – anxiety, depression, stress, relationship strain, or strong beliefs about sex.
- **Habits** – a very particular style of masturbation can make other kinds of stimulation feel less intense.

!> If you think a medicine may be causing delayed ejaculation, **do not stop or change it on your own**. Talk to the doctor who prescribed it; they may be able to adjust the dose or suggest an alternative.

## Lifestyle and health factors

Alcohol, tiredness, stress and poor general health can all make ejaculation harder. Managing long-term conditions such as diabetes well supports nerve and blood vessel health.

## When to seek medical attention

!> See a doctor if delayed ejaculation keeps happening, is causing distress, is affecting a relationship, or is making it difficult to conceive. See a doctor sooner if it began after starting a new medicine, or comes with pain, numbness, or other new symptoms.

## Diagnosis and standard medical assessment

A doctor may ask when the problem started, whether it happens with masturbation and with a partner, about your medicines, alcohol and drug use, and about your mood and relationships. They may examine you and suggest tests such as blood sugar, hormone levels or a urine test. This is a confidential discussion.

## Available treatment approaches

Treatment depends on the cause and may include:

- a review of your medicines by your doctor, who may change the dose or the medicine if that is safe
- treating an underlying condition such as diabetes or a hormone problem
- **sex therapy or counselling**, alone or with a partner, which is often the main approach
- changing masturbation habits, guided by a therapist
- in some situations, a medicine prescribed by a specialist (evidence for medicines here is limited)

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally views ejaculation as linked to *shukra dhatu* (reproductive tissue) and to the balance of *vata*, with stress and fatigue seen as disturbing that balance.

[evidence:none] There is no reliable evidence that Ayurvedic preparations treat delayed ejaculation. Gentle routines for rest and stress can support general wellbeing alongside medical care.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is used traditionally for many complaints, including sexual concerns.

S> There is no reliable scientific evidence that homoeopathy treats delayed ejaculation. Do not delay a medical review, particularly if a medicine or health condition may be involved.

## Herbal wellness – research and safety

There is very little research on herbs for delayed ejaculation. Some herbal products can interact with prescription medicines, including antidepressants.

!> "Sexual enhancement" products sold online have repeatedly been found by regulators to contain hidden prescription medicines that can be dangerous, especially with heart medicines (nitrates). Tell your doctor about anything you take.

## Lifestyle recommendations

- Limit alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Look after your mood and stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Keep long-term conditions such as diabetes well managed.
- Take the pressure off: focusing on closeness rather than finishing can help.

## Questions people ask

### Can antidepressants really cause this?

Yes. Some antidepressants commonly delay ejaculation or orgasm. Your doctor can discuss options with you. Never stop or reduce an antidepressant suddenly without medical advice.

### Does delayed ejaculation affect fertility?

It can make conception harder. A doctor or fertility specialist can discuss options; see [male infertility](/mens-health/male-infertility).

### Is it all in the mind?

No. Physical causes and medicines are common. Often both body and mind play a part, which is why a full assessment helps.`,
    references: refs(R.hdDe, R.hmDe, R.nhsEjac, R.fdaTainted),
    related: ["orgasm-difficulties", "low-libido", "diabetes-and-sexual-health"],
  },
  {
    slug: "low-libido",
    category: "mh-sexual",
    sort: 4,
    title: "Low libido (low sex drive)",
    summary: "Low libido means less interest in sex than is usual for you. Stress, tiredness, relationship issues, depression, some medicines and hormone or health problems can all play a part. If it worries you, a doctor can help look for the cause.",
    seoTitle: "Low Libido in Men: Causes and When to Get Help",
    seoDescription: "Why sex drive can fall, including stress, depression, medicines, hormones and health conditions, and how a doctor can help find the cause.",
    facts: `Also called: low sex drive, loss of libido, reduced sexual desire
Common signs: less interest in sex, fewer sexual thoughts, avoiding intimacy, feeling flat or tired
See a doctor: if the change worries you, lasts for months, or comes with low mood or tiredness`,
    body: `Sex drive naturally varies between people and over a lifetime. A lower interest in sex is only a problem if it bothers you or your relationship. If it does, it is worth talking to a doctor, because there is often a cause that can be helped.

## What is low libido?

Libido means sexual desire or interest in sex. Low libido means having less interest than is usual for you, for a period of time. It is different from erectile dysfunction, although the two can happen together: difficulty with erections can reduce interest, and low interest can affect erections.

## Common signs and symptoms

People with low libido may notice:

- fewer sexual thoughts or less wish for sex
- less response to things that used to be arousing
- avoiding intimacy or feeling it is a chore
- feeling generally flat, tired or low

## Possible causes and contributing factors

- **Stress and tiredness** – work, money, caring roles or poor sleep.
- **Relationship problems** – conflict, poor communication or loss of closeness.
- **Mental health** – depression and anxiety are common causes.
- **Medicines** – including some antidepressants and some blood pressure medicines.
- **Hormones** – low testosterone or thyroid problems.
- **Long-term conditions** – such as diabetes, heart disease or kidney disease.
- **Alcohol and drugs** – including anabolic steroids.

## Lifestyle and health factors

Heavy drinking, little exercise, carrying extra weight, poor sleep and long working hours can all lower sex drive. Improving these often improves energy and mood as well.

## When to seek medical attention

!> See a doctor if low libido worries you, has lasted for months, came on suddenly, or started after a new medicine. Also see a doctor if you have other symptoms such as tiredness, low mood, loss of body hair or erection problems.

Low mood that does not lift, loss of interest in things you used to enjoy, or feeling hopeless can be signs of depression, which is treatable. See [depression in men](/mens-health/depression-in-men).

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask about your mood, stress, sleep, relationships, medicines, alcohol and drug use, and other symptoms. They may examine you and may suggest blood tests, such as a morning testosterone level, thyroid function, blood sugar or other checks. Everything is confidential.

## Available treatment approaches

Treatment depends on the cause:

- **counselling or relationship therapy**, including sex therapy
- treatment for depression or anxiety, through talking therapy and sometimes medicine
- a medicine review by your doctor if a medicine might be involved (do not change prescribed medicines yourself)
- treatment of a hormone problem, but only after blood tests confirm it and a doctor advises it
- managing long-term conditions and lifestyle factors

!> Do not buy testosterone or "testosterone boosters" online. Testosterone treatment needs blood tests and medical supervision, and it is not right for everyone.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links sexual desire to overall vitality (*ojas*), healthy digestion and *shukra dhatu*, and views stress and exhaustion as reducing it. The traditional branch *vajikarana* deals with vitality and reproduction.

[evidence:limited] There is no reliable evidence that Ayurvedic preparations treat low libido. Ayurvedic emphasis on rest, regular routine and balanced food may support general wellbeing alongside medical care.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for low energy and low desire.

S> There is no reliable scientific evidence that homoeopathy treats low libido. Do not delay a medical review, as causes such as depression or hormone problems need proper assessment.

## Herbal wellness – research and safety

Some herbs have been studied for sexual desire in small trials, with mixed and limited results. Product quality varies.

!> "Libido boosters" and "male performance" products sold online have repeatedly been found by regulators to contain hidden prescription medicines. These can be dangerous, especially with heart medicines (nitrates).

## Lifestyle recommendations

- Protect your sleep: see [bedtime routine and sleep hygiene](/lifestyle-guidance/sleep/bedtime-routine-and-sleep-hygiene).
- Be active: see [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise).
- Manage stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Keep alcohol low and make time for closeness without pressure.

## Questions people ask

### Is it normal for sex drive to change?

Yes. Desire naturally goes up and down with stress, health, age and life events. It only needs attention if it bothers you or your relationship.

### Is low libido always caused by low testosterone?

No. Stress, relationships, depression and medicines are more common causes. A blood test can check testosterone if a doctor thinks it is needed.

### Can depression lower sex drive?

Yes, and so can some medicines used for it. Treating depression often helps, and your doctor can discuss side effects with you.`,
    references: refs(R.nhsLibido, R.mlpSexMen, R.whoDepression, R.teleManas, R.hdHelplines),
    related: ["low-testosterone", "depression-in-men", "erectile-dysfunction", "sexual-wellbeing"],
  },
  {
    slug: "performance-anxiety",
    category: "mh-sexual",
    sort: 5,
    title: "Sexual performance anxiety",
    summary: "Sexual performance anxiety is worry about how you will perform during sex. It can make erections or ejaculation harder to control and can become a cycle. It is common, and talking therapy and practical steps help.",
    seoTitle: "Sexual Performance Anxiety: Causes and Support",
    seoDescription: "Why worry about sex can affect erections and ejaculation, how the anxiety cycle works, and the help available from doctors and therapists.",
    facts: `Also called: sexual anxiety, performance worry
Common signs: worry before sex, losing an erection when anxious, early ejaculation, avoiding intimacy
See a doctor: if worry about sex keeps affecting you, or you also feel low, anxious or hopeless`,
    body: `Feeling nervous about sex is very common, especially with a new partner, after a difficult experience, or at times of stress. For some men the worry becomes a pattern that gets in the way. This is called sexual performance anxiety, and it can be helped.

## What is sexual performance anxiety?

Sexual performance anxiety is worry or fear about sexual performance: for example, about getting or keeping an erection, ejaculating too soon, satisfying a partner, or how your body looks. Anxiety triggers the body's stress response, which can make erections harder to get and ejaculation harder to control. That then increases the worry next time, creating a cycle.

## Common signs and symptoms

People with performance anxiety may notice:

- worrying thoughts before or during sex
- losing an erection when anxious, even though erections are fine at other times (for example, on waking)
- ejaculating sooner than wanted
- a racing heart, sweating or feeling tense
- avoiding sex or intimacy

## Possible causes and contributing factors

- a previous experience that felt embarrassing
- pressure to "perform", often from comparisons with pornography or friends
- worries about body image or penis size
- relationship stress or a new relationship
- general anxiety, stress or depression
- an underlying physical problem such as erectile dysfunction, which then causes worry

## Lifestyle and health factors

Stress, poor sleep, alcohol and recreational drugs can all make anxiety and erection problems worse. Some people use alcohol to relax before sex, but it can make erections harder.

## When to seek medical attention

!> See a doctor if worry about sex keeps affecting you or your relationship. A doctor can also check for physical causes, because erection problems are sometimes an early sign of other health conditions.

Anxiety and depression often occur together. If you feel low most days, have lost interest in things, or feel hopeless, please talk to a doctor; see [stress and anxiety in men](/mens-health/stress-and-anxiety-in-men) and [depression in men](/mens-health/depression-in-men).

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor will usually talk with you about what happens, when it started, whether erections are normal at other times, your mood, stress, relationships, alcohol and medicines. They may examine you and suggest simple tests such as blood sugar or cholesterol to rule out physical causes. The conversation is confidential.

## Available treatment approaches

- **Psychological therapy** such as cognitive behavioural therapy (CBT), which helps change anxious thoughts
- **Sex therapy**, alone or with a partner, often using step-by-step exercises that remove pressure
- treatment for general anxiety or depression if present
- treatment of any physical cause found; in some cases a doctor may prescribe a medicine after checking it is safe for you

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links anxiety and restlessness to an excess of *vata*, and encourages calming routines, regular meals, rest and practices such as breathing exercises.

[evidence:limited] There is no reliable evidence that Ayurvedic preparations treat sexual performance anxiety. Calming daily routines and breathing practices may support relaxation alongside proper care.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for anxiety and nervousness.

S> There is no reliable scientific evidence that homoeopathy treats performance anxiety or anxiety disorders. Do not delay talking therapy or a medical check.

## Herbal wellness – research and safety

Some herbs have been studied for stress and anxiety, but results are limited and products vary. Some interact with prescription medicines.

!> "Male performance" and "confidence" products sold online have repeatedly been found by regulators to contain hidden prescription medicines. They can be dangerous, especially with heart medicines (nitrates).

## Lifestyle recommendations

- Practise relaxation: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress) and [understanding anxiety](/lifestyle-guidance/mental-wellness/understanding-anxiety).
- Limit alcohol before sex.
- Shift focus from performance to touch, closeness and pleasure.
- Talk honestly with your partner – it often relieves pressure.

## Questions people ask

### If I get erections in the morning, is the problem just anxiety?

Morning erections suggest the blood flow and nerves are working, so anxiety may be playing a big part. A doctor can still check for physical causes.

### Will it go away on its own?

It often improves with time, reassurance and a supportive partner. If it persists, therapy is effective for many people.

### Who can help?

A GP or family doctor is a good first step. They can refer you to a counsellor, psychologist or sex therapist. See [private help](/mens-health/private-help).`,
    references: refs(R.nhsEd, R.nhsGad, R.whoDepression, R.teleManas, R.hdHelplines),
    related: ["erectile-dysfunction", "sexual-confidence", "stress-and-anxiety-in-men", "premature-ejaculation"],
  },
  {
    slug: "erection-problems",
    category: "mh-sexual",
    sort: 6,
    title: "Erection problems (difficulty keeping an erection)",
    summary: "Trouble keeping an erection, softer erections or erections that fade during sex are common. Occasional problems are normal; when they keep happening, doctors call it erectile dysfunction. Here is how the two relate and when to get help.",
    seoTitle: "Erection Problems: Losing or Keeping an Erection",
    seoDescription: "Why erections can fade or feel softer, how this relates to erectile dysfunction (ED), urgent warning signs and when to see a doctor.",
    facts: `Also called: losing an erection, weak erections, soft erections
Common signs: erection fades during sex, softer erections, erections that come and go
See a doctor: if it keeps happening for a few weeks or more
Urgent: an erection lasting 4 hours or more – emergency`,
    body: `Almost every man sometimes loses an erection or finds it softer than usual. This page explains everyday erection problems, especially difficulty keeping an erection, and how they relate to erectile dysfunction (ED).

## What are erection problems?

"Erection problems" is an everyday term for difficulties such as losing an erection during sex, erections that are not firm enough, or erections that come and go. When these problems happen regularly, doctors call it **erectile dysfunction**. Read the full guide: [erectile dysfunction (ED)](/mens-health/erectile-dysfunction).

An occasional problem, for example when tired, stressed or after alcohol, is normal and usually not a cause for concern.

## Common signs and symptoms

People with erection problems may notice:

- getting an erection but losing it before or during sex
- erections that are softer than before
- needing more stimulation to get or keep an erection
- erections that are fine with masturbation or on waking but not with a partner

## Possible causes and contributing factors

Keeping an erection needs blood to flow into the penis and stay there. This can be affected by:

- **tiredness, stress and anxiety**, including worry about performance
- **alcohol and recreational drugs**
- **blood vessel problems** linked to smoking, high blood pressure, high cholesterol or diabetes
- **some medicines**, such as some blood pressure medicines and antidepressants
- **hormone or nerve problems**
- relationship difficulties or distraction

## Lifestyle and health factors

Smoking, heavy drinking, little exercise, extra weight around the waist and poor sleep all make erection problems more likely. These are the same factors that raise the risk of heart disease, which is why persistent problems should be checked.

## When to seek medical attention

See a doctor if erection problems keep happening for more than a few weeks, if they are new and you have heart risk factors (smoking, diabetes, high blood pressure), or if they cause distress. Erection problems can be an early warning sign of heart disease or diabetes.

E> **Emergency:** an erection that lasts 4 hours or more, especially if painful (priapism), needs emergency treatment to prevent permanent damage. A sudden severe injury to the penis with pain and swelling is also an emergency. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask when the problem happens, whether you have morning erections, about your health, medicines, alcohol, smoking and stress. They may check blood pressure and examine you, and suggest blood tests such as blood sugar, cholesterol and sometimes testosterone. This is confidential.

## Available treatment approaches

Treatment depends on the cause:

- lifestyle changes and treatment of heart, blood sugar or hormone problems
- counselling or sex therapy, especially when anxiety is involved
- a medicine review by your doctor (do not change prescribed medicines yourself)
- PDE5 inhibitors such as sildenafil or tadalafil, prescribed by a doctor after checking they are safe for you – these must never be taken with nitrate medicines for chest pain

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links erectile strength to overall vitality and *shukra dhatu*, with stress, poor digestion and exhaustion seen as weakening it.

[evidence:limited] There is no reliable evidence that Ayurvedic preparations treat erection problems. Supportive routines for sleep, diet and stress may help general wellbeing alongside a medical check.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for sexual concerns.

S> There is no reliable scientific evidence that homoeopathy treats erection problems. Because they can signal heart disease or diabetes, do not delay seeing a doctor.

## Herbal wellness – research and safety

Herbal products for erections have been studied only in small trials with mixed results, and product quality varies.

!> "Sexual enhancement" products sold online have repeatedly been found by regulators to contain hidden prescription medicines similar to ED tablets. They can cause dangerous drops in blood pressure, especially with nitrates.

## Lifestyle recommendations

- Stop smoking: see [quitting tobacco](/lifestyle-guidance/special-topics/quitting-tobacco).
- Drink less alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Stay active and keep a healthy waist: see [waist circumference](/lifestyle-guidance/weight-management/waist-circumference).
- Reduce pressure around sex and get enough sleep.

## Questions people ask

### Is losing an erection once in a while normal?

Yes. Stress, tiredness, alcohol and distraction can all cause it. It only needs a check if it keeps happening.

### What is the difference between this and erectile dysfunction?

Erectile dysfunction is the medical name for erection problems that happen regularly. See [erectile dysfunction](/mens-health/erectile-dysfunction).

### Can condoms cause me to lose my erection?

Some men find this happens, often due to distraction or a poor fit. Trying different sizes and practising can help; keep using condoms for protection.`,
    references: refs(R.nhsEd, R.hdEd, R.niddkEd, R.nhsPriapism),
    related: ["erectile-dysfunction", "performance-anxiety", "heart-health-for-men"],
  },
  {
    slug: "sexual-pain",
    category: "mh-sexual",
    sort: 7,
    title: "Pain during sex or ejaculation in men",
    summary: "Pain during erection, sex or ejaculation is not something to put up with. Infections, prostate inflammation, skin problems and a curved penis are among the causes. Many need medical testing and treatment, so see a doctor.",
    seoTitle: "Pain During Sex or Ejaculation in Men: Causes and Care",
    seoDescription: "Common reasons men feel pain during sex, erection or ejaculation, urgent warning signs, and why infections need testing and medical treatment.",
    facts: `Also called: painful ejaculation, painful sex, dyspareunia in men
Common signs: pain on ejaculation, sore or painful erections, pain in the penis, testicles or pelvis
See a doctor: soon – especially with discharge, burning, fever or a bent erection
Urgent: sudden severe testicular pain, an erection lasting 4 hours or more, or a genital injury – emergency`,
    body: `Sex should not hurt. Pain in the penis, testicles, pelvis or lower back during erection, sex or ejaculation is a sign that something needs checking. Most causes can be treated, and talking about it with a doctor is a normal, confidential step.

## What is sexual pain in men?

Sexual pain in men means discomfort or pain linked to sexual activity. It may happen during an erection, during sex or masturbation, at the moment of ejaculation, or afterwards. It can be felt in the penis, the testicles, the area between the scrotum and anus (perineum), the lower tummy or the lower back.

## Common signs and symptoms

People with sexual pain may notice:

- burning or aching during or after ejaculation
- painful erections, sometimes with a bend or lump in the penis
- soreness, cracks or redness of the skin of the penis or foreskin
- pain in the testicles, perineum or pelvis
- other symptoms such as discharge, burning when passing urine, fever or blood in semen

## Possible causes and contributing factors

- **Infections** – sexually transmitted infections, urinary infections or infection of the prostate or epididymis.
- **Prostatitis** – inflammation of the prostate, which can cause pelvic pain and painful ejaculation.
- **Skin and foreskin problems** – balanitis, a tight foreskin or skin irritation.
- **Peyronie's disease** – scar tissue in the penis that can cause a curved, painful erection.
- **Pelvic muscle tension**, stress and anxiety.
- less often, previous surgery, nerve problems or other conditions.

## Lifestyle and health factors

Unprotected sex increases the risk of infections. Friction, harsh soaps and poor hygiene can irritate the skin. Long-term stress can increase pelvic muscle tension and pain.

## When to seek medical attention

See a doctor soon if sex or ejaculation is painful, especially with discharge, burning when passing urine, fever, sores, or a new bend or lump in the penis. Infections need testing and medical treatment, often antibiotics or antivirals prescribed by a doctor; natural approaches cannot treat them, and sexual partners may need testing too. Free or low-cost confidential sexual health clinics are available in many countries, including government STI clinics in India.

E> **Get emergency help** for sudden severe pain or swelling in a testicle (possible testicular torsion – surgery within hours can save the testicle), an erection lasting 4 hours or more, a severe injury to the penis or genitals, or being unable to pass urine. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask where and when the pain happens, about sexual partners, urinary symptoms and general health. They may examine the penis, testicles and sometimes the prostate. Tests may include a urine test, swabs or blood tests for infections, and sometimes an ultrasound. The appointment is confidential.

## Available treatment approaches

Treatment depends on the cause:

- antibiotics or other prescribed medicines for infections, with partner testing where needed
- treatment for prostatitis, which may take several weeks
- care for skin or foreskin problems
- specialist assessment for Peyronie's disease
- pelvic floor physiotherapy, pain management or counselling for long-lasting pelvic pain

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally describes pain and burning as linked to imbalances such as excess *pitta* (heat) or *vata*, and emphasises hygiene, diet and rest.

[evidence:none] There is no reliable evidence that Ayurvedic preparations treat the causes of sexual pain. Infections in particular need medical testing and treatment.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for pain and urinary complaints.

S> There is no reliable scientific evidence that homoeopathy treats infections, prostatitis or Peyronie's disease. Do not delay medical care, as untreated infections can spread or affect fertility.

## Herbal wellness – research and safety

Some plant extracts have been studied for prostate symptoms, with limited and mixed results. They cannot treat infections.

!> Herbal or "natural" products bought online can contain undeclared ingredients. Tell your doctor about anything you take, especially if you also take heart medicines.

## Lifestyle recommendations

- Use condoms and have regular sexual health checks.
- Wash the genitals gently with water; avoid harsh soaps.
- Use lubricant if friction is a problem.
- Manage stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).

## Questions people ask

### Is painful ejaculation serious?

It is often caused by something treatable, such as an infection or prostatitis, but it should always be checked by a doctor.

### Should my partner be tested?

If an infection is found, your partner may also need testing and treatment to avoid passing it back and forth. See [sexually transmitted infections](/mens-health/sexually-transmitted-infections).

### Why does my erection bend and hurt?

A new bend with pain can be caused by Peyronie's disease. See [Peyronie's disease](/mens-health/peyronies-disease) and talk to a doctor.`,
    references: refs(R.hmPainEj, R.nhsProstatitis, R.nhsPeyronie, R.mlpSexMen),
    related: ["prostatitis", "peyronies-disease", "sexually-transmitted-infections", "balanitis"],
  },
  {
    slug: "sexual-wellbeing",
    category: "mh-sexual",
    sort: 8,
    title: "Sexual wellbeing for men",
    summary: "Sexual wellbeing is more than the absence of problems: it includes physical health, emotional comfort, respectful relationships, consent and safer sex. This page explains what affects it and when concerns are worth discussing with a doctor.",
    seoTitle: "Sexual Wellbeing for Men: A Plain-Language Guide",
    seoDescription: "What sexual wellbeing means, what affects it, common concerns, safer sex and consent, and when to talk to a doctor or counsellor.",
    facts: `Common signs: changes in desire, erections or ejaculation, worry about sex, relationship strain, genital symptoms
See a doctor: for any lasting change, pain, discharge, sores, or worry about sex
Good habits: safer sex, regular sexual health checks, open communication, consent`,
    body: `Sexual health is part of overall health. The World Health Organization describes sexual health as a state of physical, emotional, mental and social wellbeing in relation to sexuality, not merely the absence of disease. This page looks at what helps men keep that wellbeing and when concerns are worth raising.

## What is sexual wellbeing?

Sexual wellbeing means feeling healthy, safe and comfortable with your sexuality and sexual relationships. It includes:

- a healthy body, including the heart, blood vessels, nerves and hormones
- feeling comfortable and confident rather than anxious or ashamed
- respectful relationships, based on consent and honest communication
- protection from infections and unplanned pregnancy

## Common signs and symptoms

Signs that sexual wellbeing may be affected include:

- changes in desire, erections or ejaculation
- ongoing worry, guilt or shame about sex
- tension or poor communication with a partner
- genital symptoms such as pain, discharge, itching or sores
- using sex, pornography or substances in a way that feels out of control

## Possible causes and contributing factors

Many things affect sexual wellbeing:

- **physical health** – heart disease, diabetes, hormone changes, infections, medicines
- **mental health** – stress, anxiety and depression
- **relationships** – conflict, distance or major life changes
- **information** – myths and unrealistic expectations, sometimes from pornography
- **culture and upbringing** – feeling unable to talk about sex

## Lifestyle and health factors

The habits that protect the heart also protect sexual health: not smoking, keeping alcohol low, regular activity, a healthy weight and good sleep. Managing stress and staying connected with others support emotional wellbeing.

## When to seek medical attention

!> See a doctor for any lasting change in sexual function, pain, discharge, sores or lumps, or if worry about sex affects your life. Doctors discuss sexual concerns often, and your visit is confidential. If you have had unprotected sex or think you may have an infection, get tested even if you feel well.

## Diagnosis and standard medical assessment

There is no single test for sexual wellbeing. A doctor may ask about general health, medicines, relationships and any symptoms. A sexual health check may include urine tests, swabs or blood tests for infections. Routine checks of blood pressure, blood sugar and cholesterol also matter for sexual health.

## Available treatment approaches

Help depends on the concern:

- medical treatment for specific problems such as [erectile dysfunction](/mens-health/erectile-dysfunction) or infections
- counselling, relationship therapy or sex therapy
- treatment for anxiety or depression
- vaccination and testing to prevent and detect infections, as advised by your doctor

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally sees sexual health as part of overall balance and vitality, supported by daily routine (*dinacharya*), good digestion, rest and moderation. *Vajikarana* is the traditional branch concerned with vitality and reproduction.

[evidence:traditional] These ideas come from traditional practice rather than clinical trials. Routines for sleep, diet and calm may support general wellbeing, but are not a substitute for medical checks.

## Homoeopathy – traditional use and evidence limitations

Some people use homoeopathy as part of a general wellness approach.

S> There is no reliable scientific evidence that homoeopathy treats sexual problems. Use it, if at all, alongside – not instead of – medical care.

## Herbal wellness – research and safety

Many herbs are marketed for sexual health, but research is generally small and limited.

!> "Sexual enhancement" and "male performance" products sold online have repeatedly been found by regulators to contain hidden prescription medicines. They can be dangerous, especially with heart medicines (nitrates).

## Lifestyle recommendations

- Use condoms and get regular sexual health checks.
- Talk openly and respectfully with partners; consent must be clear and ongoing.
- Look after your heart: see [men's health and lifestyle](/lifestyle-guidance/age-based-guidance/mens-health-and-lifestyle).
- Manage stress and sleep well: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Learn more in [sexual wellness education](/mens-health/sexual-wellness-education).

## Questions people ask

### Is it normal to have questions about sex?

Yes. Many men have questions and few feel able to ask. A doctor, nurse or counsellor can answer them without judgement.

### How often should I have a sexual health check?

It depends on your situation, such as new or multiple partners. A doctor or sexual health clinic can advise you.

### Does pornography affect sexual wellbeing?

For some people it can shape unrealistic expectations or cause worry. If it feels out of control or affects your relationship, talking to a counsellor can help.`,
    references: refs(R.whoSexual, R.nhsSexHealth, R.mlpSexMen, R.fdaTainted),
    related: ["sexual-confidence", "sexual-wellness-education", "relationship-wellbeing", "low-libido"],
  },
  {
    slug: "orgasm-difficulties",
    category: "mh-sexual",
    sort: 9,
    title: "Orgasm difficulties in men",
    summary: "Some men find orgasm hard to reach, less intense than before, or notice little or no semen (a 'dry' orgasm). Medicines such as some antidepressants, health conditions, surgery and stress can play a part. A doctor can help find the cause.",
    seoTitle: "Orgasm Difficulties in Men: Causes and Support",
    seoDescription: "Why orgasm can become difficult, weaker or 'dry' in men, including medicines and health conditions, and how a doctor can help.",
    facts: `Also called: anorgasmia, reduced orgasm, dry orgasm
Common signs: hard to reach orgasm, weaker orgasm, little or no semen, less pleasure
See a doctor: if it keeps happening or worries you; ask about your medicines – do not change them yourself`,
    body: `Orgasm and ejaculation usually happen together, but they are not the same thing. Some men find orgasm hard to reach, feel it less strongly than before, or have an orgasm with little or no semen. These changes are more common than many people realise, and a doctor can help find out why.

## What are orgasm difficulties?

Orgasm difficulties in men include:

- **difficulty reaching orgasm**, or not reaching it at all, despite enough arousal (sometimes called anorgasmia)
- **reduced intensity or pleasure** from orgasm
- **"dry" orgasm** – orgasm with little or no semen, which may happen when semen goes backwards into the bladder (retrograde ejaculation) or after some operations

Closely related is [delayed ejaculation](/mens-health/delayed-ejaculation).

## Common signs and symptoms

People with orgasm difficulties may notice:

- needing much longer stimulation to reach orgasm
- not reaching orgasm with a partner, or at all
- orgasms that feel weaker or less satisfying
- little or no semen, or cloudy urine after sex (which can be a sign of retrograde ejaculation)
- frustration or loss of interest in sex

## Possible causes and contributing factors

- **Medicines** – some antidepressants (especially SSRIs) commonly make orgasm harder to reach; some medicines for blood pressure, prostate problems or pain can also affect orgasm or ejaculation.
- **Health conditions** – diabetes, nerve damage, spinal problems, multiple sclerosis, low testosterone.
- **Surgery** – such as prostate or bladder surgery.
- **Ageing** – orgasm can naturally change over time.
- **Psychological factors** – anxiety, depression, stress, relationship issues or past difficult experiences.
- **Alcohol and recreational drugs**.

!> If you think a medicine may be affecting orgasm, **do not stop or change it on your own**. Discuss it with the doctor who prescribed it. They can weigh up the options, which may include adjusting the dose or trying an alternative.

## Lifestyle and health factors

Heavy drinking, tiredness, stress and poorly controlled diabetes can all make orgasm harder. Feeling rushed or under pressure during sex can also get in the way.

## When to seek medical attention

!> See a doctor if orgasm difficulties keep happening, worry you, affect your relationship, or began after a new medicine or surgery. Also see a doctor if you notice little or no semen and you are trying for a baby, or if there is pain or blood in semen.

## Diagnosis and standard medical assessment

A doctor may ask when the change began, whether it happens during masturbation as well as with a partner, about your medicines, alcohol and drug use, surgery, mood and relationships. They may examine you and suggest tests such as blood sugar, hormone levels, or a urine test after orgasm to check for retrograde ejaculation. This is confidential.

## Available treatment approaches

Treatment depends on the cause:

- a review of medicines by your doctor, who may change the dose or medicine if it is safe
- treating an underlying condition
- **sex therapy or counselling**, alone or with a partner
- for retrograde ejaculation affecting fertility, specialist fertility options
- in some cases, a medicine prescribed by a specialist after assessment

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links orgasm and ejaculation to *shukra dhatu* and to the balance of *vata*, viewing stress, fatigue and poor digestion as disturbing them.

[evidence:none] There is no reliable evidence that Ayurvedic preparations treat orgasm difficulties. Calming routines may support general wellbeing alongside medical care.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for sexual concerns.

S> There is no reliable scientific evidence that homoeopathy treats orgasm difficulties. Do not delay a medical review, especially if a medicine or health condition may be involved.

## Herbal wellness – research and safety

There is very little good research on herbs for orgasm problems. Some herbal products interact with antidepressants and other prescription medicines.

!> "Sexual enhancement" products sold online have repeatedly been found by regulators to contain hidden prescription medicines that can be dangerous, especially with heart medicines (nitrates).

## Lifestyle recommendations

- Limit alcohol: see [alcohol and health](/lifestyle-guidance/special-topics/alcohol-and-health).
- Manage stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Allow time and focus on pleasure rather than a goal.
- Keep long-term conditions well managed.

## Questions people ask

### Can I have an orgasm without ejaculating?

Yes. Orgasm and ejaculation are separate processes. A "dry" orgasm is not usually harmful, but it should be checked, especially if you want children.

### My antidepressant seems to be the cause. What should I do?

Talk to your doctor. Do not stop or reduce it yourself, because that can cause withdrawal symptoms or a return of depression.

### Is it normal for orgasm to feel different with age?

Some change is normal with age, but a sudden or troubling change is worth discussing with a doctor.`,
    references: refs(R.nhsEjac, R.hdDe, R.hmDe, R.mlpSexMen),
    related: ["delayed-ejaculation", "low-libido", "diabetes-and-sexual-health"],
  },
  {
    slug: "sexual-confidence",
    category: "mh-sexual",
    sort: 10,
    title: "Low sexual confidence",
    summary: "Many men worry about their bodies, penis size, experience or performance. Low sexual confidence can affect relationships and mood, but it is common and can improve with accurate information, open communication and support.",
    seoTitle: "Low Sexual Confidence in Men: Causes and Support",
    seoDescription: "Why men can lose sexual confidence, common worries such as body image and penis size, links with anxiety and depression, and where to get help.",
    facts: `Also called: sexual self-esteem, sexual insecurity
Common signs: worry about body or penis size, comparing yourself, avoiding intimacy, fear of judgement
See a doctor: if worry affects your life or relationship, or you also feel low or hopeless`,
    body: `Many men privately worry about their bodies, penis size, sexual experience or whether they can satisfy a partner. These worries are very common and are often based on myths. Low sexual confidence can improve with accurate information and support.

## What is low sexual confidence?

Low sexual confidence means feeling unsure, anxious or inadequate about yourself as a sexual person. It is not a medical diagnosis on its own, but it can lead to or come with performance anxiety, erection problems, avoiding relationships or low mood.

## Common signs and symptoms

People with low sexual confidence may notice:

- worry about body shape, weight or penis size
- comparing themselves with others or with pornography
- fear of being judged or rejected
- avoiding dating, intimacy or undressing in front of a partner
- feeling low or anxious about sex

## Possible causes and contributing factors

- **myths and unrealistic expectations**, often from pornography or advertising
- **body image worries**, including about penis size (most men's concerns fall within the normal range)
- **past experiences**, such as teasing, a difficult sexual experience or relationship breakdown
- **sexual problems** such as [erectile dysfunction](/mens-health/erectile-dysfunction) or [premature ejaculation](/mens-health/premature-ejaculation)
- **anxiety and depression**
- **cultural or family beliefs** that make sex hard to talk about

## Lifestyle and health factors

Poor sleep, little activity, heavy drinking and stress can lower mood and confidence. Regular exercise, good sleep and time with supportive people help how you feel about yourself.

## When to seek medical attention

!> See a doctor or counsellor if worry about sex affects your daily life or relationships, if you avoid intimacy altogether, or if you are preoccupied with a part of your body. Ongoing preoccupation with appearance can be a sign of a condition called body dysmorphic disorder, which is treatable.

Low confidence can come with anxiety and depression. If you feel low most days, have lost interest in things, or feel hopeless, please talk to a doctor; see [depression in men](/mens-health/depression-in-men).

If you are thinking about suicide or self-harm, call your local emergency number or a crisis line now (India: Tele-MANAS 14416; Australia: Lifeline 13 11 14).

[[find-help]]

## Diagnosis and standard medical assessment

A doctor may ask about your worries, mood, relationships, sexual function and general health. If you are worried about your body, they can examine you and give accurate information. They may suggest checks for physical problems if something suggests one. The conversation is confidential and without judgement.

## Available treatment approaches

- **counselling or psychological therapy**, such as cognitive behavioural therapy (CBT)
- **sex therapy**, alone or with a partner
- treatment for anxiety, depression or body image problems
- treatment of any sexual problem found

!> Avoid penis-enlargement products, pumps or pills sold online. They are not proven and some can cause injury.

## Ayurveda – traditional understanding and evidence

T> Ayurveda traditionally links confidence and calm to a balanced mind (*sattva*) and overall vitality, supported by routine, rest and meditation-like practices.

[evidence:traditional] These ideas come from traditional practice. Daily routines, breathing exercises and rest may support wellbeing, but they are not a treatment for anxiety, depression or sexual problems.

## Homoeopathy – traditional use and evidence limitations

Homoeopathy is sometimes used for nervousness and low confidence.

S> There is no reliable scientific evidence that homoeopathy treats low confidence, anxiety or depression. Do not delay talking therapy or medical help.

## Herbal wellness – research and safety

Some herbs have been studied for stress, with limited results. None has been shown to build sexual confidence.

!> "Male performance" and "confidence" products sold online have repeatedly been found by regulators to contain hidden prescription medicines. They can be dangerous, especially with heart medicines (nitrates).

## Lifestyle recommendations

- Get reliable information: see [sexual wellness education](/mens-health/sexual-wellness-education).
- Be active for your mood: see [starting to exercise](/lifestyle-guidance/exercise/starting-to-exercise).
- Manage stress: see [managing everyday stress](/lifestyle-guidance/mental-wellness/managing-everyday-stress).
- Talk openly with a partner, and limit comparisons with pornography.

## Questions people ask

### Is my penis size normal?

Most men who worry about size are in the normal range. A doctor can reassure you privately.

### Will confidence come back?

Yes, for most people. Accurate information, a supportive partner and therapy where needed all help.

### Who can I talk to?

A GP or family doctor, a counsellor or a sex therapist. See [private help](/mens-health/private-help).`,
    references: refs(R.whoSexual, R.nhsGad, R.whoDepression, R.teleManas, R.hdHelplines),
    related: ["performance-anxiety", "sexual-wellbeing", "depression-in-men", "relationship-wellbeing"],
  },
];
