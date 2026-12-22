import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Undated pages carry "accessed 2026". Awaiting editorial and clinical review; never publish unreviewed.

const R = {
  nhsEd: "Erectile dysfunction (impotence) – NHS (UK), 2023. https://www.nhs.uk/conditions/erection-problems-erectile-dysfunction/",
  hdEd: "Erectile dysfunction – healthdirect Australia, 2025. https://www.healthdirect.gov.au/conditions/male-health/erectile-dysfunction",
  hmEd: "Erectile dysfunction: causes, diagnosis and treatment – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/erectile-dysfunction",
  niddkEd: "Symptoms and causes of erectile dysfunction – NIDDK, National Institutes of Health (US), 2024. https://www.niddk.nih.gov/health-information/urologic-diseases/erectile-dysfunction/symptoms-causes",
  eau: "EAU Guidelines on Sexual and Reproductive Health – European Association of Urology, 2026. https://uroweb.org/guidelines/sexual-and-reproductive-health",
  auaEd: "Erectile Dysfunction: AUA Guideline – American Urological Association, 2018. https://www.auanet.org/guidelines-and-quality/guidelines/erectile-dysfunction-(ed)-guideline",
  cochraneGinseng: "Ginseng for improving erectile function (Cochrane review CD012654) – Cochrane, 2021. https://www.cochrane.org/CD012654",
  nccihHomeo: "Homeopathy: what you need to know – NCCIH, National Institutes of Health (US), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "Ayurvedic medicine: in depth – NCCIH, National Institutes of Health (US), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihSupp: "Using dietary supplements wisely – NCCIH, National Institutes of Health (US), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely",
  nccihYohimbe: "Yohimbe: usefulness and safety – NCCIH, National Institutes of Health (US), 2025. https://www.nccih.nih.gov/health/yohimbe",
  nccihAshwa: "Ashwagandha: usefulness and safety – NCCIH, National Institutes of Health (US), 2023. https://www.nccih.nih.gov/health/ashwagandha",
  fda: "Sexual enhancement and energy product notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  mlpSexMen: "Sexual problems in men – MedlinePlus, US National Library of Medicine, 2025. https://medlineplus.gov/sexualproblemsinmen.html",
  ccMorning: "Early risers: why men get morning erections – Cleveland Clinic, 2025. https://health.clevelandclinic.org/morning-wood",
  ccEdQa: "Answering common questions about erectile dysfunction – Cleveland Clinic, 2025. https://health.clevelandclinic.org/erectile-dysfunction-questions-answered",
  hmLowT: "Low testosterone (androgen deficiency) – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/low-testosterone",
  ccPerf: "How to overcome sexual performance anxiety – Cleveland Clinic, 2024. https://health.clevelandclinic.org/sexual-performance-anxiety",
  gstt: "Psychosexual clinic – Guy's and St Thomas' NHS Foundation Trust, 2025. https://www.guysandstthomas.nhs.uk/our-services/psychosexual-clinic",
  nhsPriapism: "Priapism (painful erections) – NHS (UK), 2023. https://www.nhs.uk/symptoms/priapism-painful-erections/",
  hmPriapism: "Priapism or prolonged erection: causes and treatment – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/priapism",
  ccPriapism: "Priapism: causes, symptoms, diagnosis and treatment – Cleveland Clinic, 2023. https://my.clevelandclinic.org/health/diseases/10042-priapism",
  auaPriapism: "Diagnosis and Management of Priapism: AUA/SMSNA Guideline – American Urological Association, 2022. https://www.auanet.org/guidelines-and-quality/guidelines/diagnosis-and-management-of-priapism-aua/smsna-guideline-(2022)",
  nhsPeyronie: "Peyronie's disease – NHS (UK), 2024. https://www.nhs.uk/conditions/peyronies-disease/",
  nhsPhimosis: "Tight foreskin (phimosis) – NHS (UK), 2026. https://www.nhs.uk/conditions/phimosis/",
  nhsBalanitis: "Balanitis – NHS (UK), 2023. https://www.nhs.uk/conditions/balanitis/",
  ccPenisPain: "Why you may be having pain in your penis – Cleveland Clinic, 2020. https://health.clevelandclinic.org/why-you-may-be-having-pain-in-your-penis/",
  ccFracture: "Penile fracture: what it is, causes, symptoms and treatment – Cleveland Clinic, 2024. https://my.clevelandclinic.org/health/diseases/21707-penile-fracture",
  nhsGad: "Generalised anxiety disorder (GAD) – NHS (UK), 2024. https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder-gad/",
  hdHelplines: "Mental health helplines – healthdirect Australia, 2025. https://www.healthdirect.gov.au/mental-health-helplines",
  teleManas: "Tele MANAS – mental health support – JIPMER, Government of India, accessed 2026. https://jipmer.edu.in/Tele-MANAS",
  whoSexual: "Sexual health – World Health Organization, accessed 2026. https://www.who.int/health-topics/sexual-health",
  nhsBdd: "Body dysmorphic disorder (BDD) – NHS (UK), 2023. https://www.nhs.uk/mental-health/conditions/body-dysmorphia/",
};
const refs = (...lines: string[]) => lines.join("\n");

