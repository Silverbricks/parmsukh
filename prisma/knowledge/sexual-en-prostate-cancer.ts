import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: testicular and prostate conditions, chronic pelvic pain, lichen sclerosus and genital sores.

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_CANCER = "Cancer and complementary health approaches: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/cancer-and-complementary-health-approaches-what-you-need-to-know";
const NCCIH_SAW = "Saw palmetto – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/saw-palmetto";
const NHS_PSA = "PSA test – NHS (UK), 2024. https://www.nhs.uk/tests-and-treatments/psa-test/";
const EAU_CPP = "EAU Guidelines on Chronic Pelvic Pain – European Association of Urology, 2025. https://uroweb.org/guidelines/chronic-pelvic-pain";
const COCHRANE_CPPS_NONDRUG = "Non-pharmacological interventions for treating chronic prostatitis/chronic pelvic pain syndrome – Cochrane review, 2018. https://www.cochrane.org/evidence/CD012551_intervention-treating-chronic-prostatitis-and-chronic-pelvic-pain-men";
const COCHRANE_CPPS_DRUG = "Pharmacological interventions for treating chronic prostatitis/chronic pelvic pain syndrome – Cochrane review, 2019. https://www.cochrane.org/evidence/CD012552_intervention-treating-chronic-prostatitis-and-chronic-pelvic-pain-men";
const NHS_LS = "Lichen sclerosus – NHS (UK), 2024. https://www.nhs.uk/conditions/lichen-sclerosus/";
const refs = (...lines: string[]) => lines.join("\n");

