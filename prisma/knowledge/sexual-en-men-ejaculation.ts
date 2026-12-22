import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Pages: premature-ejaculation, delayed-ejaculation, retrograde-ejaculation, anejaculation, sexual-pain,
// reduced-semen-volume, blood-in-semen, orgasm-difficulties. All enter the review queue (In review).

const R = {
  nhsEjac: "Ejaculation problems – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/ejaculation-problems/",
  hdPe: "Premature ejaculation – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/male-health/premature-ejaculation",
  hdDe: "Delayed ejaculation – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/male-health/delayed-ejaculation",
  hmPe: "Premature ejaculation – Healthy Male (Andrology Australia), page accessed 2026. https://healthymale.org.au/mens-health/premature-ejaculation",
  hmDe: "Delayed ejaculation – Healthy Male (Andrology Australia), page accessed 2026. https://healthymale.org.au/mens-health/delayed-ejaculation",
  hmRe: "Retrograde ejaculation – Healthy Male (Andrology Australia), page accessed 2026. https://healthymale.org.au/mens-health/retrograde-ejaculation",
  hmBlood: "Blood in semen – Healthy Male (Andrology Australia), page accessed 2026. https://healthymale.org.au/mens-health/blood-semen",
  ccPe: "Premature ejaculation – Cleveland Clinic, reviewed 2023. https://my.clevelandclinic.org/health/diseases/15627-premature-ejaculation",
  ccDe: "Delayed ejaculation – Cleveland Clinic, reviewed 2025. https://my.clevelandclinic.org/health/diseases/22125-delayed-ejaculation",
  ccAnej: "Anejaculation – Cleveland Clinic, reviewed 2026. https://my.clevelandclinic.org/health/diseases/23371-anejaculation",
  ccPain: "Painful ejaculation (odynorgasmia) – Cleveland Clinic, reviewed 2026. https://my.clevelandclinic.org/health/symptoms/painful-ejaculation",
  ccAnorg: "Anorgasmia – Cleveland Clinic, reviewed 2023. https://my.clevelandclinic.org/health/articles/24640-anorgasmia",
  ccBlood: "Blood in semen (hematospermia) – Cleveland Clinic, reviewed 2024. https://my.clevelandclinic.org/health/diseases/16513-hematospermia-blood-in-the-semen",
  ccEdo: "Ejaculatory duct obstruction – Cleveland Clinic, reviewed 2026. https://my.clevelandclinic.org/health/diseases/22819-ejaculatory-duct-obstruction",
  cochranePe: "Psychosocial interventions for premature ejaculation (Cochrane systematic review, CD008195) – Cochrane, 2022. https://www.cochrane.org/evidence/CD008195_psychosocial-interventions-premature-ejaculation",
  mlpRe: "Retrograde ejaculation – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/001282.htm",
  mlpBlood: "Blood in the semen – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/003163.htm",
  mlpSemen: "Semen analysis – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2026. https://medlineplus.gov/ency/article/003627.htm",
  nhsBlood: "Blood in semen – NHS (UK), reviewed 2025. https://www.nhs.uk/conditions/blood-in-semen/",
  hdBlood: "Blood in semen (haematospermia) – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/blood-in-semen",
  nhsProstatitis: "Prostatitis – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/prostatitis/",
  niddkProstatitis: "Prostatitis: inflammation of the prostate – US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK), reviewed 2014. https://www.niddk.nih.gov/health-information/urologic-diseases/prostate-problems/prostatitis-inflammation-prostate",
  nhsPeyronie: "Peyronie's disease – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/peyronies-disease/",
  smsnaAnej: "Anejaculation and anorgasmia – Sexual Medicine Society of North America (SMSNA), page accessed 2026. https://smsna.org/patients/conditions/anejaculation-and-anorgasmia",
  robertsJarvi: "Roberts M, Jarvi K. Steps in the investigation and management of low semen volume in the infertile man – Canadian Urological Association Journal, 2009. https://pmc.ncbi.nlm.nih.gov/articles/PMC2792416/",
  nguyenDo: "Nguyen V, Dolendo I, Uloko M, Hsieh TC, Patel D. Male delayed orgasm and anorgasmia: a practical guide for sexual medicine providers – International Journal of Impotence Research, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC11035123/",
  whoInfertility: "Infertility (fact sheet) – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/infertility",
  dalal: "Dalal PK, Tripathi A, Gupta SK. Vajikarana: treatment of sexual dysfunctions based on Indian concepts – Indian Journal of Psychiatry, 2013. https://pmc.ncbi.nlm.nih.gov/articles/PMC3705695/",
  nccihHomeo: "Homeopathy: what you need to know – US National Center for Complementary and Integrative Health (NCCIH), updated 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "Ayurvedic medicine: in depth – US National Center for Complementary and Integrative Health (NCCIH), updated 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihSupp: "Using dietary supplements wisely – US National Center for Complementary and Integrative Health (NCCIH), updated 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  fdaTainted: "Sexual enhancement and energy product notifications – US Food and Drug Administration, content current 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
};
const refs = (...lines: string[]) => lines.join("\n");

