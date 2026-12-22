import type { ShSeedArticle } from "./types";

// Drafted 20 December 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Penis and foreskin pages (Sexual Health SRS v1.0). Education only; nothing here is published without editorial and
// clinical review.

const R = {
  nhsPeyronie: "Peyronie's disease – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/peyronies-disease/",
  hmPeyronie: "Peyronie's disease – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/peyronies-disease",
  niddkPeyronie: "Penile curvature (Peyronie's disease) – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), reviewed 2019. https://www.niddk.nih.gov/health-information/urologic-diseases/penile-curvature-peyronies-disease",
  eauSrh: "EAU Guidelines on Sexual and Reproductive Health (section on penile curvature) – European Association of Urology, 2026. https://uroweb.org/guidelines/sexual-and-reproductive-health",
  fdaTainted: "Sexual enhancement and energy product notifications – US Food and Drug Administration, updated 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  ccFracture: "Penile fracture – Cleveland Clinic, reviewed 2024. https://my.clevelandclinic.org/health/diseases/21707-penile-fracture",
  nccihHomeo: "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAyur: "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihTeaTree: "Tea tree oil: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/tea-tree-oil",
  nhsPhimosis: "Tight foreskin (phimosis) – NHS (UK), reviewed 2026. https://www.nhs.uk/conditions/phimosis/",
  hmPhimosis: "Phimosis – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/phimosis",
  nhsCircumcision: "Circumcision – NHS (UK), reviewed 2026. https://www.nhs.uk/tests-and-treatments/circumcision/",
  hdPenisCare: "Penis care – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/treatments-and-self-care/penis-care",
  cochranePhimosis: "Topical corticosteroids for treating phimosis in boys (review summary) – Cochrane, 2024. https://www.cochrane.org/evidence/CD008973_topical-corticosteroids-treating-phimosis-boys",
  jaimsPhimosis: "Paliwal R, Pareek R. A holistic approach to phimosis in children – Journal of Ayurveda and Integrated Medical Sciences, 2018. https://jaims.in/jaims/article/view/365",
  nhsLichen: "Lichen sclerosus – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/lichen-sclerosus/",
  mpParaphimosis: "Paraphimosis – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/001281.htm",
  ccParaphimosis: "Paraphimosis – Cleveland Clinic, reviewed 2025. https://my.clevelandclinic.org/health/diseases/22244-paraphimosis",
  afpParaphimosis: "Choe JM. Paraphimosis: current treatment options – American Family Physician, 2000. https://www.aafp.org/pubs/afp/issues/2000/1215/p2623.html",
  nhsBalanitis: "Balanitis – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/balanitis/",
  hdBalanitis: "Balanitis and balanoposthitis – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/male-health/balanitis-and-balanoposthitis",
  dermnetBalanitis: "Balanitis – DermNet, 2022. https://dermnetnz.org/topics/balanitis",
  nhsThrush: "Thrush in men and women – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/thrush-in-men-and-women/",
  mpPenisPain: "Penis pain – MedlinePlus Medical Encyclopedia (US National Library of Medicine), reviewed 2025. https://medlineplus.gov/ency/article/003166.htm",
  hmPenisPain: "Pain in penis – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/pain-in-penis",
  hdPenisInjury: "Penis injury, swelling or pain – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/penis-swelling-and-injury",
  nhsPriapism: "Priapism (painful erections) – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/priapism/",
  hdIrritation: "Penis irritation – healthdirect Australia, reviewed 2023. https://www.healthdirect.gov.au/penis-irritation",
  nhsContactDerm: "Contact dermatitis – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/contact-dermatitis/",
  nhsUrethritis: "Urethritis – NHS (UK), reviewed 2026. https://www.nhs.uk/conditions/urethritis/",
  cdcUrethritis: "Urethritis and cervicitis, Sexually Transmitted Infections Treatment Guidelines – US Centers for Disease Control and Prevention, 2021. https://www.cdc.gov/std/treatment-guidelines/urethritis-and-cervicitis.htm",
  nhsGonorrhoea: "Gonorrhoea – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/gonorrhoea/",
  nhsChlamydia: "Chlamydia – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/chlamydia/",
  whoSti: "Sexually transmitted infections (STIs), fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
  nacoSti: "STI/RTI services – National AIDS Control Organisation, Ministry of Health and Family Welfare, Government of India, 2024. https://naco.mohfw.gov.in/division/sti-rti-services/",
  nhsRingworm: "Ringworm – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/ringworm/",
  hdTinea: "Tinea – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/conditions/parasite-and-fungal-infections/tinea",
  nhsPubicLice: "Pubic lice – NHS (UK), reviewed 2026. https://www.nhs.uk/conditions/pubic-lice/",
  nhsScabies: "Scabies – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/scabies/",
};
const refs = (...lines: string[]) => lines.join("\n");

const EMERGENCY = "Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.";