export const SH_PROSTATE_CANCER: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "testicular-cancer",
    summary: "Testicular cancer usually shows up as a painless lump or swelling in one testicle. It is one of the most treatable cancers, especially when found early, so any change in a testicle should be checked by a doctor promptly.",
    seoTitle: "Testicular cancer: symptoms, tests and treatment",
    seoDescription: "Signs of testicular cancer, who is most at risk, how it is diagnosed and treated, fertility and sperm banking, and why early checks matter.",
    facts: `Common signs: a painless lump or swelling in one testicle, a heavy or hard scrotum
Most affected: younger adult men (most often between 15 and 49)
See a doctor: for any lump, swelling or change in a testicle
Urgent: sudden severe testicle pain is an emergency (it may be torsion)`,
    body: `## Overview

**Medical name:** testicular cancer (testicular germ cell tumour in most cases). **Common names:** cancer of the testicle, cancer of the balls.

Testicular cancer is cancer that starts in a testicle (testis), one of the two oval glands in the scrotum that make sperm and the hormone testosterone. It belongs to the male reproductive system. It affects people who have testicles, including trans women and non-binary people who have not had their testicles removed.

It is not a common cancer overall, but it mainly affects younger adults. healthdirect Australia describes it as the most common cancer in males aged 20 to 39, and the NHS says it mostly affects men aged 15 to 49. The outlook is very good: healthdirect reports that more than 9 in 10 people are cured with treatment, especially when it is found early.

i> Most lumps in the scrotum are not cancer, but you cannot tell the difference yourself. A doctor's check is quick, private and the only way to be sure.

## Symptoms

The NHS lists these as the main symptoms:

- a lump or swelling in a testicle, which is often painless;
- a testicle getting bigger;
- an ache or pain in a testicle or the scrotum;
- a scrotum that feels heavy, firm or hard.

Other symptoms can appear if the cancer has spread, such as backache or a dull ache in the lower tummy, weight loss without trying, a cough, difficulty breathing or swallowing, or a sore or swollen chest. healthdirect notes that some people have no symptoms, and that enlarged or tender nipples can occur.

Symptoms vary. Some people notice a change by chance in the shower; others feel only heaviness. Any change that is unusual for you is worth checking.

!> Sudden, severe pain in a testicle is not a typical sign of cancer. It can be [testicular torsion](/sexual-health/mens-health/testicular-torsion), a twisted testicle, which is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department straight away.

## Causes

The exact cause is not known, and the NHS notes it is not always clear why it develops. Most testicular cancers start in germ cells, the cells that go on to make sperm.

healthdirect states that hot baths, tight clothing and an injury to the testicle do not raise the risk. Testicular cancer is not caught from anyone and is not caused by sexual activity or masturbation.

## Risk factors

The NHS and healthdirect list these risk factors:

- **an undescended testicle**, now or in the past (see [undescended testicle](/sexual-health/mens-health/undescended-testicle));
- **a father or brother** who has had testicular cancer;
- **having had testicular cancer before**, as there is a higher chance in the other testicle;
- **hypospadias**, where the opening of the urethra is not at the tip of the penis;
- **HIV or AIDS**;
- **fertility problems** and some intersex variations (healthdirect);
- **age**, as it mostly affects men aged 15 to 49;
- **ethnicity**: the NHS notes it is more common in men from a white background in the UK.

Having a risk factor does not mean you will get cancer, and many people who get it have no known risk factors.

## Types and classification

healthdirect describes two main types:

- **Seminoma**: tends to grow more slowly and mainly affects men aged about 25 to 49.
- **Non-seminoma**: mainly affects men aged about 15 to 39.

Doctors also give the cancer a **stage**, which describes how far it has spread. healthdirect explains that stages run from stage 1 (confined to the testicle) to stage 3 (spread beyond the lymph nodes). The type and stage guide treatment.

## Diagnosis

A GP or doctor will ask about your symptoms and gently examine the testicles and scrotum. If cancer is possible, you will usually be referred urgently to a specialist (a urologist). Tests may include:

- **an ultrasound scan** of the scrotum, a painless scan that shows whether a lump is inside or outside the testicle and whether it is solid or fluid;
- **blood tests for tumour markers**, substances some testicular cancers release into the blood;
- **CT or MRI scans** to see whether the cancer has spread.

The diagnosis is usually confirmed when the affected testicle is removed and examined in a laboratory.

**What else it can be:** a cyst in the epididymis, a [hydrocele](/sexual-health/mens-health/hydrocele) (fluid around the testicle), a [varicocele](/sexual-health/mens-health/varicocele) (enlarged veins), [epididymitis](/sexual-health/mens-health/epididymitis) or [orchitis](/sexual-health/mens-health/orchitis) (inflammation or infection), or a hernia. See [testicular lumps and swelling](/sexual-health/mens-health/testicular-lumps-and-swelling).

## Conventional medical treatment

Treatment is planned by a cancer team and depends on the type and stage.

- **Surgery (orchidectomy):** removing the affected testicle is the main treatment and may be the only treatment needed. A prosthetic (artificial) testicle is usually offered.
- **Surveillance:** some people have regular check-ups, scans and blood tests after surgery rather than further treatment straight away.
- **Chemotherapy:** medicines that kill cancer cells, used after surgery to lower the risk of the cancer coming back, or if it has spread or returned.
- **Radiotherapy:** may be used for some seminomas that have spread to lymph nodes in the abdomen.
- **Further surgery** to remove lymph nodes or tumours that have spread, in some cases.

**Fertility and hormones.** The NHS explains that removing one testicle does not usually affect fertility, but chemotherapy and radiotherapy can. Sperm banking (freezing sperm) should be discussed before treatment starts. If testosterone levels become low, testosterone replacement can be prescribed. See [male infertility](/sexual-health/fertility-infertility/male-infertility) and [low testosterone](/sexual-health/hormonal-health/low-testosterone).

Follow-up visits continue for several years, more often in the first year, to check that the cancer has not returned.

## Lifestyle and prevention

There is no known way to prevent testicular cancer. What helps most is noticing changes early:

- **Know what is normal for you.** Many people find it easiest to check after a warm bath or shower, gently rolling each testicle between the fingers and thumb. It is normal for one testicle to be slightly larger or hang lower.
- **See a doctor promptly** about any lump, swelling, heaviness or change, without waiting to see if it goes away.
- **During and after treatment:** not smoking, staying active, eating well and getting enough sleep support recovery and long-term health.
- **Talk about it.** A cancer diagnosis can affect body image, sex and relationships. Counselling, cancer support services and open conversations with partners help many people.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is based on the idea that highly diluted substances can prompt the body to heal itself. Some people with cancer use it hoping to ease symptoms or feel more in control.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific health condition, and that Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. NCCIH also states that no complementary health approach has been shown to prevent or cure cancer.

!> Homoeopathy is not a treatment for testicular cancer and must never delay or take the place of assessment and treatment by a cancer team. Testicular cancer usually responds very well to medical treatment, and delay can allow it to spread. Tell your cancer team about any remedy you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda is a traditional Indian system of medicine that takes a whole-person view of health, combining plant-based (and sometimes mineral or metal) preparations with diet, exercise and daily routine. Some people use Ayurvedic approaches for general wellbeing during cancer treatment.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and that there is little scientific evidence for most uses. There is no reliable evidence that any Ayurvedic preparation treats testicular cancer.

!> Ayurvedic care is not a substitute for cancer treatment and should not delay it. Some Ayurvedic products have been found to contain lead, mercury or arsenic, and some herbs may make chemotherapy less effective, so speak to your cancer team before taking any product, especially during chemotherapy.

## Herbal medicine: traditional use and evidence

T> Many cultures have used plants to support strength and appetite during serious illness, and some people take herbal supplements during cancer treatment.

S> NCCIH warns that some herbs may make chemotherapy drugs less effective and that herbal supplements can interact harmfully with cancer medicines. Some mind–body approaches, such as mindfulness and yoga, may help people cope with symptoms and side effects, but they do not treat the cancer.

!> Do not use unproven products to delay or take the place of medical treatment for cancer. Always tell your cancer team about any herbal product or supplement before and during treatment, and do not change prescribed treatment without their advice.

## When to see a doctor

- **Routine (within days to a couple of weeks):** any lump, swelling, change in size or firmness, or heaviness in a testicle or the scrotum, even if it does not hurt.
- **Specialist:** a GP will refer you urgently to a urologist if cancer is possible.
- **Urgent care:** a lump with back pain, breathlessness, coughing or unexplained weight loss.

E> Sudden severe pain in a testicle is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Is a painless lump in my testicle likely to be cancer?

Most lumps in the scrotum are not cancer; cysts, fluid and enlarged veins are more common. However, a painless lump is the most common sign of testicular cancer, so it always needs a doctor's check. Early diagnosis makes treatment simpler.

### Can testicular cancer be cured?

Usually, yes. healthdirect reports that more than 9 in 10 people are cured with treatment, especially when it is found early. Your cancer team can explain what to expect for your type and stage.

### Will I still be able to have children?

Removing one testicle does not usually affect fertility, because the other testicle can make enough sperm. Chemotherapy and radiotherapy can affect fertility, so ask about sperm banking before treatment starts.

### Will losing a testicle affect my sex life?

Removing one testicle does not usually affect fertility, and the other testicle often continues to make testosterone. If testosterone levels become low, healthdirect notes that testosterone replacement can be prescribed. Talking with your team or a counsellor can help with worries about body image.

### Can I have an artificial testicle?

Yes. A prosthetic testicle is usually offered at the time of surgery or later. It is a personal choice, and some people decide not to have one.

### Do tight underwear, hot baths or an injury cause testicular cancer?

No. healthdirect states that hot baths, tight clothing and testicle injuries do not raise the risk. An injury may simply draw attention to a lump that was already there.

### How do I check my testicles?

Gently roll each testicle between your thumb and fingers, ideally after a warm bath or shower when the scrotum is relaxed. Get to know its usual size, shape and feel. The epididymis, a soft tube at the back of each testicle, is normal.

### Does testicular cancer run in families?

Having a father or brother who had testicular cancer increases the risk. Most people with testicular cancer have no family history, so everyone should know what is normal for them.

### Can herbal or traditional remedies help?

There is no reliable evidence that any herbal, homoeopathic or Ayurvedic remedy treats testicular cancer, and some products can interfere with chemotherapy. Some people find relaxation, yoga or mindfulness helpful for coping. Always tell your cancer team what you are taking.`,
    references: refs(
      "Testicular cancer: symptoms – NHS (UK), 2024. https://www.nhs.uk/conditions/testicular-cancer/symptoms/",
      "Testicular cancer: causes – NHS (UK), 2024. https://www.nhs.uk/conditions/testicular-cancer/causes/",
      "Testicular cancer: treatment – NHS (UK), 2024. https://www.nhs.uk/conditions/testicular-cancer/treatment/",
      "Testicular cancer – healthdirect Australia, 2025. https://www.healthdirect.gov.au/testicular-cancer",
      "Testicular cancer treatment (PDQ), patient version – National Cancer Institute (NIH), 2023. https://www.cancer.gov/types/testicular/patient/testicular-treatment-pdq",
      NCCIH_CANCER,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["testicular-lumps-and-swelling", "testicular-pain", "testicular-torsion", "undescended-testicle", "male-infertility", "low-testosterone"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "prostatitis",
    summary: "Prostatitis means the prostate gland is inflamed, and sometimes infected. It can cause pain in the pelvis or genitals, pain when passing urine or ejaculating, and fever. Infections need prescribed antibiotics; long-term pelvic pain without infection is managed with a combination of treatments.",
    seoTitle: "Prostatitis: types, symptoms and treatment",
    seoDescription: "The four types of prostatitis, symptoms, when it is urgent, how it is tested and treated, and what research says about herbal and traditional approaches.",
    facts: `Also called: inflammation of the prostate; chronic type also called chronic pelvic pain syndrome
Common signs: pain or burning when passing urine, pelvic or genital pain, pain when ejaculating
See a doctor: for any of these symptoms
Urgent: fever or chills with urinary pain, or being unable to pass urine`,
    body: `## Overview

**Medical name:** prostatitis. **Common names:** inflamed prostate, prostate infection.

The prostate is a small gland below the bladder that surrounds the urethra (the tube that carries urine out of the body) and helps make semen. Prostatitis means the prostate is inflamed and painful, and sometimes infected. It belongs to the urinary and reproductive systems and affects men and anyone with a prostate.

The US National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) describes prostatitis as the most common urinary tract problem in men younger than 50, and the third most common in men older than 50. It is not cancer and is not usually caught through sex.

## Symptoms

Symptoms depend on the type. The NHS lists:

- pain or burning when passing urine;
- difficulty passing urine or straining, or needing to go more often;
- pain in the penis, scrotum, testicles or bottom, or in the lower back or lower tummy;
- pain when ejaculating;
- a high temperature.

**Acute bacterial prostatitis** starts suddenly, with fever, chills, painful urination, pelvic or back pain, nausea and body aches. It can block urine completely and needs immediate care.

**Chronic types** cause pelvic pain lasting three months or more, often with urinary symptoms and pain on ejaculation. Symptoms can come and go and vary a lot from person to person. Long-term pain can affect sleep, mood, work and sex.

!> Fever or chills with pain when passing urine, or being unable to pass urine, needs same-day medical care. Confusion, very pale, blue or grey skin or lips, or severe difficulty breathing can be signs of sepsis: call 112 in India, 000 in Australia, or your local emergency number.

## Causes

- **Bacterial prostatitis** happens when bacteria travel from the urethra into the prostate, for example from a urinary tract infection. Repeated or hard-to-treat urine infections can lead to chronic bacterial prostatitis. Some sexually transmitted infections can also affect the prostate.
- **Chronic prostatitis/chronic pelvic pain syndrome (CP/CPPS)** has no single known cause. NIDDK lists possibilities including an immune response to a past infection, nerve damage in the pelvis and psychological stress. Tension in the pelvic floor muscles and increased nerve sensitivity are thought to keep pain going. See [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain).

## Risk factors

- a recent or repeated urinary tract infection;
- nerve damage in the pelvis from surgery or injury, and psychological stress (for CP/CPPS);
- sexually transmitted infections.

NIDDK states that diet has not been shown to cause or prevent prostatitis, though some people notice that alcohol, caffeine or spicy foods make symptoms worse.

## Types and classification

NIDDK describes four types:

1. **Acute bacterial prostatitis**: a sudden infection with severe symptoms.
2. **Chronic bacterial prostatitis**: an infection that keeps coming back, with milder symptoms lasting three months or more.
3. **Chronic prostatitis/chronic pelvic pain syndrome**: the most common and least understood type; NIDDK estimates it affects 10 to 15 per cent of men in the United States. No infection is found.
4. **Asymptomatic inflammatory prostatitis**: inflammation found during tests for something else; it causes no symptoms and needs no treatment.

The European Association of Urology (EAU) now prefers the term "primary prostate pain syndrome" for long-term prostate pain without infection.

## Diagnosis

A doctor will ask about your symptoms, urine habits and sexual health, and may check your temperature and abdomen. NIDDK lists:

- **a digital rectal examination**, a gentle check of the prostate with a gloved finger;
- **urine tests** to look for infection and identify the bacteria;
- **blood tests**, and sometimes tests for sexually transmitted infections;
- **flow tests or bladder scans** to see how well the bladder empties;
- **specialist tests** (cystoscopy, ultrasound or semen analysis) in some cases, partly to rule out other conditions.

**What else it can be:** a urinary tract infection, [epididymitis](/sexual-health/mens-health/epididymitis), an [enlarged prostate](/sexual-health/mens-health/enlarged-prostate), bladder stones or bladder pain syndrome, [pelvic floor muscle spasm](/sexual-health/sexual-pain-disorders/pelvic-floor-muscle-spasm) and, less commonly, prostate or bladder cancer.

## Conventional medical treatment

**Bacterial prostatitis** is treated with antibiotics prescribed by a doctor. The NHS notes that symptoms usually improve within two weeks, but full recovery can take several weeks, and the whole course must be finished. Severe infections may need antibiotics through a drip in hospital. Chronic bacterial prostatitis may need longer courses.

**Chronic prostatitis/chronic pelvic pain syndrome** usually needs a combination of approaches chosen with a doctor:

- medicines such as alpha blockers (which relax muscle around the bladder neck), anti-inflammatory painkillers and medicines that calm nerve pain;
- a trial of antibiotics in some cases until infection is ruled out;
- pelvic floor physiotherapy, heat and warm baths;
- cognitive behavioural therapy or counselling to help with pain and stress, as the NHS describes;
- referral to a urologist when symptoms last three months or more.

A 2019 Cochrane review of medicines for CP/CPPS found the evidence was mostly low or very low certainty; it was uncertain whether alpha blockers help. A 2018 Cochrane review of non-drug treatments found that acupuncture and shockwave therapy probably reduce symptoms in the short term.

**Outcomes:** acute bacterial prostatitis usually clears with treatment. Chronic symptoms often improve over time, though they may flare up.

## Lifestyle and prevention

- Drink enough fluid through the day, unless a doctor advises otherwise.
- Take breaks from long periods of sitting; a cushion may help. Some people find cycling worsens symptoms.
- Notice whether alcohol, caffeine, acidic or spicy foods make your symptoms worse.
- Prevent constipation with fibre, fluids and activity.
- Stay active; a 2018 Cochrane review found a physical activity programme may slightly reduce symptoms.
- Manage stress with relaxation, breathing exercises or mindfulness.
- Use condoms with new partners and have sexual health checks.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it alongside conventional care for long-term pelvic or urinary discomfort.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There are no good-quality trials showing it helps prostatitis.

!> Homoeopathy cannot treat a bacterial prostate infection and is not a substitute for antibiotics or medical assessment. Fever, chills or being unable to pass urine needs urgent medical care.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view, explaining illness as an imbalance of the body's doshas. Traditional care for painful or difficult urination focuses on diet, fluids, daily routine and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and most studies are small or poorly designed. There is no reliable evidence that Ayurvedic preparations treat prostatitis.

!> Ayurvedic care does not treat bacterial infection and should not delay medical care. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Tell your doctor about any product you use, especially if you take other medicines.

## Herbal medicine: traditional use and evidence

T> Plant extracts, including saw palmetto and pollen extracts, have traditionally been used for prostate and urinary complaints.

S> The 2019 Cochrane review found that plant-based treatments (phytotherapy) may reduce symptoms of CP/CPPS without many side effects, but the evidence was low certainty and they may not improve sexual problems. NCCIH reports that a 2022 review of five studies found no significant benefit of saw palmetto for CP/CPPS. Products vary widely in content and quality.

!> No herbal product can treat a bacterial infection, and herbs are not a substitute for medical assessment. Some herbs and medicines interact in harmful ways, so talk to your doctor or pharmacist before taking any herbal product, particularly if you take blood thinners or other regular medicines.

## When to see a doctor

- **Routine:** pain when passing urine, pelvic or genital pain, or pain on ejaculation.
- **Specialist:** symptoms lasting three months or more, or that keep returning, usually need a urologist and sometimes a pain or physiotherapy team.
- **Urgent (same day):** fever or chills with urinary symptoms, symptoms that are not better or are worse after 48 hours of antibiotics, or being unable to pass urine.

E> If you have confusion, slurred speech, very pale, blue or grey skin or lips, a rash that does not fade when pressed, or severe difficulty breathing, call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### Is prostatitis a sexually transmitted infection?

Not usually. Most bacterial prostatitis comes from urinary bacteria, and the chronic pain type is not an infection. Some sexually transmitted infections can affect the prostate, so a doctor may offer testing.

### Does prostatitis lead to prostate cancer?

Prostatitis is not cancer. It can raise the PSA blood test level, which is one reason test results need careful interpretation by a doctor.

### Why did my antibiotics not help my pelvic pain?

The most common type, chronic pelvic pain syndrome, does not involve a bacterial infection, so antibiotics often do not help. Other treatments such as physiotherapy, pain medicines and stress management may work better.

### Can chronic prostatitis get better?

Yes. Many people improve over time, especially with a combination of treatments. Symptoms may flare up now and then, and learning what triggers them can help.

### Can prostatitis affect my sex life?

It can cause pain on ejaculation and sometimes erection difficulties, and long-term pain can affect desire. These problems often improve as the pain is treated. See [pain during sex or ejaculation](/sexual-health/mens-health/sexual-pain).

### Can I have sex if I have prostatitis?

Usually yes, if it is comfortable, but if an infection may have been passed on through sex, wait until you and your partners have been tested and treated. Ask your doctor what is right for you.

### Does diet cause prostatitis?

NIDDK states that diet has not been shown to cause or prevent prostatitis. Some people notice that alcohol, caffeine or spicy foods worsen symptoms, so keeping a diary can help.

### Does cycling cause prostatitis?

Cycling does not cause infection, but long periods of pressure on the area between the legs can make pelvic pain worse for some people. A different saddle, shorter rides or another form of exercise may help.

### Do herbal supplements help prostatitis?

The evidence is uncertain. A Cochrane review found plant-based treatments may reduce chronic pain symptoms, but the evidence was weak, and saw palmetto has not shown clear benefit. No herbal product treats a bacterial infection.`,
    references: refs(
      "Prostatitis – NHS (UK), 2024. https://www.nhs.uk/conditions/prostatitis/",
      "Prostatitis: inflammation of the prostate – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), 2014. https://www.niddk.nih.gov/health-information/urologic-diseases/prostate-problems/prostatitis-inflammation-prostate",
      EAU_CPP,
      COCHRANE_CPPS_DRUG,
      COCHRANE_CPPS_NONDRUG,
      NCCIH_SAW,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["chronic-pelvic-pain", "enlarged-prostate", "epididymitis", "sexual-pain", "pelvic-floor-muscle-spasm", "prostate-cancer"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "enlarged-prostate",
    summary: "Benign prostatic hyperplasia (BPH) is a non-cancerous enlargement of the prostate that is common with age. It can cause a weak flow, straining, and needing to pass urine often or at night. Effective treatments exist, and urinary symptoms should always be checked by a doctor.",
    seoTitle: "Enlarged prostate (BPH): symptoms, tests and treatment",
    seoDescription: "Benign prostatic hyperplasia: urinary symptoms, how it is checked, PSA as a shared decision, treatment options and what research says on saw palmetto.",
    facts: `Also called: benign prostatic hyperplasia (BPH), benign prostate enlargement
Common signs: weak or stop-start flow, straining, frequent urination, waking at night to urinate
See a doctor: for any new or changing urinary symptoms
Urgent: being unable to pass urine, blood in urine, pain when passing urine`,
    body: `## Overview

**Medical name:** benign prostatic hyperplasia (BPH). **Common names:** enlarged prostate, benign prostate enlargement.

The prostate is a small gland below the bladder that wraps around the urethra, the tube that carries urine out of the body. In many men it slowly grows larger with age. "Benign" means it is not cancer. When the prostate grows, it can press on the urethra and affect the flow of urine. It belongs to the urinary and reproductive systems and affects men and anyone with a prostate.

NIDDK describes BPH as the most common prostate problem in men older than 50. It estimates that about 5 to 6 per cent of men aged 40 to 64, and about 29 to 33 per cent of men aged 65 and older, have BPH. Symptoms are rare before 40.

i> The NHS explains that an enlarged prostate is not caused by prostate cancer. However, similar urinary symptoms can be caused by other conditions, including prostate cancer, so they should always be checked.

## Symptoms

Symptoms mainly affect passing urine and usually develop slowly:

- difficulty starting to pass urine, or needing to strain;
- a weak flow, or a flow that stops and starts;
- needing to pass urine often or urgently;
- waking at night to pass urine;
- dribbling after finishing, or feeling the bladder has not fully emptied.

Some people have mild symptoms that barely bother them; others find sleep and daily life disrupted. NIDDK notes that some cold medicines, sedatives, antidepressants and water tablets (diuretics) can make symptoms worse.

**Symptoms that need urgent attention:** being unable to pass urine at all, blood in the urine, or pain when passing urine.

## Causes

The exact cause is not fully understood. The NHS and NIDDK say changes in hormone levels with age are thought to be responsible.

## Risk factors

- **age**, especially over 50;
- **a family history** of an enlarged prostate (NHS);
- factors that make symptoms more noticeable, such as drinking a lot in the evening, alcohol and caffeine, constipation, carrying extra weight and some medicines.

## Types and classification

BPH is a long-term (chronic) condition. Doctors describe symptoms as mild, moderate or severe according to how much they affect daily life, and this guides treatment. Lower urinary tract symptoms (LUTS) is the wider medical term for these urinary problems, which can have several causes.

**Possible complications** listed by NIDDK include urinary retention (the bladder cannot empty fully), blood in the urine, urinary tract infections, bladder stones and kidney damage.

## Diagnosis

A GP will ask about your symptoms and medicines. The NHS describes:

- **a fluid and urine diary**, usually for at least three days;
- **an examination** of the abdomen and genitals, and a gentle rectal examination to feel the prostate;
- **a urine test** for infection or blood;
- **a PSA blood test** in some cases;
- **hospital tests** such as a urine flow test, bladder ultrasound or cystoscopy (a camera look into the bladder).

!> PSA (prostate-specific antigen) can be raised by an enlarged prostate, infection and other things, so a high PSA does not mean cancer. The NHS notes that the test may not be accurate and can lead to tests and treatment you do not need. Whether to have it is a decision to make with your doctor.

**What else it can be:** [prostatitis](/sexual-health/mens-health/prostatitis), a urinary tract infection, an overactive bladder, diabetes, bladder stones, nerve problems and [prostate cancer](/sexual-health/mens-health/prostate-cancer).

## Conventional medical treatment

Treatment depends on how much symptoms bother you.

- **Watchful waiting and lifestyle changes** for mild symptoms, with regular reviews.
- **Alpha blockers**, which relax the muscles of the prostate and bladder neck to ease the flow.
- **5-alpha reductase inhibitors**, which can shrink the prostate slowly over months; they also lower PSA levels, which doctors take into account.
- **Combination treatment** with both, which NIDDK says may work better than either alone.
- **Medicines for urgency** or, in some cases, PDE5 inhibitors.
- **Minimally invasive procedures**, such as water vapour therapy or a prostatic urethral lift, for suitable people.
- **Surgery**, most commonly transurethral resection of the prostate (TURP), when medicines do not help or symptoms are severe. NIDDK lists possible complications including incontinence, infection, scar tissue and sexual problems.
- **Support** such as pads, bladder training, pelvic floor exercises and, if needed, a catheter.

Most people find their symptoms can be improved. NIDDK notes that around 1 in 10 people who have surgery may need another procedure within 20 years.

## Lifestyle and prevention

- Drink enough during the day, but less in the hour or two before bed.
- Cut down on alcohol and caffeine, which can irritate the bladder.
- Prevent constipation with fibre and fluids.
- Keep active and aim for a healthy weight.
- Double voiding: wait a moment after passing urine and try again to empty the bladder.
- Review your medicines with a doctor or pharmacist, including cold remedies.
- Urinary symptoms and their treatments can affect erections, ejaculation and confidence. It is fine to raise this with a doctor; see [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction).

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for urinary symptoms as part of their wider wellbeing.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no good evidence that homoeopathy shrinks the prostate or improves BPH symptoms.

!> Homoeopathy is not a substitute for medical assessment of urinary symptoms, which can have other causes, including cancer. Being unable to pass urine needs urgent care.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view, explaining illness as an imbalance of the body's doshas. Traditional care for urinary difficulty in older age focuses on diet, daily routine and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and most studies are small or poorly designed. There is no reliable evidence that Ayurvedic preparations shrink the prostate.

!> Ayurvedic care does not take the place of medical assessment. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Tell your doctor about any product you use, as some may interact with prescribed medicines.

## Herbal medicine: traditional use and evidence

T> Saw palmetto (*Serenoa repens*), a palm berry, has long been used for urinary symptoms in older men, and other plant extracts are also sold for prostate health.

S> A 2023 Cochrane review of 27 studies including 4,656 men found that saw palmetto on its own makes little or no difference to urinary symptoms or quality of life compared with a placebo (dummy treatment), with high-certainty evidence. NCCIH reports that two NIH-funded trials also found no improvement. Saw palmetto is generally well tolerated and does not appear to affect PSA readings.

!> Herbal products are not a substitute for a medical check of urinary symptoms. Some herbs and medicines interact in harmful ways, so tell your doctor or pharmacist about any supplement you take.

## When to see a doctor

- **Routine:** any new or changing urinary symptoms, even mild ones.
- **Specialist:** symptoms that do not improve with treatment, or abnormal test results.
- **Urgent (same day):** being unable to pass urine, especially with a painful, swollen lower tummy; blood in the urine; pain when passing urine; or fever with urinary symptoms.

E> Being unable to pass urine at all needs urgent medical care. If you cannot get a same-day appointment, go to an emergency department, or call 112 in India, 000 in Australia, or your local emergency number if you are very unwell.

[[find-help]]

## Frequently asked questions

### Does an enlarged prostate mean cancer?

No. BPH is not cancer and is not caused by prostate cancer. Because symptoms can overlap, a doctor should check any urinary changes.

### Should I have a PSA test?

It depends on your situation. A raised PSA can be caused by an enlarged prostate or infection, and the test can lead to further tests you may not need. Talk through the possible benefits and downsides with your doctor.

### Will I need surgery?

Not always. Many people manage with lifestyle changes or medicines. Surgery is usually considered if symptoms are severe or other treatments have not helped.

### Can BPH affect my sex life?

NIDDK lists sexual problems among the possible complications of prostate surgery, and some medicines can also have sexual side effects. Ask your doctor about these effects before starting treatment.

### Why do I wake up at night to pass urine?

An enlarged prostate is one common cause, but drinking late in the evening, alcohol, caffeine, some medicines and diabetes can also play a part. A urine diary helps your doctor work out the reason.

### Does saw palmetto work for an enlarged prostate?

Good-quality research has found that saw palmetto on its own makes little or no difference to symptoms compared with a dummy treatment. It is usually well tolerated, but tell your doctor if you take it.

### Can an enlarged prostate damage my kidneys?

Rarely. If urine is held back in the bladder for a long time, it can lead to infections, bladder stones or kidney problems. This is one reason to get symptoms checked.

### Will my symptoms get worse?

Symptoms usually develop slowly and may get worse with age, though this varies. Regular reviews help you and your doctor decide when to start or change treatment.`,
    references: refs(
      "Enlarged prostate – NHS (UK), 2025. https://www.nhs.uk/conditions/enlarged-prostate/",
      "Enlarged prostate (benign prostatic hyperplasia) – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), 2024. https://www.niddk.nih.gov/health-information/urologic-diseases/prostate-problems/enlarged-prostate-benign-prostatic-hyperplasia",
      NHS_PSA,
      "Serenoa repens for the treatment of lower urinary tract symptoms due to benign prostatic enlargement – Cochrane review, 2023. https://www.cochrane.org/evidence/CD001423_serenoa-repens-benign-prostatic-hyperplasia",
      NCCIH_SAW,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["prostatitis", "prostate-cancer", "erectile-dysfunction", "reduced-semen-volume"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "prostate-cancer",
    summary: "Prostate cancer is one of the most common cancers in men. It often causes no symptoms at first, and many types grow slowly. Testing with a PSA blood test is a personal decision to make with a doctor, and urinary changes should always be checked.",
    seoTitle: "Prostate cancer: symptoms, PSA testing and treatment",
    seoDescription: "Who is at risk of prostate cancer, possible symptoms, PSA testing as a shared decision, how it is diagnosed and the main treatment options.",
    facts: `Common signs: often none early; later, urinary changes, blood in urine or semen
Risk rises with: age (mainly over 50), family history, Black African or African Caribbean ancestry
PSA test: a personal decision after talking through benefits and harms with a doctor
See a doctor: for urinary changes, or if you are worried about your risk`,
    body: `## Overview

**Medical name:** prostate cancer. **Common names:** cancer of the prostate.

Prostate cancer starts in the prostate, a small gland below the bladder that helps make semen. It belongs to the male reproductive system and affects men and anyone with a prostate, including trans women.

It is very common. healthdirect Australia describes it as the most common cancer in Australian men, with about 1 in 6 diagnosed in their lifetime. The NHS says it usually occurs in men over 50. Many prostate cancers grow slowly and may never cause harm, while some grow and spread quickly. The NHS notes that it can often be cured if diagnosed early.

## Symptoms

The NHS explains that prostate cancer often has no symptoms at first, because it usually grows in the outer part of the prostate. When symptoms occur, they can include:

- difficulty starting to pass urine, straining or a weak or stop-start flow;
- needing to pass urine urgently or often, including at night;
- feeling the bladder has not fully emptied;
- erectile dysfunction;
- blood in the urine or semen.

Lower back, hip or upper thigh pain and unexplained weight loss may be signs of advanced cancer. Many of these symptoms are more often caused by an [enlarged prostate](/sexual-health/mens-health/enlarged-prostate) or infection, but they still need checking.

## Causes

The cause is not fully understood. Prostate cancer develops when cells in the prostate start to grow out of control. Some inherited gene changes, such as faults in the BRCA2 gene (and, less often, BRCA1), increase the risk, but they account for only a small number of cases.

## Risk factors

The NHS and healthdirect list:

- **age**: risk rises with age and it mainly affects men over 50;
- **ethnicity**: men of Black African or African Caribbean background have a higher chance;
- **family history**: a father or brother with prostate cancer, especially diagnosed before 65, or close relatives with breast, ovarian or pancreatic cancer at a young age;
- **inherited gene changes**, such as BRCA2;
- **obesity**, which healthdirect says may increase the chance of a fast-growing type.

## Types and classification

Doctors describe prostate cancer by:

- **Grade**: how abnormal the cells look and how likely the cancer is to grow, using the Gleason score or ISUP grade group.
- **Stage**: whether it is localised (inside the prostate), locally advanced (just outside it) or advanced (spread, often to bones or lymph nodes).
- **Risk group**: combining grade, stage and PSA level into low, intermediate or high risk, which guides whether treatment is needed.

## Diagnosis

### Testing with PSA: a shared decision

PSA (prostate-specific antigen) is a protein made by the prostate. A blood test measures it, but a raised level does not mean cancer. The US National Cancer Institute (NCI) explains that PSA can be raised by an enlarged prostate, prostatitis, a recent biopsy, vigorous exercise such as cycling and ejaculation; some prostate medicines lower it.

- In the UK, routine PSA screening is not offered on the NHS (except for people with a faulty BRCA2 gene), but anyone with a prostate can talk to a GP about having a test.
- In Australia, there is no national screening programme; healthdirect advises discussing the pros and cons with a doctor, especially if you have symptoms or a family history.
- The US Preventive Services Task Force (2018, under review) recommends that men aged 55 to 69 make an individual decision with their clinician, and recommends against PSA screening from age 70.

**Possible benefits:** finding cancer early may make it easier to treat, and a review cited by NCI found a small reduction in prostate cancer deaths. **Possible harms:** false alarms, biopsies with risks of pain, bleeding and infection, and overdiagnosis, meaning finding slow cancers that would never have caused harm, whose treatment can cause urinary, bowel and sexual side effects. NCI notes that higher-risk men may be advised to start discussing testing earlier.

### Further tests

If cancer is suspected, a doctor may do a rectal examination and refer you to a urologist. Tests can include:

- **an MRI scan** of the prostate;
- **a biopsy**, where a needle takes small tissue samples;
- **CT, PET or bone scans** to check whether cancer has spread.

**What else it can be:** an enlarged prostate, [prostatitis](/sexual-health/mens-health/prostatitis), a urinary tract infection and other causes of [blood in semen](/sexual-health/mens-health/blood-in-semen).

## Conventional medical treatment

Treatment depends on the cancer's grade and stage, your age and health, and your preferences. A specialist team will explain the options:

- **Active surveillance:** regular PSA tests, scans and sometimes biopsies for low-risk cancer, with treatment only if it changes.
- **Watchful waiting:** gentler monitoring, often for older people or those with other health problems.
- **Surgery (radical prostatectomy):** removing the prostate.
- **Radiotherapy:** from outside the body or, in some cases, from radioactive seeds placed in the prostate (brachytherapy).
- **Hormone therapy (androgen deprivation therapy):** lowers testosterone or blocks its effects to slow growth; used alone or with other treatments.
- **Chemotherapy:** mainly for cancer that has spread.
- **Other treatments** such as high-intensity focused ultrasound or cryotherapy, in some centres.

**Side effects** can include erectile dysfunction, urinary leakage, bowel problems, changes to orgasm and loss of fertility, and with hormone therapy, hot flushes, tiredness and bone thinning. Support with erections, continence and intimacy is part of good care; see [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction).

## Lifestyle and prevention

There is no proven way to prevent prostate cancer. Steps that support general health and may help during and after treatment include:

- staying active, which also helps with tiredness and the effects of hormone therapy;
- aiming for a healthy weight, since obesity has been linked to faster-growing types;
- eating a balanced diet with plenty of vegetables, fruit and whole grains;
- not smoking and keeping alcohol low;
- talking openly with partners and seeking counselling or support groups if cancer affects sex, mood or relationships.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people with cancer use it hoping to ease symptoms or side effects.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and that no complementary health approach has been shown to prevent or cure cancer. Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015.

!> Homoeopathy is not a treatment for prostate cancer and must never delay assessment, monitoring or treatment by a cancer team. Tell your team about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda is a traditional Indian system that takes a whole-person view of health, combining plant-based (and sometimes mineral or metal) preparations with diet, exercise and daily routine.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and most studies are small or poorly designed. There is no reliable evidence that Ayurvedic preparations treat prostate cancer or slow its growth.

!> Ayurvedic care is not a substitute for cancer care and should not delay it. Some Ayurvedic products have been found to contain lead, mercury or arsenic, and some herbs may interfere with cancer medicines. Speak to your cancer team before using any product.

## Herbal medicine: traditional use and evidence

T> Many plant products are sold for "prostate health", and some people take supplements during cancer treatment.

S> NCCIH warns that some herbs may make chemotherapy drugs less effective and that herbal supplements can interact harmfully with cancer medicines. Saw palmetto, often marketed for the prostate, has not been shown to treat prostate cancer; NCCIH notes it does not appear to change PSA readings. Mind–body approaches such as yoga and mindfulness may help some people cope with side effects.

!> Do not use unproven products to delay or take the place of medical treatment for cancer. Tell your cancer team about every supplement, including any taken before a PSA test or during hormone therapy, chemotherapy or radiotherapy.

## When to see a doctor

- **Routine:** any change in passing urine, blood in semen, or if you would like to talk about PSA testing, particularly if you have a family history, are of Black African or African Caribbean background, or carry a BRCA gene change.
- **Specialist:** a doctor will refer you to a urologist if your PSA is raised or the prostate feels abnormal.
- **Urgent (same day):** being unable to pass urine, or visible blood in the urine.
- **If you already have prostate cancer:** contact your cancer team promptly about new bone pain, back pain or other new symptoms.

!> Being unable to pass urine at all needs urgent care the same day. If you feel very unwell, call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Should I have a PSA test?

It is a personal decision. PSA testing can find cancer early, but it can also give false alarms and find slow cancers that would never cause harm. Talk with your doctor about your risk and what you would want to do with the result.

### Does a high PSA mean I have cancer?

No. An enlarged prostate, infection, recent ejaculation, vigorous exercise and other things can raise PSA. A doctor will usually repeat the test and may suggest an MRI scan before any biopsy.

### What should I avoid before a PSA test?

The NHS advises avoiding ejaculation, anal sex and vigorous exercise, including cycling, for 48 hours before the test. A urine infection can also raise PSA, so the test is usually delayed for some weeks after one.

### Is prostate cancer always serious?

No. Many prostate cancers grow slowly and are monitored rather than treated straight away. Some grow quickly and need prompt treatment, which is why grading and staging matter.

### What is active surveillance?

It is careful monitoring of low-risk cancer with regular PSA tests, scans and sometimes biopsies. Treatment is offered if the cancer shows signs of growing, avoiding side effects for people who may never need it.

### Will treatment affect my sex life?

Surgery, radiotherapy and hormone therapy can affect erections, orgasm, desire and fertility. Treatments and support for these effects exist, so talk to your team before and after treatment.

### Is an enlarged prostate a sign of cancer?

No. An enlarged prostate is not caused by cancer. Both are common with age, and their symptoms overlap, so urinary changes should be checked.

### Does prostate cancer run in families?

Having a father or brother with prostate cancer increases your risk, especially if they were diagnosed young. Some inherited gene changes, such as BRCA2, also raise risk.

### Can diet or supplements prevent prostate cancer?

No diet or supplement has been proven to prevent it. A balanced diet, staying active and a healthy weight are good for overall health. Tell your doctor about any supplement, as some can interact with treatment.

### Can herbal or traditional remedies treat prostate cancer?

There is no reliable evidence that any herbal, homoeopathic or Ayurvedic remedy treats prostate cancer. Delaying medical care can reduce the chance of successful treatment.`,
    references: refs(
      "Prostate cancer: symptoms – NHS (UK), 2025. https://www.nhs.uk/conditions/prostate-cancer/symptoms/",
      "Prostate cancer: causes – NHS (UK), 2025. https://www.nhs.uk/conditions/prostate-cancer/causes/",
      "Prostate cancer: treatment – NHS (UK), 2025. https://www.nhs.uk/conditions/prostate-cancer/treatment/",
      NHS_PSA,
      "Prostate cancer – healthdirect Australia, 2025. https://www.healthdirect.gov.au/prostate-cancer",
      "Prostate cancer: screening, final recommendation statement – US Preventive Services Task Force, 2018. https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/prostate-cancer-screening",
      "Prostate-specific antigen (PSA) test – National Cancer Institute (NIH), 2025. https://www.cancer.gov/types/prostate/psa-fact-sheet",
      NCCIH_CANCER,
      NCCIH_HOMEOPATHY,
      NCCIH_SAW,
    ),
    related: ["enlarged-prostate", "prostatitis", "erectile-dysfunction", "blood-in-semen", "low-testosterone"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "chronic-pelvic-pain",
    summary: "Chronic pelvic pain is pain in the lower tummy or pelvis that lasts for months. It affects people of all genders, often has several contributing causes, and can affect sex, sleep and mood. A whole-person approach with medical care, physiotherapy and psychological support helps many people.",
    seoTitle: "Chronic pelvic pain in women and men: causes and care",
    seoDescription: "Long-lasting pelvic pain in women and men: possible causes, how it is assessed, treatment options including pelvic physiotherapy, and when to get urgent help.",
    facts: `Also called: persistent pelvic pain, chronic pelvic pain syndrome
Affects: women, men and people of all genders
Lasts: usually defined as 3 to 6 months or longer
Urgent: severe or worsening pain, fever, fainting, or heavy bleeding`,
    body: `## Overview

**Medical name:** chronic pelvic pain (CPP); chronic primary pelvic pain syndrome when no other cause explains it. **Common names:** persistent pelvic pain, long-term pelvic pain; in men also chronic prostatitis/chronic pelvic pain syndrome.

Chronic pelvic pain is pain in the lower abdomen (tummy), pelvis, genitals or the area between the legs (perineum) that lasts a long time. The NHS and the Royal College of Obstetricians and Gynaecologists (RCOG) describe pain lasting 6 months or more; for men, the term usually applies after 3 months. It can involve the reproductive organs, bladder, bowel, muscles, joints and nerves, and it affects **everyone**: women, men, and trans and non-binary people.

It is common. RCOG states it affects around 1 in 6 women. The Pelvic Pain Foundation of Australia reports that pelvic pain affects about 1 in 5 women and 1 in 12 men at some point, and cites a national study finding that about 8 per cent of Australian men have some form of urogenital pain.

i> Chronic pelvic pain is real pain, even when scans and tests are normal. Many people wait years for help; you deserve to be taken seriously.

## Symptoms

Pain can be constant or come and go. It may be dull, aching, burning, sharp or pressure-like. Depending on the cause, people may also notice:

- pain during or after sex, or with orgasm or ejaculation (see [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia));
- pain when passing urine, needing to go often or urgently, or bladder pressure;
- bowel changes, bloating or pain when opening the bowels;
- pain made worse by sitting, walking, tight clothing or periods;
- tiredness, poor sleep, low mood or anxiety, which can both follow and worsen pain.

Symptoms vary greatly between people and over time.

## Causes

Chronic pelvic pain often has more than one contributing factor, and sometimes no single cause is found. RCOG describes a mix of physical, psychological and social factors. Possible contributors include:

- **Reproductive organs:** [endometriosis](/sexual-health/reproductive-health/endometriosis), [adenomyosis](/sexual-health/reproductive-health/adenomyosis), past [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease), adhesions and prolapse in women; [prostatitis](/sexual-health/mens-health/prostatitis) or primary prostate pain in men.
- **Bladder:** bladder pain syndrome (interstitial cystitis), which NIDDK describes as long-term discomfort, pressure or pain in the bladder and pelvis.
- **Bowel:** irritable bowel syndrome and constipation.
- **Muscles and joints:** tight or overactive pelvic floor muscles (see [pelvic floor muscle spasm](/sexual-health/sexual-pain-disorders/pelvic-floor-muscle-spasm)) and other musculoskeletal pain.
- **Nerves:** trapped or irritated pelvic nerves, such as pudendal neuralgia, and nerve sensitisation, where the nervous system keeps sending pain signals after the original trigger has settled.
- **Psychological and social factors:** stress, depression and past trauma, including abuse, can contribute to and worsen pain.

## Risk factors

- previous pelvic infection, surgery or injury;
- endometriosis, painful periods or bladder or bowel conditions;
- long periods of sitting or activities that load the pelvic floor (for some men, cycling);
- high stress, anxiety, depression or past trauma;
- other long-term pain conditions.

## Types and classification

The European Association of Urology (EAU) uses a pain-centred framework rather than an organ-by-organ one. It recognises:

- **chronic secondary pelvic pain**, caused by a known condition such as endometriosis or infection;
- **chronic primary pelvic pain syndromes**, where no such cause explains the pain, including primary prostate pain syndrome, primary bladder pain syndrome and primary pelvic floor muscle pain syndrome.

The EAU notes that depression, anxiety and pain-related fears are common and should be assessed as part of each person's picture. Pain linked to sex in women is also covered under [genito-pelvic pain/penetration disorder](/sexual-health/womens-health/genito-pelvic-pain-penetration-disorder) and [vulvodynia](/sexual-health/womens-health/vulvodynia).

## Diagnosis

A doctor will take a careful history: where the pain is, what makes it better or worse, bladder, bowel, period and sexual symptoms, and how it affects your life. A pain diary helps. Assessment may include:

- an abdominal and pelvic examination, and in men a genital and prostate examination;
- urine tests, and tests for sexually transmitted infections;
- an ultrasound (sometimes internal) or MRI scan;
- a laparoscopy (keyhole surgery) in some women if endometriosis or adhesions are suspected; RCOG notes no obvious cause is found in a third to a half of these;
- referral to gynaecology, urology, gastroenterology, a pelvic physiotherapist or a pain clinic.

**What else it can be:** serious conditions such as ectopic pregnancy, ovarian or womb cancer, bladder or prostate cancer, or bowel disease need to be ruled out, especially with warning signs listed below.

## Conventional medical treatment

Care works best as a team approach tailored to the person:

- **treating any identified cause**, for example hormone treatment for period-related pain or endometriosis, antibiotics for infection, or bowel treatment for IBS;
- **pain relief**, including medicines that calm nerve pain; the Pelvic Pain Foundation of Australia advises avoiding long-term opioids;
- **pelvic floor physiotherapy** to relax and retrain tight muscles;
- **psychological therapies**, such as cognitive behavioural therapy, to help with pain, stress and its effects on sex and relationships;
- **bladder treatments** for bladder pain syndrome, including bladder training and treatments placed in the bladder;
- **referral to a specialist pain service** when needed.

For men with chronic pelvic pain, a 2018 Cochrane review found acupuncture and shockwave therapy probably reduce symptoms in the short term, and a physical activity programme may help a little. The Pelvic Pain Foundation of Australia notes that infection is present in only a small number of men with long-term pelvic pain, yet many are treated with antibiotics for long periods without any infection.

**Outcomes:** many people improve substantially, though progress is often gradual and flare-ups can happen.

## Lifestyle and prevention

- **Learn about your pain.** Understanding how nerves can become sensitised helps many people feel more in control.
- **Pace activities:** do a steady amount each day and build up slowly, rather than overdoing it on good days.
- **Stay active** with gentle exercise such as walking or swimming.
- **Relax the pelvic floor** with breathing and stretching exercises a physiotherapist teaches.
- **Look after bladder and bowel health**: drink enough, eat fibre and avoid straining.
- **Sleep and stress:** regular routines, relaxation and mindfulness may ease pain.
- **Sex and intimacy:** use plenty of lubricant, try positions that put less pressure on painful areas, and talk openly with partners. Intimacy without penetration is still intimacy.
- **Avoid smoking** and keep alcohol low.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's overall symptoms. Some people with long-term pain use it alongside conventional care.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no good evidence that it helps chronic pelvic pain.

!> Homoeopathy does not take the place of medical assessment. Long-lasting pelvic pain needs a doctor's check to rule out conditions that need specific treatment, such as infection, endometriosis or cancer.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view, explaining illness as an imbalance of the body's doshas, and emphasises diet, daily routine, yoga-based practices and plant-based preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and most studies are small or poorly designed. There is no reliable evidence that Ayurvedic preparations treat chronic pelvic pain.

!> Ayurvedic care is not a substitute for medical assessment and treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic, and some products may be unsafe in pregnancy or breastfeeding. Tell your doctor about any product you use.

## Herbal medicine: traditional use and evidence

T> Many plants have traditionally been used for period pain, bladder discomfort and pelvic aches, and some men use plant extracts for prostate-related pain.

S> In men with chronic prostatitis/chronic pelvic pain syndrome, a 2019 Cochrane review found that plant-based treatments may reduce symptoms, but the evidence was low certainty. Good evidence for herbal products in chronic pelvic pain in women is lacking.

!> Herbal products are not a substitute for medical care. Some herbs and medicines interact in harmful ways, and some products may be unsafe in pregnancy or breastfeeding. Talk to a doctor or pharmacist first.

## When to see a doctor

- **Routine:** pelvic pain that keeps coming back or lasts more than a few weeks, or pain during sex.
- **Specialist:** pain lasting months, pain affecting work or relationships, or pain that has not improved with treatment.
- **Urgent (same day):** pelvic pain with fever or shivering, difficulty passing urine or opening the bowels, blood in urine or stools, unusual discharge or bleeding, or if you are or might be pregnant.

E> Severe or rapidly worsening pelvic pain, pain with fainting or dizziness, pain in the tip of the shoulder, heavy vaginal bleeding or difficulty breathing needs emergency care. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

[[find-help]]

## Frequently asked questions

### Is chronic pelvic pain only a women's problem?

No. It affects people of all genders. In men it is often called chronic prostatitis or chronic pelvic pain syndrome, even when the prostate is not the source of the pain.

### My tests are normal. Does that mean the pain is in my head?

No. Many causes of pelvic pain, such as muscle tension and nerve sensitisation, do not show up on scans or blood tests. The pain is real, and treatments aimed at muscles, nerves and stress can help.

### Why does stress make my pain worse?

Stress can tighten pelvic floor muscles and make the nervous system more sensitive to pain. Pain itself is stressful, creating a cycle. Relaxation, physiotherapy and psychological therapy can help break it.

### What does a pelvic floor physiotherapist do?

They assess the muscles of the pelvic floor and teach you to relax, stretch and retrain them. They also give advice on posture, activity, bladder and bowel habits, and returning to sex comfortably.

### Can chronic pelvic pain affect my sex life?

Yes. Pain during or after sex is common, and worry about pain can reduce desire. Treatment, open communication with partners and sometimes sex therapy can help.

### Will antibiotics fix my pelvic pain?

Only if there is an infection. Many people with chronic pelvic pain have no infection, so long courses of antibiotics usually do not help. Testing guides whether they are needed.

### Is endometriosis the cause of all pelvic pain in women?

No. Endometriosis is one important cause, but bladder, bowel, muscle and nerve problems are also common, and several causes can occur together.

### Can chronic pelvic pain get better?

Yes. Many people improve with a combined approach, although it can take time and flare-ups may happen. Understanding your pain and pacing activities are important parts of recovery.

### Do herbal or traditional remedies help pelvic pain?

There is no good evidence that homoeopathy or Ayurvedic preparations help, and evidence for plant extracts is weak. Some products interact with medicines, so speak to your doctor first.`,
    references: refs(
      "Pelvic pain – NHS (UK), 2025. https://www.nhs.uk/symptoms/pelvic-pain/",
      "Long-term pelvic pain: patient information – Royal College of Obstetricians and Gynaecologists, 2015. https://www.rcog.org.uk/for-the-public/browse-our-patient-information/long-term-pelvic-pain/",
      EAU_CPP,
      "Men's pelvic pain – Pelvic Pain Foundation of Australia, accessed 2026. https://www.pelvicpain.org.au/for-men",
      "Persistent pelvic pain in Australia – Pelvic Pain Foundation of Australia, accessed 2026. https://www.pelvicpain.org.au/ppp-in-australia",
      "Interstitial cystitis (bladder pain syndrome) – National Institute of Diabetes and Digestive and Kidney Diseases (NIH), 2024. https://www.niddk.nih.gov/health-information/urologic-diseases/interstitial-cystitis-painful-bladder-syndrome",
      COCHRANE_CPPS_NONDRUG,
      COCHRANE_CPPS_DRUG,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["prostatitis", "pelvic-floor-muscle-spasm", "endometriosis", "dyspareunia", "vulvodynia", "sexual-pain"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "lichen-sclerosus",
    summary: "Lichen sclerosus is a long-term skin condition that causes itchy white patches, most often on the genitals and around the anus. It is not an infection and cannot be passed on through sex. Prescription steroid ointment usually controls it well, and regular checks matter because of a small cancer risk.",
    seoTitle: "Lichen sclerosus: symptoms, treatment and self-care",
    seoDescription: "Lichen sclerosus in women, men and children: itchy white genital patches, how it is diagnosed and treated, self-care, and why lifelong self-checks matter.",
    facts: `Affects: women, men and children; most common in women over 50
Common signs: itchy, white, shiny or crinkled patches on the genitals or around the anus
Not: an infection, contagious, or caused by poor hygiene
See a doctor: for an itchy white genital patch, or a lump or sore that does not heal`,
    body: `## Overview

**Medical name:** lichen sclerosus.

Lichen sclerosus is a long-term (chronic) inflammatory skin condition. It causes itchy white patches, most often on the genital and anal skin, and can cause scarring. It belongs to the skin and the reproductive system.

It affects **everyone**: women, men and children of all skin tones. The NHS says it is much more common in women over 50, and DermNet notes it is about ten times more common in women than men. The British Association of Dermatologists (BAD) explains that in males it mainly affects the foreskin and tip of the penis and almost never occurs in men who were circumcised early in life.

i> Lichen sclerosus is not an infection, is not contagious and cannot be passed to sexual partners. It is not caused by poor hygiene.

## Symptoms

The NHS describes itchy, white, smooth or crinkled patches that can bleed or hurt when rubbed.

**In women and girls**, patches commonly appear around the vulva and anus. Symptoms can include intense itching (often worse at night), soreness, splitting of the skin, pain during sex and, over time, changes in the shape of the vulva, such as shrinking of the inner lips or narrowing of the vaginal opening.

**In men and boys**, patches usually affect the foreskin and head of the penis. The foreskin may tighten (see [phimosis](/sexual-health/mens-health/phimosis)), making erections and sex painful, and the skin may tear and bleed. If the opening of the urethra is affected, urine may spray or be hard to pass.

Some people have few or no symptoms. Lichen sclerosus can also appear on other parts of the body.

## Causes

The cause is not fully known. The NHS says it may involve the immune system mistakenly attacking the skin. The BAD notes it may be linked to autoimmune conditions such as vitiligo and thyroid disease, though it is not yet clear whether lichen sclerosus itself is autoimmune. Friction, rubbing and irritation, for example from urine or pads, can trigger or worsen it. In men, urine trapped under the foreskin is thought to play a part.

## Risk factors

- being female, particularly after the menopause;
- being male and uncircumcised;
- having another autoimmune condition, or a family history of one;
- repeated friction, scratching or skin damage in the area.

## Types and classification

There are no formal severity scales used for patients. Doctors describe it by **where it occurs** (genital, around the anus or elsewhere on the skin) and by whether there is **scarring** that changes the shape of the genitals. It is a chronic condition that tends to come and go, with flare-ups and calmer periods.

DermNet notes that lichen sclerosus can occur alongside other skin conditions, such as psoriasis, lichen planus and vitiligo.

## Diagnosis

A GP, dermatologist or gynaecologist can often recognise lichen sclerosus by looking at the skin. A small skin sample (biopsy) is often recommended to confirm the diagnosis or check for other conditions, especially if the appearance is unusual or treatment is not working.

**What else it can be:** thrush, eczema or dermatitis, lichen planus, psoriasis, vitiligo, and less commonly early skin cancer. See [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions), [genital itching](/sexual-health/mens-health/genital-itching) and [balanitis](/sexual-health/mens-health/balanitis).

## Conventional medical treatment

- **Strong prescription steroid ointment** is the main treatment. The NHS and BAD describe using it regularly for a few months to settle the skin, followed by less frequent use or a milder steroid to keep it under control. Your doctor will show you how much to use and how often. The BAD describes a strong steroid as the most effective treatment, used both to control inflammation and to reduce the risk of cancer.
- **Emollients** (plain moisturising ointments) used as a soap substitute and barrier.
- **Other prescription creams**, such as calcineurin inhibitors, are not usually first choice but may be used in some cases.
- **Surgery** may be needed if scarring causes problems: circumcision in men (which the BAD says may resolve the condition for some), or procedures to widen a narrowed vaginal opening or urethra.
- **Follow-up** with a specialist, and lifelong self-examination.

**Cancer risk.** Lichen sclerosus increases the risk of cancer of the vulva, penis or anus. The risk is low: the BAD puts it at less than 5 in 100 for vulval skin, and DermNet notes it is higher when the condition is poorly controlled. Keeping it under control with treatment and checking for changes are important.

## Lifestyle and prevention

The NHS and BAD recommend:

- washing with an emollient instead of soap, and avoiding scented products and wet wipes;
- gently patting the genitals dry, and drying carefully after passing urine;
- using a barrier cream such as petroleum jelly;
- wearing loose cotton or silk underwear and avoiding tight clothing;
- using a lubricant during sex;
- avoiding scratching, and avoiding cycling or horse riding until symptoms improve;
- stopping smoking, which the BAD says reduces cancer risk;
- checking your genital skin regularly with a mirror and reporting any changes.

Lichen sclerosus can affect sex, body image and relationships. Talking with a partner, your doctor or a counsellor can help.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's overall symptoms and constitution. Some people use it for chronic skin complaints.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015. There is no good evidence that homoeopathy helps lichen sclerosus.

!> Homoeopathy is not a substitute for prescribed treatment. Untreated or poorly controlled lichen sclerosus can cause scarring and carries a higher cancer risk, so keep using the treatment your doctor prescribed and keep up regular checks.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view, explaining skin complaints as an imbalance of the body's doshas, and uses diet, daily routine and plant-based oils and preparations.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and most studies are small or poorly designed. There is no reliable evidence that Ayurvedic preparations treat lichen sclerosus.

!> Ayurvedic care does not take the place of medical treatment. Applying oils or herbal pastes to fragile genital skin can cause irritation. Some Ayurvedic products have been found to contain lead, mercury or arsenic. Tell your doctor about any product you use.

## Herbal medicine: traditional use and evidence

T> Plant oils and herbal creams are traditionally used to soothe itchy or dry skin.

S> Good-quality clinical trials showing that any herbal product treats lichen sclerosus are lacking. The NHS and BAD base treatment on prescription steroid ointment and plain emollients, and advise avoiding scented products on affected skin.

!> Herbal products are not a substitute for prescribed treatment. Perfumed or plant-based creams can irritate or cause allergy on genital skin. Check with your doctor before applying anything new, and do not stop prescribed treatment without their advice.

## When to see a doctor

- **Routine:** an itchy white patch on the genitals or skin, pain during sex, or a tight foreskin.
- **Specialist:** symptoms that do not improve with treatment, scarring, or difficulty passing urine.
- **Prompt:** any lump, thickened area, ulcer or sore that does not heal within about two weeks, as the NHS and BAD advise.

!> Lichen sclerosus is not an emergency, but being unable to pass urine is. Get urgent same-day care, or call 112 in India, 000 in Australia, or your local emergency number if you are very unwell.

## Frequently asked questions

### Can I catch lichen sclerosus from a partner or pass it on?

No. It is not an infection and cannot be passed on through sex or any other contact.

### Is lichen sclerosus caused by poor hygiene?

No. Over-washing and soaps can actually irritate the skin. Gentle washing with an emollient is best.

### Can lichen sclerosus be cured?

It is usually a long-term condition, but treatment can control it very well. In some men, circumcision may resolve it.

### Is it safe to use strong steroid ointment on genital skin?

It is the recommended treatment when used as your doctor directs, and the BAD says it also helps reduce the risk of cancer. Ask your doctor if you have concerns about side effects.

### Does lichen sclerosus mean I will get cancer?

No. The risk is increased but low. Keeping the condition controlled and checking regularly for lumps, thick skin or non-healing sores helps catch any problem early.

### Can children get lichen sclerosus?

Yes. The NHS says it can affect people of all ages, including children. A child with genital itching, soreness or white patches should see a doctor.

### Can I still have sex?

Yes, many people do. Treatment usually reduces pain, and lubricants help. If sex is painful because of scarring, a specialist can advise on treatment.

### Is it linked to the menopause?

It is most common after the menopause, and lower oestrogen may play a role, but it can occur at any age.

### Do natural remedies help lichen sclerosus?

There is no good evidence that homoeopathic, Ayurvedic or herbal remedies treat lichen sclerosus, and some can irritate genital skin. Plain emollients and prescribed treatment are recommended.`,
    references: refs(
      NHS_LS,
      "Lichen sclerosus in females – British Association of Dermatologists, 2026. https://www.bad.org.uk/pils/lichen-sclerosus-in-females/",
      "Lichen sclerosus in males – British Association of Dermatologists, 2022. https://www.bad.org.uk/pils/lichen-sclerosus-in-males/",
      "Lichen sclerosus – DermNet, 2016. https://dermnetnz.org/topics/lichen-sclerosus",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["vulvar-skin-conditions", "phimosis", "balanitis", "genital-itching", "dyspareunia"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "genital-sores",
    summary: "A sore, blister or ulcer on the genitals or around the anus has many possible causes, most commonly sexually transmitted infections such as herpes and syphilis. Sores look alike, so any new genital sore needs a confidential check and testing, even if it is painless or heals.",
    seoTitle: "Genital sores and ulcers: causes, testing and care",
    seoDescription: "Genital sores, blisters and ulcers in women and men: common causes including herpes and syphilis, why testing matters, treatment and partner testing.",
    facts: `Also called: genital ulcers, genital blisters
Common causes: genital herpes, syphilis; also skin conditions, injury and other infections
See a doctor: for any new genital sore, even if painless or already healed
Testing: confidential; partners may need testing too`,
    body: `## Overview

**Medical name:** genital ulcer (or genital ulcer disease when caused by infection). **Common names:** genital sores, genital blisters.

A genital sore is a blister, ulcer, open patch or broken area of skin on the vulva, vagina, penis, scrotum, groin or around the anus. It involves the skin and the reproductive system and affects **everyone**: women, men and people of all genders.

The US Centers for Disease Control and Prevention (CDC) states that most sexually active young people with genital or anal ulcers have genital herpes or syphilis, with herpes the more common. Many other causes exist, and more than one can be present at the same time.

i> A genital sore is common and treatable. Clinics see it every day, and testing is confidential. Many causes can be treated well once they are known.

## Symptoms

Sores look and feel different depending on the cause:

- one or more small blisters that break open into shallow, painful sores (typical of [genital herpes](/sexual-health/sti-genital-infections/genital-herpes));
- a single, firm, usually painless sore (typical of the first stage of [syphilis](/sexual-health/sti-genital-infections/syphilis));
- tingling, burning or itching before sores appear;
- pain when passing urine if urine touches a sore;
- swollen, tender glands in the groin;
- fever, aches and feeling unwell, especially with a first herpes episode.

Sores inside the vagina or anus may not be noticed. A painless sore still matters: the NHS explains that syphilis sores can heal without treatment while the infection stays in the body.

### Complications

Untreated infections can cause serious problems. The NHS describes untreated syphilis damaging the heart, brain, nerves, eyes and other organs, sometimes years later, and passing to a baby in pregnancy. The CDC notes that genital herpes, syphilis and chancroid are linked to a higher risk of getting and passing on HIV.

## Causes

**Infections passed on through sex** (MedlinePlus and CDC):

- genital herpes (herpes simplex virus);
- syphilis;
- less common infections such as chancroid, lymphogranuloma venereum (LGV) and donovanosis.

**Other causes** (CDC, MedlinePlus):

- injury or friction, for example from shaving or sex;
- skin conditions such as psoriasis and [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus);
- allergic reactions and reactions to medicines (fixed drug eruption);
- yeast infection (thrush);
- aphthous ulcers and Behçet's disease;
- rarely, skin cancer, particularly with a sore that does not heal.

### How it spreads

Not all genital sores are infectious. When an infection is the cause, the NHS explains that herpes spreads through skin-to-skin contact during vaginal, anal or oral sex, including from a cold sore to the genitals, and can spread even when no sores are visible. Syphilis spreads mainly through contact with sores during sex, and from a pregnant person to the baby. Towels, swimming pools and toilet seats do not spread herpes.

## Risk factors

- a new partner or several partners;
- sex without condoms;
- a past sexually transmitted infection;
- HIV or a weakened immune system, which can make sores more severe or slow to heal;
- skin conditions or friction for non-infectious sores.

## Types and classification

Doctors often group genital sores as:

- **infectious**: herpes, syphilis and other sexually transmitted infections, or other infections;
- **non-infectious**: injury, skin conditions, drug reactions and, rarely, cancer.

They also note whether a sore is **painful or painless**, **single or multiple**, and **first episode or recurrent**, as this helps guide testing. The CDC notes that even after full testing, more than a quarter of people with genital ulcers do not get a laboratory-confirmed cause.

## Diagnosis

### Testing

The CDC states that diagnosis from history and examination alone is often inaccurate, so everyone with a genital ulcer should be tested. A doctor or sexual health clinic will ask about symptoms and recent sexual contact (routine, private questions) and look at the area. Tests may include:

- a gentle swab from the sore to test for herpes (and syphilis where available);
- a blood test for syphilis;
- an HIV test, which the CDC recommends for everyone with a genital ulcer not already known to have HIV;
- tests for other sexually transmitted infections;
- a skin biopsy if a sore does not heal or looks unusual.

The CDC advises that suspected syphilis and a suspected first episode of herpes may be treated at the first visit, before results come back. Avoid all sexual contact until you have been checked, as MedlinePlus advises, and avoid treating sores yourself before testing, because this can make the cause harder to find.

**What else it can be:** [genital warts](/sexual-health/sti-genital-infections/genital-warts) (bumps rather than sores), molluscum contagiosum, ingrown hairs, [balanitis](/sexual-health/mens-health/balanitis) and [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions).

## Conventional medical treatment

Treatment depends on the cause and is chosen after assessment:

- **Syphilis** is treated with antibiotics, often an injection. The NHS advises no sex until two weeks after you and your partner have finished treatment, and repeat blood tests over the following year.
- **Genital herpes** cannot be cleared from the body, but antiviral medicines can shorten a first episode if started early; recurrences tend to become milder and less frequent. People with frequent outbreaks may be offered daily antiviral treatment.
- **Other infections** are treated with the appropriate antibiotics.
- **Non-infectious causes** are treated according to the cause, for example steroid ointment for lichen sclerosus or stopping a medicine that caused a reaction.
- **Pain relief**, including pain-relief creams recommended by a clinician, can ease discomfort.

### Partner notification and testing

If the cause is a sexually transmitted infection, current and recent sexual partners need testing and treatment too, even if they have no symptoms. The NHS notes that clinics can help contact partners without naming you. This protects partners and stops the infection being passed back.

## Lifestyle and prevention

- Use condoms for vaginal, anal and oral sex. The WHO describes condoms as one of the most effective ways to protect against sexually transmitted infections, but they do not fully protect against infections that cause sores outside the area they cover, such as herpes and syphilis.
- Avoid sex when you have sores or the tingling that warns of a herpes outbreak.
- Do not share sex toys, or wash them and use a new condom on them.
- Have regular sexual health checks if you have new partners.
- Keep sores clean and dry, wear loose cotton underwear and avoid perfumed products.
- Talk openly with partners about sexual health and testing; this is a normal part of caring for each other.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is traditionally used to address a person's overall symptoms and constitution, including recurrent skin eruptions.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition, and Australia's NHMRC found no reliable evidence of effectiveness for any condition in 2015.

!> It cannot treat the infections that cause most genital sores and is not a substitute for testing and medical treatment. Delay can let infections such as syphilis spread or cause lasting harm.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally describes skin eruptions and ulcers in terms of imbalance of the doshas, with attention to hygiene, diet and daily routine.

S> NCCIH notes that well-designed clinical trials of Ayurveda are few. There is no reliable evidence that Ayurvedic preparations treat sexually transmitted infections or heal infectious genital sores.

!> It cannot treat the infection and is not a substitute for testing and medical treatment. Some Ayurvedic products have been found to contain lead, mercury or arsenic.

## Herbal medicine: traditional use and evidence

T> Herbal washes, oils and creams have traditionally been used to soothe sore or broken skin.

S> There is no reliable clinical evidence that any herbal product clears herpes, syphilis or other infections that cause genital sores.

!> They cannot treat the infection and are not a substitute for medical treatment. Creams, oils and powders can irritate broken skin and cause allergic reactions. Be wary of products sold online that claim to clear sexually transmitted infections.

## When to see a doctor

- **Routine (as soon as you can):** any new genital or anal sore, blister or ulcer, even if it is painless, small or has already healed.
- **Specialist:** a sore that does not heal, keeps returning, or has no clear cause after testing.
- **Urgent (same day):** sores with high fever, severe pain, spreading redness, difficulty passing urine, or sores during pregnancy.

E> If you are unable to pass urine or feel very unwell with genital sores, get emergency care. Call 112 in India, 000 in Australia, or your local emergency number.

[[find-help]]

## Frequently asked questions

### The sore has healed. Do I still need a check?

Yes. Syphilis sores often heal on their own while the infection continues. Testing is the only way to know.

### Can I tell what is causing a sore by looking at photos online?

No. Many causes look alike, and the CDC notes that even doctors cannot reliably tell them apart without tests. A swab and blood tests give the answer.

### Will anyone find out about my test?

Sexual health testing is confidential. Doctors and sexual health clinics keep your results private, and you can ask how your information is stored and shared.

### Should my partner be tested?

If the cause is an infection, current and recent partners usually need testing and treatment. Clinics can help notify partners, sometimes without naming you.

### Can I get herpes from someone with no sores?

Yes. The NHS explains that herpes can be passed on without visible sores, though the risk is highest when sores or warning symptoms are present.

### Is every genital sore a sexually transmitted infection?

No. Friction, shaving, skin conditions such as lichen sclerosus, allergies and medicine reactions can all cause sores. Testing helps rule infections in or out.

### Can I have sex while I have a sore?

It is best to avoid all sexual contact, including oral sex, until a doctor has checked you and any treatment is complete.

### Do genital sores increase the risk of HIV?

Infections such as herpes and syphilis are linked to a higher risk of getting and passing on HIV, which is why an HIV test is usually offered. See [HIV](/sexual-health/sti-genital-infections/hiv).

### Can home or herbal remedies heal a genital sore?

They cannot treat the infections behind most sores and may irritate the skin. Self-treatment can also make the cause harder to identify.`,
    references: refs(
      "Genital sores – male – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2025. https://medlineplus.gov/ency/article/003221.htm",
      "Diseases characterized by genital, anal, or perianal ulcers: STI Treatment Guidelines – Centers for Disease Control and Prevention, 2021. https://www.cdc.gov/std/treatment-guidelines/genital-ulcers.htm",
      "Sexually transmitted infections (STIs) fact sheet – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
      "Genital herpes – NHS (UK), 2023. https://www.nhs.uk/conditions/genital-herpes/",
      "Syphilis – NHS (UK), 2026. https://www.nhs.uk/conditions/syphilis/",
      NHS_LS,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["genital-herpes", "syphilis", "sexually-transmitted-infections", "hiv", "lichen-sclerosus", "genital-warts"],
  },
];