export const SH_MEN_EJACULATION: ShSeedArticle[] = [
  // ---------------------------------------------------------------- premature-ejaculation
  {
    slug: "premature-ejaculation",
    summary:
      "Premature ejaculation means regularly ejaculating sooner than you or your partner would like, with little sense of control, in a way that causes distress. It is one of the most common sexual concerns in men, and behavioural techniques, counselling and prescribed treatments can help.",
    seoTitle: "Premature ejaculation (PE): causes, assessment and treatment",
    seoDescription: "What premature ejaculation is, lifelong and acquired types, how doctors assess it and the treatment options available. Calm, plain-language guidance.",
    facts: `Also called: PE, early ejaculation, rapid ejaculation, ejaculatory control problems
Common signs: ejaculating very soon after sex starts, little sense of control, frustration or avoiding intimacy
See a doctor: if it happens most of the time and causes distress for you or your partner
Good to know: it is common, it is not a sign of weakness, and help is available`,
    body: `## Overview

**Premature ejaculation (PE)** is sometimes called early or rapid ejaculation, or a problem with ejaculatory control. It means regularly ejaculating sooner than you or your partner would like, often with very little stimulation and with a feeling of having little control, in a way that causes a problem for you or your partner.

It involves the male reproductive and nervous systems: ejaculation is a reflex controlled by nerves in the spinal cord and by signalling chemicals in the brain, influenced by emotions and experience. Almost every man ejaculates earlier than he wanted at some point. Doctors only think of PE when it happens most of the time and causes distress.

PE is described as the most common sexual problem in men. Healthy Male (Australia) estimates that it affects between about 1 in 3 and 1 in 5 men aged 18 to 59, and notes that the true figure may be higher because many men never mention it.

## Symptoms

The main features are:

- ejaculating very soon after sexual activity starts, sometimes before or soon after penetration
- feeling unable to delay ejaculation on most or all occasions
- distress, frustration, embarrassment or low confidence
- avoiding sex or intimacy, or tension in the relationship

Some men notice it in every situation and with every partner. Others notice it only in certain situations or with a particular partner. Many doctors use a time of about one minute after penetration as a rough guide for lifelong PE, but what matters most is the sense of control and whether it causes distress, not a stopwatch.

PE on its own is not an emergency. See a doctor sooner if early ejaculation is new and comes with pain, burning when passing urine, discharge or erection problems, because these can point to another condition, such as an infection or inflammation of the prostate, that needs treatment.

## Causes

There is often no single cause, and physical and psychological factors frequently overlap.

- **Lifelong PE** (present from the first sexual experiences) is thought to be linked to biology, including genetic factors and differences in brain signalling chemicals such as serotonin.
- **Acquired PE** (starting after a time without problems) is more often linked to another issue, such as erectile dysfunction, performance anxiety, general anxiety, stress or relationship difficulties.
- **Psychological factors**: worry about performance, stress, low mood, guilt, poor self-esteem, or early sexual experiences that felt rushed.
- **Medical factors**: [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction) (some men hurry to ejaculate before losing an erection), inflammation of the prostate and thyroid problems.
- **Alcohol and recreational drugs** can make it worse.

PE is not usually caused by a disease of the penis or by an infection, although an infection or prostate problem can contribute in some men.

## Risk factors

- erectile dysfunction: about 1 in 3 to 1 in 4 men with PE also have erection problems
- anxiety, stress, depression or [performance anxiety](/sexual-health/sexual-performance/performance-anxiety)
- relationship conflict or a new partner
- prostate inflammation or thyroid disorders
- use of alcohol or recreational drugs

PE can affect men of any age.

## Types and classification

- **Lifelong (primary) PE**: present from the first sexual experiences.
- **Acquired (secondary) PE**: develops after a period of satisfactory sexual function.
- **Generalised**: happens in most situations and with any partner.
- **Situational**: happens only in some situations or with a particular partner.

PE commonly occurs alongside erectile dysfunction and anxiety.

## Diagnosis

PE is usually diagnosed by talking. A doctor may ask:

- how long the problem has been present and whether it was there from the start
- whether it happens with every partner and during masturbation
- about erections, desire, stress, mood and the relationship
- about medicines, supplements, alcohol and drug use

Doctors sometimes use short questionnaires, such as the Premature Ejaculation Diagnostic Tool. A physical examination may be offered. Laboratory tests are usually not needed unless something suggests an underlying condition, such as a thyroid or prostate problem.

**What else it can be**: erectile dysfunction (where losing the erection is the main issue), prostatitis, anxiety-related sexual difficulties, or normal variation in ejaculation time that is not causing distress.

The conversation is confidential, and doctors discuss this often.

## Conventional medical treatment

Treatment is chosen after assessment and depends on the type and cause. Combining approaches often works better than one alone.

- **Behavioural techniques** such as the "stop–start" and "squeeze" methods, which need practice and are often taught by a doctor or sex therapist.
- **Counselling, psychosexual therapy or couples therapy** to ease anxiety and improve communication. A Cochrane review (2022) found that the evidence for psychological treatments on their own is weak and inconsistent, although some studies showed benefit, including when therapy was combined with medicine.
- **Pelvic floor exercises**, which some men find helpful; the evidence is more limited.
- **Numbing creams or sprays** (topical anaesthetics) applied to the penis before sex, some available without prescription.
- **Prescription medicines after assessment**: certain antidepressants (SSRIs) used to delay ejaculation, including a short-acting one licensed for PE in some countries; PDE5 inhibitors, particularly when erection problems are also present; and occasionally other medicines chosen by a specialist.
- **Treating related conditions** such as erectile dysfunction, anxiety or prostatitis.

Healthy Male reports that treatment is successful in roughly 30% to 70% of men. Lifelong PE can usually be managed rather than made to disappear, while acquired PE may settle once the underlying cause is treated.

## Lifestyle and prevention

- **Talk openly** with your partner; shared understanding reduces pressure. See [relationships and sexual wellbeing](/sexual-health/intimacy-wellness/relationship-wellbeing).
- **Manage stress and anxiety** with regular activity, enough sleep and relaxation or slow-breathing practice. See [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health).
- **Keep alcohol low** and avoid recreational drugs.
- **Practise techniques patiently**: stop–start methods and pelvic floor exercises take weeks of practice.
- **Look after erection health**: not smoking, staying active and managing diabetes or blood pressure support erections.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is a traditional system that uses highly diluted substances chosen to match a person's overall symptoms. It is sometimes used by people with sexual concerns, including early ejaculation.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific health condition, and a 2015 Australian government review found no reliable evidence that it works for any condition. We found no good-quality clinical trials of homoeopathy for premature ejaculation.

!> Homoeopathy has not been shown to help premature ejaculation and is not a substitute for medical or psychological assessment. Some products labelled homoeopathic contain measurable amounts of active ingredients, and liquid products may contain alcohol. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> In Ayurveda, sexual and reproductive health belongs to *vajikarana*, one of its eight traditional branches. Health is understood as a balance of the three *doshas* (*vata*, *pitta* and *kapha*), and the reproductive tissue is called *shukra dhatu*. Traditional texts list early ejaculation among the problems vajikarana addresses, using cleansing routines, diet and herbal or herbo-mineral preparations chosen for the individual.

S> A review in the Indian Journal of Psychiatry (2013) notes that experimental studies of vajikarana therapy are scarce and generally lack scientific rigour, that formulations are not standardised, and that well-designed randomised trials are needed. There is no reliable clinical evidence that Ayurvedic preparations help premature ejaculation.

!> Ayurvedic approaches are not a substitute for medical assessment or proven treatment. NCCIH warns that some Ayurvedic preparations have been found to contain lead, mercury or arsenic at harmful levels. Speak to a doctor before using any preparation, especially if you take other medicines, have a long-term condition, or your partner is pregnant or trying to conceive.

## Herbal medicine: traditional use and evidence

T> Many cultures have traditional plant preparations, taken by mouth or applied to the skin, that are believed to improve stamina or ejaculatory control.

S> Cleveland Clinic notes that there is not enough evidence to show that alternative therapies are effective for premature ejaculation. We found no herbal product with good-quality evidence for this condition.

!> Herbal products are not a substitute for medical care, and "natural" does not always mean safe. Herbs can interact with prescribed medicines, including antidepressants, blood thinners, and diabetes or blood-pressure medicines. The US FDA and Australia's TGA have repeatedly found "delay", "stamina" and "male enhancement" products that contain undeclared prescription drugs, which can be dangerous, especially for people taking heart medicines called nitrates. In India, the Drugs and Magic Remedies (Objectionable Advertisements) Act restricts advertising of remedies for sexual disorders; PARMSUKH provides education only and does not promote any remedy.

## When to see a doctor

**Routine appointment**: if early ejaculation happens most of the time, has lasted several months, or is affecting your confidence or relationship. A GP or primary care doctor is a good place to start.

**Specialist**: a doctor may refer you to a urologist, a sexual health physician, or a psychologist or sex therapist, especially if first steps have not helped.

**See a doctor soon**: if early ejaculation is new and comes with pain, burning when passing urine, discharge, fever or new erection problems.

**Emergency**: PE itself is not an emergency. Get urgent help for sudden severe pain in the testicles or an erection that will not go down after several hours: call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### How quick is "too quick"?

There is no single time that applies to everyone. Many doctors use about one minute after penetration as a rough guide for lifelong PE, but they focus mostly on whether ejaculation happens with little control and causes distress. If you and your partner are happy, timing does not need treatment.

### Is premature ejaculation common?

Yes. It is described as the most common sexual problem in men, affecting an estimated 1 in 3 to 1 in 5 men aged 18 to 59. Many men never mention it, so it is probably even more common than figures suggest.

### Will it go away by itself?

Sometimes it improves with experience, a settled relationship or less stress. If it continues and bothers you, treatment usually helps. Acquired PE often improves once its cause is treated.

### Is it all psychological?

No. Anxiety and stress often play a part, but biology, erection problems, prostate inflammation and thyroid problems can also contribute. Often body and mind are both involved, which is why a full assessment is useful.

### Do the stop–start and squeeze techniques work?

Many men find them helpful, especially with practice and with a partner's support. Research on psychological and behavioural treatments alone is mixed, so a doctor may suggest combining them with other options.

### Are numbing sprays safe?

Numbing creams and sprays are a recognised treatment, and some are sold without prescription. Like any medicine they can have side effects. Ask a pharmacist or doctor which kind is suitable for you and how to use it.

### Can antidepressants help even if I am not depressed?

Yes. Some antidepressants delay ejaculation as a side effect, so doctors may prescribe them for PE after assessment. They can have other side effects, so they are only used with medical advice.

### Can premature ejaculation affect fertility?

It can make conception harder if ejaculation happens before penetration. If you are trying for a baby, talk to a doctor, who can suggest treatment or fertility advice.

### Are "delay" pills sold online a good idea?

No. Regulators have repeatedly found hidden prescription drugs in such products. They can cause serious side effects and dangerous interactions, especially with heart medicines.

### Can I get help confidentially?

Yes. Doctors and sexual health clinics see PE often, and the conversation is private. You can ask for a confidential appointment or speak to a male doctor if you prefer.`,
    references: refs(R.nhsEjac, R.hdPe, R.hmPe, R.ccPe, R.cochranePe, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["performance-anxiety", "erectile-dysfunction", "delayed-ejaculation", "sexual-confidence", "relationship-wellbeing", "stress-and-sexual-health"],
  },
  // ---------------------------------------------------------------- delayed-ejaculation
  {
    slug: "delayed-ejaculation",
    summary:
      "Delayed ejaculation means it takes a very long time, or is not possible, to reach orgasm and ejaculate despite wanting to and having enough stimulation. Medicines, health conditions and emotional factors can all play a part, and a doctor can help find the cause.",
    seoTitle: "Delayed ejaculation: causes, medicines and treatment",
    seoDescription: "What delayed ejaculation is, common causes including some antidepressants and health conditions, how doctors assess it and the support available.",
    facts: `Also called: retarded ejaculation, inhibited ejaculation
Common signs: needing a long time to ejaculate, not ejaculating during sex, frustration or soreness
See a doctor: if it keeps happening or causes distress; ask about your medicines, but do not change them yourself`,
    body: `## Overview

**Delayed ejaculation** (sometimes called retarded or inhibited ejaculation) means it takes a long time and a lot of stimulation to reach orgasm and ejaculate, or ejaculation does not happen at all, even though desire and erections are normal. It is only considered a problem if it worries you or your partner.

It involves the male reproductive and nervous systems, as well as the emotional side of sex. Occasional delay is normal and there is no fixed "normal" time.

Estimates of how common it is vary widely. Cleveland Clinic cites a 2023 study suggesting it affects at least 5% to 10% of men; Healthy Male (Australia) gives a range of roughly 1 in 5 to 1 in 50 men, and acknowledges the uncertainty. It is talked about much less than premature ejaculation but can be just as upsetting.

## Symptoms

- needing a very long time of stimulation to ejaculate
- being unable to ejaculate during sex, or only sometimes
- being able to ejaculate during masturbation but not with a partner
- tiredness, soreness or frustration for one or both partners
- worry, low confidence or avoiding sex
- difficulty conceiving when trying for a baby

Healthy Male describes the problem as consistently taking about 30 minutes or more to reach orgasm, or not reaching it at all, despite wanting to, and causing distress. The UK NHS notes it may apply if you cannot ejaculate in more than half of sexual encounters.

Seek medical advice promptly if delayed ejaculation started suddenly after a new medicine, an injury or surgery, or comes with numbness, weakness, pain or bladder or bowel changes.

## Causes

Causes are often mixed.

- **Medicines**: some antidepressants (especially SSRIs), some strong pain relievers, some blood pressure and heart medicines, antipsychotics and alpha blockers. See [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).
- **Health conditions**: diabetes (nerve damage), multiple sclerosis, spinal cord injury, stroke, an underactive thyroid, hormonal problems such as low testosterone, and ageing.
- **Surgery or injury**: bladder, prostate, pelvic or genital surgery or trauma.
- **Alcohol and drugs**: heavy drinking and some recreational drugs.
- **Psychological and relationship factors**: performance anxiety, depression, stress, relationship strain, religious or cultural conflict about sex, and fears about pregnancy or intimacy.
- **Habits**: a very particular or intense style of masturbation can make other kinds of stimulation feel less effective.

!> If you think a medicine may be causing delayed ejaculation, **do not stop or change it on your own**. Talk to the doctor who prescribed it; they can weigh up safe options.

## Risk factors

- taking antidepressants or other medicines listed above
- diabetes, multiple sclerosis or spinal cord problems
- previous pelvic, bladder or prostate surgery
- older age, with changes in testosterone and penile sensitivity
- heavy alcohol or drug use
- anxiety, depression or relationship difficulties
- having several long-term medical conditions

## Types and classification

- **Lifelong**: present from the first sexual experiences.
- **Acquired**: develops after a period of normal ejaculation, often after a new medicine, illness or life change.
- **Generalised**: happens in all situations.
- **Situational**: happens only with a partner, or only in certain situations.

Delayed ejaculation sits on a spectrum with [anejaculation](/sexual-health/mens-health/anejaculation) (no ejaculation at all) and overlaps with [orgasm difficulties](/sexual-health/mens-health/orgasm-difficulties). Some classifications use the term to include difficulty reaching orgasm.

## Diagnosis

A doctor will usually ask:

- when the problem started and how often it happens
- whether it happens during masturbation as well as with a partner
- about all medicines, supplements, alcohol and drug use
- about mood, stress, relationships and beliefs about sex
- about other symptoms, such as numbness or bladder changes

They may examine you and suggest tests such as blood sugar, hormone levels (including testosterone and thyroid), a urine test, or a semen analysis if you are trying to conceive.

**What else it can be**: [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation), where orgasm happens but semen goes into the bladder; anejaculation; reduced desire; or erectile dysfunction.

## Conventional medical treatment

Treatment depends on the cause.

- **Medicine review**: your doctor may change the dose, timing or type of a medicine if that is safe.
- **Treating an underlying condition**, such as diabetes, a thyroid problem or low testosterone.
- **Sex therapy or counselling**, alone or with a partner, which is often the main approach when psychological or relationship factors are involved.
- **Changing masturbation habits** or using a vibrator for stimulation, often guided by a therapist; Healthy Male notes that vibratory stimulation and counselling are usually effective.
- **Reducing alcohol or drug use**.
- **Medicines**: several are used "off-label" by specialists, but evidence is limited and none is specifically approved for delayed ejaculation by the US FDA.
- **Fertility help**: if conception is the goal, a fertility specialist can discuss options, including sperm retrieval.

Outcomes vary. Many men improve when the cause is addressed, but it can take time, and the result is hard to predict.

## Lifestyle and prevention

- **Limit alcohol** and avoid recreational drugs.
- **Manage long-term conditions** such as diabetes well, to protect nerves and blood vessels.
- **Look after mood and stress** with activity, sleep and support; see [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health).
- **Take the pressure off**: focusing on closeness and pleasure rather than "finishing" often helps.
- **Communicate** openly with your partner about what feels good.
- **Keep a list of your medicines** to discuss with your doctor.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances selected to match a person's overall symptoms, and is sometimes used for sexual concerns.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and a 2015 Australian government review found no reliable evidence that it works for any condition. We found no clinical trials of homoeopathy for delayed ejaculation.

!> Homoeopathy has not been shown to help delayed ejaculation and is not a substitute for medical assessment, particularly when a medicine or a condition such as diabetes may be involved.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links ejaculation to *shukra dhatu* (reproductive tissue) and to the balance of the three *doshas*. Stress and fatigue are seen as disturbing this balance, and the branch *vajikarana* deals with sexual health.

S> A 2013 review in the Indian Journal of Psychiatry found studies of vajikarana therapy scarce and lacking scientific rigour. NCCIH notes that there is little scientific evidence on Ayurveda's value for most health issues. There is no reliable evidence that Ayurvedic preparations help delayed ejaculation.

!> Ayurveda is not a substitute for medical care. Some Ayurvedic preparations have been found to contain lead, mercury or arsenic. Talk to a doctor before using any preparation, especially alongside antidepressants or other prescribed medicines.

## Herbal medicine: traditional use and evidence

T> Plant preparations described as "tonics" for male vitality are used in many traditions.

S> We found no good-quality clinical evidence that any herbal product helps delayed ejaculation.

!> Herbal products are not a substitute for medical care. Some, such as St John's wort, change how other medicines work, including antidepressants. Products sold for "sexual enhancement" have repeatedly been found by the US FDA and Australia's TGA to contain undeclared prescription drugs. Tell your doctor about everything you take.

## When to see a doctor

**Routine appointment**: if delayed ejaculation keeps happening, causes distress, affects your relationship, or makes it hard to conceive.

**Sooner**: if it began after starting a new medicine, or after surgery or an injury.

**Specialist**: you may be referred to a urologist, an endocrinologist, a sexual health physician, a fertility specialist or a sex therapist.

**Urgent care**: new numbness in the groin, leg weakness, or loss of bladder or bowel control needs same-day medical assessment. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can antidepressants really cause this?

Yes. Some antidepressants commonly delay ejaculation or orgasm. Your doctor can discuss options with you. Do not stop or reduce an antidepressant suddenly without medical advice.

### Is delayed ejaculation the same as not being able to ejaculate?

They are closely related. Delayed ejaculation means it takes a very long time; anejaculation means semen does not come out at all. Some men experience both at different times.

### Does it affect fertility?

It can make conception harder. A doctor or fertility specialist can help, and sperm can be collected in other ways if needed.

### Is it all in the mind?

No. Medicines and physical conditions are common causes. Often body and mind both play a part, which is why a full assessment helps.

### Can masturbation habits make a difference?

They can. A very particular or intense technique can make other stimulation feel less effective. A sex therapist can suggest gradual changes without judgement.

### Is there a tablet that fixes it?

Specialists sometimes try medicines, but the evidence is limited and none is specifically approved for this condition by the US FDA. Addressing the cause and sex therapy are usually the main approaches.

### Does it get worse with age?

Ejaculation can take longer as men get older, partly because of hormone and sensation changes. Many older men still have satisfying sex, and a doctor can check for treatable causes.

### Can my partner be involved?

Yes. Couples counselling or sex therapy can help both partners understand the problem and reduce pressure. It is often helpful when the problem happens mainly with a partner.

### Can I talk about this privately?

Yes. Doctors and sexual health services discuss ejaculation problems often, and your appointment is confidential.`,
    references: refs(R.nhsEjac, R.hdDe, R.hmDe, R.ccDe, R.nguyenDo, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["orgasm-difficulties", "anejaculation", "medication-induced-sexual-dysfunction", "premature-ejaculation", "diabetes-and-sexual-health", "low-testosterone"],
  },
  // ---------------------------------------------------------------- retrograde-ejaculation
  {
    slug: "retrograde-ejaculation",
    summary:
      "Retrograde ejaculation happens when semen travels backwards into the bladder at orgasm instead of out through the penis, causing a 'dry' orgasm and cloudy urine afterwards. It is not harmful to general health but can affect fertility, and help is available.",
    seoTitle: "Retrograde ejaculation (dry orgasm): causes and treatment",
    seoDescription: "Why semen can go into the bladder at orgasm, common causes such as surgery, diabetes and some medicines, how it is diagnosed and fertility options.",
    facts: `Also called: dry orgasm
Common signs: little or no semen at orgasm, cloudy urine afterwards
Is it dangerous? Not to general health, but it can reduce fertility
See a doctor: if you notice it, especially if you are trying for a baby`,
    body: `## Overview

**Retrograde ejaculation**, sometimes called a **dry orgasm**, is when semen travels backwards into the bladder during orgasm instead of coming out through the urethra (the tube inside the penis).

Normally a ring of muscle at the bladder neck (where the bladder joins the urethra) tightens during ejaculation, so semen can only go forwards. If this muscle does not close properly, semen takes the easier route into the bladder. It is later passed out with urine.

It involves the male reproductive and urinary systems and the nerves that control them. It is uncommon. It is not harmful to general health, and many men need no treatment, but it can make it harder to conceive.

## Symptoms

- little or no semen when you have an orgasm
- cloudy urine the first time you pass urine after orgasm
- the sensation of orgasm is usually still present
- difficulty conceiving

Retrograde ejaculation is not painful. Pain, blood in semen or urine, fever or difficulty passing urine suggest another problem and need a doctor's assessment. Healthy Male advises seeing a doctor if ejaculate volume becomes very low or absent, because an underlying condition may need treatment.

## Causes

The cause is usually a bladder neck that does not close properly, often because of nerve or muscle problems.

- **Medicines**: some medicines for high blood pressure, alpha blockers used for prostate or urinary symptoms, and some mood-altering medicines.
- **Surgery**: operations on the prostate (especially for an enlarged prostate) or bladder neck, and some operations that affect the nerves in the abdomen or pelvis.
- **Diabetes**: long-term high blood sugar can damage the nerves that control the bladder neck.
- **Neurological conditions**: multiple sclerosis, Parkinson's disease, stroke and spinal cord injury.
- **Anatomical causes**: a small number of men have a difference in their anatomy present from birth.

## Risk factors

- previous surgery for an [enlarged prostate](/sexual-health/mens-health/enlarged-prostate) or on the bladder
- [diabetes](/sexual-health/sexual-performance/diabetes-and-sexual-health), especially if blood sugar has been poorly controlled
- taking alpha blockers or other medicines listed above
- multiple sclerosis, Parkinson's disease or spinal cord injury
- pelvic or abdominal surgery affecting nerves

## Types and classification

- **Complete or partial**: some men release no semen at orgasm; others release less than usual.
- **Medicine-related**: often reversible once the medicine is reviewed by a doctor.
- **After surgery or nerve damage**: often permanent.

It should be distinguished from [anejaculation](/sexual-health/mens-health/anejaculation), where no semen is released at all (none in the urine either), and from [reduced semen volume](/sexual-health/mens-health/reduced-semen-volume) caused by blockages.

## Diagnosis

A doctor will ask about your symptoms, medicines, surgery and conditions such as diabetes, and will usually examine you.

The key test is a **urine sample collected soon after orgasm**. Finding a large number of sperm in this sample confirms retrograde ejaculation. If no sperm are found, another cause such as anejaculation or a blockage is more likely.

A semen analysis, blood tests and sometimes imaging may be used to look for blockages or problems with semen production, particularly if you are trying for a baby.

## Conventional medical treatment

- **No treatment**: many men do not need treatment if they are not trying to conceive, because it does not harm health.
- **Medicine review**: if a medicine is responsible, the doctor may suggest an alternative. Normal ejaculation often returns once the medicine is changed, but only make changes with your doctor.
- **Medicines that tighten the bladder neck**: some decongestant and antidepressant medicines can help the bladder neck close, particularly when diabetes or nerve problems are the cause. They can have side effects and are prescribed only after assessment.
- **Fertility treatment**: if medicines do not work, sperm can be collected from urine after orgasm (after preparing the urine) or from the testicles, and used in assisted reproduction such as IUI or IVF.
- **Surgery** is rarely used.

Retrograde ejaculation after prostate surgery or due to diabetes often cannot be fully reversed, but fertility options remain.

## Lifestyle and prevention

- **Keep diabetes well controlled** to protect nerves.
- **Discuss sexual side effects before surgery** for an enlarged prostate, so you understand the likely effect on ejaculation and can plan if you hope to have children.
- **Ask about sexual side effects** when starting new medicines, such as alpha blockers.
- **Stay active, avoid smoking and limit alcohol** to support nerve and blood vessel health.
- **Talk with your partner**: the change in sensation or appearance can be worrying, and understanding the cause helps.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for urinary and sexual complaints, choosing very dilute remedies to match a person's symptoms.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition. We found no clinical studies of homoeopathy for retrograde ejaculation, which is usually caused by surgery, nerve damage or medicines.

!> Homoeopathy has not been shown to help retrograde ejaculation and is not a substitute for medical assessment or fertility care.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes reproductive fluid as *shukra dhatu*, one of seven body tissues, and understands health as a balance of the three *doshas*. Problems with semen and ejaculation are traditionally addressed within the branch *vajikarana*.

S> A 2013 review in the Indian Journal of Psychiatry found studies of vajikarana scarce and lacking scientific rigour. We found no clinical evidence that Ayurvedic treatment helps retrograde ejaculation.

!> Ayurveda is not a substitute for medical care. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic. If you are trying for a baby, see a doctor or fertility specialist before trying any preparation.

## Herbal medicine: traditional use and evidence

T> Herbal "tonics" for male reproductive health are used in many traditions.

S> We found no good-quality clinical evidence that any herbal product helps retrograde ejaculation.

!> Herbal products are not a substitute for medical care. They can interact with prescribed medicines, including diabetes and blood-pressure medicines. Products sold for "male enhancement" have repeatedly been found by regulators such as the US FDA to contain undeclared prescription drugs.

## When to see a doctor

**Routine appointment**: if you notice little or no semen at orgasm, or cloudy urine after sex, especially if you are trying for a baby or have been trying for a year or more without success.

**Specialist**: a urologist or fertility specialist can confirm the diagnosis and discuss treatment or sperm retrieval. See [male infertility](/sexual-health/fertility-infertility/male-infertility).

**See a doctor soon**: if you also have pain, fever, blood in semen or urine, or difficulty passing urine.

**Emergency**: being completely unable to pass urine with a painful, swollen bladder needs urgent care. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Is retrograde ejaculation dangerous?

No. Semen in the bladder is harmless and is passed out with urine. The main concern is fertility.

### Will I still feel an orgasm?

Usually yes. Most men still feel orgasm, although some notice that it feels different.

### Can I still father a child?

Often yes. Medicines may restore forward ejaculation, and if not, sperm can be collected from urine or the testicles for assisted reproduction.

### Why did this start after my prostate operation?

Surgery for an enlarged prostate often affects the bladder neck muscle, so semen goes backwards. If you are planning this kind of operation, ask your surgeon about it beforehand. It is often permanent but does not harm health.

### Can my prostate medicine cause it?

Some medicines for urinary or prostate symptoms, such as alpha blockers, can cause it. Talk to your doctor before making any change, because they can suggest alternatives.

### How is it confirmed?

A urine sample collected soon after orgasm is checked for sperm. Finding many sperm confirms retrograde ejaculation.

### Does diabetes cause it?

It can. Long-term high blood sugar can damage the nerves that close the bladder neck. Good diabetes control helps protect these nerves.

### Is it the same as having no semen?

Not exactly. In retrograde ejaculation semen is made but goes into the bladder. In anejaculation semen is not released at all. The urine test tells them apart.`,
    references: refs(R.mlpRe, R.hmRe, R.nhsEjac, R.robertsJarvi, R.whoInfertility, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["anejaculation", "reduced-semen-volume", "male-infertility", "diabetes-and-sexual-health", "enlarged-prostate", "medication-induced-sexual-dysfunction"],
  },
  // ---------------------------------------------------------------- anejaculation
  {
    slug: "anejaculation",
    summary:
      "Anejaculation means no semen comes out at orgasm, or a man cannot ejaculate at all. Causes include nerve damage, spinal cord injury, diabetes, surgery, some medicines and psychological factors. It is not harmful to health, but it can affect sexual satisfaction and fertility.",
    seoTitle: "Anejaculation (unable to ejaculate): causes and help",
    seoDescription: "What anejaculation is, how it differs from retrograde ejaculation, common causes, how it is diagnosed and treatment and fertility options.",
    facts: `Also called: inability to ejaculate, failure of emission
Common signs: no semen at orgasm, or not ejaculating at all
Is it dangerous? It causes no long-term harm, but it can affect fertility
See a doctor: if it bothers you or you are trying for a baby`,
    body: `## Overview

**Anejaculation** means semen does not come out of the penis at orgasm, or a man is unable to ejaculate at all. Some men still feel an orgasm; others do not.

Ejaculation has two stages: **emission**, when the prostate, seminal vesicles and other glands release fluid and sperm into the urethra, and **expulsion**, when muscles push semen out. Both depend on nerves from the spinal cord. Anejaculation happens when emission does not occur or the process does not start.

It involves the male reproductive and nervous systems. It does not cause long-term physical harm, but it can affect sexual satisfaction and make it harder to have biological children.

## Symptoms

- no semen at orgasm (a "dry" orgasm), or no orgasm at all
- being able to ejaculate in some situations (for example during masturbation or sleep) but not others
- frustration, low confidence or relationship strain
- difficulty conceiving

Seek urgent medical assessment if inability to ejaculate starts suddenly together with back pain, numbness in the groin or legs, leg weakness, or loss of bladder or bowel control, because these can signal a problem with the spinal cord or nerves.

## Causes

- **Nerve damage**: from surgery on the bladder, prostate or lymph nodes in the abdomen, radiotherapy, or pelvic injury.
- **Spinal cord injury**: a common cause; see [spinal cord injury and sexual health](/sexual-health/sexual-performance/spinal-cord-injury-and-sexual-health).
- **Nervous system conditions**: multiple sclerosis, Parkinson's disease, diabetes-related nerve damage and spina bifida.
- **Medicines**: some antidepressants and alpha blockers.
- **Infection or blockage**: infection or scarring that blocks the ducts carrying semen.
- **Hormonal factors** in some men.
- **Psychological factors**: anxiety, depression, stress, relationship problems or fear of pregnancy, which often cause situational anejaculation.

## Risk factors

- spinal cord injury
- diabetes, multiple sclerosis or Parkinson's disease
- previous pelvic, prostate, bladder or abdominal lymph node surgery
- radiotherapy to the pelvis
- taking antidepressants or alpha blockers
- anxiety, stress or relationship difficulties
- heavy alcohol or recreational drug use

## Types and classification

Cleveland Clinic describes several types:

- **Primary**: never able to ejaculate.
- **Secondary**: lost the ability after previously ejaculating normally.
- **Orgasmic**: orgasm happens but without semen, often from nerve damage.
- **Situational**: ejaculation possible in some situations but not others.
- **Total**: no ejaculation in any situation.
- **Psychogenic**: no physical cause can be identified.

The Sexual Medicine Society of North America notes that some men have no orgasm as well as no ejaculation (anorgasmia), which overlaps with [orgasm difficulties](/sexual-health/mens-health/orgasm-difficulties). Anejaculation is related to [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation) (semen goes into the bladder) and [delayed ejaculation](/sexual-health/mens-health/delayed-ejaculation).

## Diagnosis

Diagnosis is based mainly on history. A doctor will ask when the problem happens, whether orgasm occurs, whether you ejaculate during masturbation or sleep, and about medicines, surgery, injuries and conditions such as diabetes.

A physical examination checks the genitals and sometimes nerve function. If orgasm occurs, a **urine test after orgasm** helps: no sperm suggests anejaculation, while many sperm suggests retrograde ejaculation. Blood tests, a semen analysis and imaging may be used to look for hormone problems or blockages.

**What else it can be**: retrograde ejaculation, blockage of the ejaculatory ducts, [reduced semen volume](/sexual-health/mens-health/reduced-semen-volume), or delayed ejaculation.

## Conventional medical treatment

Whether to treat depends on your goals. Because anejaculation causes no long-term harm, some men choose not to have treatment.

- **Medicine review**: changing a medicine (only with your doctor) may help.
- **Managing conditions** such as diabetes or an infection.
- **Talking therapies**: counselling and sex therapy, especially for situational or psychogenic anejaculation.
- **Reducing alcohol or drug use**.
- **Oral medicines**: some are used by specialists, but success rates are low.
- **Surgery**, if a blockage from infection or scarring is found.

**For fertility**, sperm can be collected and used in IUI or IVF:

- **Penile vibratory stimulation**: a medical vibrator applied to the penis; it works for about 6 in 10 men, depending on the level of any spinal cord injury.
- **Electroejaculation**: if vibration fails, mild electrical stimulation through a probe in the rectum, usually under anaesthesia; it works for about 9 in 10 men, although several attempts may be needed and semen quality is often lower.
- **Surgical sperm retrieval** from the testicles if other methods do not work.

Nerve damage itself cannot usually be reversed.

## Lifestyle and prevention

- **Keep diabetes well controlled** to protect nerves.
- **Discuss possible effects on ejaculation** before pelvic, prostate or abdominal surgery, and ask about sperm banking if you hope to have children.
- **Limit alcohol** and avoid recreational drugs.
- **Manage stress** and seek support for anxiety or low mood.
- **Talk openly** with your partner and consider couples counselling.
- **If you have a spinal cord injury**, ask your rehabilitation team about sexual health and fertility support.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses very dilute remedies chosen to match a person's symptoms and is sometimes used for sexual concerns.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. We found no clinical studies of homoeopathy for anejaculation.

!> Homoeopathy has not been shown to help anejaculation and is not a substitute for medical or fertility care. Do not delay assessment, especially after an injury or if you have nerve symptoms.

## Ayurveda: traditional understanding and evidence

T> Ayurveda links ejaculation to *shukra dhatu* (reproductive tissue) and the balance of the three *doshas*. Sexual and reproductive problems are addressed in *vajikarana*, using cleansing, diet and herbal or herbo-mineral preparations.

S> A 2013 review in the Indian Journal of Psychiatry describes the research on vajikarana as scarce and lacking scientific rigour. We found no clinical evidence that Ayurvedic preparations help anejaculation.

!> Ayurveda is not a substitute for medical care. Some Ayurvedic preparations have been found to contain lead, mercury or arsenic. Talk to a doctor before using any preparation, especially with other medicines or when trying to conceive.

## Herbal medicine: traditional use and evidence

T> Plant preparations for male vitality and fertility are used in many traditional systems.

S> We found no good-quality clinical evidence that any herbal product helps anejaculation.

!> Herbal products are not a substitute for medical care. They can interact with prescribed medicines, including antidepressants and blood thinners. The US FDA warns that many "sexual enhancement" products contain hidden prescription drugs.

## When to see a doctor

**Routine appointment**: if you cannot ejaculate and it bothers you, affects your relationship, or you are trying for a baby.

**Specialist**: a urologist, fertility specialist, spinal injury service or sex therapist may be involved. See [male infertility](/sexual-health/fertility-infertility/male-infertility).

**See a doctor soon**: if the problem began after a new medicine, surgery or injury.

**Emergency**: sudden back pain with numbness in the groin, leg weakness, or loss of bladder or bowel control needs emergency care. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### What is the difference between anejaculation and retrograde ejaculation?

In anejaculation semen is not released. In retrograde ejaculation semen is released but goes backwards into the bladder. A urine test after orgasm tells them apart.

### Can I still have an orgasm?

Some men with anejaculation still feel orgasm, especially when nerve damage affects only the release of semen. Others do not.

### Is anejaculation harmful?

It does not cause long-term physical harm. The main effects are on sexual satisfaction, emotional wellbeing and fertility.

### Can I have children?

Often yes. Many men still produce sperm, which can be collected by vibratory stimulation, electroejaculation or surgery and used in assisted reproduction.

### Could my antidepressant be the cause?

Some antidepressants can stop ejaculation. Speak to your prescriber before changing anything, as they can discuss options safely.

### Does stress cause anejaculation?

Stress, anxiety and relationship problems can cause situational anejaculation. Counselling or sex therapy often helps in these cases.

### Is there a pill that helps?

Some medicines are tried by specialists, but success rates are low. Treatment usually focuses on the cause and, for fertility, on sperm collection.

### Should I bank sperm before surgery?

If you are having pelvic, prostate or abdominal lymph node surgery and hope to have children, ask your surgeon whether sperm banking is advisable.`,
    references: refs(R.ccAnej, R.smsnaAnej, R.nhsEjac, R.robertsJarvi, R.whoInfertility, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["retrograde-ejaculation", "delayed-ejaculation", "spinal-cord-injury-and-sexual-health", "male-infertility", "orgasm-difficulties", "nerve-damage-and-sexual-function"],
  },
  // ---------------------------------------------------------------- sexual-pain
  {
    slug: "sexual-pain",
    summary:
      "Pain during an erection, sex or ejaculation is not normal and is worth checking. Infections, prostate inflammation, pelvic floor muscle problems, skin conditions and a curved penis are among the causes. Many are treatable, so see a doctor.",
    seoTitle: "Pain during sex or ejaculation in men: causes and care",
    seoDescription: "Common reasons men feel pain during sex, erection or ejaculation, urgent warning signs, how doctors find the cause and the treatments used.",
    facts: `Also called: painful ejaculation, dysorgasmia, odynorgasmia, painful sex in men
Common signs: pain at or after ejaculation, painful erections, pain in the penis, testicles, perineum or pelvis
See a doctor: soon, especially with discharge, burning, fever or a bent erection
Emergency: sudden severe testicular pain, an erection lasting hours, or a serious genital injury`,
    body: `## Overview

**Sexual pain in men** means pain or discomfort linked to sexual activity. It may happen during an erection, during sex or masturbation, at the moment of ejaculation, or afterwards. Pain at ejaculation is called **painful ejaculation**, **dysorgasmia** or **odynorgasmia**. It can also occur with night-time emissions ("wet dreams").

The pain may be felt in the penis, the testicles, the perineum (the area between the scrotum and anus), the lower abdomen or the lower back. It involves the reproductive, urinary and pelvic floor systems and the nerves that supply them.

Painful ejaculation is not normal. Most causes can be found and treated, and talking to a doctor about it is a routine, confidential step. Pain linked to sex in women is covered on other pages such as [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).

## Symptoms

- burning, aching or sharp pain during or after ejaculation
- painful erections, sometimes with a bend or a hard lump in the penis
- soreness, redness or swelling of the head of the penis or foreskin
- pain in the testicles, perineum, pelvis or lower back
- related symptoms: discharge, pain or burning when passing urine, passing urine often, fever, or blood in semen

Symptoms vary. Some men have brief pain only at ejaculation; others have pelvic pain that lasts for months.

**Symptoms that need urgent attention**: sudden severe pain or swelling in a testicle, an erection that lasts for hours, a serious injury to the penis, fever with pelvic pain, or being unable to pass urine.

## Causes

### Infections

- sexually transmitted infections such as chlamydia, gonorrhoea and trichomoniasis
- urinary tract infections
- infection of the prostate (bacterial prostatitis) or epididymis

### Prostate and duct problems

- **Prostatitis**: inflammation of the prostate. Pain during or after ejaculation is a common symptom of chronic prostatitis/chronic pelvic pain syndrome. See [prostatitis](/sexual-health/mens-health/prostatitis).
- an enlarged prostate, and less commonly prostate cancer
- cysts or stones blocking the ejaculatory ducts

### Penis and skin problems

- **Peyronie's disease**: scar tissue in the penis causing a curved, sometimes painful erection. See [Peyronie's disease](/sexual-health/mens-health/peyronies-disease).
- **Balanitis**: inflammation of the head of the penis, which can be caused by thrush, infections, irritation from soaps or condoms, a tight foreskin or diabetes. See [balanitis](/sexual-health/mens-health/balanitis).

### Nerve and muscle causes

- pelvic floor muscle tension or dysfunction
- injury to the pudendal nerve (a nerve in the pelvis)
- conditions affecting the nerves, such as diabetes, spinal cord injury or multiple sclerosis

### Medicines and treatments

- some antidepressants
- after prostate surgery or radiotherapy to the pelvis

### Psychological factors

Anxiety, depression and stress can increase pelvic muscle tension and how strongly pain is felt.

## Risk factors

- chronic prostatitis or chronic pelvic pain syndrome
- sex without condoms, or a new partner (higher risk of infections)
- diabetes
- previous prostate or pelvic surgery or radiotherapy
- penile injury, and conditions linked to Peyronie's disease such as diabetes and high blood pressure
- ongoing stress or anxiety

Chronic prostatitis/chronic pelvic pain syndrome is common: NIDDK estimates it affects 10% to 15% of men in the United States.

## Types and classification

- **Acute**: pain that starts suddenly, often from an infection or injury.
- **Chronic**: pain lasting three months or more, such as chronic prostatitis/chronic pelvic pain syndrome; see [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain).
- **By timing**: pain during erection (see [painful erection](/sexual-health/mens-health/painful-erection)), during sex, at ejaculation, or afterwards.
- **By cause**: infective, inflammatory, structural (for example Peyronie's disease or duct blockage), neuromuscular, medicine-related or psychological.

NIDDK describes four types of prostatitis: acute bacterial, chronic bacterial, chronic prostatitis/chronic pelvic pain syndrome, and asymptomatic inflammatory prostatitis.

## Diagnosis

A doctor will ask where and when the pain happens, how long it has been present, about sexual partners and condom use, urinary symptoms, medicines, surgery and general health.

An examination may include the penis, testicles and groin, and sometimes a digital rectal examination to check the prostate. Tests may include:

- urine tests and swabs or urine tests for sexually transmitted infections
- blood tests, including a PSA (prostate-specific antigen) test where appropriate
- ultrasound or other imaging

**What else it can be**: urinary tract problems, pelvic floor muscle pain, or conditions of the testicles and epididymis such as [epididymitis](/sexual-health/mens-health/epididymitis).

You may be referred to a urologist, a pelvic floor physiotherapist or a sex therapist.

## Conventional medical treatment

Treatment depends on the cause.

- **Antibiotics** for bacterial infections, including STIs, with testing and treatment of sexual partners where needed.
- **Prostatitis**: antibiotics when bacteria are the cause; for chronic prostatitis/chronic pelvic pain syndrome, a combination of pain relief, anti-inflammatory medicines, alpha blockers, physiotherapy, relaxation, and psychological therapy such as CBT.
- **Pelvic floor physiotherapy** for muscle tension.
- **Balanitis**: treatment of the cause, which may include steroid, antifungal or antibiotic creams prescribed by a doctor.
- **Peyronie's disease**: mild cases may need no treatment; options include medicines, shock-wave treatment and surgery.
- **Surgery** for blocked ejaculatory ducts or prostate cancer.
- **Medicine review**: switching an antidepressant if it seems to be the cause, only with your prescriber.
- **Nerve blocks or pain clinic referral** for persistent nerve pain.

Most infections clear with treatment. Chronic pelvic pain can take months to improve, but most men gradually get better with a combination of approaches.

## Lifestyle and prevention

- **Use condoms** and have regular sexual health checks, especially with new partners.
- **Wash the penis gently** with water and avoid harsh soaps or gels.
- **Use lubricant** if friction is a problem.
- **Drink enough fluids**, which the NHS advises as self-care for prostatitis.
- **Manage stress**, which can increase pelvic muscle tension; see [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health).
- **Keep diabetes well controlled**.
- **Avoid injury** during vigorous sex; stop if there is sudden pain.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for pain and urinary complaints, choosing very dilute remedies to match a person's symptoms.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. We found no good evidence that it helps painful ejaculation, prostatitis or Peyronie's disease.

!> Homoeopathy cannot treat an infection and is not a substitute for medical treatment. Untreated infections can spread, affect fertility and be passed to partners, so get tested.

## Ayurveda: traditional understanding and evidence

T> Ayurveda understands health as a balance of the three *doshas* and traditionally addresses sexual and reproductive problems in the branch *vajikarana*, with attention to hygiene, diet and rest.

S> A 2013 review in the Indian Journal of Psychiatry found studies of vajikarana therapy scarce and lacking scientific rigour, and NCCIH notes little scientific evidence for Ayurveda in most conditions. There is no reliable evidence that Ayurvedic preparations help the causes of sexual pain.

!> Ayurveda cannot treat an infection and is not a substitute for medical treatment. Some Ayurvedic preparations have been found to contain lead, mercury or arsenic. See a doctor first, and tell them about anything you use.

## Herbal medicine: traditional use and evidence

T> Various plant preparations are used traditionally for urinary and prostate discomfort.

S> We found no good-quality evidence that herbal products help painful ejaculation or sexual pain.

!> Herbal products cannot treat an infection and are not a substitute for medical treatment. Herbs can interact with prescribed medicines, including blood thinners and antidepressants, and the US FDA warns that many "sexual enhancement" products contain hidden prescription drugs.

## When to see a doctor

**See a doctor soon**: if sex or ejaculation is painful, especially with discharge, burning when passing urine, sores, fever, blood in semen, or a new bend or lump in the penis. Sexual health clinics offer confidential testing in many countries.

**Specialist**: for pain lasting three months or more, a urologist, pain specialist or pelvic floor physiotherapist may help.

**Urgent care**: fever with pelvic pain, or no improvement within 48 hours of starting antibiotics for prostatitis.

E> Get emergency help for sudden severe pain or swelling in a testicle (possible [testicular torsion](/sexual-health/mens-health/testicular-torsion)), an erection lasting several hours ([priapism](/sexual-health/mens-health/priapism)), a serious injury to the penis, or being unable to pass urine. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Is painful ejaculation serious?

It is often caused by something treatable, such as an infection or prostatitis. Rarely it can be a sign of something more serious, so it should always be checked by a doctor.

### Should my partner be tested?

If an infection is found, partners may also need testing and treatment so it is not passed back and forth. See [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).

### Why does my erection bend and hurt?

A new bend with pain or a lump can be a sign of Peyronie's disease. See a doctor, who can assess it and discuss whether treatment is needed.

### Can stress cause pain during sex?

Stress and anxiety can tighten the pelvic floor muscles and make pain feel stronger. Pelvic floor physiotherapy, relaxation and talking therapy can help, alongside medical care.

### What is chronic prostatitis?

It is long-lasting pelvic pain, often including pain at ejaculation, lasting three months or more. Often no infection is found, and treatment combines several approaches.

### Can antidepressants cause painful ejaculation?

Some antidepressants have been linked to painful ejaculation. Do not stop or change a prescribed medicine on your own; ask your prescriber about options.

### Should I stop having sex until I am checked?

If you might have an infection, it is sensible to avoid sex, or use condoms, until you have been tested and treated. Your doctor or clinic will tell you when it is safe.

### Will the pain go away?

Pain from infections usually settles once treated. Chronic pelvic pain can take longer, but most men improve over time with treatment.

### Is pain after prostate surgery normal?

Some men have pain at ejaculation after prostate surgery or radiotherapy, which may ease as healing finishes. Tell your surgical team if it persists.`,
    references: refs(R.ccPain, R.nhsProstatitis, R.niddkProstatitis, R.nhsPeyronie, "Balanitis – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/balanitis/", R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["prostatitis", "chronic-pelvic-pain", "peyronies-disease", "painful-erection", "balanitis", "sexually-transmitted-infections"],
  },
  // ---------------------------------------------------------------- reduced-semen-volume
  {
    slug: "reduced-semen-volume",
    summary:
      "Reduced semen volume means less fluid than usual comes out at ejaculation. It can be due to how a sample was collected, retrograde ejaculation, blocked ducts, hormone problems or conditions present from birth. It is mainly a concern for fertility, and a doctor can find the cause.",
    seoTitle: "Reduced semen volume (low semen volume): causes and tests",
    seoDescription: "Why semen volume can be low, from collection problems to retrograde ejaculation and blocked ducts, how it is tested and what treatment involves.",
    facts: `Also called: low semen volume, hypospermia, weak ejaculation
Typical volume: about 1.5 to 5.0 millilitres per ejaculation (MedlinePlus)
Common signs: noticeably less semen, a "weak" ejaculation, difficulty conceiving
See a doctor: if the change is new or persistent, or you are trying for a baby`,
    body: `## Overview

**Reduced semen volume** (medical name **hypospermia**; also called low semen volume or "weak ejaculation") means less fluid than usual comes out at ejaculation.

Semen is made of fluid from the seminal vesicles, the prostate and other glands, with sperm from the testicles. MedlinePlus gives the normal volume as about 1.5 to 5.0 millilitres per ejaculation. Cleveland Clinic describes low semen volume as under 1.5 millilitres.

It involves the male reproductive system: the testicles, the glands that make seminal fluid, the ducts that carry it, and the nerves and muscles of ejaculation. On its own it is not harmful, but it can be a clue to an underlying condition and can affect fertility.

## Symptoms

- noticeably less semen than before, or only a few drops
- a feeling that ejaculation is weaker
- cloudy urine after orgasm (a sign of [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation))
- difficulty conceiving
- sometimes pain during or after ejaculation, or blood in semen, when a blockage is the cause

The volume of semen naturally varies from one ejaculation to the next. Healthy Male advises seeing a doctor if ejaculate volume becomes very low or absent.

## Causes

### Collection or timing

A low result on a semen test may simply reflect a short time since the last ejaculation or an incomplete sample. Doctors often repeat the test.

### Retrograde ejaculation

Some semen goes backwards into the bladder because the bladder neck does not close, for example after prostate surgery, with diabetes, or with alpha blocker medicines.

### Failure of emission

The glands do not release fluid, usually because of nerve problems such as spinal cord injury, diabetes or pelvic surgery. See [anejaculation](/sexual-health/mens-health/anejaculation).

### Blockage

**Ejaculatory duct obstruction** means the ducts that carry semen through the prostate are blocked. Causes include conditions present from birth, cysts or stones, scar tissue from surgery or injury, and chronic prostatitis or epididymitis.

### Conditions present from birth

Some men are born without the vas deferens or seminal vesicles, often linked to changes in the cystic fibrosis gene. Volume is usually very low.

### Hormones

Low testosterone (hypogonadism) can reduce semen volume. See [low testosterone](/sexual-health/hormonal-health/low-testosterone).

### Psychological

Difficulty reaching orgasm can show up as low or absent semen.

## Risk factors

- previous prostate, bladder or pelvic surgery
- diabetes
- taking alpha blockers or other medicines that affect ejaculation
- spinal cord injury or other nerve conditions
- chronic prostatitis or repeated urinary infections
- a family history of cystic fibrosis
- low testosterone

## Types and classification

- **Apparent (artefact)**: due to sample collection or a short abstinence time.
- **Obstructive**: ducts blocked, for example ejaculatory duct obstruction.
- **Non-obstructive**: retrograde ejaculation, failure of emission, hormonal causes.
- **Congenital**: structures absent from birth.
- **Absent semen**: see anejaculation and retrograde ejaculation.

Low volume can occur with low sperm count or no sperm in semen; see [azoospermia](/sexual-health/fertility-infertility/azoospermia).

## Diagnosis

A doctor will ask about the change, sexual function, surgery, medicines, diabetes and fertility plans, and will examine the genitals.

**Semen analysis** measures volume, sperm count, movement and shape, acidity and sugar (fructose). MedlinePlus advises avoiding ejaculation for 2 to 3 days before the test, and no longer than 5 days. The sample should reach the laboratory within about 30 minutes. Doctors usually want at least two properly collected samples.

Further tests may include:

- a **urine test after orgasm**, to look for retrograde ejaculation
- a low fructose level and acidic semen, which suggest a blockage or absent seminal vesicles
- **transrectal ultrasound** of the prostate and seminal vesicles
- hormone blood tests and, when the vas deferens is absent, genetic testing

## Conventional medical treatment

Treatment depends on the cause and on whether you are trying for a baby.

- **Repeat testing** if collection was incomplete.
- **Retrograde ejaculation**: reviewing medicines with your doctor, medicines that help the bladder neck close, or collecting sperm from urine.
- **Failure of emission**: oral medicines, vibratory stimulation or electroejaculation, or sperm retrieval for IVF.
- **Ejaculatory duct obstruction**: surgery to open the ducts (transurethral resection of the ejaculatory ducts), or sperm retrieval if surgery is not successful. Sperm banking may be suggested beforehand.
- **Congenital absence**: usually not correctable; sperm can be retrieved from the testicles for IVF with ICSI (injecting a single sperm into an egg).
- **Low testosterone**: specialist care; testosterone treatment is generally avoided in men who are trying to conceive.
- **Psychological causes**: sex therapy.

## Lifestyle and prevention

- **Keep diabetes well controlled** to protect nerves.
- **Ask about effects on ejaculation** before prostate or pelvic surgery and when starting medicines for urinary symptoms.
- **Treat urinary and prostate infections promptly** and use condoms to lower STI risk.
- **Avoid smoking, excess alcohol and anabolic steroids**, which the WHO lists among factors linked to male infertility.
- **Keep a healthy weight**, as obesity is also linked to infertility.
- **Follow test instructions** about abstinence time so results are accurate.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used by people with fertility or reproductive concerns, choosing very dilute remedies to match symptoms.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. We found no clinical studies of homoeopathy for reduced semen volume.

!> Homoeopathy has not been shown to help semen volume and is not a substitute for medical or fertility assessment. Low volume can signal a blockage or another condition that needs proper tests.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes semen as *shukra dhatu*, one of seven body tissues, and the branch *vajikarana* aims to support reproductive health and the quality of shukra.

S> A 2013 review in the Indian Journal of Psychiatry notes that studies of vajikarana are scarce, lack scientific rigour and use non-standardised formulations. We found no reliable evidence that Ayurvedic preparations increase semen volume or help its causes.

!> Ayurveda is not a substitute for medical or fertility care, and no preparation should be relied on to improve fertility. Some Ayurvedic products have been found to contain lead, mercury or arsenic, which is a particular concern when trying to conceive.

## Herbal medicine: traditional use and evidence

T> Many traditions use plant "tonics" believed to support male vitality and semen.

S> We found no good-quality clinical evidence that any herbal product increases semen volume.

!> Herbal products are not a substitute for medical care. Many supplements have not been tested in people trying to conceive, and they can interact with prescribed medicines. NCCIH warns that products marketed for sexual enhancement may contain hidden prescription drugs or unlisted ingredients.

## When to see a doctor

**Routine appointment**: if semen volume has dropped noticeably and stays low, or if you have been trying to conceive for a year without success. See [male infertility](/sexual-health/fertility-infertility/male-infertility).

**Specialist**: a urologist, andrologist or fertility specialist can investigate and discuss treatment.

**See a doctor soon**: if low volume comes with pain at ejaculation, blood in semen or urine, fever, or difficulty passing urine.

**Emergency**: being completely unable to pass urine with a painful bladder needs urgent care. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### How much semen is normal?

MedlinePlus gives about 1.5 to 5.0 millilitres per ejaculation as the normal range. Volume varies from day to day.

### Does frequent ejaculation lower semen volume?

A short time since the last ejaculation can make a sample smaller, which is why semen tests ask for 2 to 5 days without ejaculation.

### Does low semen volume mean I am infertile?

Not necessarily. It depends on the cause and on the sperm count and quality. A semen analysis and specialist review give a clearer picture.

### Could it be retrograde ejaculation?

Yes, especially after prostate surgery, with diabetes or with some prostate medicines. A urine test after orgasm can check.

### Can a blockage be fixed?

Blocked ejaculatory ducts can often be opened with a minor operation. If not, sperm can be retrieved for fertility treatment.

### Should I take testosterone to increase semen?

No, not without specialist advice. Testosterone treatment is generally avoided in men who are trying to conceive, and a specialist can explain why and discuss alternatives.

### Do supplements increase semen volume?

We found no good evidence that they do, and some products sold online contain hidden ingredients. Talk to a doctor instead.

### How should I prepare for a semen test?

Follow the laboratory's instructions. MedlinePlus advises avoiding ejaculation for 2 to 3 days, and no longer than 5 days, and getting the sample to the laboratory within about 30 minutes, kept close to body temperature.`,
    references: refs(R.mlpSemen, R.robertsJarvi, R.ccEdo, R.mlpRe, R.hmRe, R.whoInfertility, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp),
    related: ["retrograde-ejaculation", "anejaculation", "male-infertility", "low-testosterone", "azoospermia", "blood-in-semen"],
  },
  // ---------------------------------------------------------------- blood-in-semen
  {
    slug: "blood-in-semen",
    summary:
      "Blood in semen (haematospermia) can look alarming but is usually harmless and often clears up by itself. Infection, recent procedures and prostate problems are common causes; cancer is rare. It should still be checked by a doctor, especially if it keeps happening or you are over 40.",
    seoTitle: "Blood in semen (haematospermia): causes and when to worry",
    seoDescription: "Why blood can appear in semen, common and rare causes, the tests a doctor may do, and the signs that mean it needs checking soon.",
    facts: `Also called: haematospermia, hematospermia, haemospermia
Common causes: infection, recent prostate biopsy or vasectomy, prostate inflammation; often no cause is found
See a doctor: whenever you notice it; sooner if over 40, recurring, or with other symptoms
Usually: harmless and settles without treatment`,
    body: `## Overview

**Haematospermia** (also spelt hematospermia) means blood in semen. The semen may look pink, red, or brown, or contain small streaks or clots.

Semen is made by the testicles, seminal vesicles and prostate and travels through a series of ducts, so bleeding can come from anywhere along the male reproductive and urinary tract.

It is usually harmless and often settles without treatment. Cleveland Clinic notes it can happen at any age but is most common between 30 and 40. Because people do not always look at their semen, it is hard to know how common it is. Even though serious causes are rare, the NHS and healthdirect advise seeing a doctor whenever you notice it.

## Symptoms

- pink, red or brown semen, or streaks or clots of blood
- it may happen once or keep coming back
- sometimes with other symptoms: pain when ejaculating or passing urine, blood in urine, fever, discharge, or swelling or pain in the testicles

The other symptoms are often more important than the blood itself in pointing to a cause. Make sure the blood is in the semen and not from a partner or from urine.

## Causes

Often no clear cause is found, and it clears up on its own.

### Common causes

- **Infection or inflammation**: urinary tract infections, sexually transmitted infections such as chlamydia and gonorrhoea, and [prostatitis](/sexual-health/mens-health/prostatitis). Healthdirect notes that infection is the most common cause in men under 40.
- **Procedures**: a prostate biopsy (bleeding may last up to about four weeks), a vasectomy (about a week), cystoscopy or prostate surgery.
- **Injury or vigorous sex**: a small blood vessel can burst, especially after a long break or very frequent sex.
- **Prostate enlargement**: [benign prostatic hyperplasia](/sexual-health/mens-health/enlarged-prostate).

### Less common and rare causes

- stones or cysts in the reproductive tract
- very high blood pressure
- blood clotting problems or blood-thinning medicines
- radiotherapy for prostate cancer
- tuberculosis or parasitic infections such as schistosomiasis, in people who have lived in or travelled to affected areas
- liver disease
- cancer of the prostate, testicle or bladder: rare, and not usually the only symptom

## Risk factors

- age over 40, which makes assessment more important
- recent prostate biopsy, vasectomy or urological procedure
- sexually transmitted infections or urinary infections
- prostate problems
- clotting problems or blood-thinning medicines
- high blood pressure
- a family history of prostate cancer
- unexplained weight loss

## Types and classification

There is no formal severity scale. Doctors commonly think about:

- **Single episode vs recurring**: one episode in a younger man with no other symptoms is usually not concerning.
- **Age**: under or over about 40.
- **With or without other symptoms**: such as blood in urine, pain, fever or urinary problems.
- **After a procedure**: expected and usually short-lived.

## Diagnosis

A doctor will ask how often it has happened, about recent procedures, sexual history, urinary symptoms, medicines (especially blood thinners) and general health. They may check your blood pressure and temperature and examine your genitals, and may do a rectal examination to check the prostate.

Tests may include:

- urine tests, and tests for sexually transmitted infections
- a semen test or semen culture
- blood tests, including a PSA test when prostate cancer risk is higher
- ultrasound (sometimes through the rectum), MRI or CT of the pelvis
- cystoscopy (a camera to look inside the bladder and urethra)

You may be referred to a urologist, particularly if you are over 40, it keeps happening, or there are other symptoms.

## Conventional medical treatment

- **No treatment** is often needed, especially after a single episode in a man under 40 with no other symptoms.
- **Antibiotics** for an infection, with partner testing for STIs where appropriate.
- **Anti-inflammatory medicines** for inflammation.
- **Medicines to shrink an enlarged prostate**, which may help when fragile prostate blood vessels are the cause; they can take months to work.
- **Treating other causes**, such as high blood pressure or clotting problems; ask your doctor before changing any blood-thinning medicine.
- **After a procedure**: ask your surgeon how long bleeding is expected to last.
- **Surgery** for a blockage, or specialist treatment if cancer is found.

## Lifestyle and prevention

- **Use condoms** and have regular sexual health checks to reduce the risk of infection.
- **Rest after vigorous sex**: if bleeding follows vigorous activity, waiting a few days before sex or masturbation allows healing.
- **Know what to expect** after a prostate biopsy or vasectomy.
- **Check your blood pressure** regularly.
- **Keep a note** of episodes, colour and any other symptoms to share with your doctor.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for urinary and reproductive complaints, choosing very dilute remedies to match a person's symptoms.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. We found no clinical studies of homoeopathy for blood in semen.

!> Homoeopathy cannot treat an infection and is not a substitute for medical assessment. Blood in semen should be checked by a doctor so that infection and rare serious causes are not missed.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes semen as *shukra dhatu* and traditionally interprets changes in it as signs of an imbalance of the three *doshas*, addressed within *vajikarana*.

S> A 2013 review in the Indian Journal of Psychiatry found studies of vajikarana scarce and lacking scientific rigour. We found no evidence that Ayurvedic preparations help blood in semen or its causes.

!> Ayurveda cannot treat an infection and is not a substitute for medical assessment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. See a doctor first.

## Herbal medicine: traditional use and evidence

T> Herbal preparations are used in several traditions for prostate and urinary discomfort.

S> We found no good-quality evidence that herbal products help blood in semen.

!> Herbal products cannot treat an infection and are not a substitute for medical assessment. Herbs can interact with prescribed medicines, including blood thinners, so tell your doctor about anything you take. The US FDA warns that many "sexual enhancement" products contain hidden prescription drugs.

## When to see a doctor

**See a doctor (non-urgent)**: whenever you notice blood in your semen, even once.

**Sooner, and a specialist may be needed**: if you are over 40, it keeps happening, you have lost weight without trying, you have a family history of prostate cancer, or you have a clotting problem.

**Urgent care**: blood in semen with fever, severe pain, inability to pass urine, or heavy blood in urine.

**Emergency**: a serious genital injury or being completely unable to pass urine: call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is blood in semen a sign of cancer?

Rarely. Most cases are caused by infection, inflammation, procedures or a burst blood vessel, and many have no cause found. Cancer is more of a consideration in men over 40 or with other symptoms, which is why a check-up matters.

### Will it go away on its own?

Often yes, especially after a single episode. It should still be checked by a doctor.

### I had a prostate biopsy. Is this normal?

Yes. Blood in semen is common after a prostate biopsy and can last up to about four weeks. Tell your doctor if it lasts longer or comes with fever.

### Can I still have sex?

If an infection is possible, use condoms or avoid sex until you have been tested and treated. Your doctor or clinic can advise when it is safe.

### Can a sexually transmitted infection cause it?

Yes. Infections such as chlamydia and gonorrhoea can cause blood in semen, and partners may need testing too. See [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).

### Do blood thinners cause blood in semen?

They can make minor bleeding more visible. Do not stop them yourself; talk to your doctor.

### What tests will I need?

Usually a urine test and STI tests, and sometimes blood tests including PSA, a semen test, or imaging. Older men or those with recurring blood are more likely to be referred to a urologist.

### Can stress cause blood in semen?

We found no evidence that stress itself causes it. Worry about it is understandable, and seeing a doctor usually brings reassurance.`,
    references: refs(R.nhsBlood, R.hdBlood, R.hmBlood, R.ccBlood, R.mlpBlood, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["prostatitis", "enlarged-prostate", "prostate-cancer", "sexually-transmitted-infections", "sexual-pain", "reduced-semen-volume"],
  },
  // ---------------------------------------------------------------- orgasm-difficulties
  {
    slug: "orgasm-difficulties",
    summary:
      "Some men find orgasm hard or impossible to reach, feel it less intensely than before, or have little pleasure from it. Medicines such as some antidepressants, low testosterone, nerve problems, surgery and emotional factors can all play a part, and a doctor can help find the cause.",
    seoTitle: "Orgasm difficulties in men: causes and support",
    seoDescription: "Why orgasm can become delayed, absent, weaker or less pleasurable in men, including medicines and health conditions, and how doctors can help.",
    facts: `Also called: anorgasmia, delayed orgasm, reduced orgasm, orgasmic dysfunction
Common signs: hard to reach orgasm, weaker or less pleasurable orgasm, "dry" orgasm
See a doctor: if it keeps happening or worries you; ask about your medicines, but do not change them yourself`,
    body: `## Overview

Orgasm and ejaculation usually happen together, but they are different things: orgasm is the intense feeling of pleasure and release, while ejaculation is the release of semen. **Orgasm difficulties in men** include:

- **delayed orgasm**: needing much longer stimulation than before
- **anorgasmia**: being unable to reach orgasm by any means of stimulation
- **reduced intensity**: orgasm feels much weaker than before
- **orgasm without pleasure** (sometimes called orgasmic anhedonia): ejaculation happens normally but without the usual feeling of pleasure
- **"dry" orgasm**: orgasm with little or no semen, as in [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation) or [anejaculation](/sexual-health/mens-health/anejaculation)

These involve the nervous system, hormones and the emotional side of sex. Clinically, difficulty reaching orgasm in men overlaps closely with [delayed ejaculation](/sexual-health/mens-health/delayed-ejaculation). A practical guide in the International Journal of Impotence Research (2023) reports prevalence estimates of delayed ejaculation or delayed orgasm of 4.4% and 7.3% in two studies, and suggests the true figure is likely higher because embarrassment stops many men from seeking help.

## Symptoms

- needing much longer stimulation to reach orgasm
- not reaching orgasm with a partner, or at all
- orgasms that feel weaker, shorter or less satisfying
- ejaculation without the usual pleasure
- little or no semen, or cloudy urine after orgasm
- frustration, loss of interest in sex, or relationship strain

Symptoms can be lifelong or start after a change, such as a new medicine, surgery or illness. See a doctor promptly if orgasm problems start together with new numbness, weakness, or bladder or bowel changes.

## Causes

In one series of men assessed for delayed orgasm or anorgasmia summarised in the 2023 guide, the most common causes were antidepressants called SSRIs (42%), psychological factors (28%), low testosterone (21%), reduced penile sensation (7%) and over-stimulation habits (2%). Often more than one factor is involved.

- **Medicines**: SSRIs and some other antidepressants, antipsychotics, opioids such as methadone, and some blood pressure medicines. See [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).
- **Hormones**: [low testosterone](/sexual-health/hormonal-health/low-testosterone), an underactive thyroid, or high prolactin.
- **Nerve problems**: diabetes, multiple sclerosis, spinal cord injury, and pelvic surgery such as prostate removal.
- **Ageing**: reduced penile sensation with age.
- **Psychological factors**: depression, anxiety, stress, past difficult experiences, cultural or religious conflict about sex, and relationship problems. See [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health).
- **Habits**: a very particular or intense masturbation style can make partnered sex feel less stimulating.
- **Alcohol and recreational drugs**.

## Risk factors

- taking antidepressants or other medicines listed above
- low testosterone or other hormone problems
- diabetes or nerve conditions
- previous prostate or pelvic surgery
- older age
- depression, anxiety or relationship difficulties
- heavy alcohol or drug use

## Types and classification

- **Primary (lifelong)**: orgasm has always been difficult or absent.
- **Secondary (acquired)**: orgasm was possible before but has become difficult.
- **Situational**: orgasm happens in some situations (for example masturbation) but not others.
- **Generalised**: no orgasm in any situation.

There is no single agreed definition of delayed orgasm. The World Health Organization's ICD-11 classification includes absence or marked infrequency of orgasm, or markedly reduced intensity. Painful orgasm is covered on [pain during sex or ejaculation in men](/sexual-health/mens-health/sexual-pain).

## Diagnosis

A careful history and examination are the most important steps. A doctor may ask:

- when the change began and whether it happens during masturbation as well as with a partner
- about all medicines, alcohol and drug use
- about surgery, injuries and conditions such as diabetes
- about mood, stress, relationships and erections

Blood tests may include testosterone, thyroid function and prolactin, and sometimes blood sugar. A urine test after orgasm can check for retrograde ejaculation if little semen is seen. Specialised nerve tests are not usually needed.

**What else it can be**: retrograde ejaculation, anejaculation, low desire ([low libido](/sexual-health/sexual-desire-libido/low-libido)), or erectile dysfunction.

## Conventional medical treatment

There is no single standard treatment, and management focuses on the cause.

- **Medicine review**: your doctor may adjust the dose, timing or type of a medicine if safe. Do not change medicines yourself.
- **Treating underlying conditions**: testosterone treatment if a deficiency is confirmed, or treatment for thyroid or prolactin problems.
- **Treating erection problems**, if present.
- **Sex therapy or counselling**, alone or with a partner, including changing masturbation habits and reducing pressure.
- **Penile vibratory stimulation**: low-risk and may help some men, although evidence is limited.
- **Medicines**: several have been tried by specialists, but evidence comes mainly from small studies, and no medicine is approved by the US FDA specifically for delayed orgasm or anorgasmia.

Therapy can take months, and the effects of a medicine may take weeks to wear off after a change. Many men improve when the cause is found and addressed.

## Lifestyle and prevention

- **Limit alcohol** and avoid recreational drugs.
- **Manage stress and mood**; see [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health).
- **Allow time and focus on pleasure** rather than a goal.
- **Communicate** with your partner about what feels good.
- **Keep long-term conditions well managed**, such as diabetes.
- **Ask about sexual side effects** when starting a new medicine.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for sexual concerns, choosing very dilute remedies to match a person's overall symptoms.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. We found no clinical studies of homoeopathy for orgasm difficulties in men.

!> Homoeopathy has not been shown to help orgasm difficulties and is not a substitute for medical assessment, especially when a medicine or hormone problem may be involved.

## Ayurveda: traditional understanding and evidence

T> Ayurveda addresses sexual function within *vajikarana*, one of its eight branches, aiming at vitality and healthy reproduction, with sexual pleasure seen as an added benefit. It links sexual health to *shukra dhatu* and the balance of the three *doshas*.

S> A 2013 review in the Indian Journal of Psychiatry notes that studies of vajikarana are scarce and lack scientific rigour, and that randomised trials are needed. We found no reliable evidence that Ayurvedic preparations help orgasm difficulties.

!> Ayurveda is not a substitute for medical care. Some Ayurvedic preparations have been found to contain lead, mercury or arsenic. Speak to a doctor before using any preparation, particularly with antidepressants or other medicines.

## Herbal medicine: traditional use and evidence

T> Plant preparations described as aphrodisiacs or "tonics" are used in many traditions to enhance sexual pleasure.

S> We found no good-quality clinical evidence that any herbal product helps orgasm difficulties in men.

!> Herbal products are not a substitute for medical care. Some herbs, such as St John's wort, change how other medicines work, including antidepressants. The US FDA warns that many "sexual enhancement" products contain hidden prescription drugs that can be dangerous, especially with heart medicines.

## When to see a doctor

**Routine appointment**: if orgasm difficulties keep happening, worry you, or affect your relationship.

**Sooner**: if the change began after a new medicine or surgery, or if you notice little or no semen and are trying for a baby.

**Specialist**: you may be referred to a urologist, endocrinologist, sexual health physician or sex therapist.

**Urgent care**: new numbness in the groin, leg weakness, or loss of bladder or bowel control needs same-day medical assessment. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Are orgasm and ejaculation the same thing?

No. Orgasm is the feeling of pleasure and release; ejaculation is the release of semen. They usually happen together but can be separated, for example in a dry orgasm.

### Can antidepressants affect orgasm?

Yes. SSRIs and some other antidepressants commonly delay or dull orgasm. Talk to your prescriber about options and do not stop them suddenly.

### Does low testosterone affect orgasm?

It can. Low testosterone is linked to orgasm problems, often alongside erection problems or delayed ejaculation. A blood test can check.

### Is it normal for orgasm to change with age?

Some change is common, partly because penile sensation decreases with age. A doctor can check for treatable causes if it bothers you.

### Can I orgasm without ejaculating?

Yes. Some men have orgasm with little or no semen, for example after prostate surgery or with retrograde ejaculation. It is usually not harmful, but it can affect fertility.

### Is it all psychological?

No. Medicines, hormones and nerve problems are common causes, although stress and relationship factors often play a part too.

### Is there a medicine that helps?

Specialists sometimes try medicines, but the evidence is limited and none is specifically approved for this. Finding and treating the cause, and sex therapy, are the main approaches.

### Can my partner help?

Yes. Talking openly, reducing pressure and exploring different kinds of stimulation can help. Couples sex therapy can also be useful.

### Can I get help confidentially?

Yes. Doctors and sexual health services discuss orgasm problems often, and your appointment is private.`,
    references: refs(R.ccAnorg, R.nguyenDo, R.smsnaAnej, R.nhsEjac, R.hdDe, R.dalal, R.nccihHomeo, R.nccihAyur, R.nccihSupp, R.fdaTainted),
    related: ["delayed-ejaculation", "anejaculation", "retrograde-ejaculation", "medication-induced-sexual-dysfunction", "low-testosterone", "depression-and-sexual-health"],
  },
];