export const SH_MEN_ERECTION: ShSeedArticle[] = [
  // ------------------------------------------------------------------ 1
  {
    slug: "erectile-dysfunction",
    summary:
      "Erectile dysfunction (ED) means regularly finding it hard to get or keep an erection firm enough for satisfying sex. It is common, it can be treated, and it can be an early sign of heart disease or diabetes, so a confidential check with a doctor is worthwhile.",
    seoTitle: "Erectile dysfunction (ED): causes, checks and treatment",
    seoDescription:
      "What erectile dysfunction is, its physical and psychological causes, why it can signal heart disease or diabetes, and how doctors assess and treat it.",
    facts: `Also called: ED, impotence, erection problems
Common signs: difficulty getting an erection, losing it before or during sex, softer erections
See a doctor: if it keeps happening, or worries you or your partner
Urgent: an erection lasting more than 3 to 4 hours, or chest pain during sex`,
    body: `## Overview

**Erectile dysfunction** (ED), still sometimes called impotence, is a persistent difficulty getting or keeping an erection firm enough for satisfactory sexual activity. Occasional difficulty is very common and usually nothing to worry about, for example when tired, stressed or after alcohol. ED describes a problem that keeps happening.

An erection depends on several body systems working together: healthy blood vessels that let blood flow into the spongy tissue of the penis, nerves that carry signals from the brain and spinal cord, hormones such as testosterone, and a relaxed state of mind. A problem in any of these can affect erections, and often more than one is involved.

ED affects people with a penis, including men and trans and non-binary people. healthdirect Australia describes it as very common, affecting more than 1 in 10 males, and it becomes more common with age. Healthy Male (Andrology Australia) reports that more than half of Australian men over 50 have some degree of ED, and that up to 10% of men under 40 are affected.

!> ED can be an **early warning sign of heart disease, diabetes, high blood pressure or high cholesterol**. The blood vessels of the penis are small and may show narrowing before those of the heart. A medical check matters even if the erection problem itself does not bother you.

## Symptoms

The main symptoms are:

- erections that happen sometimes but not every time sex is wanted
- erections that do not last long enough for sex
- erections that are softer than before
- being unable to get an erection at all

Related effects are common too: worry before sex, avoiding intimacy, lower confidence or tension in a relationship. Some people notice that erections are still normal on waking or during masturbation but not with a partner; this pattern can point towards a psychological contribution (see [situational erectile dysfunction](/sexual-health/mens-health/situational-erectile-dysfunction)).

Symptoms vary. Some people notice a slow change over months or years, which is more typical of blood vessel causes; others notice a sudden change linked to a stressful event, a new medicine or an injury.

Symptoms that need **urgent** attention: an erection that will not go down after 3 to 4 hours (priapism), chest pain, severe breathlessness or feeling faint during sex, or sudden severe pain and swelling of the penis after an injury.

## Causes

ED usually has more than one cause. The US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) and NHS list these main groups.

### Physical causes

- **Blood vessel disease**: narrowing of the arteries (atherosclerosis), high blood pressure, high cholesterol, heart disease and stroke.
- **Diabetes**: damages blood vessels and nerves. Healthy Male notes that people with diabetes are more than twice as likely to have ED. See [diabetes and sexual health](/sexual-health/sexual-performance/diabetes-and-sexual-health).
- **Hormone problems**: [low testosterone](/sexual-health/hormonal-health/low-testosterone) or thyroid imbalance.
- **Nerve problems**: multiple sclerosis, spinal cord injury, Parkinson's disease, or damage from pelvic surgery.
- **Penis and prostate conditions**: [Peyronie's disease](/sexual-health/mens-health/peyronies-disease), enlarged prostate, and treatment for prostate cancer.
- **Other long-term conditions**: chronic kidney disease, obesity and chronic lung disease (COPD).

### Medicines

ED can be a side effect of some antidepressants, blood pressure medicines and diuretics ("water tablets"), antihistamines, some pain relievers, sedatives, chemotherapy and hormone medicines. Never stop or change a prescribed medicine on your own; talk to the prescriber. See [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).

### Psychological and relationship factors

Anxiety, depression, stress, loneliness, low self-esteem, negative body image and relationship problems can cause ED or make it worse. Worry about sex itself ([performance anxiety](/sexual-health/sexual-performance/performance-anxiety)) is most common early in a new relationship.

### Lifestyle

Smoking, drinking too much alcohol, recreational drugs and too little physical activity all raise the risk.

## Risk factors

- **Age**: ED becomes more common with age, mostly because the conditions and medicines that cause it become more common, not because of ageing itself.
- **Heart and metabolic health**: high blood pressure, diabetes, high cholesterol, cardiovascular disease, obesity and metabolic syndrome.
- **Sleep disorders**, which healthdirect lists among contributing conditions.
- **Smoking, heavy drinking and drug use.**
- **Pelvic surgery or radiotherapy**, especially for prostate cancer.
- **Mental health**: depression and anxiety.
- **Long hours of cycling**: the NHS suggests a break if you cycle a lot each week and notice problems.

## Types and classification

Doctors often describe ED by its main cause:

- **Organic (physical) ED**: due to blood vessel, nerve, hormone or structural problems, or medicines. It usually develops gradually and affects erections in all situations.
- **Psychogenic ED**: mainly due to psychological factors. It often starts suddenly and may be situational, with normal erections at other times.
- **Mixed ED**: physical and psychological factors together, which is very common. A physical problem often leads to worry, which then makes the problem worse.

ED can also be described as **lifelong** (present since sexual activity began) or **acquired** (developing after a time of normal erections), and as **mild, moderate or severe**. Doctors sometimes use short validated questionnaires to rate severity and follow progress.

## Diagnosis

A doctor will usually:

- **Take a history**: how long it has been happening, whether erections occur on waking or with masturbation, your general health, medicines, alcohol, smoking, drugs, mood, stress and relationships. healthdirect notes the doctor may offer to talk with your partner too.
- **Examine you**: blood pressure, weight and waist, and the genitals.
- **Order tests**: commonly blood sugar and cholesterol, and sometimes a morning testosterone level or thyroid test.
- **Assess heart risk**, because ED and heart disease share causes.
- **Refer** to a urologist (specialist in the urinary and male reproductive system) or a sexual health or psychosexual service if needed. Specialists may use an ultrasound scan of the penis's blood flow.

What else it can be: low sexual desire ([low libido](/sexual-health/sexual-desire-libido/low-libido)), ejaculation problems such as [premature ejaculation](/sexual-health/mens-health/premature-ejaculation), pain with erections, or Peyronie's disease.

## Conventional medical treatment

Treatment depends on the cause and on your preferences. The American Urological Association's guideline puts **shared decision-making** at the centre: people should hear about all suitable options and may choose to start with any of them, or with none.

- **Treating underlying problems**: blood pressure, diabetes, cholesterol and hormone problems. If low testosterone is found, it is usually treated first.
- **Medicine review**: your doctor may suggest an alternative if a medicine is contributing.
- **Psychological therapy**: cognitive behavioural therapy (CBT, a talking therapy that works on unhelpful thoughts and habits) or sex therapy, alone or with a partner.
- **PDE5 inhibitor tablets**: prescription medicines that increase blood flow to the penis when you are sexually aroused. They do not increase desire. A doctor checks they are safe for you first.
- **Injections into the penis**, taught by a health professional, when tablets do not work or are unsuitable.
- **Vacuum devices** that draw blood into the penis, sometimes with a ring at the base.
- **Penile implants** placed by surgery, usually considered when other options have not worked.

Low-intensity shockwave therapy and platelet-rich plasma injections are offered in some clinics, but Healthy Male states they lack good evidence of effectiveness and safety.

!> **PDE5 inhibitors must never be taken with nitrate medicines** (often used for chest pain). Together they can cause a dangerous fall in blood pressure. Tell every doctor and pharmacist about all the medicines you use.

Most people find an option that helps, especially when underlying health problems are treated as well.

## Lifestyle and prevention

The NHS and healthdirect recommend steps that also protect the heart:

- **Stop smoking**, which damages blood vessels.
- **Move every day** and build up regular exercise.
- **Eat a balanced diet** and aim for a healthy weight and waist.
- **Keep alcohol low** and avoid recreational drugs.
- **Sleep well** and seek help if you snore heavily or feel unrefreshed.
- **Manage stress and anxiety**, and talk openly with your partner.
- **Keep up with health checks** for blood pressure, blood sugar and cholesterol.

!> Avoid buying erection medicines online without a prescription. The NHS warns that many websites sell fake medicines.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is used traditionally for many complaints, including sexual concerns, using highly diluted preparations chosen for the individual.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence to support homoeopathy as an effective treatment for any specific health condition. There is no reliable clinical evidence that it helps erectile dysfunction.

!> Homoeopathy is no substitute for a medical assessment or treatment. Because ED can be an early sign of heart disease or diabetes, do not delay seeing a doctor. NCCIH also notes that some products labelled homoeopathic contain substantial amounts of active ingredients.

## Ayurveda: traditional understanding and evidence

T> In Ayurveda, sexual health is linked to overall vitality, digestion and balance. A traditional branch called *vajikarana* deals with vitality and reproduction, and *shukra dhatu* describes reproductive tissue. Advice usually covers daily routine, diet, sleep and stress.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches, and there is no reliable evidence that Ayurvedic preparations help ED.

!> Ayurveda is not a substitute for medical assessment or treatment of ED. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Ask your doctor before using any product, especially if you take other medicines, have a long-term condition, or are planning a pregnancy with a partner. In India, the Drugs and Magic Remedies Act prohibits advertising remedies for impotence; this page is education only.

## Herbal medicine: traditional use and evidence

T> Many herbs have been used traditionally for sexual vitality. Ginseng and yohimbe bark are two of the best known.

S> A 2021 Cochrane review of nine trials (587 men with mild to moderate ED) found ginseng may have only a trivial effect on erectile function compared with a dummy pill, based on low-certainty evidence. NCCIH states there is not enough research to show whether yohimbe helps ED, and links its main component to irregular heartbeat, blood pressure problems, heart attacks and seizures.

!> Herbal products are not proven treatments for ED and are no substitute for medical care. Regulators such as the US FDA have repeatedly found "sexual enhancement" products contaminated with hidden prescription drugs, which can be dangerous with heart medicines. Herbs can interact with medicines for blood pressure, diabetes, blood thinning and depression, and many have not been tested in pregnancy.

## When to see a doctor

- **Routine visit**: if erection problems keep happening, cause distress, or are new and you have heart risk factors such as smoking, diabetes or high blood pressure.
- **Specialist**: your doctor may refer you to a urologist, an endocrinologist (hormone specialist) or a psychosexual therapist.
- **Urgent care**: sudden ED after an injury to the pelvis, back or penis.
- **Emergency**: an erection lasting more than 3 to 4 hours ([priapism](/sexual-health/mens-health/priapism)), or chest pain, severe breathlessness or fainting during sex.

E> An erection that will not go down after 3 to 4 hours, or chest pain during sex, is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

For confidential support, see [private help](/sexual-health/private-help).

## Frequently asked questions

### Is erectile dysfunction just part of getting older?

It becomes more common with age, mainly because heart disease, diabetes and medicines that affect erections become more common. It is not something you simply have to accept. It can be assessed and treated at any age.

### Can young men get ED?

Yes. Healthy Male reports that up to 10% of men under 40 are affected. Stress, anxiety, depression and lifestyle are common contributors in younger men, but physical causes still need to be checked.

### Why would a doctor check my heart for an erection problem?

The blood vessels in the penis are narrower than those of the heart, so narrowing may show up as ED first. People with ED have a higher risk of heart disease and stroke. Checking blood pressure, blood sugar and cholesterol can find problems early.

### Do ED tablets increase sexual desire?

No. PDE5 inhibitors help blood flow when you are already aroused. They do not create desire, so sexual stimulation is still needed.

### Is it safe to buy ED medicines online?

Buying without a prescription is risky. Medicines sold this way may be fake or contain the wrong ingredients, and a doctor needs to check they are safe with your heart and your other medicines.

### Can ED be caused by stress alone?

Yes, stress, anxiety and relationship worries can cause ED on their own. Often, though, physical and psychological factors combine, so a check for physical causes is still worthwhile.

### Will losing weight or stopping smoking help?

For many people, yes. Stopping smoking, exercising, eating well and losing weight improve blood vessel health and may help prevent some causes of ED. They also lower the risk of heart disease.

### Is ED permanent?

Often it is not. ED linked to stress, medicines or lifestyle frequently improves when the cause is addressed. Even when the cause cannot be reversed, treatments usually allow satisfying sex.`,
    references: refs(R.nhsEd, R.hdEd, R.hmEd, R.niddkEd, R.auaEd, R.cochraneGinseng, R.nccihYohimbe, R.nccihHomeo, R.nccihAyur, R.fda),
    related: ["erection-problems", "situational-erectile-dysfunction", "performance-anxiety", "diabetes-and-sexual-health", "low-testosterone", "cardiovascular-disease-and-sexual-health"],
  },
  // ------------------------------------------------------------------ 2
  {
    slug: "erection-problems",
    summary:
      "Losing an erection during sex, or erections that are softer than usual, happen to almost everyone with a penis now and then. When it keeps happening it is called erectile dysfunction. This page explains common causes, simple checks and when to see a doctor.",
    seoTitle: "Difficulty keeping an erection: causes and when to get help",
    seoDescription:
      "Why erections can fade or feel softer, how this relates to erectile dysfunction, the checks doctors use, and when to seek help.",
    facts: `Also called: losing an erection, weak or soft erections
Common signs: erection fades during sex, softer erections, needing more stimulation
See a doctor: if it keeps happening for several weeks or causes distress
Urgent: an erection lasting more than 3 to 4 hours`,
    body: `## Overview

Difficulty keeping an erection means getting an erection but losing it before or during sex, or having erections that are not firm enough. It is one form of erection problem. When it happens regularly, doctors call it **erectile dysfunction** (ED); the full guide is [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction).

Keeping an erection relies on blood flowing into the erectile tissue of the penis and staying there while you remain aroused. This depends on healthy blood vessels and nerves, hormones, and attention staying on sexual feelings rather than worries.

It affects people with a penis of all ages. MedlinePlus notes that occasional problems with sexual function are common, and that problems lasting months, or causing distress to you or a partner, are a reason to see a health professional.

## Symptoms

- getting an erection but losing it before penetration or during sex
- erections that are softer than before
- needing more stimulation than usual to get or keep an erection
- erections that are fine during masturbation or on waking but fade with a partner
- worry, frustration or avoiding sex because of the problem

Early on, the problem may come and go. When it is persistent, or erections are never firm, a physical cause is more likely.

Get **urgent** help for an erection lasting more than 3 to 4 hours, or for sudden pain, swelling and bruising after an injury to the erect penis.

## Causes

### Everyday and psychological causes

- tiredness, stress and distraction
- anxiety about performance, which can make an erection fade as soon as you start worrying
- relationship difficulties
- depression or low self-esteem
- alcohol and recreational drugs

### Physical causes

- blood vessel problems linked to smoking, high blood pressure, high cholesterol or diabetes
- hormone problems such as low testosterone or thyroid disease
- nerve damage from diabetes, surgery or spinal conditions
- [Peyronie's disease](/sexual-health/mens-health/peyronies-disease), which can make keeping an erection harder

### Medicines

Some antidepressants, blood pressure medicines, diuretics, antihistamines, sedatives and others can affect erections (NIDDK). Do not change a prescribed medicine yourself; discuss it with the prescriber.

## Risk factors

- getting older, mainly because health conditions become more common
- smoking, heavy drinking, recreational drugs and little exercise
- extra weight around the waist
- diabetes, heart disease, high blood pressure or high cholesterol
- anxiety, depression and stress
- a new relationship, when performance anxiety is most common
- poor sleep and sleep disorders

## Types and classification

There is no separate medical classification for difficulty keeping an erection; doctors assess it as part of erectile dysfunction:

- **Occasional**: linked to obvious triggers such as alcohol or tiredness. Usually not a cause for concern.
- **Situational**: happens only in some situations, for example with a partner but not alone. Often linked to anxiety. See [situational erectile dysfunction](/sexual-health/mens-health/situational-erectile-dysfunction).
- **Persistent ED**: happens most of the time and may be organic (physical), psychogenic (psychological) or mixed.

Problems can be **acute** (recent, after a clear trigger) or **chronic** (lasting months or longer). Losing an erection very quickly can sometimes be confused with ejaculating sooner than wanted; see [premature ejaculation](/sexual-health/mens-health/premature-ejaculation).

## Diagnosis

A doctor will usually ask:

- when the problem started and whether it is getting worse
- whether you have erections on waking or with masturbation
- about your general health, medicines, alcohol, smoking and drug use
- about mood, stress and your relationship

They may check blood pressure, weight and the genitals, and suggest blood tests such as blood sugar, cholesterol and sometimes testosterone. healthdirect notes that imaging such as ultrasound and referral to a urologist are sometimes needed.

What else it can be: [premature ejaculation](/sexual-health/mens-health/premature-ejaculation), low desire, pain during erection, or medicine side effects.

## Conventional medical treatment

Treatment depends on the cause:

- **Lifestyle changes** and treatment of heart, blood sugar or hormone problems.
- **Medicine review** by your doctor.
- **Talking therapy**, such as CBT or sex therapy, especially when anxiety plays a part. Therapy can help break the cycle of worry and lost erections.
- **PDE5 inhibitor tablets** on prescription, which help blood flow when you are aroused. They must never be taken with nitrate medicines for chest pain.
- **Other options** a specialist may discuss: injections into the penis, vacuum devices, penile rings and, rarely, implants.

Many people improve once underlying health issues and anxiety are addressed.

## Lifestyle and prevention

- Stop smoking.
- Keep alcohol low, especially before sex.
- Be active every day and aim for a healthy weight.
- Eat a balanced diet that supports heart health.
- Prioritise sleep.
- Reduce pressure around sex: focus on touch and closeness rather than on the erection.
- Talk with your partner; it often eases worry on both sides.

## Homoeopathy: traditional use and evidence

T> Homoeopathy has been used traditionally for sexual concerns, including weak erections.

S> NCCIH states that there is little evidence to support homoeopathy as an effective treatment for any specific health condition, and no reliable clinical evidence shows it helps keep an erection.

!> Homoeopathy does not take the place of a medical check or treatment. Because erection problems can signal heart disease or diabetes, see a doctor rather than relying on remedies.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links erectile strength to overall vitality and *shukra dhatu*, with stress, poor digestion and exhaustion seen as weakening it. Traditional advice focuses on routine, diet, rest and calm.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches, and there is no reliable evidence that Ayurvedic preparations help erection problems.

!> Ayurveda is not a substitute for medical assessment. Some Ayurvedic products contain heavy metals such as lead and mercury. Talk to your doctor before using any product, especially if you take other medicines.

## Herbal medicine: traditional use and evidence

T> Herbs such as ginseng have long been used in traditional systems to support sexual vitality.

S> A 2021 Cochrane review found ginseng may have only a trivial effect on erectile function compared with a dummy pill, with low-certainty evidence and no comparison against standard treatments.

!> Herbal products are not proven treatments and are no substitute for medical care. NCCIH warns that products promoted for sexual enhancement may contain prescription drugs not allowed in supplements, and the US FDA has issued many such warnings. Herbs can interact with heart, blood pressure, diabetes and antidepressant medicines.

## When to see a doctor

- **Routine visit**: if the problem keeps happening for several weeks, causes distress, or is new and you have heart risk factors.
- **Specialist**: a urologist, hormone specialist or psychosexual therapist if your doctor suggests it.
- **Urgent care**: sudden problems after an injury to the penis, pelvis or back.
- **Emergency**: an erection lasting more than 3 to 4 hours, or a "pop" with sudden pain, swelling and bruising of the erect penis.

E> An erection lasting more than 3 to 4 hours, or sudden pain and swelling after an injury to the erect penis, is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Is losing an erection now and then normal?

Yes. Tiredness, stress, alcohol and distraction can all cause it. It only needs checking if it keeps happening or worries you.

### What is the difference between this and erectile dysfunction?

Erectile dysfunction is the medical name for erection problems that happen regularly. Difficulty keeping an erection is one of its forms.

### I can get an erection but lose it when I put on a condom. Why?

This is common and often linked to a pause in stimulation and a moment of worry. Practising putting on a condom, keeping touch going and trying different sizes or types can help. If it keeps happening, a doctor or sex therapist can advise.

### Does alcohol make it harder to keep an erection?

Yes. Drinking too much alcohol is a recognised cause of erection problems, even though some people drink to relax before sex.

### Can anxiety make an erection fade?

Yes. The stress response works against the relaxation that erections need. Worry about losing the erection can make it more likely, which is why anxiety and erection problems often feed each other.

### Do morning erections mean the problem is not physical?

Normal morning erections suggest the blood vessels and nerves are working, so anxiety may play a larger part. A doctor may still check for physical causes. See [morning erection problems](/sexual-health/mens-health/morning-erection-problems).

### Can medicines cause this?

Yes. Some antidepressants, blood pressure medicines and others can affect erections. Your doctor may be able to suggest an alternative; do not stop a medicine yourself.

### Will it get better on its own?

Problems linked to a clear short-term cause often settle. If it keeps happening, getting checked is wise, because effective help is available and an underlying condition may need treatment.`,
    references: refs(R.nhsEd, R.hdEd, R.niddkEd, R.mlpSexMen, R.hmEd, R.cochraneGinseng, R.nccihHomeo, R.nccihAyur, R.nccihSupp),
    related: ["erectile-dysfunction", "situational-erectile-dysfunction", "performance-anxiety", "morning-erection-problems", "premature-ejaculation"],
  },
  // ------------------------------------------------------------------ 3
  {
    slug: "morning-erection-problems",
    summary:
      "Erections during sleep and on waking are a normal part of healthy sexual function. Noticing fewer morning erections than before can be linked to sleep, stress, hormones or the early stages of erectile dysfunction. It is worth mentioning to a doctor, especially if other changes come with it.",
    seoTitle: "Morning erection problems: what fewer morning erections mean",
    seoDescription:
      "Why erections happen during sleep, what a loss of morning erections may mean, links with sleep, hormones and ED, and when to see a doctor.",
    facts: `Also called: loss of morning erections, nocturnal erections, nocturnal penile tumescence
What is normal: several erections each night, mostly during dreaming (REM) sleep
See a doctor: if you rarely have morning erections, or they stop along with other changes
Urgent: a morning erection that will not go down or becomes painful`,
    body: `## Overview

The medical name for erections during sleep is **nocturnal penile tumescence**; the everyday name is morning erections. Cleveland Clinic explains that the penis may become erect and then soft several times during a night, mostly during the dreaming stage of sleep called **REM** (rapid eye movement) sleep. People notice them mainly when they wake during or just after one.

These erections happen without sexual thoughts. They involve the same blood vessels, nerves and hormones as any other erection, and testosterone, which tends to rise during sleep, plays a part. Similar overnight changes happen in women and people with a clitoris (nocturnal clitoral swelling and vaginal lubrication).

"Morning erection problems" means noticing that morning erections have become rare, weaker, or stopped. This is not a disease in itself but can be a useful clue to sleep, hormone or blood vessel health. This page is about people with a penis.

## Symptoms

- waking with an erection less often than before
- morning erections that are softer than they used to be
- no morning erections for a long period

Changes that often come with it and are worth noticing:

- difficulty getting or keeping an erection during sex ([erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction))
- lower sex drive
- tiredness, poor sleep or loud snoring
- low mood or high stress

Morning erections naturally vary from night to night. Waking at a different stage of sleep, drinking alcohol the night before or broken sleep can all mean you do not notice one. A change matters more if it persists over weeks.

An erection on waking that will not go down, or becomes painful, needs **urgent** attention (see [priapism](/sexual-health/mens-health/priapism)).

## Causes

Cleveland Clinic notes that rarely having morning erections can be an early sign of erectile dysfunction or hormone problems, and may also reflect sleep disorders or stress. Possible contributors include:

- **Sleep problems**: short or broken sleep and sleep disorders reduce REM sleep. healthdirect lists sleep disorders among conditions linked to ED.
- **Hormones**: [low testosterone](/sexual-health/hormonal-health/low-testosterone) can mean erections happen less often (Healthy Male).
- **Blood vessel disease**: from smoking, diabetes, high blood pressure or high cholesterol, the same causes as physical ED.
- **Nerve damage**: for example from diabetes, spinal problems or pelvic surgery.
- **Medicines**: some antidepressants, blood pressure medicines, sedatives and others (NIDDK).
- **Alcohol and recreational drugs.**
- **Stress, depression and anxiety**, which can affect both sleep and erections.

## Risk factors

- older age
- diabetes, heart disease, high blood pressure, high cholesterol or obesity
- smoking and heavy drinking
- sleep disorders, shift work or chronically short sleep
- medicines with sexual side effects
- depression and long-term stress

## Types and classification

There is no formal classification of morning erection problems. Doctors think about the pattern:

- **Morning erections present, but erection problems with a partner**: suggests psychological factors such as anxiety may play a large part. A Cleveland Clinic urologist describes this pattern as often situational and anxiety-based rather than a blood flow problem. See [situational erectile dysfunction](/sexual-health/mens-health/situational-erectile-dysfunction).
- **Morning erections reduced along with erection problems at all times**: makes a physical cause more likely, such as blood vessel, nerve or hormone problems.
- **Reduced morning erections with low desire and tiredness**: raises the question of low testosterone, sleep problems or depression.

Doctors use this as a clue, not a test on its own: the presence of morning erections does not rule out a physical problem, and their absence does not prove one.

## Diagnosis

A doctor will usually ask about:

- how long you have noticed the change and whether erections during sex have changed too
- sleep, snoring, daytime sleepiness and shift work
- desire, energy, mood and stress
- medicines, alcohol, smoking and drugs

They may examine you and suggest blood tests such as blood sugar, cholesterol and testosterone. If a sleep disorder is suspected, they may arrange a sleep assessment. Referral to a urologist or a hormone specialist is sometimes needed.

What else it can be: simply not noticing erections because of when you wake, alcohol the night before, or normal variation.

## Conventional medical treatment

Treatment depends on what is found:

- **Sleep problems** are treated directly, for example by improving sleep habits or treating a sleep disorder.
- **Low testosterone** confirmed on testing may be treated by a doctor after discussing benefits and risks.
- **Heart and metabolic risk factors** such as diabetes, blood pressure and cholesterol are managed.
- **Medicines** that may contribute can be reviewed by the prescriber.
- **Erectile dysfunction**, if present, can be treated with talking therapy, PDE5 inhibitor tablets on prescription, or other options described on the [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction) page.
- **Stress, anxiety or depression** can be helped with talking therapy and, where needed, other treatment.

If no cause is found and sex is unaffected, reassurance and watching for change may be all that is needed.

## Lifestyle and prevention

- Aim for regular, enough sleep, with a consistent bedtime.
- Cut down alcohol, especially in the evening.
- Stop smoking.
- Be active most days and aim for a healthy weight.
- Eat a balanced diet that supports heart health.
- Find ways to manage stress, such as exercise, breathing practices or talking to someone.
- Keep up with checks for blood pressure, blood sugar and cholesterol.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for low vitality and sexual concerns.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition. There is no research showing it restores morning erections.

!> Homoeopathy is not a substitute for a medical check. A loss of morning erections can point to sleep, hormone or blood vessel problems that need proper assessment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda places great weight on sleep (*nidra*), daily routine and digestion as foundations of vitality, including sexual vitality linked to *shukra dhatu*.

S> Regular sleep and routine are sensible for health, but NCCIH notes few well-designed trials of Ayurvedic approaches, and none shows that Ayurvedic preparations restore morning erections.

!> Ayurvedic advice on routine may support general wellbeing alongside medical care, never instead of it. Some Ayurvedic products contain lead, mercury or arsenic; check with a doctor before using any product.

## Herbal medicine: traditional use and evidence

T> Various herbs are used traditionally for male vitality, energy and sleep.

S> There is no good clinical evidence that any herb restores morning erections. Evidence for herbs in erectile dysfunction is limited and of low certainty.

!> Herbal products are no substitute for medical assessment. Products sold for "male vitality" may contain hidden prescription drugs, and herbs can interact with medicines for blood pressure, diabetes, depression or blood thinning. Ask a doctor or pharmacist first.

## When to see a doctor

- **Routine visit**: if you rarely have morning erections, especially if erections during sex have also changed, or you have low desire, tiredness or low mood. Cleveland Clinic advises talking to a healthcare provider if morning erections have become rare.
- **Specialist**: a urologist, hormone specialist or sleep specialist if your doctor suggests it.
- **Urgent care**: very loud snoring with pauses in breathing and severe daytime sleepiness, especially if you drive.
- **Emergency**: an erection that will not go down after 3 to 4 hours, or becomes very painful.

## Frequently asked questions

### Is it normal not to have a morning erection every day?

Yes. Whether you notice one depends partly on which stage of sleep you wake from. Alcohol, poor sleep and stress can also make a difference. A lasting change over weeks is more meaningful than the odd morning.

### Why do erections happen during sleep?

They happen mostly during REM, the dreaming stage of sleep, several times a night. They are a normal part of how the body works and do not depend on sexual dreams.

### Does losing morning erections mean I have erectile dysfunction?

Not necessarily. It can be an early sign of ED or hormone problems, but it can also reflect sleep, stress or simply not noticing. A doctor can help work out the cause.

### Can low testosterone affect morning erections?

Testosterone plays a part in erections, and low levels can mean erections happen less often. A blood test is needed to diagnose low testosterone; symptoms alone are not enough.

### If I have morning erections but problems with my partner, what does that mean?

It suggests the blood vessels and nerves are working, so anxiety or relationship factors may play a large role. Talking therapy or sex therapy often helps. A doctor may still check your general health.

### Can poor sleep reduce morning erections?

Yes. Sleep disorders and stress are among the possible reasons, and short or broken sleep reduces dreaming sleep. Improving sleep is good for many aspects of health.

### Do morning erections disappear with age?

Erection problems become more common with age, largely because of health conditions that also become more common. A lasting loss of morning erections is worth discussing with a doctor at any age.

### Do women have something similar?

Yes. Cleveland Clinic describes overnight swelling of the clitoris and vaginal lubrication during sleep, which is the equivalent process.

### What if a morning erection does not go away?

Most fade soon after waking. An erection lasting more than 3 to 4 hours, or one that is painful, needs emergency care.`,
    references: refs(R.ccMorning, R.ccEdQa, R.nhsEd, R.hdEd, R.niddkEd, R.hmLowT, R.nccihHomeo, R.nccihAyur),
    related: ["erectile-dysfunction", "low-testosterone", "situational-erectile-dysfunction", "erection-problems", "stress-and-sexual-health"],
  },
  // ------------------------------------------------------------------ 4
  {
    slug: "situational-erectile-dysfunction",
    summary:
      "Situational erectile dysfunction means erection problems that happen only in certain situations, for example with a partner but not alone. It is usually linked to anxiety, stress or relationship factors, and it often improves with information, talking therapy and reducing pressure.",
    seoTitle: "Situational erectile dysfunction: causes and support",
    seoDescription:
      "Why erections can work in some situations but not others, the role of anxiety and stress, how it is assessed and the help available.",
    facts: `Also called: psychogenic erectile dysfunction (situational type)
Common signs: normal erections alone or on waking, problems with a partner or in certain settings
See a doctor: if it keeps happening or causes distress
Helpful: talking therapy, sex therapy, open communication`,
    body: `## Overview

**Situational erectile dysfunction** means difficulty getting or keeping an erection only in particular situations, while erections work normally at other times. A common example is having normal erections on waking or during masturbation but losing them with a partner, or only with a new partner.

Doctors classify erectile dysfunction (ED) as mainly physical (organic), mainly psychological (psychogenic) or mixed. Situational ED is usually psychogenic: the blood vessels and nerves can work, but anxiety, stress or other psychological factors interfere. A Cleveland Clinic urologist describes men who report good morning erections but difficulty with a partner as having ED that is "often situational and anxiety-based rather than related to a blood flow issue".

It can affect people with a penis at any age, and performance anxiety is most common early in a new relationship (healthdirect). See also the main guide to [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction).

## Symptoms

- erection problems with a partner, but normal erections alone or on waking
- problems only with a new partner, or only in certain settings (for example, when rushed or worried about being overheard)
- losing an erection when attention shifts to "will it work?"
- problems that began suddenly after a stressful event or one difficult experience
- worry before sex, avoiding intimacy, or feeling embarrassed

Symptoms often come and go with stress levels. If erections are weak in all situations, including on waking and alone, a physical cause becomes more likely and should be checked.

## Causes

Psychological and situational factors listed by NIDDK, healthdirect and Cleveland Clinic include:

- **Performance anxiety**: worry about getting or keeping an erection, pleasing a partner or how long sex lasts. healthdirect notes it is most common early in a new relationship. See [sexual performance anxiety](/sexual-health/sexual-performance/performance-anxiety).
- **A past difficult experience**, which then creates fear of it happening again.
- **Stress** from work, money, exams or family.
- **Relationship difficulties**: conflict, resentment or poor communication.
- **Depression, anxiety and low self-esteem**, including negative body image.
- **Past trauma or abuse.**
- **Guilt or conflicting beliefs about sex.**
- **Alcohol or drugs** in particular settings.

The pattern often becomes a cycle: one difficult experience leads to worry, worry triggers the body's stress response, and the stress response makes the erection harder to keep.

## Risk factors

- a new relationship
- high stress or major life changes
- anxiety or depression
- previous sexual difficulties or negative experiences
- unrealistic expectations, for example from comparisons with pornography
- relationship conflict
- heavy drinking

Physical risk factors (smoking, diabetes, heart disease) can add to the problem, so situational and physical causes can coexist.

## Types and classification

Psychogenic ED is often described as:

- **Situational**: happens with certain partners, situations or kinds of stimulation, but not others.
- **Generalised**: happens in most or all situations despite no clear physical cause.

It may be **lifelong** (since sexual activity began) or **acquired** (starting after a time without problems), and **acute** or **chronic**. Many people have **mixed ED**, with a small physical contribution and a larger psychological one.

## Diagnosis

A doctor will usually take a careful history:

- in which situations erections work and in which they do not
- whether morning erections and erections with masturbation are normal
- when it started and what was happening in your life
- mood, stress, anxiety, relationships and expectations
- general health, medicines, alcohol and drug use

The NHS notes that, depending on the cause, some people still get erections at other times, such as when they wake up. A doctor will still usually check blood pressure and may suggest basic blood tests such as blood sugar and cholesterol, because physical and psychological factors often combine. Referral to a psychosexual therapist or sexual health service may be offered.

What else it can be: [premature ejaculation](/sexual-health/mens-health/premature-ejaculation), [low libido](/sexual-health/sexual-desire-libido/low-libido), medicine side effects, or early physical ED.

## Conventional medical treatment

- **Information and reassurance**: understanding that erections can be disrupted by anxiety, and that this is common and treatable, often eases pressure.
- **Sex therapy (psychosexual therapy)**: alone or with a partner. NHS psychosexual services such as Guy's and St Thomas' use a combination of behavioural exercises, CBT and counselling. Exercises often temporarily take intercourse "off the table" to remove pressure and rebuild confidence through touch.
- **Cognitive behavioural therapy (CBT)**: helps change anxious thoughts and avoidance.
- **Couples or relationship counselling** when relationship issues are involved.
- **Treatment for anxiety or depression** if present.
- **Medicines and devices for ED**: Cleveland Clinic lists these among the options for performance-related erection problems. A doctor may discuss PDE5 inhibitor tablets after checking they are safe; they work best alongside help with the underlying worry.

Outcomes are generally good, especially when the problem is recent and partners are supportive.

## Lifestyle and prevention

- Learn how arousal works; anxiety and arousal compete with each other.
- Shift attention from the erection to sensation, touch and closeness.
- Talk openly with your partner so they do not assume it is their fault (advice also given by Cleveland Clinic).
- Avoid heavy drinking before sex.
- Manage general stress: exercise, sleep, breathing practices and time for relaxation.
- Limit comparisons with pornography, which can set unrealistic expectations.
- Stay physically healthy, because physical and psychological factors add up.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for nervousness and sexual anxiety.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, including anxiety or erection problems.

!> Homoeopathy is no substitute for talking therapy or a medical check. Effective psychological help is available and should not be delayed.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links anxiety and restlessness to an excess of *vata*, and recommends calming routines, regular meals, rest, breathing practices (*pranayama*) and meditation.

S> Breathing and relaxation practices may help general stress, but there is no reliable evidence that Ayurvedic preparations help situational ED.

!> Ayurvedic practices may support relaxation alongside proper care, but they do not take the place of psychological therapy or medical assessment. Avoid unregulated products; some contain heavy metals.

## Herbal medicine: traditional use and evidence

T> Some herbs are used traditionally to calm the nerves or support sexual vitality.

S> There is no good clinical evidence that any herb treats situational or anxiety-related ED.

!> Herbal products are no substitute for proper care. Regulators such as the US FDA have repeatedly found "sexual enhancement" products contaminated with hidden prescription drugs, which can be dangerous, especially with heart medicines. Some herbs also interact with antidepressants and other medicines.

## When to see a doctor

- **Routine visit**: if erection problems keep happening in certain situations, cause distress or affect your relationship.
- **Specialist**: a psychosexual therapist, psychologist or counsellor, often by referral from a GP or sexual health clinic.
- **Mental health support**: if you feel low most days, hopeless or very anxious, speak to a doctor soon.
- **Emergency**: if you have thoughts of suicide or self-harm, call 112 in India, 000 in Australia, or your local emergency number. Free 24-hour support is available from Tele MANAS on 14416 in India and Lifeline on 13 11 14 in Australia.

[[find-help]]

## Frequently asked questions

### If I get erections alone but not with a partner, is something physically wrong?

Usually not. This pattern suggests the blood vessels and nerves are working and that anxiety or situational factors are playing a large part. A doctor may still check your general health.

### Is situational ED common?

Erection difficulties linked to anxiety are common, particularly early in a new relationship. Cleveland Clinic cites studies suggesting performance anxiety affects up to 25% of men.

### Will it go away on its own?

It often improves as anxiety settles and trust builds with a partner. If it persists, sex therapy and CBT help many people.

### What is sensate focus?

It is a step-by-step sex therapy approach where partners take turns touching without the goal of an erection or intercourse. It helps reduce pressure and shifts attention to sensation.

### Can ED tablets help situational ED?

A doctor may discuss them as one option after checking they are safe for you. They do not address the worry itself, so talking therapy or sex therapy is usually part of the plan.

### Should I tell my partner?

Many people find it helps. Partners often worry the problem is about them, and talking openly can remove pressure for both of you.

### Can pornography cause situational ED?

Some people find that frequent comparisons with pornography create unrealistic expectations and extra pressure. Reducing this and focusing on real-life intimacy can help.

### Who can I talk to?

A GP or family doctor, a sexual health clinic, a psychologist, or a psychosexual therapist. See [private help](/sexual-health/private-help) for confidential options.`,
    references: refs(R.ccEdQa, R.niddkEd, R.hdEd, R.nhsEd, R.ccPerf, R.gstt, R.nccihHomeo, R.fda, R.teleManas, R.hdHelplines),
    related: ["erectile-dysfunction", "performance-anxiety", "morning-erection-problems", "sexual-confidence", "relationship-wellbeing"],
  },
  // ------------------------------------------------------------------ 5
  {
    slug: "priapism",
    summary:
      "Priapism is an erection that lasts for hours without sexual stimulation and does not go down. The common type is a medical emergency: without prompt hospital treatment it can permanently damage the penis and cause erectile dysfunction.",
    seoTitle: "Priapism (prolonged erection): an emergency explained",
    seoDescription:
      "What priapism is, why an erection lasting hours is an emergency, causes such as sickle cell disease and medicines, and how hospitals treat it.",
    facts: `Also called: prolonged erection, an erection that will not go down
Emergency: an erection lasting more than 3 to 4 hours, or more than 1 hour if you have sickle cell disease
Main types: ischaemic (low-flow, painful, emergency) and non-ischaemic (high-flow, usually painless)
Do not: drive yourself, apply ice, or wait to see if it settles`,
    body: `E> An erection that lasts more than 3 to 4 hours (or more than 1 hour if you have sickle cell disease) is a medical emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now. Do not drive yourself.

[[find-help]]

## Overview

**Priapism** is a prolonged erection, usually lasting more than four hours, that happens without sexual stimulation or continues long after it, and does not go down. It involves the erectile tissue of the penis (the corpora cavernosa, two spongy chambers that fill with blood during an erection).

In the most common type, blood becomes trapped in the penis and cannot drain. Trapped blood loses its oxygen, which damages the erectile tissue over time. The NHS warns that priapism can cause permanent damage to the penis if not treated quickly, and Healthy Male (Andrology Australia) states that erectile function does not recover if priapism lasts longer than 36 hours.

Priapism can affect anyone with a penis, including children. Cleveland Clinic notes that it most often affects children aged 5 to 10 and adults aged 20 to 50, and that it occurs in 30% to 45% of people with sickle cell disease.

## Symptoms

### Ischaemic (low-flow) priapism

- an erection lasting hours without sexual arousal
- a very hard shaft with a softer tip (glans)
- pain that gets worse over time

### Non-ischaemic (high-flow) priapism

- a lasting erection that is not fully hard
- usually little or no pain
- often follows an injury to the penis or the area between the scrotum and anus (perineum)

### Recurrent (stuttering) priapism

- repeated episodes of unwanted erections that go down and come back, sometimes more painful each time, often during sleep

Every prolonged erection should be assessed urgently, because only a doctor can tell the types apart.

## Causes

Cleveland Clinic notes that up to 33% of cases have no known cause. Recognised causes include:

- **Blood disorders**: sickle cell disease (a common cause), thalassaemia and leukaemia.
- **Medicines**: some treatments for erectile dysfunction, particularly when combined with other drugs (Healthy Male); some antidepressants and antipsychotics; some blood pressure medicines; and blood thinners (NHS).
- **Recreational drugs**: cannabis, cocaine and amphetamines.
- **Injury**: to the penis, perineum or spinal cord. Injury is the usual cause of the high-flow type.
- **Rare causes**: some cancers, clotting disorders, carbon monoxide poisoning and certain spider bites.

## Risk factors

- sickle cell disease or other blood disorders
- using medicines for erectile dysfunction, especially combined with other drugs, or using more than prescribed
- taking certain antidepressants, antipsychotics or blood thinners
- using cannabis, cocaine or amphetamines, or mixing drugs and alcohol
- previous episodes of priapism
- recent injury to the penis or groin

## Types and classification

Urology guidelines from the American Urological Association (AUA/SMSNA, 2022) and the European Association of Urology recognise:

- **Ischaemic (low-flow) priapism**: blood is trapped and loses oxygen. Healthy Male states it accounts for over 95% of cases. It is an emergency.
- **Non-ischaemic (high-flow) priapism**: too much blood flows in, usually from a damaged artery after injury. It is rare, usually painless and not usually an emergency in the same way, but it still needs prompt assessment.
- **Recurrent ischaemic (stuttering) priapism**: repeated shorter episodes, common in sickle cell disease, which may precede a longer episode.

The AUA guideline states that all patients with priapism should be evaluated as an emergency to identify the type, and that those with an ischaemic episode should receive early treatment.

## Diagnosis

At hospital, a doctor will:

- ask how long the erection has lasted, whether it is painful, and about medicines, drugs, injuries and blood disorders
- examine the penis, perineum and abdomen
- take a small sample of blood from the penis with a needle to measure its oxygen levels; the EAU guideline describes this blood gas test as essential to tell ischaemic from non-ischaemic priapism
- sometimes arrange a Doppler ultrasound scan (which shows blood flow), especially after an injury
- arrange blood tests, including a blood count and, where relevant, tests for sickle cell disease, and sometimes a drug screen

What else it can be: a painful erection from another cause such as [Peyronie's disease](/sexual-health/mens-health/peyronies-disease), or swelling after an injury such as a penile fracture. These also need prompt assessment.

## Conventional medical treatment

The goal is to make the erection go down and protect future erectile function. Treatment depends on the type and is given in hospital.

### Ischaemic priapism

- **Aspiration**: draining blood from the penis with a needle under local anaesthetic, sometimes with rinsing of the erectile chambers.
- **Injection** of a medicine into the penis that narrows blood vessels, with heart rate and blood pressure monitored.
- **Surgery** if these do not work, to create a channel (shunt) that lets blood drain. Healthy Male notes that aspiration combined with a drug injection works in roughly 4 to 8 in 10 cases, and that surgery is needed if these fail.
- If erectile dysfunction develops afterwards, treatments including a **penile implant** may be considered later.

### Non-ischaemic priapism

The AUA guideline advises that non-ischaemic priapism is not an emergency condition and that an initial period of observation can be offered. Some people need a procedure to block the damaged artery.

### Recurrent priapism

A urologist can advise on managing repeated episodes, alongside care for any underlying condition such as sickle cell disease.

### What to do while getting help

The NHS advises not driving yourself to hospital and taking a list or packet of your medicines with you. It suggests simple measures such as passing urine, a warm bath or shower, drinking water or a gentle walk while you arrange help, and advises **avoiding ice packs or cold water**, sex, alcohol and smoking. These measures must never delay getting to hospital.

## Lifestyle and prevention

- Use medicines for erectile dysfunction exactly as prescribed, and never combine them or use extra.
- Avoid cannabis, cocaine and amphetamines.
- If you have sickle cell disease, ask your care team for a plan for priapism and keep well hydrated.
- If you have had priapism before, discuss prevention with a urologist.
- Tell any prescriber about previous priapism before starting new medicines.

## Homoeopathy: traditional use and evidence

T> Homoeopathy has no established traditional role in the emergency care of priapism.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. There is no evidence it helps priapism.

!> Priapism is an emergency. Homoeopathy is not a substitute for emergency treatment and must never delay going to hospital.

## Ayurveda: traditional understanding and evidence

T> Ayurvedic texts describe many disorders of the reproductive organs, but there is no Ayurvedic approach recognised for the emergency management of a prolonged erection.

S> There is no evidence that Ayurvedic preparations help priapism. NCCIH notes that some Ayurvedic products contain lead, mercury or arsenic.

!> Ayurveda is not a substitute for emergency medical care. Go to hospital without delay.

## Herbal medicine: traditional use and evidence

T> Some herbs are promoted for "sexual enhancement".

S> No herb treats priapism. The US FDA warns that many sexual enhancement products contain dangerous hidden ingredients and can lead to hospitalisation. Undeclared erection drugs in such products are a possible, hidden route to a prolonged erection.

!> Herbal products are not a substitute for emergency treatment. If you have used any "enhancement" product and have a prolonged erection, tell the hospital team what you took.

## When to see a doctor

- **Emergency**: any erection lasting more than 3 to 4 hours, or more than 1 hour if you have sickle cell disease. Call 112 in India, 000 in Australia, or your local emergency number.
- **Urgent care**: a lasting, painless erection after an injury to the penis or groin.
- **Routine visit or specialist**: after any episode, and for repeated shorter episodes (stuttering priapism), see a doctor or urologist to find the cause and discuss prevention.
- **Medicine review**: if an episode followed a new medicine, tell the prescriber.

## Frequently asked questions

### How long is too long for an erection?

The NHS advises emergency care for an erection lasting more than 3 to 4 hours, or more than 1 hour if you have sickle cell disease. If in doubt, get help early; treatment works better the sooner it starts.

### Why is priapism an emergency?

In the common type, trapped blood loses oxygen and damages the erectile tissue. Delay increases the risk of permanent erectile dysfunction, and Healthy Male states function does not recover after 36 hours.

### Is priapism always painful?

The common ischaemic type usually becomes increasingly painful. The rarer high-flow type is often painless. Both need prompt assessment.

### Can erectile dysfunction medicines cause priapism?

Yes. Healthy Male and the NHS list some erectile dysfunction treatments among the causes, particularly when combined with other drugs. Use these medicines only as prescribed.

### Should I put ice on it?

No. The NHS advises avoiding ice packs or cold water, which can make things worse, especially with sickle cell disease. Go to hospital.

### Is treatment embarrassing?

Emergency teams treat priapism regularly and will focus on protecting your health. Treatment is usually done under local anaesthetic.

### Can children get priapism?

Yes, particularly children with sickle cell disease. A child with a lasting, painful erection needs emergency care.

### Will I be able to have erections afterwards?

Many people recover normal function, especially with early treatment. The longer an ischaemic episode lasts, the higher the risk of erectile dysfunction; treatments are available if this happens.

### Can priapism come back?

Yes. Repeated episodes are called stuttering priapism and are more common in sickle cell disease. A urologist can discuss ways to reduce further episodes.`,
    references: refs(R.nhsPriapism, R.hmPriapism, R.ccPriapism, R.auaPriapism, R.eau, R.nccihHomeo, R.nccihAyur, R.fda),
    related: ["erectile-dysfunction", "painful-erection", "penile-pain", "medication-induced-sexual-dysfunction"],
  },
  // ------------------------------------------------------------------ 6
  {
    slug: "painful-erection",
    summary:
      "Pain during an erection is not normal and has many possible causes, including Peyronie's disease, a tight foreskin, inflammation of the head of the penis, injury and priapism. Some causes are emergencies; most can be treated once a doctor finds the cause.",
    seoTitle: "Painful erection: causes, urgent signs and treatment",
    seoDescription:
      "Common causes of pain during erections, such as Peyronie's disease, tight foreskin and balanitis, emergency warning signs and how doctors help.",
    facts: `Common causes: Peyronie's disease, tight foreskin (phimosis), balanitis, injury
See a doctor: for any pain with erections that keeps happening
Emergency: an erection lasting more than 3 to 4 hours; a "pop" with sudden pain, swelling and bruising; a foreskin stuck behind the head of the penis`,
    body: `## Overview

A **painful erection** means pain in the penis when it becomes erect or during sexual activity. It is a symptom rather than a single condition. It involves the penis: its skin and foreskin, the spongy erectile chambers and their tough covering (the tunica albuginea), and the urethra.

Erections should not hurt. Pain can come from the skin (inflammation or a tight foreskin), from scar tissue inside the penis, from injury, or from an erection that lasts too long. This page covers people with a penis; for pain during sex in general see [pain during sex or ejaculation in men](/sexual-health/mens-health/sexual-pain) and [penile pain](/sexual-health/mens-health/penile-pain).

## Symptoms

Pain may be:

- **only during erections**, for example with a curve or lump (Peyronie's disease)
- **when the foreskin stretches** over the erect penis (phimosis)
- **with soreness, redness, itching or discharge** under the foreskin (balanitis)
- **sudden and severe after a "pop" or "crack"** during sex, with rapid loss of the erection, swelling and bruising (penile fracture)
- **with an erection that will not go down** (priapism)

Other symptoms that help with diagnosis: a bend or indentation, a hard lump in the shaft, pain on passing urine, discharge, splitting skin on the foreskin, or erection problems.

Symptoms that need **emergency** care:

- an erection lasting more than 3 to 4 hours
- a popping sound with sudden pain, swelling, bruising or blood from the tip of the penis
- a foreskin stuck behind the head of the penis with swelling ([paraphimosis](/sexual-health/mens-health/paraphimosis))

## Causes

- **[Peyronie's disease](/sexual-health/mens-health/peyronies-disease)**: scar tissue (plaque) in the penis that can cause a curve, a lump and painful erections. The NHS says it mainly affects men over 40, but younger men can get it.
- **Tight foreskin ([phimosis](/sexual-health/mens-health/phimosis))**: the NHS lists painful erections among its symptoms, which can make sex difficult.
- **[Balanitis](/sexual-health/mens-health/balanitis)**: inflammation of the head of the penis from thrush, bacterial infection, sexually transmitted infections, irritation or poor hygiene. It is more common with diabetes.
- **Lichen sclerosus**: a skin condition that can cause scarring and tightening of the foreskin and pain.
- **Penile fracture**: a tear in the covering of an erectile chamber from blunt force to the erect penis; common causes include the penis slipping and bending during sex, and rough masturbation. It is an emergency.
- **Priapism**: a prolonged erection with trapped blood. See [priapism](/sexual-health/mens-health/priapism).
- **Infections**, including some sexually transmitted infections that cause sores or inflammation.

## Risk factors

- age over 40 (Peyronie's disease)
- diabetes, high blood pressure, high cholesterol or heart disease (linked with Peyronie's disease), and diabetes with balanitis
- a previous injury to the penis
- an uncircumcised penis with a tight foreskin
- vigorous sex or positions where the penis can bend forcefully
- unprotected sex (infections)
- certain medicines and recreational drugs (priapism)

## Types and classification

Doctors usually group painful erections by cause and timing:

- **Acute**: sudden pain, often from injury, priapism or paraphimosis. These may be emergencies.
- **Recurrent or chronic**: pain with most erections over weeks or months, as in Peyronie's disease or phimosis.
- **Skin-related**: inflammation, infection or skin disease of the foreskin and glans.
- **Structural**: scar tissue or curvature inside the penis.

## Diagnosis

A doctor will:

- ask when the pain happens, how it started, any injury, curve or lump, urinary symptoms, discharge, sexual history and medicines
- examine the penis, foreskin and skin, and feel for plaques
- sometimes test a swab or urine for infection, or check blood sugar
- arrange an ultrasound scan if Peyronie's disease or injury is suspected
- refer to a urologist when needed, for example for a suspected fracture, Peyronie's disease or a foreskin that needs surgery

What else it can be: pain felt in the penis but coming from the prostate, bladder or urethra; for pain mainly during ejaculation see [painful orgasm](/sexual-health/sexual-pain-disorders/painful-orgasm).

## Conventional medical treatment

Treatment depends on the cause:

- **Peyronie's disease**: mild cases may need no treatment. The NHS describes options including medicines to slow the hardened area, shockwave therapy, devices, and surgery to straighten the penis when symptoms are severe.
- **Phimosis**: steroid creams to soften the foreskin, antibiotics for infection, or surgery such as circumcision if needed.
- **Balanitis**: improved hygiene and avoiding irritants, plus antifungal or mild steroid creams, or antibiotics, depending on the cause. Circumcision may be considered if it keeps returning.
- **Penile fracture**: emergency surgery to repair the tear, which Cleveland Clinic says reduces the chance of future erection problems.
- **Priapism and paraphimosis**: emergency hospital treatment.
- **Infections**: specific treatment after testing, with partner testing for sexually transmitted infections.

Pain relief and a break from sex while healing may be advised. Most causes improve with the right treatment.

## Lifestyle and prevention

- Wash the penis gently with water daily and dry it well; avoid perfumed soaps if they irritate.
- Use a water-based lubricant if friction is a problem.
- Take care with positions where the penis can bend forcefully during sex.
- Use condoms to reduce the risk of sexually transmitted infections.
- Keep diabetes, blood pressure and cholesterol well managed.
- Never force a tight foreskin back, and always return a retracted foreskin over the head of the penis.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for pain and inflammation of the genitals.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and there is no reliable evidence it helps painful erections.

!> Homoeopathy is not a substitute for a medical examination. Some causes of painful erections are emergencies or infections that need specific treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes disorders of the male genitals and traditionally addresses inflammation through diet, cleanliness and plant-based applications.

S> There is no reliable clinical evidence that Ayurvedic preparations help Peyronie's disease, phimosis or other causes of painful erections. NCCIH notes that some Ayurvedic products contain heavy metals.

!> Ayurveda is not a substitute for medical diagnosis or treatment. Do not apply unregulated preparations to genital skin without medical advice.

## Herbal medicine: traditional use and evidence

T> Various herbal creams and oils are used traditionally on genital skin for soreness.

S> There is no good clinical evidence that herbal products help painful erections or the conditions that cause them.

!> Herbal products are no substitute for proper diagnosis. Avoid applying them to broken or inflamed genital skin without medical advice, and remember that infections and injuries need specific treatment.

## When to see a doctor

- **Routine visit**: pain with erections that keeps happening, a new curve or lump, a tight foreskin, or soreness and redness of the glans.
- **Specialist**: a urologist for Peyronie's disease, persistent foreskin problems or surgery.
- **Sexual health clinic**: if there is discharge, sores, or a possible sexually transmitted infection.
- **Emergency**: an erection lasting more than 3 to 4 hours; a "pop" with sudden pain, swelling and bruising; or a foreskin stuck behind the head of the penis.

E> An erection lasting more than 3 to 4 hours, a sudden "pop" with pain and swelling of the erect penis, or a foreskin stuck behind the head of the penis is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Is it normal for an erection to hurt?

No. Erections should not be painful. Pain that keeps happening has a cause that a doctor can usually find and treat.

### What is the most common cause of pain with erections?

It depends on age and symptoms. Peyronie's disease is a common cause in men over 40, while foreskin problems and balanitis are common at any age.

### I heard a pop during sex and the erection went down. What should I do?

Go to an emergency department straight away. A popping sound with pain, swelling and bruising can be a penile fracture, which usually needs urgent surgery.

### Can a tight foreskin cause painful erections?

Yes. The NHS lists painful erections as a symptom of phimosis. Treatments range from steroid creams to surgery.

### Does Peyronie's disease always need surgery?

No. Mild cases may need no treatment, and other options include medicines, shockwave therapy and devices. Surgery is usually considered when symptoms are severe.

### Could a painful erection be a sexually transmitted infection?

Sometimes. Some infections cause inflammation or sores. If you have discharge, sores or pain passing urine, get tested at a sexual health clinic.

### Should I keep having sex if it hurts?

It is wise to pause until you have been checked, as continuing can worsen some injuries and skin problems.

### Can diabetes cause pain with erections?

Diabetes makes balanitis more likely and is linked with Peyronie's disease, both of which can cause pain. Keeping blood sugar well controlled helps.`,
    references: refs(R.nhsPeyronie, R.nhsPhimosis, R.nhsBalanitis, R.ccPenisPain, R.ccFracture, R.nhsPriapism, R.nccihHomeo, R.nccihAyur),
    related: ["peyronies-disease", "phimosis", "balanitis", "priapism", "penile-pain", "paraphimosis"],
  },
  // ------------------------------------------------------------------ 7
  {
    slug: "performance-anxiety",
    summary:
      "Sexual performance anxiety is worry or fear about sex that gets in the way of desire, arousal or enjoyment. It can affect people of any gender, can lead to erection, orgasm or arousal difficulties, and is common and treatable with information, communication and talking therapy.",
    seoTitle: "Sexual performance anxiety: causes, signs and support",
    seoDescription:
      "How worry about sex affects arousal, erections and orgasm in people of all genders, why it becomes a cycle, and the help available.",
    facts: `Also called: performance anxiety, sexual anxiety
Who: people of any gender; Cleveland Clinic cites estimates of up to 25% of men and 16% of women
Common signs: worry before or during sex, losing arousal or an erection, difficulty reaching orgasm, avoiding intimacy
Helpful: open communication, sex therapy, cognitive behavioural therapy`,
    body: `## Overview

**Sexual performance anxiety** is anxiety, fear, embarrassment or worry that affects sexual interest, performance or pleasure. It is not a formal diagnosis in itself, but Cleveland Clinic notes it can be related to other anxiety conditions such as social anxiety or generalised anxiety disorder, and it can lead to sexual difficulties.

Sexual arousal involves both body and mind. Anxiety switches on the body's stress response, which works against the relaxation that arousal needs. Attention moves from sensation to worry ("Will it work? Am I doing this right?"), and arousal fades. That experience then increases worry next time, creating a cycle.

It affects people of all genders and sexual orientations. Cleveland Clinic cites studies estimating that up to 25% of men and 16% of women are affected.

## Symptoms

### Common to everyone

- worrying thoughts before or during sex
- being "in your head" rather than in the moment
- a racing heart, sweating, tension or feeling sick
- difficulty becoming or staying aroused
- difficulty reaching orgasm
- losing interest in sex over time, or avoiding intimacy

### In people with a penis

- difficulty getting or keeping an erection, even though erections are normal at other times (see [situational erectile dysfunction](/sexual-health/mens-health/situational-erectile-dysfunction))
- ejaculating sooner than wanted ([premature ejaculation](/sexual-health/mens-health/premature-ejaculation))

### In people with a vulva

- difficulty becoming aroused or reaching orgasm (see [female orgasmic disorder](/sexual-health/womens-health/female-orgasmic-disorder))
- tension or fear around penetration, which can make sex uncomfortable (see [vaginismus](/sexual-health/womens-health/vaginismus))

Seek help soon if anxiety about sex comes with low mood most days, panic attacks, or thoughts of self-harm.

## Causes

Cleveland Clinic lists common triggers:

- **new sexual encounters** or a new relationship
- **past sexual disappointments** or an embarrassing experience
- **body image concerns** (see [low sexual confidence](/sexual-health/intimacy-wellness/sexual-confidence))
- **relationship worries**
- **past trauma or abuse** (see [trauma and sexual difficulties](/sexual-health/intimacy-wellness/trauma-and-sexual-difficulties))
- **other stresses** such as work, money or health

Other contributors include unrealistic expectations (for example from pornography), lack of accurate information about sex, cultural or religious pressures, general anxiety or depression, and an underlying physical problem that then causes worry.

## Risk factors

- general anxiety, social anxiety or depression
- a new relationship (healthdirect notes performance anxiety is most common early in a new relationship)
- previous sexual difficulties
- high stress and poor sleep
- alcohol or drugs used to cope with nerves
- limited sex education or shame about sex
- a partner's criticism or relationship conflict

## Types and classification

There is no formal classification of performance anxiety itself. Clinicians consider:

- **Situational**: tied to particular partners or settings.
- **Generalised**: present in most sexual situations.
- **Primary**: the anxiety is the main problem and leads to sexual difficulties.
- **Secondary**: anxiety develops after a physical problem such as erectile dysfunction or painful sex, and then makes it worse.

It may be short-lived, for example with a new partner, or long-standing. Associated conditions include erectile dysfunction, premature ejaculation, orgasm difficulties, low desire, vaginismus and generalised anxiety disorder.

## Diagnosis

A doctor or therapist will talk with you about:

- what happens, when it started and in which situations
- whether arousal, erections or orgasm work normally at other times, such as alone
- mood, stress, sleep, relationships and past experiences
- medicines, alcohol and drug use

They may examine you and suggest simple tests to rule out physical causes, such as blood sugar or cholesterol for erection problems, or a pelvic examination if sex is painful. The NIDDK lists anxiety, depression, stress, low self-esteem and negative body image among the causes of erectile dysfunction, so doctors look at both mind and body.

What else it can be: generalised anxiety disorder, depression, medicine side effects, pain conditions, or physical causes of erection or arousal problems.

## Conventional medical treatment

- **Information and communication**: learning how arousal works and talking openly with a partner. Cleveland Clinic advises telling your partner so they do not assume it is their fault.
- **Sex therapy (psychosexual therapy)**: alone or as a couple. NHS psychosexual clinics such as Guy's and St Thomas' treat problems including erectile dysfunction, premature ejaculation, orgasm difficulties, low desire, vaginismus and painful sex, using behavioural exercises, CBT and counselling.
- **Cognitive behavioural therapy (CBT)**: the NHS recommends CBT as a main treatment for generalised anxiety disorder; it helps change anxious thoughts and avoidance.
- **Treatment for anxiety or depression**, which may include medicine if needed. Some antidepressants have sexual side effects, so discuss this with your doctor.
- **Treatment of any physical cause**, such as medicines or devices for erectile dysfunction, or care for painful sex.
- **Talk therapy for trauma or relationship difficulties.**

Many people improve, and Cleveland Clinic notes that simply knowing help exists can ease anxiety.

## Lifestyle and prevention

- Shift the goal from "performance" to pleasure, touch and closeness.
- Take time; rushed sex increases pressure.
- Practise calming breathing, exercise regularly and prioritise sleep (NHS self-help advice for anxiety).
- Limit caffeine and avoid relying on alcohol or drugs to cope.
- Seek accurate information about sex; see [sexual wellness education](/sexual-health/intimacy-wellness/sexual-wellness-education).
- Agree with your partner to take penetration off the table for a while if that removes pressure.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for nervousness, stage fright and anxiety.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, including anxiety disorders.

!> Homoeopathy is no substitute for talking therapy or medical assessment. Effective psychological treatments exist and should not be delayed.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links anxiety and restlessness to an excess of *vata*, and recommends calming routines, regular meals, rest, breathing practices (*pranayama*) and meditation.

S> Breathing and relaxation practices can help people manage stress, but there is no reliable evidence that Ayurvedic preparations help sexual performance anxiety. NCCIH notes few well-designed trials of Ayurvedic approaches.

!> Ayurvedic practices may support relaxation alongside proper care, not in place of it. Some Ayurvedic products contain heavy metals; check with a doctor before using any product.

## Herbal medicine: traditional use and evidence

T> Herbs such as ashwagandha are used traditionally in India for stress and vitality.

S> NCCIH says some ashwagandha preparations may help with stress but evidence about anxiety is unclear. It notes rare cases of liver injury, advises avoiding it in pregnancy and breastfeeding and with thyroid disorders, and lists interactions with diabetes, blood pressure, sedative, thyroid and immune-suppressing medicines.

!> Herbal products are not proven treatments for performance anxiety and are no substitute for proper care. Products sold for sexual "performance" or "confidence" have repeatedly been found by the US FDA to contain hidden prescription drugs.

## When to see a doctor

- **Routine visit**: if worry about sex keeps affecting you or your relationship, or you avoid intimacy.
- **Specialist**: a psychologist, counsellor or psychosexual therapist, often by referral.
- **Physical check**: if erections, arousal or comfort during sex have changed, to rule out physical causes.
- **Urgent mental health help**: if you feel hopeless, have panic attacks most days or cannot cope.
- **Emergency**: if you have thoughts of suicide or self-harm, call 112 in India, 000 in Australia, or your local emergency number. Free 24-hour support: Tele MANAS 14416 in India and Lifeline 13 11 14 in Australia.

[[find-help]]

## Frequently asked questions

### Is performance anxiety only a problem for men?

No. It affects people of all genders. Cleveland Clinic cites estimates of up to 25% of men and 16% of women. In women it can affect arousal, orgasm and comfort during sex.

### Why does worrying make it harder to get aroused?

Anxiety triggers the body's stress response and pulls attention away from sensation. Arousal needs relaxation and focus on pleasure, so worry and arousal compete.

### If I have erections alone, is my problem just anxiety?

Normal erections alone or on waking suggest the blood vessels and nerves work, so anxiety may play a big part. A doctor can still check for physical causes.

### Will it go away on its own?

It often eases as trust grows with a partner and pressure reduces. If it persists, sex therapy and CBT help many people.

### Does alcohol help with nerves before sex?

It may seem to, but alcohol can make erections and arousal harder and can become a way of avoiding the underlying worry.

### Should I tell my partner?

Talking openly often relieves pressure on both sides and stops a partner thinking they are the problem.

### What does a sex therapist do?

A sex therapist talks with you, alone or as a couple, about what is happening and may suggest step-by-step exercises to try at home. Some clinics also offer a medical examination or treatment when needed.

### Can medicines help?

If anxiety leads to erection problems, a doctor may discuss medicines for erectile dysfunction after checking they are safe. Medicine may also be offered for an anxiety disorder or depression.

### Who can I talk to?

A GP or family doctor, a sexual health clinic, a psychologist, or a psychosexual therapist. See [private help](/sexual-health/private-help) for confidential options.`,
    references: refs(R.ccPerf, R.hdEd, R.nhsGad, R.gstt, R.niddkEd, R.nccihAshwa, R.nccihHomeo, R.fda, R.teleManas, R.hdHelplines),
    related: ["situational-erectile-dysfunction", "erectile-dysfunction", "sexual-confidence", "premature-ejaculation", "female-orgasmic-disorder", "stress-and-sexual-health"],
  },
  // ------------------------------------------------------------------ 8
  {
    slug: "sexual-confidence",
    summary:
      "Many people privately worry about their bodies, experience or whether they can satisfy a partner. Low sexual confidence can affect relationships, mood and sexual function, but it is common and often improves with accurate information, open communication and support.",
    seoTitle: "Low sexual confidence: causes and where to get support",
    seoDescription:
      "Why people of any gender lose sexual confidence, common worries such as body image, links with anxiety and depression, and the help available.",
    facts: `Also called: low sexual self-esteem, sexual insecurity
Common signs: worry about your body, comparing yourself with others, fear of judgement, avoiding intimacy
See a doctor or counsellor: if worry affects daily life or relationships, or you feel low or hopeless
Helpful: accurate information, open communication, counselling or sex therapy`,
    body: `## Overview

**Low sexual confidence** means feeling unsure, anxious or inadequate about yourself as a sexual person: about your body, your experience, your desires, or whether you can satisfy a partner. It is not a medical diagnosis on its own, but it can come with or lead to [sexual performance anxiety](/sexual-health/sexual-performance/performance-anxiety), sexual difficulties, avoidance of relationships and low mood.

The World Health Organization describes sexual health as a state of physical, emotional, mental and social wellbeing in relation to sexuality, which needs a positive and respectful approach and the possibility of pleasurable and safe experiences, free of coercion, discrimination and violence. Confidence is part of that wellbeing.

Low sexual confidence can affect people of any gender, age or sexual orientation.

## Symptoms

- worry about body shape, weight, genitals or other parts of your appearance
- comparing yourself with others or with pornography
- fear of being judged, laughed at or rejected
- avoiding dating, intimacy, or undressing in front of a partner
- difficulty saying what you like or do not like
- feeling anxious, ashamed or low about sex
- sexual difficulties linked to worry, such as losing arousal or an erection, or difficulty reaching orgasm

Seek help sooner if you are preoccupied with a part of your body for hours a day, if you avoid relationships altogether, or if you feel low most days.

## Causes

- **Myths and unrealistic expectations**, often from pornography, advertising or peers.
- **Body image worries**, including about genital appearance or size, even though bodies vary widely.
- **Past experiences**, such as teasing, criticism, a difficult sexual experience, a relationship breakdown or trauma.
- **Sexual difficulties**, such as [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction), [premature ejaculation](/sexual-health/mens-health/premature-ejaculation), pain during sex or orgasm difficulties.
- **Anxiety and depression.** NIDDK lists low self-esteem, low confidence and negative body image among the emotional factors that can cause or worsen erection problems.
- **Health changes**, such as illness, surgery, weight change, pregnancy and birth, menopause, or ageing.
- **Cultural or family beliefs** that make sex hard to talk about.
- **Limited sex education.**

## Risk factors

- anxiety, depression or low self-esteem generally
- a history of bullying, criticism or abuse
- long-term illness, disability or changes to the body after surgery or treatment
- recent relationship breakdown or infidelity
- heavy use of pornography as a reference for "normal"
- strict or shaming messages about sex
- lack of a trusted person to talk to

## Types and classification

There is no medical classification of low sexual confidence. It may be:

- **General**: part of low self-esteem across life.
- **Specific**: focused on one area, such as body image, experience, or a particular sexual difficulty.
- **Short-term**: after a setback such as a breakup or one difficult experience.
- **Long-standing**: present for years.

Associated conditions include performance anxiety, erectile dysfunction, low desire, depression, generalised anxiety disorder and **body dysmorphic disorder** (BDD), a mental health condition in which a person spends a lot of time worrying about flaws in their appearance that are often not noticeable to others (NHS).

## Diagnosis

A doctor, counsellor or therapist will usually talk with you about:

- what worries you and how it affects your life and relationships
- mood, anxiety, sleep and stress
- sexual function, and whether there are physical problems such as pain or erection difficulties
- past experiences and relationships

If you are worried about your body, a doctor can examine you privately and give accurate information. They may suggest checks for physical problems where symptoms suggest one. Conversations are confidential and non-judgemental.

What else it can be: generalised anxiety, depression, body dysmorphic disorder, or the effects of a physical sexual difficulty.

## Conventional medical treatment

- **Accurate information**: understanding the wide range of normal bodies and sexual responses is often a big help.
- **Counselling or psychological therapy**, such as cognitive behavioural therapy (CBT), to challenge unhelpful thoughts and avoidance.
- **Sex therapy (psychosexual therapy)**, alone or as a couple. NHS psychosexual clinics treat individuals and couples using behavioural exercises, CBT and counselling.
- **Treatment for body dysmorphic disorder** if present: the NHS recommends CBT, sometimes with an antidepressant for more severe symptoms.
- **Treatment for anxiety or depression.**
- **Treatment of any sexual difficulty** found, such as erection problems or painful sex.

!> Avoid genital enlargement or "performance" products sold online. They are not proven treatments, and the US FDA has repeatedly found hidden prescription drugs in sexual enhancement products.

## Lifestyle and prevention

- Get reliable information: see [sexual wellness education](/sexual-health/intimacy-wellness/sexual-wellness-education) and [sexual wellbeing](/sexual-health/intimacy-wellness/sexual-wellbeing).
- Talk openly with a partner about likes, dislikes and worries.
- Limit comparisons with pornography and edited images.
- Be active, sleep well and spend time with supportive people, all of which support mood.
- Focus on pleasure and connection rather than "performance".
- Be kind to yourself after setbacks; one difficult experience does not define you.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for nervousness, shyness and low confidence.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, including anxiety or low mood.

!> Homoeopathy is no substitute for counselling, therapy or medical help. If low confidence comes with depression or anxiety, effective treatment is available.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links confidence and calm to a balanced mind (*sattva*), supported by routine, rest, breathing practices and meditation.

S> These ideas come from traditional practice. Relaxation and routine may support wellbeing, but there is no evidence that Ayurvedic preparations build sexual confidence.

!> Ayurvedic practices are not a substitute for psychological therapy or treatment of anxiety and depression. Avoid unregulated products, some of which contain heavy metals.

## Herbal medicine: traditional use and evidence

T> Some herbs are used traditionally for stress, mood and vitality.

S> There is no good evidence that any herb improves sexual confidence. Evidence for herbs in stress and anxiety is limited and mixed.

!> Herbal products are no substitute for proper care. "Confidence" and "performance" products sold online may contain hidden prescription drugs, and herbs can interact with antidepressants and other medicines.

## When to see a doctor

- **Routine visit**: if worry about sex affects daily life or relationships, or you avoid intimacy altogether.
- **Specialist**: a counsellor, psychologist or psychosexual therapist.
- **Body worries**: if you spend a lot of time worrying about a part of your body, see a GP; the NHS notes BDD symptoms are unlikely to go away without treatment.
- **Mental health**: if you feel low most days, have lost interest in things or feel hopeless.
- **Emergency**: if you have thoughts of suicide or self-harm, call 112 in India, 000 in Australia, or your local emergency number. Free 24-hour support: Tele MANAS 14416 in India and Lifeline 13 11 14 in Australia.

[[find-help]]

## Frequently asked questions

### Is it normal to feel insecure about sex?

Yes. Many people have worries about their bodies, experience or performance at some point. Talking about it and getting accurate information often helps.

### Are my genitals normal?

Bodies vary widely in size and appearance. A doctor can examine you privately, give accurate information and explain any findings.

### Can low confidence cause erection or arousal problems?

Yes. Low self-esteem and negative body image can cause or worsen erection problems, and worry can affect arousal and orgasm in people of any gender.

### Will confidence come back?

For most people it improves with accurate information, a supportive partner, and therapy where needed.

### How can I talk to my partner about it?

Choose a relaxed moment away from the bedroom, use "I" statements, and say what would help you feel at ease. Partners are often relieved to talk.

### What is body dysmorphic disorder?

It is a mental health condition in which a person spends a lot of time worrying about flaws in their appearance that others often do not notice. It is treatable, usually with CBT.

### Do enlargement or performance products work?

There is no good evidence they do, and some can be harmful or contain hidden drugs. A doctor or therapist can help with the underlying worry.

### Does pornography affect confidence?

It can, by setting unrealistic expectations about bodies and sex. Many people find it helpful to limit comparisons with it.

### Who can I talk to?

A GP or family doctor, a counsellor, a psychologist or a psychosexual therapist. See [private help](/sexual-health/private-help) for confidential options.`,
    references: refs(R.whoSexual, R.nhsBdd, R.niddkEd, R.ccPerf, R.gstt, R.nhsGad, R.nccihHomeo, R.fda, R.teleManas, R.hdHelplines),
    related: ["performance-anxiety", "sexual-wellbeing", "relationship-wellbeing", "depression-and-sexual-health", "sexual-wellness-education"],
  },
];