export const SH_PENILE: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "peyronies-disease",
    summary: "Peyronie's disease is a patch of scar tissue inside the penis that can cause a new bend, a lump, narrowing or painful erections. It is a recognised condition that doctors and urologists can assess, and several treatments are available.",
    seoTitle: "Peyronie's disease: curved penis, causes and treatment",
    seoDescription: "Peyronie's disease causes a new curve, lump or painful erections. Learn the signs, causes, phases, how doctors assess it and the treatment options.",
    facts: `Also called: penile curvature caused by scar tissue (plaque)
Common signs: new bend when erect, hard lump in the shaft, painful erections, narrowing or shortening
See a doctor: for any new curve, lump or pain with erections
Urgent: a cracking sound with sudden pain, loss of erection and swelling during sex is an emergency`,
    body: `## Overview

**Peyronie's disease** (pronounced "pay-roe-NEEZ") is a condition in which a patch of scar tissue, called a **plaque**, forms in the tough layer around the erectile tissue of the penis. Because the scar does not stretch as well as the healthy tissue around it, the penis may bend, narrow or shorten when it is erect. It is sometimes called **penile curvature**, although not every curve is Peyronie's disease.

It affects the penis, part of the male reproductive and urinary system, and it is not cancer and not an infection: it cannot be passed to a partner. Healthy Male (Andrology Australia) estimates that about 3% of men are affected, and it becomes more common with age. The US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) reports that about 1 in 100 adult men in the United States have been diagnosed, but that the true number may be above 1 in 10 when men reporting symptoms are counted. The NHS notes it mainly affects men over 40, although younger men can get it.

i> Penises vary in shape, and a slight curve that has always been there is usually normal (a congenital curve). Peyronie's disease is different because the change is **new**.

## Symptoms

Symptoms can come on slowly or quite suddenly. Common symptoms include:

- a new bend upwards, downwards or to one side when erect (the curve usually points towards the side of the plaque)
- a firm lump or band that can be felt under the skin of the shaft
- pain with erections or during sex, especially early on
- narrowing, a dent or shortening of the penis
- difficulty with penetrative sex
- problems getting or keeping an erection ([erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction))

Many men also feel worried, low or embarrassed. Healthy Male notes that the condition often affects mental health and relationships, and these effects are a valid reason to seek help.

How it shows itself varies. Some men have a small plaque and a mild curve with no pain; others have a marked bend that makes sex difficult.

E> A sudden cracking or popping sound during sex or masturbation, followed by sharp pain, a quick loss of erection, swelling and bruising, may be a penile fracture. This is a different, urgent injury. ${EMERGENCY}

[[find-help]]

## Causes

The exact cause is often unknown. The most widely accepted explanation is that small, repeated injuries to the erect penis, often during sex, heal with scar tissue instead of normal elastic tissue. Many men do not remember any injury. Differences in the way some people heal, including genetic factors, may also play a part.

Doctors have noticed links with:

- **medical conditions:** diabetes, high blood pressure, high cholesterol and heart disease
- **connective tissue conditions:** Dupuytren's contracture (thickening in the palm that bends the fingers) and similar thickening of the soles of the feet
- **surgery:** NIDDK lists prostate cancer surgery as a risk factor
- **medicines:** the NHS lists beta blockers and some antidepressants as possible links. Never stop a prescribed medicine without talking to your doctor.

Healthy Male points out that the links with diabetes and blood pressure may not be direct cause and effect.

## Risk factors

- **Age:** more common with increasing age, and less common in men in their 20s and 30s
- **Family history** of Peyronie's disease or Dupuytren's contracture
- **Vigorous sexual or physical activity** that may cause small injuries to the penis
- **Diabetes**, particularly with erectile dysfunction
- **Heart and blood vessel disease**, high blood pressure and high cholesterol
- **Autoimmune or connective tissue conditions**

## Types and classification

Doctors usually describe two phases:

1. **Active (acute) phase:** often painful, and the curve may develop or change. NIDDK says this phase can last up to 18 months.
2. **Stable (chronic) phase:** the pain usually settles and the curve stops changing, although the plaque can still be felt. Healthy Male describes the condition as stable once symptoms have not changed for about three months. Erection problems can develop or worsen in this phase.

Doctors also describe the **direction** of the curve (upwards, downwards or sideways), any **narrowing**, and how much it affects sex. Associated conditions include erectile dysfunction, anxiety and low mood.

## Diagnosis

A GP or a **urologist** (a specialist in the urinary system and male genitals) will ask when the change started, whether it hurts, how it affects sex and erections, and about your general and family health. They usually feel the penis, as plaques can often be felt.

- **Photographs:** you may be asked to take a photo of the erect penis at home so the curve can be seen.
- **Examination during an erection:** sometimes an injected medicine is used in clinic to produce an erection for assessment.
- **Ultrasound scan:** may be used to look at the plaque and blood flow, though imaging is not always needed.

**What else it could be:** a congenital (lifelong) curve, scarring after an injury or fracture, or, rarely, other lumps in the penis. Any new lump should be checked.

## Conventional medical treatment

Not everyone needs treatment. NIDDK and Healthy Male note that a small plaque or mild curve that is painless and does not affect sex may simply be monitored. When treatment is needed, the aims are to reduce pain, improve the curve and keep sexual function. Options, decided with a urologist, include:

- **Pain relief** in the active phase, such as anti-inflammatory painkillers.
- **Injections into the plaque** given by a specialist. NIDDK lists an enzyme treatment (collagenase) as the only option approved by the US FDA for this use, plus other injected medicines. Availability varies by country: Healthy Male reports the approved enzyme injection is no longer available in Australia.
- **Traction devices** worn on the penis daily for several months under medical guidance, which Healthy Male says have some benefit.
- **Shockwave therapy**, which is still being studied.
- **Surgery** to straighten the penis, such as shortening the longer side (plication), grafting, or a penile implant when there is also significant erectile dysfunction. The EAU guideline recommends surgery only once the disease is stable and the curve makes sex difficult. The NHS notes that surgery usually cannot return the penis fully to its previous shape.
- **Treatment for erection problems**, such as PDE5 inhibitors prescribed after a doctor checks they are safe for you. They must never be combined with nitrate heart medicines.

!> Healthy Male notes that tablets and supplements such as vitamin E show minimal benefit for the curve itself. Ask a urologist before trying any oral treatment.

**What to expect:** NIDDK says Peyronie's disease rarely goes away completely on its own. The pain usually improves with time, and treatment can often make sex possible and more comfortable, but the result varies from person to person.

## Lifestyle and prevention

There is no proven way to prevent Peyronie's disease, but these steps support penile and overall health:

- **Stop smoking** and keep alcohol within recommended limits, as both affect blood vessels and erections.
- **Manage diabetes, blood pressure and cholesterol** with your doctor.
- **Be active** and keep a healthy weight to support heart and blood vessel health.
- **Take care during sex:** use lubricant and avoid positions that bend the erect penis forcefully.
- **Look after your wellbeing:** stress and low mood are common, and talking to a partner, doctor or counsellor helps. Couples counselling or a sex therapist can support intimacy that does not depend only on penetration.
- **Never try to straighten the penis by force** or with massage of unknown oils or creams.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is a system developed in the late 18th century that uses highly diluted preparations, chosen according to a person's overall symptoms. Some homoeopaths offer remedies for hardened tissue or scars.

S> The US National Center for Complementary and Integrative Health (NCCIH) says there is little evidence that homoeopathy works for any specific health condition, and an Australian government review in 2015 found no reliable evidence of effectiveness for any condition. No good-quality trials show that homoeopathy reduces penile plaque or curvature.

!> Homoeopathy is not a substitute for assessment by a doctor or urologist, and it should not delay care, especially in the active phase when treatment decisions matter.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links the health of the reproductive organs with *shukra dhatu* (the reproductive tissue) and the balance of the doshas. Classical texts describe approaches to vitality, but they do not describe Peyronie's disease as modern medicine understands it.

S> NCCIH notes that few well-designed clinical trials support Ayurvedic approaches for any condition, and none show that Ayurvedic preparations reduce penile scar tissue or straighten a curve.

!> Some Ayurvedic products have been found to contain lead, mercury or arsenic at harmful levels, and NCCIH advises against using Ayurveda to delay seeing a doctor. Ayurveda is not a substitute for urological assessment or treatment. Tell your doctor about any product you use, especially if you are taking other medicines.

## Herbal medicine: traditional use and evidence

T> Various herbal and "vitality" products are sold for penile health and sexual function, and supplements such as vitamin E have been tried for Peyronie's disease.

S> Healthy Male notes that oral treatments, including vitamin E, show minimal benefit for Peyronie's disease. There is no good evidence that any herbal product reduces plaque or curvature.

!> The US FDA warns that many products sold as natural "sexual enhancement" or "male enhancement" supplements contain hidden prescription drug ingredients that can cause serious harm. These are especially risky for people with heart conditions. Herbal products can also interact with medicines such as blood thinners. Herbal medicine is not a substitute for medical care: speak to a doctor or pharmacist first.

## When to see a doctor

- **Routine GP visit:** any new curve, lump, narrowing or shortening; pain with erections; or difficulty with sex.
- **Specialist (urologist):** your GP may refer you for assessment and to discuss treatment, especially if the curve affects sex.
- **Mental health support:** if worry, low mood or relationship strain are building, ask your GP about counselling.
- **Emergency:** a cracking sound with sudden pain, rapid loss of erection, swelling and bruising during sex (possible penile fracture), or an erection that will not go down for more than a few hours ([priapism](/sexual-health/mens-health/priapism)).

## Frequently asked questions

### Is a slightly curved penis always Peyronie's disease?

No. Many penises have a natural curve that has been there since puberty. A **new** bend, a lump or pain is the reason to see a doctor.

### Will Peyronie's disease go away on its own?

It rarely goes away completely. The pain usually settles over months, and the curve often stops changing once the condition is stable. A urologist can explain what to expect in your case.

### Is it cancer or an infection?

No. It is scar tissue. It is not cancer, not an infection and cannot be passed to a partner.

### Can I still have sex?

Many men can, especially with a mild curve. If sex is painful or difficult, treatment and support from a doctor or sex therapist can help. Using lubricant and avoiding forceful bending may reduce the risk of further injury.

### Does Peyronie's disease cause erectile dysfunction?

It can be associated with erection problems, which may develop or worsen over time. Erection problems can be treated, so mention them to your doctor.

### When is surgery considered?

Surgery is usually considered once the condition has been stable for some time and the curve makes sex difficult. A urologist will explain the options and the possible effects on length and sensation.

### Do vitamin E or other supplements help?

Healthy Male notes that oral treatments such as vitamin E show minimal benefit. Speak to a doctor before trying any supplement.

### Should I see a doctor early or wait?

See a doctor early. Assessment in the active phase helps with pain control and with planning treatment.

### Can stress or worry about the curve affect my sex life?

Yes. Many men feel anxious or low, and this can affect desire and erections. Talking to your doctor, your partner or a counsellor is a positive step.`,
    references: refs(R.nhsPeyronie, R.hmPeyronie, R.niddkPeyronie, R.eauSrh, R.ccFracture, R.fdaTainted, R.nccihHomeo, R.nccihAyur),
    related: ["erectile-dysfunction", "painful-erection", "penile-pain", "sexual-pain"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "phimosis",
    summary: "Phimosis means the foreskin cannot be pulled back over the head of the penis. It is normal in babies and young boys. In older boys and adults it can cause pain, infection or difficulty passing urine, and doctors can treat it.",
    seoTitle: "Phimosis: normal in young boys, treatable in adults",
    seoDescription: "Phimosis is a foreskin that will not pull back. When it is normal in boys, what causes it in adults, how doctors diagnose it and the treatment options.",
    facts: `Also called: non-retractile foreskin; physiological (normal) or pathological phimosis
Common signs: foreskin will not pull back, ballooning when passing urine, soreness, painful erections
See a doctor: pain, swelling, bleeding, discharge, trouble passing urine or painful erections
Urgent: a pulled-back foreskin that will not return is an emergency (paraphimosis)`,
    body: `## Overview

**Phimosis** (pronounced "fy-MOH-sis") means the **foreskin** (the fold of skin covering the head of the penis, called the glans) is too tight to be pulled back (retracted) over the glans. It affects the penis, part of the male urinary and reproductive system, and only occurs in people who have a foreskin.

There are two very different situations:

- **Physiological phimosis** is normal. At birth the foreskin is joined to the glans and separates gradually. The NHS says most boys' foreskins do not pull back before the age of 5, and for some this is not possible until 10 or older.
- **Pathological phimosis** is a tight foreskin that causes symptoms or is caused by scarring, infection or a skin condition. It can affect older boys and adults.

Healthy Male (Andrology Australia) reports that a non-retractable foreskin is found in somewhere between about 1 in 200 and just over 1 in 8 adult men, depending on the study.

This page explains the medical condition. For practical everyday guidance, including what to do if a foreskin feels tight during sex or gets stuck, see [tight foreskin](/sexual-health/mens-health/tight-foreskin). A pulled-back foreskin that will not return is a different emergency, [paraphimosis](/sexual-health/mens-health/paraphimosis).

## Symptoms

In young boys with normal physiological phimosis there are usually no symptoms. Ballooning of the foreskin when passing urine can be part of normal development.

Symptoms that suggest pathological phimosis include:

- the foreskin will not pull back, or only part way, when it used to
- soreness, redness, swelling or tenderness
- pain when passing urine, a weak stream or difficulty passing urine
- blood in the urine or frequent urinary tract infections
- bleeding, thick discharge or an unpleasant smell from under the foreskin (which can also be signs of [balanitis](/sexual-health/mens-health/balanitis))
- painful erections or pain during sex, sometimes with small splits in the foreskin
- white, shiny or scarred patches on the foreskin

**Needs urgent attention:** being unable to pass urine, or a foreskin that has been pulled back and cannot be returned.

## Causes

- **Normal development:** in babies and children, the foreskin and glans are naturally fused and separate over time.
- **Scarring** after repeated infection or inflammation (balanitis or balanoposthitis), injury, or tearing.
- **Forcing the foreskin back**, especially in children, which can cause small tears that heal with scar tissue.
- **Skin conditions:** [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus) (white, scarred patches that tighten the foreskin), eczema or psoriasis.
- **Diabetes:** Healthy Male notes diabetes is much more common in men with phimosis, partly because sugar in the urine encourages thrush and inflammation.

## Risk factors

- **Age:** physiological phimosis in childhood; pathological phimosis in teenagers and adults
- **Repeated balanitis**, thrush or urinary infections
- **Diabetes**, particularly if poorly controlled
- **Skin conditions** affecting the genitals, especially lichen sclerosus
- **Previous forced retraction** or injury to the foreskin

## Types and classification

- **Physiological (developmental) phimosis:** normal in children, no scarring, usually loosens with age.
- **Pathological (acquired) phimosis:** caused by scarring or disease; may be partial (the foreskin pulls back part way) or complete.

Associated conditions include balanitis, lichen sclerosus, urinary tract infections and, rarely, cancer of the penis: Healthy Male notes that severe phimosis is linked with a higher risk of penile cancer. Phimosis can also lead to paraphimosis if a tight foreskin is pulled back and becomes stuck.

## Diagnosis

Phimosis is diagnosed by **history and examination**. A doctor will ask how long the foreskin has been tight, whether it used to retract, and about pain, urine flow, infections and sex. They will look at the foreskin and glans, gently and with permission.

- Usually no tests are needed.
- A **swab** may be taken if there is discharge or infection.
- A **urine test** or **blood sugar test** may check for infection or diabetes.
- A **referral** to a urologist, paediatric surgeon or dermatologist may be made if there is scarring, a suspected skin condition, or surgery might be needed.

**What else it could be:** paraphimosis (foreskin stuck behind the glans), balanitis, lichen sclerosus, adhesions in young boys, or other skin conditions.

## Conventional medical treatment

**Young boys without symptoms usually need no treatment:** the foreskin loosens with time. When phimosis causes problems, options include:

- **Steroid cream or ointment** applied to the foreskin for several weeks to help the skin soften and stretch, used exactly as a doctor directs. A Cochrane review (2024) of trials in boys found that steroid creams may help the foreskin become fully or partly retractable after four to eight weeks, with side effects appearing rare, although the certainty of the evidence was low.
- **Treatment of infection**, with antibiotics or antifungal medicines if needed.
- **Treatment of skin conditions**, such as strong steroid ointment for lichen sclerosus.
- **Surgery** when other treatment has not worked: **circumcision** (removing the foreskin) or a smaller procedure that makes small cuts in the foreskin to widen it, which the NHS says is usually only suitable for children.

The NHS says circumcision is usually offered only when other treatments have not worked. Recovery takes several weeks; the NHS describes swelling and minor bleeding as normal for a week or two.

**What to expect:** most people improve with treatment. Steroid creams often help mild to moderate phimosis, and surgery is effective when it is needed.

## Lifestyle and prevention

- **Wash gently every day** with warm water. Avoid perfumed soaps, talc and deodorants on the penis.
- **Adults:** pull the foreskin back only as far as is comfortable, rinse, dry and **always return it** over the glans.
- **Children:** clean only the outside. **Never force back a child's foreskin**; boys can learn to clean underneath once it moves easily on its own.
- **Manage diabetes** to reduce thrush and infections.
- **Use lubricant** during sex if the foreskin feels tight, and stop if there is pain or splitting.
- **Use condoms** to lower the risk of sexually transmitted infections that can inflame the foreskin.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen for the whole person, and some practitioners offer remedies for foreskin tightness or inflammation.

S> NCCIH reports little evidence that homoeopathy works for any specific condition, and there are no reliable trials of homoeopathy for phimosis.

!> Homoeopathy is not a substitute for medical assessment. Please see a doctor if there is pain, infection, bleeding or trouble passing urine.

## Ayurveda: traditional understanding and evidence

T> Ayurvedic literature describes a narrowed foreskin under the name *niruddha prakasha* (also written *nirudhaprakasha*). Traditional descriptions include gradual widening of the foreskin opening and the use of medicated oils.

S> Published Ayurvedic articles on this topic are narrative reviews, not controlled trials. There is no reliable modern evidence that Ayurvedic treatments loosen a tight foreskin. The trial evidence for non-surgical treatment comes from steroid creams.

!> Ayurveda is not a substitute for medical assessment or treatment of a symptomatic foreskin. Some Ayurvedic products have been found to contain heavy metals, so check with a doctor or pharmacist before applying or taking any product.

## Herbal medicine: traditional use and evidence

T> Oils and herbal creams are sometimes used at home to soften the foreskin.

S> No herbal product has been shown in good-quality studies to treat phimosis.

!> Rubbing oils, pastes or herbal creams into the foreskin, or stretching it by force, can cause irritation, allergic reactions, small tears and more scarring. Herbal medicine is not a substitute for medical care: speak to a doctor first.

## When to see a doctor

- **Routine GP visit:** a foreskin that is tight and sore or swollen; bleeding, thick discharge or a bad smell; painful erections; repeated infections; white or scarred patches.
- **Specialist:** a urologist, paediatric surgeon or dermatologist if creams have not worked, scarring is present or surgery is being considered.
- **Urgent care:** pain or difficulty passing urine, blood in the urine, or fever with a swollen foreskin.
- **Emergency:** a pulled-back foreskin that will not go back over the glans ([paraphimosis](/sexual-health/mens-health/paraphimosis)), or being unable to pass urine at all. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### My son's foreskin does not pull back. Is that a problem?

Usually not. A non-retractable foreskin is normal in young boys, and many do not retract until 10 or older. See a doctor only if there is pain, swelling, infection or trouble passing urine.

### Should I try to pull my son's foreskin back to clean it?

No. Forcing it can cause pain, tears and scarring. Clean only the outside until the foreskin moves easily on its own.

### Does phimosis always need circumcision?

No. Many people improve with steroid cream and treatment of any infection or skin condition. Surgery is considered if these do not work.

### Can phimosis affect sex?

It can make erections or sex painful and cause small splits in the foreskin. Treatment usually helps, so it is worth talking to a doctor.

### Is phimosis caused by poor hygiene?

Not usually. It is often developmental or caused by scarring or skin conditions. Gentle daily washing helps keep the skin healthy, but over-washing with soap can irritate it.

### What is the difference between phimosis and paraphimosis?

Phimosis is a foreskin that will not pull back, and it is not usually urgent. Paraphimosis is a pulled-back foreskin that will not return, and it is an emergency.

### Can adults develop phimosis?

Yes. It can develop after infections, injury or skin conditions such as lichen sclerosus, and is more common in men with diabetes.

### Are steroid creams safe?

When used as directed by a doctor, side effects appear to be rare in studies. Use only the product and course your doctor recommends.

### Is phimosis linked to cancer?

Penile cancer is rare. Healthy Male notes severe phimosis is associated with a higher risk, so any lump, ulcer or skin change that does not heal should be checked.`,
    references: refs(R.nhsPhimosis, R.hmPhimosis, R.nhsCircumcision, R.cochranePhimosis, R.hdPenisCare, R.nhsLichen, R.jaimsPhimosis, R.nccihHomeo, R.nccihAyur),
    related: ["tight-foreskin", "paraphimosis", "balanitis", "lichen-sclerosus"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "tight-foreskin",
    summary: "Practical guidance for a foreskin that feels tight, splits during sex or is hard to pull back: gentle care, what not to do, when to see a doctor, and why a pulled-back foreskin that is stuck (paraphimosis) needs emergency care.",
    seoTitle: "Tight foreskin: everyday care and when to get help",
    seoDescription: "Practical guidance for a tight foreskin: gentle washing, sex and splitting, what to avoid, treatment options, and why a stuck foreskin is an emergency.",
    facts: `Medical name: phimosis (when the foreskin will not pull back); paraphimosis (when it is stuck behind the head)
Common signs: hard to pull back, tightness or splitting during erections or sex, soreness, ballooning when passing urine
See a doctor: pain, splitting, bleeding, discharge, white patches or difficulty passing urine
Emergency: a pulled-back foreskin that will not return over the head of the penis`,
    body: `## Overview

A **tight foreskin** is one that is difficult, uncomfortable or impossible to pull back over the head of the penis (the glans). The medical name for this is **phimosis**, which is explained in detail on the [phimosis](/sexual-health/mens-health/phimosis) page. This page focuses on the practical side: day-to-day care, sex, what to avoid, and what to do if a foreskin gets stuck.

It affects the foreskin of the penis (part of the male reproductive and urinary system) in people who have not been circumcised. It is very common:

- In **babies and young boys**, a tight foreskin is normal and loosens with age. The NHS says most boys' foreskins do not pull back before age 5, and some not until 10 or later.
- In **teenagers and adults**, a foreskin may stay tight from childhood or become tight because of infection, scarring or a skin condition.

E> If a foreskin has been pulled back and will not go back over the head of the penis, and the head is swelling or painful, this is **paraphimosis**, a medical emergency because it can cut off blood flow. ${EMERGENCY}

[[find-help]]

## Symptoms

Everyday signs of a tight foreskin include:

- the foreskin only pulls back part way, or not at all
- a tight band or ring of skin near the tip when you try to pull it back
- tightness, pulling or pain during erections, masturbation or sex
- small splits or cracks in the foreskin, sometimes bleeding, especially after sex
- soreness, redness or itching under the foreskin
- the foreskin balloons when you pass urine
- difficulty cleaning underneath, with build-up of smegma (a normal whitish substance) or an unpleasant smell

Signs that need a doctor sooner include swelling, thick discharge, bleeding, pain passing urine, a weak stream, or shiny white or scarred patches on the foreskin.

## Causes

- **Natural development** in childhood.
- **Infections** under the foreskin, such as thrush or [balanitis](/sexual-health/mens-health/balanitis), which cause swelling and, when repeated, scarring.
- **Skin conditions**, especially [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), which can cause white patches and make the foreskin tighten; also eczema and psoriasis.
- **Small tears** from sex, masturbation or forcing the foreskin back, which heal with less stretchy scar tissue.
- **Diabetes**, which raises the chance of thrush and inflammation.

A foreskin can become stuck behind the glans (paraphimosis) when it is pulled back for washing, sex, a medical examination or a urinary catheter and is not returned. A tight foreskin makes this more likely.

## Risk factors

- Being uncircumcised (paraphimosis and phimosis only occur with a foreskin)
- Repeated balanitis, thrush or urinary infections
- Diabetes
- Genital skin conditions
- Rough handling or forced retraction
- Needing a urinary catheter, or being cared for by others, when the foreskin may be left pulled back

## Types and classification

For practical purposes, three situations matter:

1. **A normal tight foreskin in a child:** no action needed unless there are symptoms.
2. **A tight foreskin causing symptoms (pathological phimosis):** needs a doctor's assessment and often treatment. See [phimosis](/sexual-health/mens-health/phimosis).
3. **A foreskin stuck behind the glans ([paraphimosis](/sexual-health/mens-health/paraphimosis)):** an emergency.

## Diagnosis

A doctor will ask what you have noticed, how long the foreskin has been tight, whether it splits, and about passing urine and sex. They will look at the foreskin and check for signs of infection or a skin condition. Tests are usually not needed, but a swab, urine test or blood sugar test may be done. If a skin condition is suspected, you may be referred to a dermatologist; for surgery, to a urologist.

For a stuck foreskin, emergency staff can usually tell what is happening at a glance and will act quickly to return the foreskin, using pain relief.

## Conventional medical treatment

A doctor may suggest:

- **Steroid cream** applied to the tight part of the foreskin for several weeks, sometimes with gentle stretching once the skin softens, exactly as directed.
- **Treating infection** with an antifungal or antibiotic.
- **Treating a skin condition**, such as a strong steroid ointment for lichen sclerosus.
- **Surgery** if other treatment does not work: circumcision, or for some people a smaller procedure to widen the foreskin. The NHS lists a tight foreskin causing painful erections or difficulty passing urine among the medical reasons for circumcision.

For paraphimosis, a doctor reduces the swelling and returns the foreskin. Circumcision may be advised later to stop it happening again.

## Lifestyle and prevention

### Everyday care

- **Wash once a day** with warm water; a gentle unperfumed soap is fine, but do not scrub.
- **Only pull back as far as is comfortable.** Rinse, pat dry and **always return the foreskin** over the glans before putting on underwear.
- **Avoid irritants:** perfumed soaps, wipes, talc, deodorants and strong washing powders.
- **Never force a child's foreskin back.**

### During sex and masturbation

- **Use plenty of lubricant** to reduce friction and splitting.
- **Stop if it hurts.** Let small splits heal fully before sex, and see a doctor if they keep happening.
- **Return the foreskin** after sex or masturbation.
- **Use condoms** to lower the risk of infections.

### If you are caring for someone

If you care for someone with a foreskin, including someone with a catheter, check that the foreskin is returned after washing or catheter care.

## Homoeopathy: traditional use and evidence

T> Homoeopaths sometimes offer highly diluted remedies for skin tightness or inflammation.

S> NCCIH reports little evidence that homoeopathy works for any specific health condition. There are no reliable studies of homoeopathy for a tight foreskin.

!> Homoeopathy is not a substitute for medical assessment. Never delay emergency care for a stuck foreskin.

## Ayurveda: traditional understanding and evidence

T> Ayurvedic literature describes a narrowed foreskin as *niruddha prakasha*, with traditional care including gradual widening and medicated oils.

S> There is no reliable modern evidence that Ayurvedic treatments loosen a tight foreskin. The evidence for non-surgical treatment comes from steroid creams.

!> Ayurveda is not a substitute for medical care, and a stuck foreskin always needs emergency medical help. Some Ayurvedic products contain heavy metals: check with a doctor or pharmacist before using any product.

## Herbal medicine: traditional use and evidence

T> Some people use oils or herbal balms to soften the foreskin before stretching.

S> No herbal product has been shown to loosen a tight foreskin in good-quality studies.

!> Oils, pastes and forceful stretching can irritate the skin, cause tears and lead to more scarring. Plant and essential oils can redden and irritate genital skin. Herbal medicine is not a substitute for medical care.

## When to see a doctor

- **Routine GP visit:** the foreskin is tight and uncomfortable, keeps splitting, or makes cleaning or sex difficult; white or scarred patches.
- **Sooner:** swelling, discharge, a bad smell, bleeding, painful erections, pain when passing urine or a weak stream.
- **Specialist:** if creams have not worked or you want to discuss surgery.
- **Emergency:** a foreskin stuck behind the glans, or being unable to pass urine. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### What should I do if my foreskin is stuck behind the head?

Treat it as an emergency and get medical help now. Do not keep pulling hard, and do not wait to see if it settles. Emergency teams deal with this regularly and calmly.

### My foreskin splits during sex. What can I do?

Use plenty of lubricant, stop if there is pain, and let splits heal before having sex again. If it keeps happening, see a doctor, as steroid cream or a minor procedure may help.

### Is it safe to stretch a tight foreskin?

Gentle stretching is sometimes suggested by doctors alongside steroid cream. Forcing it can cause tears and scarring, so ask a doctor before trying.

### Is a tight foreskin my fault?

No. It often happens naturally or because of infection or a skin condition. It is common and nothing to be ashamed of.

### Do I need to be circumcised?

Not usually. Many people improve with steroid cream and gentle care. Circumcision is an option when other treatment does not work.

### How should I clean under a tight foreskin?

Pull it back only as far as is comfortable, rinse with warm water, pat dry and return it. If you cannot clean underneath at all, see a doctor.

### Is the white substance under my foreskin an infection?

A thick white substance called smegma is normal and washes away. Discharge with redness, soreness or a strong smell may be an infection and should be checked.

### My son's foreskin is tight. Should I worry?

Usually not: this is normal in young boys. Only clean the outside, and see a doctor if there is pain, swelling or trouble passing urine.

### Can a tight foreskin cause problems passing urine?

Yes, it can cause ballooning, a weak stream or pain. If you cannot pass urine at all, get emergency help.`,
    references: refs(R.nhsPhimosis, R.hdPenisCare, R.hmPhimosis, R.mpParaphimosis, R.nhsCircumcision, R.nhsLichen, R.jaimsPhimosis, R.nccihHomeo),
    related: ["phimosis", "paraphimosis", "balanitis", "sexual-pain"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "paraphimosis",
    summary: "Paraphimosis is an emergency in which a pulled-back foreskin gets stuck behind the head of the penis and cannot be returned. The head swells and blood flow can be cut off, so it needs urgent hospital care. Treated quickly, the outlook is excellent.",
    seoTitle: "Paraphimosis: stuck foreskin emergency and what to do",
    seoDescription: "Paraphimosis is a pulled-back foreskin stuck behind the head of the penis. It is an emergency. Learn the signs, what to do now and how doctors treat it.",
    facts: `Also called: stuck retracted foreskin
Main sign: foreskin pulled back and will not return, with a swollen, painful head of the penis
Emergency: always. Call 112 in India, 000 in Australia, or your local emergency number
Prevention: always return the foreskin after washing, sex, examination or catheter care`,
    body: `E> A pulled-back foreskin that will not go back over the head of the penis is a medical emergency. Swelling can cut off blood flow. ${EMERGENCY} Do not wait to see if it settles.

[[find-help]]

## Overview

**Paraphimosis** (pronounced "para-fy-MOH-sis") happens when the **foreskin** is pulled back (retracted) behind the head of the penis (the glans) and cannot be brought forward again. The foreskin forms a tight band behind the glans, like a ring. This traps fluid and blood, so the glans and foreskin swell, which makes the band even tighter.

It affects the penis, part of the male urinary and reproductive system, and only happens in people with a foreskin. MedlinePlus says it occurs most often in boys and older men. It is one of the few emergencies of the urinary system seen in general practice.

It is different from [phimosis](/sexual-health/mens-health/phimosis), where the foreskin will not pull back at all. Phimosis is not usually urgent; paraphimosis always is.

## Symptoms

- the foreskin is pulled back behind the head of the penis and will not return
- a swollen, puffy "doughnut" ring of foreskin just behind the glans
- a swollen, congested glans
- pain in the penis, which may be severe (in some people, especially those with reduced sensation, there may be little pain)
- difficulty passing urine, particularly in children

**Signs of serious loss of blood flow:** the glans turning dark red, blue, purple, grey or black. This is extremely urgent.

Symptoms can vary. Some people notice quickly; people who cannot communicate easily, or who have a catheter, may not report pain, so carers need to check.

## Causes

The foreskin is pulled back and not returned. Common situations include:

- **medical procedures:** inserting a urinary catheter (the most typical cause), a genital examination or a cystoscopy (camera test of the bladder), after which the foreskin is not returned
- **washing** under the foreskin, especially if it is already tight
- **sex or masturbation**, or an erection when the foreskin is pulled back
- **stretching a tight foreskin** or using too much force
- **infection or inflammation** that causes swelling
- **injury**, and rarely genital piercings

## Risk factors

- Having a foreskin, especially a **tight foreskin** (phimosis)
- **Urinary catheters**, or being cared for in hospital or a nursing home
- **Older age** or reduced ability to notice or report the problem
- **Childhood**, when the foreskin may be pulled back during washing or play
- **Recurrent balanitis** or inflammation

## Types and classification

Paraphimosis is always treated as acute. Doctors judge how severe it is by:

- **how long** the foreskin has been trapped
- **how swollen** the foreskin and glans are
- **the colour and firmness of the glans**: pink suggests good blood flow; dark or black areas suggest tissue damage

Associated conditions are phimosis, [balanitis](/sexual-health/mens-health/balanitis) and urinary retention.

## Diagnosis

Paraphimosis is diagnosed by **looking**: a doctor sees the retracted foreskin and the swollen band behind the glans. No tests are needed to start treatment. The doctor will ask how long it has been stuck, what happened, and about pain and passing urine, and will check the colour of the glans.

**What else it could be:** swelling of the penis from an allergic reaction, an insect bite, a tight ring or object around the penis, or other injury. A doctor can tell the difference quickly.

## Conventional medical treatment

Treatment is done in an emergency department or by a urologist, as quickly as possible.

1. **Pain relief**, often with a local anaesthetic or numbing gel, or a nerve block.
2. **Reducing the swelling**, usually by firm, steady pressure on the glans and foreskin for several minutes. Some clinicians use other techniques to draw fluid out.
3. **Manual reduction:** the doctor presses on the glans while easing the foreskin forward.
4. **A small cut (dorsal slit)** in the tight band, under local anaesthetic, if manual reduction does not work.
5. **Circumcision** may be offered later, once the swelling has gone, to stop it happening again.

The doctor may also treat any infection and check that you can pass urine.

**What to expect:** MedlinePlus says the outlook is likely to be excellent when paraphimosis is diagnosed and treated quickly. Untreated, reduced blood flow can lead to tissue damage or gangrene, which is rare but serious.

!> Cleveland Clinic advises that paraphimosis cannot be fixed at home and will not resolve on its own. Do not apply ice (it can reduce blood flow further), do not keep pulling hard, and do not cut or puncture the skin. Get medical help.

## Lifestyle and prevention

- **Always return the foreskin** over the glans after washing, passing urine, sex, masturbation, a medical examination or catheter care.
- **Do not leave the foreskin pulled back** longer than necessary.
- **Get a tight foreskin treated** before it causes problems.
- **Carers and health workers:** check the foreskin is returned after catheter insertion or personal care.
- **Never force a child's foreskin back.**
- **Treat infections early** and keep the area clean with gentle daily washing.
- **Circumcision** prevents paraphimosis completely and may be advised after an episode.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen for the whole person.

S> There is no evidence that homoeopathy can relieve paraphimosis. NCCIH reports little evidence that homoeopathy works for any specific condition, and warns against delaying proper care.

!> Paraphimosis is an emergency. Homoeopathy is not a substitute for emergency treatment and must never delay it.

## Ayurveda: traditional understanding and evidence

T> Ayurvedic literature describes disorders of the foreskin, such as a narrowed foreskin (*niruddha prakasha*), with traditional care such as gradual widening and medicated oils.

S> There is no evidence that Ayurvedic treatment can safely return a trapped foreskin, and no studies support it for this emergency.

!> Paraphimosis needs emergency medical care. Ayurveda is not a substitute for it, and applying oils or pastes while waiting can delay treatment and irritate swollen skin.

## Herbal medicine: traditional use and evidence

T> Home remedies such as oils, sugar or plant pastes are sometimes tried to reduce swelling.

S> No herbal or home remedy has been shown to be a safe way to manage paraphimosis at home. Techniques to reduce swelling are carried out by clinicians alongside pain relief and manual reduction.

!> Do not delay emergency care to try a herbal or home remedy. Herbal medicine is not a substitute for urgent treatment of paraphimosis.

## When to see a doctor

- **Emergency, always:** a foreskin stuck behind the glans with swelling or pain, especially if the glans is changing colour or you cannot pass urine. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department. Do not drive yourself if you are in severe pain.
- **After treatment:** see your doctor if there is bleeding, signs of infection, or swelling that comes back.
- **Specialist:** a urologist if you have had paraphimosis before or have a tight foreskin, to discuss prevention including circumcision.

## Frequently asked questions

### Can paraphimosis go away on its own?

No. The swelling usually makes the band tighter, so it needs medical treatment. Get help straight away.

### Should I try to push the foreskin back myself?

Do not keep pulling hard or use force. Get emergency help: clinicians have pain relief and safe techniques.

### Is ice a good idea while I wait?

Cleveland Clinic advises against ice because it can reduce blood flow. Go to an emergency department instead.

### Will I need surgery?

Most cases are treated without surgery by reducing the swelling and returning the foreskin. A small cut may be needed if that does not work, and circumcision may be offered later.

### How long can I wait before it becomes dangerous?

Do not wait. The risk to blood flow increases the longer the foreskin is trapped, so get help immediately.

### Can it happen again?

Yes, especially with a tight foreskin. Always return the foreskin, get a tight foreskin treated, and ask about circumcision if it recurs.

### Can children get paraphimosis?

Yes. It can happen if a boy's foreskin is pulled back and not returned. Children may also have trouble passing urine. Take them to an emergency department.

### Is paraphimosis the same as phimosis?

No. Phimosis is a foreskin that will not pull back. Paraphimosis is a foreskin that will not come forward, and it is an emergency.

### Does it affect sex or fertility later?

When treated quickly, the outlook is excellent and there are usually no long-term effects. Delayed treatment risks damage to the penis.`,
    references: refs(R.mpParaphimosis, R.ccParaphimosis, R.afpParaphimosis, R.nhsPhimosis, R.hmPhimosis, R.jaimsPhimosis, R.nccihHomeo, R.nccihAyur),
    related: ["tight-foreskin", "phimosis", "balanitis", "penile-pain"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "balanitis",
    summary: "Balanitis is inflammation of the head of the penis, causing redness, soreness, itching or discharge. It is common, especially in people with a foreskin, and is usually treatable once a doctor finds the cause, such as thrush, irritation, a skin condition or an infection.",
    seoTitle: "Balanitis: symptoms, causes and treatment options",
    seoDescription: "Balanitis is inflammation of the head of the penis. Learn the signs, causes such as thrush or irritation, tests, treatment and when to see a doctor.",
    facts: `Also called: balanoposthitis (when the foreskin is inflamed too), penile inflammation
Common signs: red, sore or swollen head of the penis, itch, discharge under the foreskin, smell
See a doctor: for any symptoms, if it keeps coming back, or if treatment has not worked
Urgent: unable to pass urine, or a pulled-back foreskin that will not return`,
    body: `## Overview

**Balanitis** (pronounced "bal-a-NY-tis") is inflammation of the **glans**, the head of the penis. When the foreskin is inflamed as well, it is called **balanoposthitis**. Common terms include penile inflammation and penile infection, although not every case is an infection.

It affects the penis, part of the male reproductive and urinary system, and can occur at any age, including in young boys. It is more common in people who have not been circumcised. DermNet reports that balanitis affects roughly 3–11% of males overall and that uncircumcised men have a higher lifetime risk. It is usually not serious, but a doctor should find the cause.

## Symptoms

Common symptoms include:

- redness, soreness, swelling or tenderness of the head of the penis (redness can be harder to see on brown or black skin)
- itching or burning
- a thick discharge under the foreskin
- an unpleasant smell
- pain when passing urine
- bleeding around the foreskin
- difficulty pulling back the foreskin
- shiny, white or scaly patches, or small red spots, depending on the cause

Symptoms vary with the cause: thrush often causes itchy redness with a white discharge; irritation causes soreness after a new product; skin conditions cause patches that come and go.

**Needs urgent attention:** being unable to pass urine, or a swollen foreskin stuck behind the glans ([paraphimosis](/sexual-health/mens-health/paraphimosis)).

## Causes

Balanitis has many causes, infectious and non-infectious:

### Infections

- **Thrush** (a yeast infection with *Candida*), the most common infectious cause
- **Bacterial infections**, often with streptococci or staphylococci
- **Viral infections**, such as genital herpes or HPV
- **Sexually transmitted infections (STIs)**, such as [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea), [chlamydia](/sexual-health/sti-genital-infections/chlamydia) or trichomoniasis, which are a less common cause

### Non-infectious causes

- **Irritation** (irritant contact dermatitis) from soap, shower gel, baby wipes, lubricants, spermicides or condoms
- **Washing too much or too little** under the foreskin
- **A tight foreskin** ([phimosis](/sexual-health/mens-health/phimosis)) that makes cleaning difficult
- **Skin conditions:** eczema, psoriasis, [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), lichen planus and Zoon's balanitis
- **Medicine reactions**, where a drug causes a rash on the penis
- **Rarely, pre-cancerous skin changes**, which is why balanitis that does not heal needs a check

## Risk factors

- Not being circumcised
- **Diabetes**, as sugar in the urine encourages thrush
- **Obesity**
- Recent **antibiotics**
- A **weakened immune system**
- A **tight foreskin**
- Using **condom catheters** or products that irritate the skin
- A family history of **psoriasis**

## Types and classification

Balanitis is described by its cause and how long it lasts:

- **Acute** (short-term) or **recurrent / chronic** (long-lasting or keeps returning)
- **Candidal balanitis** (thrush)
- **Bacterial balanitis**
- **Irritant or allergic balanitis**
- **Circinate balanitis**, linked with reactive arthritis
- **Zoon's balanitis**, a long-term inflammatory form
- **Lichen sclerosus** (sometimes called balanitis xerotica obliterans) and **lichen planus**

Complications can include phimosis, paraphimosis, narrowing of the urethra (the tube that carries urine) and, rarely, cancer if inflammation is long-term, especially with lichen sclerosus or HPV.

## Diagnosis

A doctor or nurse will ask about symptoms, products you use, sexual contacts, diabetes and other skin problems, and will examine the penis.

- **Swab** from the glans or under the foreskin to test for thrush and bacteria
- **STI testing** if there is a chance of infection
- **Urine or blood test** for diabetes, especially if balanitis keeps coming back
- **Biopsy** (a small skin sample) if it does not improve or the cause is unclear
- **Referral** to a dermatologist or genitourinary medicine clinic for skin conditions or allergy testing

**What else it could be:** genital herpes, psoriasis, lichen sclerosus, a reaction to a medicine, or rarely penile cancer.

## Conventional medical treatment

Treatment depends on the cause:

- **Antifungal** cream for thrush
- **Antibiotics** (cream or tablets) for bacterial infection or an STI
- **Mild steroid** cream for irritation or eczema, and stronger steroid ointments for lichen sclerosus, lichen planus or Zoon's balanitis, used as directed
- **Soap substitutes and plain moisturisers** (emollients) and avoiding irritants
- **Treatment of diabetes** if it is found
- **Circumcision**, considered if balanitis keeps coming back and medicines have not helped, or if there is phimosis

Some creams can weaken condoms, so ask about this. The NHS says thrush should clear within 7 to 14 days of treatment; other causes can take longer, and skin conditions may need ongoing care.

## Lifestyle and prevention

- **Wash the penis daily** with warm water or an emollient instead of soap or shower gel.
- If the foreskin moves easily, **gently pull it back**, rinse, pat dry and return it. If it does not, clean the outside only and do not force it.
- **Avoid irritants:** perfumed products, baby wipes and harsh soaps.
- **Wash your hands** before touching the penis or passing urine.
- **Choose condoms for sensitive skin** if latex or spermicide irritates.
- **Manage diabetes** with your healthcare team; see [diabetes and sexual health](/sexual-health/sexual-performance/diabetes-and-sexual-health).
- **Use condoms** to lower the risk of STIs.
- For children: wash with warm water, change nappies often and avoid soap, bubble bath and wipes.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations and is sometimes used for skin inflammation in general.

S> NCCIH reports little evidence that homoeopathy works for any specific health condition. There are no reliable trials of homoeopathy for balanitis.

!> Homoeopathy cannot clear a fungal, bacterial or sexually transmitted infection, and it is not a substitute for medical testing and treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links inflammation, burning and discharge with imbalances of *pitta* and *kapha*, and stresses cleanliness and cooling care.

S> There is no reliable evidence that Ayurvedic preparations are effective for balanitis or the infections that cause it. NCCIH notes few well-designed trials of Ayurveda for any condition.

!> Ayurveda is not a substitute for medical care when an infection is possible. Some Ayurvedic products have contained lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Tea tree oil and other plant oils are used traditionally on the skin, including for fungal skin infections.

S> NCCIH reports a small amount of research suggesting tea tree oil may help athlete's foot, but it may be less effective than standard treatment, and it has not been tested for balanitis. It can cause skin redness and irritation and must never be swallowed.

!> Genital skin is thin and sensitive. Essential oils, home pastes, antiseptics and "natural" creams can burn or irritate it and hide signs a doctor needs to see. Herbal medicine is not a substitute for treatment of an infection.

## When to see a doctor

- **Routine GP or sexual health clinic visit:** any symptoms of balanitis, especially for the first time.
- **Return to your doctor:** if treatment has not worked or it keeps coming back.
- **Specialist:** a dermatologist or urologist for recurrent balanitis, suspected skin conditions or circumcision.
- **STI testing:** if there is discharge or you may have been exposed to an STI. Partners may need to be checked if they have symptoms.
- **Urgent care:** severe pain, spreading redness, fever, or being unable to pass urine.
- **Emergency:** a foreskin stuck behind the glans (paraphimosis). Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is balanitis an STI?

Not usually. Many cases are caused by thrush, irritation or skin conditions. Some are caused by STIs, which is why testing can matter.

### Can I pass balanitis to my partner?

Irritation and skin conditions cannot be passed on. Infections such as thrush or STIs can, so avoid sex until you have been checked and treated.

### Can young boys get balanitis?

Yes. Gently wash the outside of the penis with warm water, avoid soap and wipes, and never force the foreskin back. See a doctor if symptoms appear.

### Why does my doctor want to test for diabetes?

Sugar in the urine encourages thrush, so recurrent balanitis can be a sign of undiagnosed or poorly controlled diabetes.

### Will it come back?

It can. Finding the cause, such as a product, thrush, diabetes or a skin condition, helps prevent it returning.

### Should I wash more often?

Not necessarily. Washing too often or with soap can make balanitis worse. Once a day with warm water or an emollient is usually enough.

### Do I need circumcision?

Rarely. It may be considered if balanitis keeps returning despite treatment, or if there is a tight foreskin.

### Can I use an antiseptic or tea tree oil?

It is best not to. These can irritate genital skin. Ask a doctor or pharmacist what is suitable.

### How long does balanitis take to clear?

It depends on the cause. Thrush usually clears within one to two weeks of treatment, while skin conditions may need longer or ongoing care. See your doctor again if it does not improve.`,
    references: refs(R.nhsBalanitis, R.hdBalanitis, R.dermnetBalanitis, R.nhsThrush, R.hdPenisCare, R.nccihTeaTree, R.nccihHomeo, R.nccihAyur),
    related: ["phimosis", "penile-skin-irritation", "penile-discharge", "diabetes-and-sexual-health", "genital-itching"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "penile-pain",
    summary: "Pain in the penis is a symptom with many possible causes, from irritation, infection and a tight foreskin to Peyronie's disease and injury. Most causes are treatable. A few, such as a prolonged erection or a suspected penile fracture, are emergencies.",
    seoTitle: "Penile pain: common causes and when it is an emergency",
    seoDescription: "Pain in the penis can come from infection, the foreskin, Peyronie's disease, injury or the prostate. Learn the causes, tests and when to get urgent help.",
    facts: `Common causes: balanitis, urinary or sexually transmitted infections, tight foreskin, Peyronie's disease, injury
See a doctor: pain that lasts, keeps returning, or comes with discharge, sores, a lump or urinary symptoms
Emergency: an erection lasting more than 3 to 4 hours, or a crack with sudden pain and swelling during sex`,
    body: `E> Get emergency care for an erection that will not go down after 3 to 4 hours (or a painful erection for more than 1 hour if you have sickle cell disease), a cracking sound with sudden pain, loss of erection and swelling or bruising, a pulled-back foreskin that will not return, or being unable to pass urine. ${EMERGENCY}

[[find-help]]

## Overview

**Penile pain** means any pain or discomfort in the penis: the head (glans), the foreskin, the shaft or the base. It is a **symptom**, not a single condition. It can affect anyone with a penis, at any age, and can be felt all the time, only during erections or sex, only when passing urine, or after an injury.

The penis is part of the male urinary and reproductive system, so pain can come from the skin, the erectile tissue, the urethra (the tube that carries urine and semen), or nearby organs such as the prostate and bladder. Most causes are treatable, and doctors are used to assessing this kind of pain without embarrassment.

## Symptoms

How the pain feels gives clues to the cause:

- **soreness, burning or itching at the tip or under the foreskin:** often [balanitis](/sexual-health/mens-health/balanitis), thrush or irritation
- **burning when passing urine, with or without discharge:** often a urinary infection or an STI causing urethritis (see [penile discharge](/sexual-health/mens-health/penile-discharge))
- **pain only during erections:** may be [Peyronie's disease](/sexual-health/mens-health/peyronies-disease), a tight foreskin, or lichen sclerosus (see also [painful erection](/sexual-health/mens-health/painful-erection))
- **pain with sores or blisters:** may be genital herpes or syphilis (see [genital sores](/sexual-health/sti-genital-infections/genital-sores))
- **deep aching at the base of the penis, in the pelvis or when ejaculating:** may be [prostatitis](/sexual-health/mens-health/prostatitis) or [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain)
- **sudden severe pain after injury:** possible fracture or other trauma

**Needs urgent attention:** a prolonged erection, injury with swelling or bruising, blood in the urine or at the tip after injury, a stuck foreskin, inability to pass urine, or severe pain with fever.

## Causes

### Skin and foreskin

- **Balanitis** (inflamed head of the penis), thrush and irritation from soaps or products
- **Tight foreskin** ([phimosis](/sexual-health/mens-health/phimosis)) and splitting during sex
- **Paraphimosis** (foreskin stuck behind the glans), an emergency
- **Skin conditions** such as lichen sclerosus, eczema and psoriasis
- **Infected hair follicles** and insect or human bites

### Infections

- **Urinary tract and bladder infections**
- **Sexually transmitted infections**: chlamydia, gonorrhoea, genital herpes, syphilis and others

### Erectile tissue and structure

- **Peyronie's disease**, scar tissue causing curvature and painful erections
- **Priapism**, a prolonged, often painful erection that is an emergency
- **Penile fracture**, a tear in the tough layer around the erectile tissue, usually during sex or vigorous masturbation
- **Blood clot in a vein of the penis**

### Other causes

- **Prostatitis** and chronic pelvic pain syndrome
- **Bladder stones**
- **Sickle cell disease** (linked with priapism)
- **Medicines** that can cause priapism, such as some antidepressants, blood thinners and blood pressure medicines; also recreational drugs. Never stop a prescribed medicine without talking to your doctor.
- **Rarely, penile cancer**, especially with a lump or ulcer that does not heal

## Risk factors

- Sex without condoms or with new partners (STIs)
- Having a foreskin, a tight foreskin or recurrent balanitis
- Diabetes (thrush and infections)
- Vigorous sex or rough masturbation (injury)
- Sickle cell disease and some blood disorders (priapism)
- Older age (Peyronie's disease, prostate and bladder problems)
- Use of some medicines or recreational drugs

## Types and classification

Doctors usually think about penile pain by:

- **Timing:** **acute** (sudden, recent) or **chronic** (long-lasting or keeps returning)
- **Situation:** constant; with erections or sex; with passing urine; after injury
- **Location:** tip and foreskin; shaft; base and pelvis

Associated conditions include erectile dysfunction, anxiety about sex and relationship strain, which can be part of the picture and deserve attention too.

## Diagnosis

A doctor will take a history and examine the penis, testicles, scrotum and groin. Expect questions about when the pain started, whether it is constant, whether it happens without an erection, where exactly it hurts, any sores, injury, discharge or urinary symptoms, and sexual health risks. These questions help choose the right tests.

Tests depend on the likely cause and may include:

- a **urine test** for infection or blood
- **swabs** and **STI tests**
- **blood tests**, such as blood sugar
- an **ultrasound scan** for Peyronie's disease, injury or blood flow problems
- **referral** to a urologist, dermatologist or sexual health clinic

**What else it could be:** pain felt in the penis can come from the bladder, prostate or a kidney stone, so the doctor may examine other areas too.

## Conventional medical treatment

Treatment depends on the cause:

- **Infections:** antibiotics, antivirals or antifungal medicines; sexual partners may also need treatment if an STI is found
- **Balanitis and skin conditions:** gentle care, soap substitutes and steroid or antifungal creams
- **Tight foreskin:** steroid cream or, if needed, surgery
- **Peyronie's disease:** pain relief, injections, traction or surgery, guided by a urologist
- **Priapism:** emergency treatment to make the erection go down, which may involve medicines, a urinary catheter or surgery
- **Penile fracture:** usually urgent surgery; healthdirect says preferably within 6 hours of the injury
- **Prostatitis or pelvic pain:** assessment and treatment guided by a doctor (see [prostatitis](/sexual-health/mens-health/prostatitis))
- **Pain relief:** a pharmacist or doctor can advise on suitable painkillers; MedlinePlus notes a wrapped cold pack can ease some pain (never apply ice directly to the skin)

Most people get relief once the cause is found and treated.

## Lifestyle and prevention

- **Use condoms** and have regular STI checks with new partners.
- **Use lubricant** and take care during sex and masturbation; avoid forceful bending of the erect penis.
- **Wash gently** once a day with water and avoid perfumed products.
- **Always return the foreskin** after washing, passing urine or sex.
- **Manage diabetes** and keep active, eat well and avoid smoking for blood vessel health.
- **Avoid recreational drugs**, which can trigger priapism.
- **Wear supportive underwear** while sore, and avoid sex until pain settles.
- **Look after your wellbeing:** ongoing pain can affect mood and relationships, and support is available.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations, chosen for the whole person, and is sometimes used for pain and inflammation.

S> NCCIH reports little evidence that homoeopathy works for any specific health condition. There is no reliable evidence for homoeopathy in the conditions that cause penile pain.

!> Homoeopathy is not a substitute for finding the cause of penile pain. Infections, priapism, fracture and paraphimosis need medical treatment, and some need it urgently.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally explains pain (*shula*) through imbalance of *vata*, and burning pain through *pitta*, and recommends cleanliness, diet and daily routines.

S> NCCIH notes that few well-designed trials support Ayurvedic approaches for any condition, and there is no reliable evidence for Ayurveda in the causes of penile pain.

!> Ayurveda is not a substitute for medical assessment. Some Ayurvedic products contain heavy metals and may interact with medicines, so tell your doctor about anything you use.

## Herbal medicine: traditional use and evidence

T> Herbal pastes, oils and "male vitality" products are sometimes used for genital discomfort or sexual problems.

S> No herbal product has good evidence for treating the causes of penile pain.

!> The US FDA warns that many "sexual enhancement" products contain hidden prescription drug ingredients, which can be dangerous; some medicines and drugs used for erections can contribute to priapism. Do not apply pastes or oils to sore genital skin, and do not use herbal products in place of medical care.

## When to see a doctor

- **Routine GP or sexual health clinic:** pain that lasts more than a few days, keeps coming back, or comes with discharge, sores, itching, a rash, a lump, a new curve or urinary symptoms.
- **Specialist:** a urologist for Peyronie's disease, recurrent pain or suspected structural problems; a dermatologist for skin conditions.
- **Urgent same-day care:** severe pain, pain with fever, spreading redness or swelling, or blood in the urine.
- **Emergency:** a prolonged erection, suspected penile fracture, a stuck foreskin, serious injury, or being unable to pass urine. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is penile pain always caused by an STI?

No. Many causes have nothing to do with sex, such as irritation, thrush, a tight foreskin or Peyronie's disease. If there is any chance of an STI, testing is simple and confidential.

### When is penile pain an emergency?

An erection lasting more than 3 to 4 hours, a crack with sudden pain and swelling during sex, a stuck foreskin, serious injury, or being unable to pass urine are emergencies.

### What is a penile fracture?

It is a tear in the tough layer around the erectile tissue, usually when the erect penis is bent forcefully during sex. It needs urgent surgery to protect erections and urine flow.

### Why does my penis hurt only when erect?

Pain during erections can come from a tight foreskin, Peyronie's disease, scar tissue or skin conditions. See a doctor, especially if there is a new curve or lump.

### Why does it burn when I pass urine?

Burning is often caused by a urinary infection or an STI affecting the urethra. A urine test and swab can find the cause.

### Can stress cause penile pain?

Stress and anxiety can make pain feel worse and can affect sex. A doctor should still check for physical causes, and support for stress can be part of treatment.

### Should I avoid sex while it hurts?

Yes, until the cause is known and treated. This protects you and, if an infection is the cause, your partner.

### Can I take painkillers?

A pharmacist or doctor can advise which painkillers are suitable for you. Painkillers ease symptoms but do not treat the cause.

### Could it be cancer?

Penile cancer is rare. A lump, ulcer or skin change that does not heal should be checked by a doctor.`,
    references: refs(R.mpPenisPain, R.hmPenisPain, R.hdPenisInjury, R.nhsPriapism, R.ccFracture, R.nhsPeyronie, R.fdaTainted, R.nccihHomeo, R.nccihAyur),
    related: ["painful-erection", "peyronies-disease", "balanitis", "priapism", "prostatitis", "sexual-pain"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "penile-skin-irritation",
    summary: "Redness, itching, soreness, flaking or a rash on the penis is common. It is often caused by soaps, friction, thrush or balanitis, and sometimes by skin conditions or sexually transmitted infections. Most causes are treatable once the cause is found.",
    seoTitle: "Penile skin conditions and irritation: causes and care",
    seoDescription: "Why the skin of the penis can become red, sore, itchy or flaky, the skin conditions and infections behind it, gentle care, and when to see a doctor.",
    facts: `Also called: penile skin disorders, penis irritation, penile rash
Common signs: redness, soreness, itch, burning, dry or flaky patches, spots, white patches
See a doctor: if it does not settle with gentle care, keeps returning, or there are sores, lumps, discharge or white patches
Urgent: unable to pass urine, severe pain and swelling, or a stuck foreskin`,
    body: `## Overview

**Penile skin irritation** is a general term for itching, redness, soreness, swelling, flaking or a rash on or around the penis, including the head (glans), the foreskin and the shaft. It is a **symptom**, not a single disease. Many different **penile skin conditions** can cause it, from simple irritation to infections and long-term skin diseases.

It affects the skin of the penis, part of the male reproductive system, and can happen at any age, from babies in nappies to older men. The skin of the penis is thin and sensitive, so it reacts easily. Irritation is very common and does not mean someone is unclean.

## Symptoms

Depending on the cause, people may notice:

- red, sore or tender skin (redness is harder to see on darker skin, which may look darker, purple or grey)
- itching or burning
- dry, flaky, cracked or shiny patches
- small spots, a rash or swelling
- discharge or a smell under the foreskin
- discomfort when passing urine or during sex
- white, crinkled or scarred patches, or a tightening foreskin

Signs that need a doctor's check include sores, blisters or ulcers, a lump, bleeding, white patches, discharge, or irritation that does not settle. A persistent ulcer or a slow-growing lump can rarely be a sign of penile cancer.

## Causes

### Irritation and allergy

- **Irritant contact dermatitis**, the most common type of dermatitis, from soap, shower gel, washing powder, perfumed wipes, lubricants or spermicides
- **Allergic contact dermatitis**, an immune reaction to a substance such as latex condoms or ingredients in creams
- **Friction** from tight underwear, exercise, sex or masturbation
- **Over-washing**, which strips the skin's natural oils

### Infections

- **Thrush** (a yeast infection), more likely with diabetes, after antibiotics, or with a weakened immune system
- **[Balanitis](/sexual-health/mens-health/balanitis)** from bacteria or yeast
- **Sexually transmitted infections**, such as [genital herpes](/sexual-health/sti-genital-infections/genital-herpes), syphilis, chlamydia or gonorrhoea
- **Urinary tract infections**

### Skin conditions

- **[Lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus):** itchy white patches on the foreskin and glans that can tighten the foreskin
- **Psoriasis** and **eczema**
- **Lichen planus** and **Zoon's balanitis**
- **Medicine reactions**

### In children

- wet or soiled nappies and nappy rash
- soap residue
- forcibly pulling back the foreskin

## Risk factors

- Sensitive skin, eczema or allergies
- Diabetes
- Being uncircumcised
- Heat, sweating and tight or damp clothing
- Frequent use of perfumed or antiseptic products
- New sexual partners or sex without condoms
- A family history of psoriasis

## Types and classification

Penile skin problems are usually grouped by cause:

- **Inflammatory and irritant:** contact dermatitis, eczema, psoriasis
- **Infectious:** thrush, bacterial balanitis, STIs, fungal infection
- **Long-term skin diseases:** lichen sclerosus, lichen planus, Zoon's balanitis
- **Rare pre-cancerous or cancerous changes:** persistent red or white patches, ulcers or lumps

They can be **acute** (short-lived, often after a trigger) or **chronic or recurrent**.

## Diagnosis

A doctor or nurse will ask about new products, washing habits, sexual contacts, symptoms when passing urine, skin problems elsewhere on the body, and diabetes. They will look at the skin.

Tests may include:

- a **swab** for thrush, bacteria or herpes
- **STI tests** if there is a possibility of infection
- a **urine test** or **blood sugar test** for diabetes, especially if irritation keeps coming back
- **allergy testing** if a contact allergy is suspected
- a **biopsy** (small skin sample) if the cause is unclear or a patch does not heal
- **referral** to a dermatologist or sexual health clinic

**What else it could be:** genital warts, scabies, pubic lice, or rarely penile cancer.

## Conventional medical treatment

Treatment depends on the cause:

- **Stop using the product** causing the reaction
- **Emollients** (moisturisers) and soap substitutes
- **Mild steroid cream** for dermatitis or eczema, sometimes combined with an antifungal
- **Antifungal cream** for thrush or fungal infection
- **Antibiotics or antivirals** prescribed after testing for bacterial infections or STIs
- **Strong steroid ointment** for lichen sclerosus, often for several months, with lighter treatment afterwards
- **Psoriasis treatments** suited to genital skin, prescribed by a doctor
- **Circumcision** occasionally, for severe lichen sclerosus or recurrent problems

Infections need medical treatment. Most skin irritation settles once the cause is removed and the skin is cared for gently.

## Lifestyle and prevention

- **Wash gently** once a day with warm water; a soap substitute or plain emollient can replace soap.
- **Pat dry**, especially under the foreskin, rather than rubbing.
- **Avoid perfumed** soaps, shower gels, wipes, talc and deodorants on the genitals.
- **Choose loose, breathable cotton underwear** and change out of damp or sweaty clothes.
- **Try fragrance-free washing powder** and rinse underwear well.
- **Consider non-latex or sensitive-skin condoms** if a reaction is suspected.
- **Manage diabetes** to reduce thrush.
- **Use condoms** to lower the risk of STIs, and get tested with new partners.
- **For children:** change nappies often, use a barrier cream for nappy rash, and never force the foreskin back.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for skin complaints in general, with highly diluted remedies chosen for the person's symptoms.

S> NCCIH reports little evidence that homoeopathy works for any specific health condition. There is no reliable evidence for homoeopathy in penile skin conditions.

!> Homoeopathy is not a substitute for medical assessment, especially when an infection, a persistent patch or an ulcer is possible.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links redness and burning of the skin with *pitta* imbalance and itching with *kapha*, and emphasises cleanliness and cooling, gentle care.

S> These ideas come from traditional teaching and have not been tested as treatments for penile skin conditions. NCCIH notes few well-designed trials of Ayurveda for any condition.

!> Ayurveda is not a substitute for medical care. Some Ayurvedic products contain heavy metals, and applying unfamiliar preparations to genital skin can cause reactions.

## Herbal medicine: traditional use and evidence

T> Plant oils such as tea tree oil, and herbal creams, are traditionally used on irritated or infected skin.

S> NCCIH reports only limited research suggesting tea tree oil may help some fungal skin infections, and it may be less effective than standard treatment. It has not been tested for penile skin conditions and can cause redness and irritation.

!> Genital skin is easily damaged. Strong home pastes, undiluted essential oils, antiseptics and fragranced products can cause burns or allergic reactions. Herbal medicine is not a substitute for proper diagnosis and treatment, so ask a doctor or pharmacist before applying anything new.

## When to see a doctor

- **Pharmacist or GP:** irritation that does not improve after a week or so of gentle care, or keeps coming back.
- **GP or sexual health clinic, sooner:** sores, blisters, ulcers, lumps, discharge, bleeding, white patches, or possible exposure to an STI.
- **Specialist:** a dermatologist for suspected lichen sclerosus, psoriasis or a patch that does not heal.
- **Urgent care:** severe pain and swelling, fever, or being unable to pass urine.
- **Emergency:** a foreskin stuck behind the glans ([paraphimosis](/sexual-health/mens-health/paraphimosis)). Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is it because I do not wash enough?

Not usually. Over-washing and harsh soaps are common causes. Gentle daily washing with water is usually enough.

### Can I pass it on to my partner?

Skin reactions and conditions such as eczema, psoriasis and lichen sclerosus cannot be passed on. Thrush and STIs can, so get checked if infection is possible.

### Could I be allergic to condoms?

Some people react to latex or to spermicides and lubricants. Non-latex condoms are available. A doctor can arrange allergy testing if needed.

### What are white patches on my penis?

White, itchy or shiny patches can be lichen sclerosus, which needs a doctor's diagnosis and treatment. It is not an infection and cannot be caught.

### Should I use an antiseptic?

No. Antiseptics can irritate genital skin and make things worse. Ask a doctor or pharmacist what is suitable.

### Can diabetes cause penile skin problems?

Yes. Diabetes makes thrush and balanitis more likely, and recurrent irritation can be a sign of diabetes.

### Is a penile rash a sign of an STI?

Sometimes, but many rashes are caused by irritation, thrush or skin conditions. Testing is the only way to know.

### How long should I wait before seeing a doctor?

If gentle care has not helped within about a week, or there are sores, lumps, discharge or white patches, see a doctor or sexual health clinic.`,
    references: refs(R.hdIrritation, R.nhsContactDerm, R.nhsBalanitis, R.nhsThrush, R.nhsLichen, R.hdBalanitis, R.nccihTeaTree, R.nccihHomeo, R.nccihAyur),
    related: ["balanitis", "genital-itching", "lichen-sclerosus", "genital-herpes", "penile-discharge"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "penile-discharge",
    summary: "Discharge from the tip of the penis is usually a sign of inflammation of the urethra (urethritis), often caused by a sexually transmitted infection. It needs testing, and most causes are treatable with medicine from a doctor or sexual health clinic.",
    seoTitle: "Penile discharge: causes, STI testing and treatment",
    seoDescription: "Discharge from the penis is often caused by an infection such as an STI. Learn the causes, why testing matters, treatment and how partners are protected.",
    facts: `Also called: urethral discharge; urethritis when the urethra is inflamed
Common signs: white, yellow, green, cloudy or watery fluid from the tip, burning when passing urine, sore or itchy tip
See a doctor: for any new discharge – testing at a doctor or sexual health clinic is needed
Urgent: fever, testicle pain or swelling, severe pain, or being unable to pass urine`,
    body: `## Overview

**Penile discharge** is fluid that comes from the opening at the tip of the penis (the urethra) and is not urine, semen or the clear fluid released during arousal (pre-ejaculate). It may be clear, watery, white, cloudy, yellow or green. Doctors call it **urethral discharge**. It usually means the urethra is inflamed, a condition called **urethritis**.

It affects the urethra, part of the male urinary and reproductive system. It is common, particularly in sexually active people, and is one of the main reasons people visit sexual health clinics. Staff see it every day, testing is simple and confidential, and most causes can be treated.

Discharge from the tip is different from:

- **smegma**, a normal thick white substance that collects under the foreskin and washes away
- **discharge from under the foreskin**, which is more often caused by thrush or [balanitis](/sexual-health/mens-health/balanitis)

## Symptoms

People with urethral discharge may notice:

- fluid from the tip of the penis, sometimes staining underwear
- pain or burning when passing urine
- irritation, itching or soreness at or inside the tip of the penis
- needing to pass urine more often
- sometimes pain or swelling in the testicles

Symptoms can take days or weeks to appear after sex. **Many sexually transmitted infections cause no symptoms at all**, so a person can have and pass on an infection without knowing. The NHS says most people with chlamydia have no symptoms.

**Needs urgent attention:** fever, severe pain, sudden pain or swelling in a testicle, or being unable to pass urine.

## Causes

### Sexually transmitted infections (STIs)

Urethritis is grouped as:

- **Gonococcal urethritis**, caused by [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea)
- **Non-gonococcal urethritis (NGU)**, which is more common, caused by [chlamydia](/sexual-health/sti-genital-infections/chlamydia), [Mycoplasma genitalium](/sexual-health/sti-genital-infections/mycoplasma-genitalium), [trichomoniasis](/sexual-health/sti-genital-infections/trichomoniasis) and, less often, genital herpes and other organisms

The CDC notes that in about half of cases of non-gonococcal urethritis, no specific organism is found.

### Other causes

- **Irritation or injury** of the urethra, for example from a urinary catheter
- **Thrush or balanitis**, which cause discharge under the foreskin rather than from the urethra

## Risk factors

These are health facts, not judgements:

- sex without a condom, including oral and anal sex
- a new sexual partner or more than one partner
- a partner who has an STI
- having had an STI before
- not having had recent STI testing

## Types and classification

- **Gonococcal urethritis** and **non-gonococcal urethritis**
- **Acute** (new) or **persistent / recurrent** urethritis, when symptoms continue or return after treatment
- **Infectious** or **non-infectious** causes

Complications of untreated infection include [epididymitis](/sexual-health/mens-health/epididymitis) (infection spreading to the tube behind the testicle), prostatitis, reactive arthritis affecting the joints and eyes, and spread to partners. In women, untreated chlamydia or gonorrhoea can cause [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease), which can affect fertility.

## Diagnosis

A doctor or nurse will ask about symptoms and recent sexual contacts, to choose the right tests, not to judge. Testing usually involves:

- a **urine sample**, which the CDC describes as the preferred sample for men for chlamydia and gonorrhoea testing using nucleic acid amplification tests (NAATs)
- a **swab** from the tip of the penis, which may be briefly uncomfortable
- swabs from the throat or rectum if relevant
- **blood tests** for HIV and syphilis, often offered at the same time

Sexual health clinics are confidential. In India, the National AIDS Control Organisation runs Designated STI/RTI Clinics, also called **Suraksha clinics**, at government district hospitals and medical colleges, offering counselling, treatment and referral for HIV and syphilis testing. Australia and the UK also have sexual health clinics, and many offer walk-in appointments.

**What else it could be:** pre-ejaculate or semen, smegma, thrush under the foreskin, or a urinary infection.

## Conventional medical treatment

Treatment depends on the cause and test results:

- **Antibiotics** prescribed by a doctor treat chlamydia, gonorrhoea, Mycoplasma genitalium, trichomoniasis and other bacterial causes. Treatment may begin before results return if symptoms suggest infection.
- **Antivirals** are used if herpes is the cause.
- **Follow-up testing** may be needed, especially for gonorrhoea, where the WHO warns that resistance to many antibiotics has increased.

It is important to:

- take the full course exactly as prescribed
- avoid all sex, including oral sex, until you and your partners have finished treatment and symptoms have gone; the CDC advises waiting about 7 days after treatment
- make sure recent partners are told so they can be tested and treated
- return for a repeat test if advised

Most people recover fully with the right treatment.

## Lifestyle and prevention

- **Use condoms** for vaginal and anal sex, and condoms or dams for oral sex.
- **Have regular STI checks** with new or multiple partners, even without symptoms.
- **Talk openly** with partners about testing.
- **Do not share sex toys**, or wash them and use a new condom on them.
- **Ask about vaccines** that protect against some STIs, such as hepatitis B and HPV.
- **Wash the penis gently** each day, but remember washing does not prevent or treat STIs.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted preparations chosen for the whole person.

S> NCCIH reports little evidence that homoeopathy works for any specific health condition, and no reliable evidence for homoeopathy in urethritis or STIs.

!> Homoeopathy cannot clear the infections that cause penile discharge and is not a substitute for testing and antibiotic treatment. Delay can lead to complications and spread to partners.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes disorders with genital discharge and burning and links them with imbalances of the doshas.

S> There is no reliable evidence that Ayurvedic preparations clear STIs or other infections that cause discharge. NCCIH notes few well-designed trials of Ayurveda for any condition.

!> Ayurveda is not a substitute for STI testing and medical treatment. Some Ayurvedic products contain heavy metals, so tell your doctor about anything you use.

## Herbal medicine: traditional use and evidence

T> Various herbal products are sold online to "clean" the urinary tract or "clear" discharge.

S> No herbal product has been shown to clear the infections that cause penile discharge.

!> Herbal products are not a substitute for antibiotics prescribed after testing. Products claiming to clear STIs can delay proper treatment, and untreated infections can cause testicle pain and swelling, fertility problems in partners, and onward spread.

## When to see a doctor

- **GP or sexual health clinic:** any new discharge from the penis, burning when passing urine, or if a partner has been diagnosed with an STI.
- **Return visit:** if symptoms continue or come back after treatment.
- **Specialist:** a sexual health (genitourinary medicine) clinic or urologist for persistent or recurrent urethritis.
- **Urgent same-day care:** fever, severe pain, or sudden pain or swelling in a testicle.
- **Emergency:** being unable to pass urine, or severe pain with fever and feeling very unwell. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can discharge go away on its own?

Symptoms sometimes fade, but the infection may still be there and can still be passed on or cause complications. Testing is the only way to know.

### Is it normal to have some fluid when aroused?

Yes. Clear fluid during arousal (pre-ejaculate) is normal. New discharge at other times needs checking.

### Will my partner find out from the clinic?

Clinics keep your information confidential. Staff can advise and support you on how to tell partners so they can be tested.

### Do I need to stop having sex?

Yes, until you and your partners have finished treatment and symptoms have gone, or your doctor says it is safe.

### Can I get tested if I have no symptoms?

Yes, and it is a good idea after a new partner. Many STIs cause no symptoms.

### Is the white substance under my foreskin discharge?

Thick white smegma under the foreskin is normal and washes away. Discharge from the tip of the penis, or soreness and smell under the foreskin, should be checked.

### What if the discharge comes back after treatment?

See your doctor or clinic again. It may be a new infection, an infection that needs a different antibiotic, or another cause.

### Can I buy antibiotics without a test?

It is best not to. The right antibiotic depends on the infection, and incorrect use adds to antibiotic resistance, particularly for gonorrhoea.`,
    references: refs(R.nhsUrethritis, R.cdcUrethritis, R.nhsGonorrhoea, R.nhsChlamydia, R.whoSti, R.nacoSti, R.hdPenisCare, R.nccihHomeo),
    related: ["sexually-transmitted-infections", "gonorrhoea", "chlamydia", "mycoplasma-genitalium", "epididymitis", "balanitis"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "genital-itching",
    summary: "Itching of the penis, scrotum or groin is very common. It is usually caused by sweat and friction, a fungal infection (jock itch), thrush or a skin reaction, and sometimes by pubic lice, scabies, a skin condition or an STI. Most causes are easy to treat.",
    seoTitle: "Genital itching in men: common causes and care",
    seoDescription: "Why the groin, penis or scrotum can itch – jock itch, thrush, skin reactions, lice, scabies or STIs – gentle care, treatment and when to see a doctor.",
    facts: `Also called: groin itch; jock itch (tinea cruris) when caused by a fungus
Common signs: itch, red or darker rash, flaky skin, small bumps, worse at night or with sweat
See a doctor: if it does not settle with simple care, keeps returning, or there are sores, lumps, discharge or white patches
Close contacts: lice and scabies need treatment for partners or household members too`,
    body: `## Overview

**Genital itching** in men is an itch on the penis, the scrotum, the groin or the skin between the legs and around the anus. It is a **symptom**, not a single condition. The groin is warm, moist and covered, which makes it easy for skin to become irritated or for fungus and yeast to grow.

It affects the skin of the genital area and can happen at any age. It is one of the most common skin complaints, and pharmacists and doctors deal with it every day. Itching is not a sign of being unclean, and most causes are simple to treat.

## Symptoms

Depending on the cause, people may notice:

- itching, sometimes worse at night or after sweating
- a red or darker rash in the groin folds or on the inner thighs, sometimes scaly
- dry, flaky or cracked skin
- small spots, bumps or blisters
- tiny specks or eggs on pubic hair, or dark specks in underwear
- soreness or broken skin from scratching
- redness, discharge or soreness under the foreskin

Signs that need a doctor sooner include sores, blisters or ulcers, lumps, discharge, bleeding, white patches, or an itch that keeps returning.

## Causes

### Fungal and yeast infections

- **Jock itch (tinea cruris)**, a fungal infection of the groin that causes an itchy, scaly rash. It spreads through shared towels, clothing and floors and often comes with athlete's foot.
- **Thrush** (yeast infection), which causes irritation, burning and redness of the head of the penis and under the foreskin, sometimes with a white discharge.

### Skin reactions and conditions

- **Contact dermatitis** from soap, shower gel, washing powder, wipes, lubricants or condoms
- **Sweat and friction** from tight clothing, heat or exercise
- **Eczema** and **psoriasis**
- **[Lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus)**, which causes itchy white patches on the foreskin and glans

### Infestations

- **[Pubic lice](/sexual-health/sti-genital-infections/pubic-lice)** ("crabs"), spread mainly through close body contact, usually sexual; itching tends to be worse at night
- **[Scabies](/sexual-health/sti-genital-infections/scabies)**, tiny mites spread by close skin contact, including sex, causing intense itching that is worse at night, often around the groin, waist and between the fingers

### Sexually transmitted and other infections

- **[Genital herpes](/sexual-health/sti-genital-infections/genital-herpes)** and other STIs, which can cause irritation of the penis
- **[Chlamydia](/sexual-health/sti-genital-infections/chlamydia)**, which can cause burning and itching around the penis and testicles
- **[Balanitis](/sexual-health/mens-health/balanitis)** from bacteria or yeast

## Risk factors

- Hot, humid weather and heavy sweating
- Tight, synthetic underwear and staying in damp clothes
- Athlete's foot (the fungus can spread to the groin)
- Sharing towels or clothing
- Diabetes, a weakened immune system or recent antibiotics (thrush)
- Being overweight (skin folds stay warm and moist)
- Close living conditions (scabies)
- New sexual partners or sex without condoms (STIs, lice, scabies)

## Types and classification

Genital itching is usually grouped by cause:

- **Fungal and yeast:** jock itch, thrush
- **Irritant and allergic:** contact dermatitis, friction
- **Inflammatory skin conditions:** eczema, psoriasis, lichen sclerosus
- **Infestations:** pubic lice, scabies
- **Sexually transmitted infections:** herpes, trichomoniasis and others

It may be **acute** (short-lived) or **chronic or recurrent**.

## Diagnosis

A doctor, nurse or pharmacist will ask how long the itch has lasted, whether it is worse at night, about products you use, athlete's foot, diabetes, and sexual and household contacts. They will look at the skin and pubic hair.

Tests may include:

- a **skin scraping** for fungus
- a **swab** for thrush, bacteria or herpes
- **STI tests** if there is a possibility of infection
- a **blood sugar test** if thrush keeps returning
- a **biopsy** if a patch does not heal or the cause is unclear

**What else it could be:** genital warts, lichen planus, or rarely pre-cancerous skin changes.

## Conventional medical treatment

Treatment depends on the cause:

- **Antifungal creams, gels or sprays** for jock itch, continued for a while after the rash seems to have gone; healthdirect notes clearing can take weeks. Tablets may be prescribed if creams do not work.
- **Antifungal treatment** for thrush; the NHS says partners do not need treatment unless they have symptoms.
- **Emollients and mild steroid creams** for dermatitis and eczema, used as directed.
- **Strong steroid ointment** for lichen sclerosus.
- **Medicated cream, lotion or shampoo** for pubic lice, with a repeat application about a week later. The NHS says pubic lice will not go away without treatment, and current and recent sexual partners should be checked.
- **Cream or lotion** for scabies applied to the whole body and repeated after 7 days, with everyone in the household and recent sexual contacts treated at the same time, and bedding and clothes washed hot.
- **Prescribed treatment for STIs** after testing.
- **Antihistamines** may ease itching in some cases.

## Lifestyle and prevention

- **Wash gently** each day with warm water or a soap substitute, then **dry well**, especially in skin folds and under the foreskin.
- **Wear loose, breathable cotton underwear** and change it daily and after exercise.
- **Change out of sweaty or wet clothes** promptly.
- **Treat athlete's foot** too, and use a separate towel for your feet.
- **Do not share towels**, and wash towels and bedding regularly.
- **Avoid perfumed products**, talc and deodorants on the genitals.
- **Try not to scratch**: it can break the skin and spread infection.
- **Use condoms** to lower the risk of STIs, although they do not protect against pubic lice or scabies.
- **Manage diabetes** to reduce thrush.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is sometimes used for skin complaints, with highly diluted remedies chosen for the person's symptoms.

S> NCCIH reports little evidence that homoeopathy works for any specific health condition. There is no reliable evidence for homoeopathy in fungal infections, lice, scabies or STIs.

!> Homoeopathy cannot clear fungal infections, infestations or STIs and is not a substitute for proper treatment. Untreated lice and scabies continue to spread to others.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes itching (*kandu*) as linked with *kapha* imbalance and emphasises keeping the skin clean, dry and cool.

S> These are traditional ideas and have not been tested in good-quality trials for genital itching or its causes. NCCIH notes few well-designed trials of Ayurveda for any condition.

!> Ayurveda is not a substitute for medical diagnosis and treatment. Some Ayurvedic products contain heavy metals, and unfamiliar preparations can irritate genital skin.

## Herbal medicine: traditional use and evidence

T> Tea tree oil and other plant oils are traditionally used for fungal skin infections and lice.

S> NCCIH reports a small amount of research suggesting tea tree oil may help athlete's foot, but it may be less effective than standard treatments, and there is too little evidence for other uses. It has not been tested for genital itching and can cause redness and irritation. It must never be swallowed.

!> Genital skin is thin and sensitive. Undiluted essential oils, home pastes, antiseptics and strong soaps can burn or irritate it and make the itch worse. Herbal medicine is not a substitute for proper treatment of infections or infestations.

## When to see a doctor

- **Pharmacist:** a typical groin rash or thrush for the first time, for advice on treatment.
- **GP or sexual health clinic:** itching that does not improve with simple care after a couple of weeks or keeps coming back; sores, blisters, lumps, discharge, bleeding or white patches; possible exposure to an STI, lice or scabies; or a weakened immune system or diabetes.
- **Specialist:** a dermatologist for persistent rashes, suspected lichen sclerosus or psoriasis.
- **Urgent care:** spreading redness, swelling, pain and fever, which can suggest a skin infection.

## Frequently asked questions

### Is jock itch an STI?

No. It is a common fungal infection. It is not caused by sex, although it can spread through close contact and shared towels.

### Why is the itch worse at night?

Warmth and fewer distractions make many itches feel worse at night. A strong night-time itch can also be a sign of scabies or pubic lice, so see a doctor or pharmacist.

### Can I use my partner's cream?

It is better not to. Different causes need different treatments, and the wrong cream, such as a steroid on a fungal rash, can make things worse.

### Do condoms protect against pubic lice and scabies?

No. Lice and scabies spread through close body contact. Condoms are still worth using because they lower the risk of other STIs.

### Does my partner need treatment?

For pubic lice and scabies, yes: partners and close contacts should be treated at the same time. For thrush, partners usually only need treatment if they have symptoms.

### Can I catch jock itch from my feet?

Yes. The fungus that causes athlete's foot can spread to the groin, so treat both and avoid using the same towel for feet and groin.

### Will washing more often help?

Not always. Over-washing and harsh soaps can make some itches worse. Wash gently once a day and dry thoroughly.

### When should I worry about genital itching?

See a doctor if it does not settle, keeps returning, or comes with sores, lumps, discharge, bleeding or white patches.`,
    references: refs(R.nhsRingworm, R.hdTinea, R.nhsThrush, R.nhsPubicLice, R.nhsScabies, R.nhsContactDerm, R.nhsLichen, R.nccihTeaTree, R.nccihHomeo, R.nhsChlamydia),
    related: ["penile-skin-irritation", "balanitis", "pubic-lice", "scabies", "genital-herpes"],
  },
];
