import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: women's sexual pain, sensation and orgasm (vaginal dryness, reduced sensitivity, orgasmic disorder, painful
// orgasm, vaginismus, GPPPD, dyspareunia, vulvodynia, pelvic floor muscle spasm).

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_SUPPLEMENTS = "Using dietary supplements wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely";
const NCCIH_MENOPAUSE = "Menopausal symptoms: in depth – National Center for Complementary and Integrative Health (NIH), 2017. https://www.nccih.nih.gov/health/menopausal-symptoms-in-depth";
const FDA_TAINTED = "Sexual enhancement and energy product notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud/tainted-sexual-enhancement-products";
const NHS_DRYNESS = "Vaginal dryness – NHS (UK), 2025. https://www.nhs.uk/conditions/vaginal-dryness/";
const NHS_VAGINISMUS = "Vaginismus – NHS (UK), 2024. https://www.nhs.uk/conditions/vaginismus/";
const NHS_VULVODYNIA = "Vulvodynia (vulval pain) – NHS (UK), 2024. https://www.nhs.uk/conditions/vulvodynia/";
const NHS_PUDENDAL = "Pudendal neuralgia – NHS (UK), 2024. https://www.nhs.uk/conditions/pudendal-neuralgia/";
const MSD_GPPPD = "Genito-pelvic pain/penetration disorder – MSD Manual Professional Edition, 2026. https://www.msdmanuals.com/professional/gynecology-and-obstetrics/female-sexual-function-and-dysfunction/genito-pelvic-pain-penetration-disorder";
const MSD_FOD = "Female orgasmic disorder – MSD Manual Professional Edition, 2026. https://www.msdmanuals.com/professional/gynecology-and-obstetrics/female-sexual-function-and-dysfunction/female-orgasmic-disorder";
const MSD_FSIAD = "Female sexual interest/arousal disorder – MSD Manual Professional Edition, 2026. https://www.msdmanuals.com/professional/gynecology-and-obstetrics/female-sexual-function-and-dysfunction/female-sexual-interest-arousal-disorder";
const CC_ANORGASMIA = "Anorgasmia – Cleveland Clinic, 2023. https://my.clevelandclinic.org/health/diseases/24640-anorgasmia";
const CC_DYSORGASMIA = "Painful orgasm (dysorgasmia) – Cleveland Clinic, 2026. https://my.clevelandclinic.org/health/diseases/dysorgasmia";
const CC_VAGINISMUS = "Vaginismus – Cleveland Clinic, 2025. https://my.clevelandclinic.org/health/diseases/15723-vaginismus";
const CC_DYSPAREUNIA = "Dyspareunia (painful intercourse) – Cleveland Clinic, 2024. https://my.clevelandclinic.org/health/articles/12325-dyspareunia-painful-intercourse";
const CC_HYPERTONIC = "Hypertonic pelvic floor – Cleveland Clinic, 2022. https://my.clevelandclinic.org/health/diseases/22870-hypertonic-pelvic-floor";
const CC_PFD = "Pelvic floor dysfunction – Cleveland Clinic, 2024. https://my.clevelandclinic.org/health/diseases/14459-pelvic-floor-dysfunction";
const EAU_CPP = "EAU Guidelines on Chronic Pelvic Pain – European Association of Urology, 2026. https://uroweb.org/guidelines/chronic-pelvic-pain";
const refs = (...lines: string[]) => lines.join("\n");

export const SH_WOMEN_PAIN: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vaginal-dryness",
    summary: "Vaginal dryness is when the vagina makes less natural moisture than usual, causing soreness, itching or pain during sex. It is very common, especially around menopause, after childbirth and with some medicines, and it usually improves with simple self-care or treatment.",
    seoTitle: "Vaginal dryness: causes, self-care and treatment",
    seoDescription: "Why vaginal dryness happens, how it affects comfort and sex, lubricants and moisturisers, hormone treatment, and when to see a doctor.",
    facts: `Common signs: soreness, itching, burning, discomfort or pain during sex
Common causes: menopause, breastfeeding, some medicines, cancer treatment
Self-care: water-based lubricants, vaginal moisturisers, unperfumed washes
See a doctor: if it lasts a few weeks, or with bleeding after sex or after menopause`,
    body: `## Overview

**Medical name:** vaginal dryness (when caused by low oestrogen after menopause it is part of the [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause), also called vaginal atrophy). **Common names:** inadequate vaginal lubrication, vaginal dryness and irritation.

The vagina normally keeps itself moist with a thin layer of fluid. This fluid keeps the vaginal lining (the mucous membrane inside the vagina) supple and comfortable and makes sexual activity easier. Vaginal dryness means less of this moisture is produced, so the vagina and vulva (the outer genital area) feel dry, sore or irritated.

Dryness belongs to the female reproductive and genital system and affects anyone with a vagina, including trans men and non-binary people who have one. It can happen at any age, but it is most common around and after menopause. It is a physical symptom with a cause, not a sign that someone is "not interested" in sex.

i> Vaginal dryness is common and treatable. Many people never mention it because they feel embarrassed, but doctors and nurses talk about it every day.

## Symptoms

The NHS and MedlinePlus list these as typical symptoms:

- soreness, itching or burning in or around the vagina;
- discomfort or pain during sex (see [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia));
- light bleeding or spotting after sex;
- needing to pass urine more often, or burning when passing urine;
- urinary tract infections that keep coming back;
- a change in vaginal discharge.

Symptoms can be mild, noticed only during sex, or present all the time and affect walking, sitting or exercise. Some people notice them gradually over months, for example in the years around menopause.

!> Bleeding after sex, bleeding between periods, or any bleeding after menopause should always be checked by a doctor. It is often caused by dryness, but other causes need to be ruled out.

## Causes

The most common cause is a fall in oestrogen, the hormone that keeps the vaginal lining thick, stretchy and moist. healthdirect Australia explains that oestrogen levels drop with:

- **menopause** and perimenopause;
- **breastfeeding** and the months after childbirth;
- **surgical removal of the ovaries**, or a hysterectomy that includes the ovaries;
- **cancer treatment**, including chemotherapy, pelvic radiotherapy and hormone treatments for breast cancer.

Other causes listed by the NHS, MedlinePlus and healthdirect include:

- **medicines**, such as some hormonal contraceptives and some antidepressants (see [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction));
- **not enough arousal** before or during sex, since lubrication increases with arousal;
- **irritants**, such as perfumed soaps, washes, douches, bubble baths and some detergents;
- **health conditions**, such as diabetes and Sjögren's syndrome (an immune condition that causes dryness of the eyes, mouth and other areas);
- **stress, anxiety and depression**, and **smoking**.

Often more than one factor is involved: for example, a slight hormonal change plus stress and a busy life that leaves little time for arousal.

## Risk factors

- **Life stage:** perimenopause and menopause, pregnancy, the postpartum period and breastfeeding.
- **Treatments:** removal of the ovaries, cancer treatment, and some long-term medicines.
- **Health conditions:** diabetes and conditions that cause dryness elsewhere in the body.
- **Lifestyle:** smoking, douching and frequent use of perfumed products in the genital area.
- **Emotional factors:** stress, anxiety, low mood or relationship difficulties that affect arousal.

## Types and classification

There is no formal severity scale for vaginal dryness. It is usually described by its cause and how long it lasts:

- **Temporary (short-term):** for example while breastfeeding, during a stressful time, or with a medicine that is later stopped.
- **Long-term (chronic):** most often related to menopause, when low oestrogen continues. When dryness comes with urinary symptoms and thinning of the vaginal tissue after menopause, doctors call it genitourinary syndrome of menopause.
- **Situational:** dryness only during sex, often related to arousal, anxiety or pain.

Associated conditions include [menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health), [sex and intimacy after childbirth](/sexual-health/womens-health/postpartum-sexual-health) and [low oestrogen](/sexual-health/hormonal-health/low-oestrogen).

## Diagnosis

A doctor or nurse will usually ask about your symptoms, periods, contraception, pregnancy or breastfeeding, medicines, health conditions and products you use in the genital area. They may ask about sex, because pain or lack of arousal can be part of the picture.

MedlinePlus explains that a gentle pelvic examination may show that the vaginal walls look thin, pale or red. Tests are not always needed, but may include:

- a **swab** of vaginal discharge to rule out infection;
- a **urine test** if there are urinary symptoms;
- occasionally **blood tests** for hormone levels, for example if menopause is uncertain.

**What else it can be:** [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), sexually transmitted infections, skin conditions such as [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), an allergy or irritation from products, and [vulvodynia](/sexual-health/womens-health/vulvodynia).

## Conventional medical treatment

Treatment depends on the cause and how much the symptoms bother you.

- **Lubricants** are used during sex to reduce friction. The NHS recommends water-based lubricants. MedlinePlus notes that oil-based products can damage latex condoms and diaphragms.
- **Vaginal moisturisers** are used regularly, not just before sex, to keep the vaginal tissue moist. They are available without a prescription from pharmacies.
- **Vaginal oestrogen** (prescription creams, gels, pessaries or a vaginal ring) treats dryness caused by low oestrogen. MedlinePlus explains that it acts mainly on the vaginal tissue with little absorption into the bloodstream, and may also lower the risk of repeated urinary infections.
- **Hormone replacement therapy (HRT)**, also called menopausal hormone therapy, may be suggested when dryness comes with other menopause symptoms. The NHS notes that hormone treatments are not suitable for everyone, so the choice is made with a doctor.
- **Reviewing medicines** with your doctor if a medicine may be contributing. Never stop a prescribed medicine on your own.
- **Treating any infection** or skin condition found during assessment.

If you have had a hormone-sensitive cancer, such as some breast cancers, talk to your cancer team before using any hormone product, including vaginal oestrogen.

Most people find that symptoms improve with the right treatment, though dryness linked to menopause often returns if treatment stops.

## Lifestyle and prevention

- **Gentle hygiene:** wash the vulva with water or an unperfumed wash. The NHS advises avoiding perfumed soaps, washes, douches and creams not designed for the vagina.
- **Allow time for arousal:** longer foreplay and talking about what feels good increase natural lubrication.
- **Use lubricant without embarrassment:** many people use it routinely, at any age.
- **Do not smoke:** healthdirect lists smoking as a contributing factor.
- **Look after stress and sleep:** stress and anxiety can reduce arousal and lubrication.
- **Choose comfortable underwear:** breathable cotton can reduce irritation.
- **Keep talking:** discomfort can lead to avoiding sex, which can affect a relationship. Sharing how you feel with a partner, and with a doctor, helps.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is a system developed in the eighteenth century based on the idea that highly diluted substances can prompt the body to heal itself. Some people use homoeopathic remedies for menopause symptoms, including dryness.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific health condition. It reports that Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any health condition in 2015. There is no good clinical evidence that homoeopathy helps vaginal dryness.

!> Homoeopathy has not been shown to relieve vaginal dryness and is not a substitute for medical assessment, especially if there is bleeding, pain or unusual discharge. NCCIH notes that some products labelled homoeopathic contain measurable active ingredients that can cause side effects. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda is a traditional Indian system of medicine that takes a whole-person view of health. In Ayurvedic thinking, dryness of body tissues is often linked to an imbalance of vata (one of the three doshas, or body energies), and traditional care may include oils, diet and daily routines.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that any Ayurvedic preparation treats vaginal dryness.

!> Ayurvedic approaches are not a substitute for medical assessment or treatment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic in amounts that can be harmful. Do not put oils or products not designed for vaginal use inside the vagina, as they can cause irritation or infection, and oils can damage latex condoms. Speak to a doctor first if you are pregnant or breastfeeding.

## Herbal medicine: traditional use and evidence

T> Plants containing phytoestrogens (plant compounds that act a little like oestrogen), such as soy and red clover, and other herbs such as black cohosh and dong quai, have been used traditionally for menopause symptoms.

S> NCCIH reports that studies of black cohosh and soy isoflavones for menopause symptoms have had inconsistent results, and that phytoestrogens have not been clearly shown to relieve symptoms. It notes rare reports of serious liver damage with black cohosh products, that dong quai may interact with the blood thinner warfarin, and that phytoestrogens may not be appropriate for people who should not take oestrogen.

!> Herbal products have not been shown to treat vaginal dryness and are not a substitute for medical care. "Natural" does not always mean safe: herbs can interact with medicines such as blood thinners and antidepressants, and many have not been tested in pregnancy or breastfeeding. If you have had a hormone-sensitive cancer, ask your cancer team before taking any product with plant oestrogens.

## When to see a doctor

- **Routine visit:** dryness that lasts more than a few weeks or does not improve with self-care (the NHS suggests seeing a GP in this case), dryness that affects daily life or your relationship, or unusual discharge.
- **Specialist:** a gynaecologist, menopause clinic or sexual health clinic if symptoms persist despite treatment, or if you have had cancer and need advice on safe options.
- **Prompt care:** bleeding after sex, bleeding between periods, or any bleeding after menopause.
- **Urgent care:** a urinary infection with fever, back or side pain, or feeling very unwell.

## Frequently asked questions

### Is vaginal dryness a normal part of ageing?

It is very common around and after menopause because oestrogen levels fall, but it is not something you have to put up with. Lubricants, moisturisers and vaginal oestrogen help many people. A doctor can explain which option suits you.

### Can young people get vaginal dryness?

Yes. Breastfeeding, some contraceptives and antidepressants, stress, not enough arousal and irritating products can all cause dryness at any age. It is worth seeing a doctor if it lasts or causes pain.

### What is the difference between a lubricant and a moisturiser?

A lubricant is used at the time of sex to reduce friction. A moisturiser is used regularly, whether or not you have sex, to keep the vaginal tissue moist. Many people use both.

### Are oil-based lubricants a problem?

MedlinePlus notes that oil-based products can damage latex condoms and diaphragms, making them less reliable. Water-based lubricants are generally recommended, especially with condoms.

### Is vaginal oestrogen the same as HRT?

Vaginal oestrogen is applied inside the vagina and acts mainly on the local tissue, with little absorbed into the bloodstream. HRT treats the whole body and is used for wider menopause symptoms. Your doctor can explain the differences and which, if either, is suitable.

### Can dryness cause urinary infections?

Low oestrogen can make the vaginal and urinary tissues more prone to irritation and infection. The NHS lists recurrent urinary tract infections among the symptoms linked to vaginal dryness, and MedlinePlus notes that vaginal oestrogen may lower the risk of repeated infections.

### Does dryness mean I do not want sex?

No. Dryness has many physical causes and can happen even when you feel desire. Arousal does increase lubrication, so stress, rushing or worry about pain can make it worse.

### Should I keep using perfumed washes to stay fresh?

The NHS advises avoiding perfumed soaps, washes and douches around the vagina because they can irritate the tissue and make dryness worse. Plain water or an unperfumed wash is enough.

### Will it go away on its own?

Dryness from breastfeeding or a short-term medicine often improves when that stops. Dryness linked to menopause usually continues without treatment, but treatment is effective for many people.`,
    references: refs(
      NHS_DRYNESS,
      "Vaginal dryness – healthdirect Australia, 2025. https://www.healthdirect.gov.au/vaginal-dryness",
      "Vaginal dryness – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2025. https://medlineplus.gov/ency/article/000892.htm",
      NCCIH_MENOPAUSE,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["genitourinary-syndrome-of-menopause", "menopause-and-sexual-health", "dyspareunia", "low-oestrogen", "postpartum-sexual-health", "medication-induced-sexual-dysfunction"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "reduced-genital-sensitivity",
    summary: "Reduced genital sensitivity means the vulva, clitoris or vagina feel less than usual during touch or sex. It has many possible causes, including hormonal changes, medicines, nerve problems, pressure from long sitting or cycling, and stress. Sudden numbness with bladder or bowel changes is an emergency.",
    seoTitle: "Reduced genital sensitivity in women: causes and help",
    seoDescription: "Why genital sensation can fade, from menopause and medicines to nerve problems and stress, how it is assessed and treated, and urgent warning signs.",
    facts: `Common signs: less feeling during touch or sex, numbness or tingling
Possible causes: menopause, some antidepressants, nerve pressure or injury, diabetes, stress
See a doctor: if reduced sensation lasts or worries you
Emergency: sudden numbness of the genitals or buttocks with bladder or bowel changes`,
    body: `## Overview

**Medical name:** there is no single medical name; doctors may describe it as genital hypoaesthesia (reduced sensation) or reduced genital arousal sensations, depending on the cause. **Common names:** reduced sexual sensation, genital numbness, clitoral numbness.

Reduced genital sensitivity means the genital area, especially the clitoris, vulva and vaginal entrance, feels less than it used to during touch, masturbation or sex. Some people describe numbness, others a muted or "far away" feeling, and some notice tingling or pins and needles.

It involves the nerves that carry sensation from the genitals (mainly the pudendal nerve), the blood supply that swells the tissues during arousal, hormones, and the brain's response to sexual stimulation. This page focuses on women and people with a vulva. Men can also have reduced penile sensation; see [nerve damage and sexual function](/sexual-health/sexual-performance/nerve-damage-and-sexual-function).

Reduced sensation is a symptom, not a diagnosis. Finding the cause is the first step.

i> A brief, temporary numb feeling just after orgasm is common and usually settles, according to the International Society for Sexual Medicine (ISSM). Persistent or new loss of sensation is worth discussing with a doctor.

## Symptoms

- feeling less during touch, oral sex, penetration or with a vibrator;
- needing more or longer stimulation to feel aroused;
- difficulty reaching orgasm, or a weaker orgasm (see [female orgasmic disorder](/sexual-health/womens-health/female-orgasmic-disorder));
- numbness, tingling, burning or pins and needles in the genitals or the area you sit on;
- changes in the skin of the vulva or clitoris, such as thinning or paleness.

The ISSM notes that changes such as coldness, burning, tingling, pins and needles or bruise-like discolouration should prompt a check with a sexual health professional.

!> Numbness around the genitals, inner thighs, buttocks or back passage that comes with new difficulty passing urine, leaking urine or stool, or back pain can be a sign of cauda equina syndrome (pressure on nerves at the base of the spine). This needs emergency assessment.

## Causes

Causes often overlap. They include:

- **Hormonal changes:** the MSD Manual notes that menopause lowers oestrogen and androgen levels, which can reduce genital arousal and sensation. The ISSM describes clitoral atrophy (thinning of the clitoral tissue), possibly linked to hormonal change or poor blood flow.
- **Medicines:** the MSD Manual names some antidepressants (SSRIs and SNRIs) as causes of reduced arousal. Cleveland Clinic lists these and other medicines among causes of orgasm difficulties. See [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).
- **Nerve pressure or injury:** the ISSM lists damage to the pudendal or dorsal nerves, often from prolonged cycling or sitting. The NHS explains that the pudendal nerve can also be affected by childbirth, surgery or injury, causing numbness or pain, a condition called pudendal neuralgia (see also [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain)).
- **Conditions affecting nerves:** the ISSM names diabetes and multiple sclerosis. Spinal problems can also affect genital sensation (see [spinal cord injury and sexual health](/sexual-health/sexual-performance/spinal-cord-injury-and-sexual-health) and [diabetes and sexual health](/sexual-health/sexual-performance/diabetes-and-sexual-health)).
- **Surgery and cancer treatment:** Cleveland Clinic lists genital or reproductive surgery and cancer treatment, including radiotherapy, among physical causes of orgasm problems.
- **Irritation and friction:** the ISSM mentions reactions to hygiene products, friction from clothing and very vigorous sexual activity.
- **Psychological and relationship factors:** stress, anxiety, depression, past trauma and relationship problems can reduce arousal, which in turn reduces how much is felt.

## Risk factors

- **Age and menopause.**
- **Long-term medicines,** especially some antidepressants.
- **Diabetes, multiple sclerosis** and other conditions that affect nerves or blood flow.
- **Regular long periods of cycling, horse riding or sitting.**
- **Pelvic surgery, difficult childbirth** or pelvic radiotherapy.
- **Stress, depression** or a history of sexual trauma.

## Types and classification

There is no formal classification. Doctors usually think about:

- **Onset:** sudden (more likely to need urgent assessment) or gradual.
- **Pattern:** present all the time, or only during sexual activity.
- **Cause:** hormonal, medicine-related, nerve-related (neurological), vascular (blood-flow related), psychological, or mixed.

When reduced sensation during sexual activity causes distress and lasts for months, it may form part of [female sexual interest/arousal disorder](/sexual-health/womens-health/female-sexual-interest-arousal-disorder). The MSD Manual explains that one of the criteria for that diagnosis is reduced genital or non-genital sensations during most sexual encounters.

## Diagnosis

A doctor will ask when the change started, whether it is constant or only during sex, about other symptoms (bladder, bowel, back pain, leg weakness), menopause, medicines, cycling or sitting habits, surgery, childbirth, mood and relationships.

Examination may include a look at the vulva and vagina, and a check of sensation in the genital area and legs. Depending on the findings, tests may include:

- **blood tests**, for example for diabetes or hormone levels;
- **nerve tests** such as electromyography (a test of nerve and muscle function), which the NHS lists for suspected pudendal neuralgia;
- **scans** such as MRI if a spinal or nerve problem is suspected;
- **referral** to a gynaecologist, neurologist, pelvic health physiotherapist or sex therapist.

**What else it can be:** [vaginal dryness](/sexual-health/womens-health/vaginal-dryness), [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause), [low libido](/sexual-health/sexual-desire-libido/low-libido), [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), and [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health).

## Conventional medical treatment

Treatment depends on the cause:

- **Hormonal causes:** vaginal oestrogen or other menopause treatments may help the tissues; the MSD Manual lists oestrogen and, in some cases, testosterone as options doctors may consider. These are prescribed only after assessment.
- **Medicine-related:** the MSD Manual notes that doctors may consider switching from an SSRI to another antidepressant. Any change must be made with your prescriber; do not stop a medicine yourself.
- **Nerve pressure:** the ISSM suggests reducing the activity, taking breaks, changing the bicycle seat and standing more often. The NHS lists physiotherapy, nerve-pain medicines and, for some people, specialist injections or surgery for pudendal neuralgia.
- **Pelvic floor physiotherapy:** the ISSM lists pelvic floor physical therapy among options for clitoral numbness.
- **Psychological and sex therapy:** the MSD Manual describes education, cognitive behavioural therapy (CBT), mindfulness, sexual skills training and couples therapy as first-line approaches for arousal difficulties.
- **Stimulation aids:** the MSD Manual notes that vibrators and similar devices may help, though evidence is limited.
- **Treating the underlying condition,** such as better control of diabetes.

Many causes are treatable or improve with time, but nerve damage can recover slowly or only partly. A specialist can give a realistic outlook.

## Lifestyle and prevention

- **Break up long sitting and cycling:** use a well-fitting saddle, stand up regularly and adjust riding position.
- **Stay active:** the ISSM lists cardiovascular exercise among helpful changes; regular activity supports blood flow and nerve health.
- **Do not smoke,** and keep alcohol within recommended limits; both affect blood vessels and nerves.
- **Look after long-term conditions,** such as diabetes and blood pressure.
- **Use gentle, unperfumed products** around the vulva.
- **Allow time for arousal:** relaxed, unhurried touch and clear communication with a partner help sensation build.
- **Address stress and mood:** sleep, relaxation and support for anxiety or depression all affect arousal.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's overall symptoms. Some people consult homoeopaths about reduced sexual sensation or arousal.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and that Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good studies of homoeopathy for reduced genital sensation.

!> Homoeopathy has no proven benefit for reduced genital sensitivity and is not a substitute for medical assessment. Sudden numbness can signal a nerve emergency, and gradual numbness can signal diabetes or a nerve condition that needs diagnosis.

## Ayurveda: traditional understanding and evidence

T> In Ayurveda, sexual vitality is linked to overall balance of the body, and traditional approaches include rejuvenating (rasayana) preparations, oils, diet and lifestyle routines.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations restore genital sensation.

!> Ayurvedic care is not a substitute for medical assessment or treatment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic; heavy-metal poisoning can itself damage nerves. Products promoted for sexual function may also contain hidden prescription drugs. Check with a doctor before using any product, especially if you are pregnant, breastfeeding or take other medicines.

## Herbal medicine: traditional use and evidence

T> Many herbal products are marketed to improve female arousal or sensitivity, often described as "natural aphrodisiacs".

S> There is no good clinical evidence that herbal products restore genital sensation. The US Food and Drug Administration (FDA) warns that many products sold for sexual enhancement are likely to contain dangerous hidden ingredients and can cause serious health problems. NCCIH notes that supplements can interact with medicines and that "natural" does not always mean safe.

!> Herbal products are not a substitute for finding the cause of reduced sensation. Be cautious with any product marketed for sexual enhancement, avoid products bought from unverified online sellers, and tell your doctor about any supplement, especially if you take antidepressants, blood thinners, or diabetes or blood-pressure medicines.

## When to see a doctor

- **Routine visit:** reduced sensation that lasts more than a few weeks, affects your sex life or worries you, or began after starting a new medicine.
- **Specialist:** a gynaecologist, menopause clinic, neurologist, pelvic health physiotherapist or sex therapist, depending on the likely cause.
- **Prompt care:** numbness that is spreading, or that comes with weakness, tingling in the legs or feet, or other new nerve symptoms.

E> Sudden numbness in the genitals, inner thighs, buttocks or back passage, especially with difficulty passing urine, loss of bladder or bowel control, or severe back pain, is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]

## Frequently asked questions

### Is it normal for genital sensation to change with age?

Sensation can change around menopause because hormone levels fall and tissues become thinner and drier. That does not mean you have to accept it: treatments for menopause symptoms, more time for arousal and pelvic floor physiotherapy can help. A doctor can check for other causes.

### Can antidepressants reduce genital sensitivity?

Some antidepressants can reduce arousal and make orgasm harder, and the MSD Manual names SSRIs and SNRIs among causes. If you notice this, talk to your prescriber; there are often other options. Do not stop an antidepressant suddenly.

### Can cycling cause genital numbness?

Yes. The ISSM lists pressure on the pudendal nerve from prolonged cycling or sitting as a cause. Changing the saddle, adjusting your position and taking breaks often helps, and a doctor should check numbness that lasts.

### Is numbness after orgasm a problem?

The ISSM explains that brief numbness straight after orgasm is common and usually goes away. Numbness that persists between sexual activity is different and should be checked.

### Could this be a sign of something serious?

Usually the cause is not dangerous, but reduced sensation can be an early sign of diabetes or a nerve condition. Sudden numbness with bladder, bowel or back symptoms is an emergency because of the risk of cauda equina syndrome.

### Does a vibrator cause loss of sensation?

There is no good evidence that normal vibrator use causes lasting loss of sensation. The MSD Manual notes that vibrators and similar devices may actually help some people with arousal, though evidence is limited.

### Can stress make me feel less?

Yes. Stress, anxiety and distraction reduce arousal, and less arousal means less blood flow and less sensation. Relaxation, mindfulness and talking with a partner can help, alongside medical assessment.

### Who should I see first?

A GP or women's health clinic is a good first step. They can review medicines, check for hormonal or nerve causes and refer you to a gynaecologist, neurologist, pelvic health physiotherapist or sex therapist if needed.`,
    references: refs(
      "What is penile or clitoral numbness? – International Society for Sexual Medicine, 2025. https://www.issm.info/sexual-health-qa/what-is-penile-or-clitoral-numbness",
      MSD_FSIAD,
      NHS_PUDENDAL,
      "Cauda equina syndrome – Patient.info, 2024. https://patient.info/bones-joints-muscles/back-and-spine-pain/cauda-equina-syndrome",
      CC_ANORGASMIA,
      FDA_TAINTED,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["female-orgasmic-disorder", "female-sexual-interest-arousal-disorder", "nerve-damage-and-sexual-function", "medication-induced-sexual-dysfunction", "vaginal-dryness", "menopause-and-sexual-health"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "female-orgasmic-disorder",
    summary: "Female orgasmic disorder means orgasm is persistently delayed, rare, absent or much less intense despite enough arousal, and this causes distress. It is common, has physical, psychological and relationship causes, and often improves with education, self-exploration and sex therapy.",
    seoTitle: "Female orgasmic disorder: causes and treatment",
    seoDescription: "Difficulty reaching orgasm in women: what counts as a disorder, common causes, how it is assessed, and education, sex therapy and other support.",
    facts: `Common signs: orgasm delayed, rare, absent or much weaker than before
Diagnosis: problems in most sexual encounters for at least 6 months, causing distress
Main treatments: education, directed self-exploration, sex therapy, sensate focus
See a doctor: if it distresses you or began with a new medicine or health change`,
    body: `## Overview

**Medical name:** female orgasmic disorder (FOD); older and related terms include anorgasmia. **Common names:** difficulty reaching orgasm, delayed orgasm, reduced orgasm intensity, situational orgasm difficulties.

The MSD Manual describes female orgasmic disorder as a marked delay in, infrequency of or absence of orgasm, or markedly reduced intensity of orgasm, in all or almost all sexual encounters, which causes significant distress. It is a sexual function concern involving the nervous system, blood flow to the genitals, hormones, and the mind and emotions.

It affects women and people with a vulva. A similar difficulty in men is covered in [orgasm difficulties in men](/sexual-health/mens-health/orgasm-difficulties) and [delayed ejaculation](/sexual-health/mens-health/delayed-ejaculation).

Not reaching orgasm sometimes, or not reaching it through penetration alone, is not a disorder. The MSD Manual points out that most women need clitoral stimulation to reach orgasm. A problem becomes a "disorder" only when it is persistent and distressing to the person.

i> Orgasm is only one part of a satisfying sex life. Many people enjoy sex without orgasm every time, and there is no "right" way to experience pleasure.

## Symptoms

- taking much longer than you would like to reach orgasm;
- rarely or never reaching orgasm, alone or with a partner;
- orgasms that feel much weaker than before;
- reaching orgasm in some situations (for example with masturbation) but not others;
- frustration, worry or loss of interest in sex because of these difficulties.

Symptoms vary widely. Some people have never had an orgasm; others could before but no longer can. It may affect only partnered sex, or all sexual activity.

## Causes

The MSD Manual describes causes in four overlapping groups:

- **Biological:** diabetes, multiple sclerosis, chronic pain, spinal cord injury, vulval skin disease, hormonal changes of menopause, and medicines such as some blood-pressure medicines and antidepressants, especially SSRIs. Cleveland Clinic adds pelvic floor problems, genital surgery, cancer treatment and some other medicines, such as antipsychotics.
- **Psychological:** depression, anxiety, "spectatoring" (watching and judging yourself during sex), negative body image and negative feelings about your genitals.
- **Relationship:** poor emotional connection, conflict or resentment, difficulty communicating about sex, and a partner's own sexual problems.
- **Social and cultural:** shame or guilt learned from cultural or religious messages, limited sex education, and the mistaken belief that women should reach orgasm through penetration alone.

Often several factors combine, and Cleveland Clinic notes that the root cause can be hard to pinpoint.

## Risk factors

- **Menopause:** Cleveland Clinic notes the problem is most common after menopause.
- **Medicines,** especially SSRIs and some other antidepressants.
- **Health conditions** affecting nerves, blood vessels or hormones, and pelvic pain conditions.
- **Mental health:** depression and anxiety.
- **Past sexual abuse or trauma** (see [trauma and sexual difficulties](/sexual-health/intimacy-wellness/trauma-and-sexual-difficulties)).
- **Limited sex education** or messages that sex is shameful.
- **Relationship strain.**

## Types and classification

Cleveland Clinic describes these types:

- **Primary (lifelong):** orgasm has never happened.
- **Secondary (acquired):** orgasm happened before but no longer does, often after a health change, a new medicine or menopause.
- **Situational:** orgasm happens only in certain situations, for example with masturbation but not with a partner.
- **Generalised:** orgasm does not happen in any situation, even with arousal.

The MSD Manual explains that, for a formal diagnosis under the DSM-5-TR (the American Psychiatric Association's diagnostic manual), symptoms must have lasted at least 6 months, occur in about 75 to 100 percent of sexual encounters, cause significant distress, and not be better explained by another condition, a relationship problem or a medicine.

Orgasm difficulties are often linked with low desire or arousal ([female sexual interest/arousal disorder](/sexual-health/womens-health/female-sexual-interest-arousal-disorder)), pain ([dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)) or [reduced genital sensitivity](/sexual-health/womens-health/reduced-genital-sensitivity).

**How common is it?** The MSD Manual reports that distressing orgasm problems affect about 8 percent of women under 40, about 7 percent aged 40 to 64, and about 6 percent aged 65 and over, though figures vary by culture and how they are measured. Cleveland Clinic reports that up to 15 percent of women say they have never had an orgasm.

## Diagnosis

Diagnosis rests on a careful, private conversation. A doctor, nurse or sex therapist will ask:

- whether orgasm has ever happened, and in which situations;
- about desire, arousal, lubrication and any pain;
- about medicines, health conditions, mood, stress and alcohol or drug use;
- about the relationship and how you and a partner communicate about sex;
- what you would like to change.

The MSD Manual notes that a physical examination, and tests or imaging when indicated, help look for medical causes, and that questionnaires such as the Female Sexual Function Index may support assessment. If problems occur only with a partner, the partner may be invited to take part.

**What else it can be:** [low libido](/sexual-health/sexual-desire-libido/low-libido), [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction), [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health), or pain conditions such as [vulvodynia](/sexual-health/womens-health/vulvodynia).

## Conventional medical treatment

The MSD Manual describes these approaches:

- **Education:** learning how the sexual response works, that most women need clitoral stimulation, and that orgasm difficulty is common. This alone helps many people.
- **Directed self-exploration (directed masturbation):** a series of step-by-step home exercises to learn what feels good, often the first approach offered. What you learn can then be shared with a partner.
- **Sex therapy and psychological therapy:** a sex therapist may use cognitive behavioural therapy (CBT) and mindfulness to reduce anxiety and spectatoring.
- **Sensate focus:** structured touching exercises for couples that take the pressure off orgasm and build present-moment awareness.
- **Pelvic floor physiotherapy:** may improve pelvic floor function, arousal and orgasm.
- **Stimulation aids:** the MSD Manual notes many women benefit from a vibrator.
- **Treating contributing conditions:** for example menopause symptoms, depression or pain.
- **Reviewing medicines:** Cleveland Clinic lists changing or adjusting medicines as an option. This must be done with your prescriber; never stop a medicine on your own.

The MSD Manual does not describe any medicine as an established treatment for orgasmic disorder itself. Cleveland Clinic notes that therapy may take several months and that most people can reach orgasm with the right support.

## Lifestyle and prevention

- **Learn about your own body:** knowing your anatomy, including the clitoris, is a foundation of sexual pleasure. See [sexual wellness education](/sexual-health/intimacy-wellness/sexual-wellness-education).
- **Take the pressure off:** focusing on pleasure rather than the goal of orgasm often helps.
- **Communicate:** telling a partner what feels good, or showing them, is one of the most effective changes.
- **Allow time for arousal:** rushing or being distracted makes orgasm harder.
- **Look after mood and stress:** sleep, exercise and support for anxiety or depression help sexual function.
- **Limit alcohol** and avoid recreational drugs, which can dull sexual response.
- **Stay active:** regular exercise supports blood flow and wellbeing.

## Homoeopathy: traditional use and evidence

T> Homoeopathic practitioners select highly diluted remedies to match a person's physical and emotional symptoms, and some people consult them about sexual difficulties.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition. Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good studies of homoeopathy for orgasm difficulties.

!> Homoeopathy has not been shown to help orgasmic disorder and is not a substitute for medical assessment, sex therapy or review of medicines that may be causing the problem.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes vajikarana, a branch concerned with sexual vitality and reproduction, which uses herbal preparations, diet, oils and lifestyle advice, and emphasises emotional wellbeing and the relationship.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat orgasmic disorder.

!> Ayurvedic approaches are not a substitute for medical care. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. In India, the Drugs and Magic Remedies Act prohibits advertising remedies for sexual disorders; be wary of any product that promises sexual results.

## Herbal medicine: traditional use and evidence

T> Many plants have been used as traditional "aphrodisiacs", and a wide range of herbal products is marketed to improve female desire and orgasm.

S> There is no good clinical evidence that herbal products treat orgasmic disorder. The US FDA warns that many products marketed for sexual enhancement are likely to contain dangerous hidden ingredients and pose a serious health risk. NCCIH notes that supplements can interact with medicines and that product labels may not match the contents.

!> Herbal products are not a substitute for assessment or sex therapy. Avoid "sexual enhancement" products from unverified sellers, and check with a doctor or pharmacist before taking any supplement, especially with antidepressants, blood thinners, or diabetes or blood-pressure medicines, or during pregnancy or breastfeeding.

## When to see a doctor

- **Routine visit:** if orgasm difficulty distresses you or affects your relationship, or began after a new medicine, surgery, childbirth or menopause.
- **Specialist:** a sex therapist, psychosexual service, gynaecologist or pelvic health physiotherapist, depending on the cause.
- **Prompt care:** a sudden change in sensation or orgasm with numbness, weakness, or bladder or bowel changes (see [reduced genital sensitivity](/sexual-health/womens-health/reduced-genital-sensitivity)).
- **Support:** if low mood, anxiety or past trauma are affecting you, a GP or counsellor can help.

## Frequently asked questions

### Is it normal not to orgasm from penetration alone?

Yes. The MSD Manual explains that most women need clitoral stimulation to reach orgasm, and the belief that orgasm should happen through penetration alone is a common misconception. This is not a disorder.

### When does difficulty with orgasm become a disorder?

When it happens in most sexual encounters, has lasted at least 6 months and causes you distress, according to the criteria described in the MSD Manual. If you are content, there is no problem to treat.

### Can antidepressants stop me having orgasms?

Some antidepressants, especially SSRIs, can delay or prevent orgasm. Talk to your prescriber, who may be able to suggest options. Do not stop or change an antidepressant on your own.

### What is directed masturbation?

It is a step-by-step programme of home exercises, usually guided by a therapist, to learn about your body and what gives you pleasure. The MSD Manual describes it as a first-line approach. What you learn can then be shared with a partner if you wish.

### Is there a pill for female orgasm problems?

The MSD Manual does not list any medicine as an established treatment for orgasmic disorder itself. Treatment focuses on education, therapy and addressing contributing factors such as medicines or menopause.

### Should my partner be involved?

It can help, especially if difficulties happen only with a partner. Sensate focus exercises and couples sex therapy involve both people, but you can also start on your own.

### Can I learn to orgasm if I never have?

Many people who have never had an orgasm learn to with education and directed self-exploration. Cleveland Clinic notes that most people can reach orgasm with the right treatment, although it may take time.

### Does menopause affect orgasm?

Hormonal changes around menopause can reduce arousal and sensation, and Cleveland Clinic notes that orgasm difficulty is most common after menopause. Treatment of menopause symptoms and more time for arousal often help.

### Is it all in my head?

No. Orgasm involves the body and the mind together. Physical, psychological, relationship and cultural factors all play a part, and a good assessment looks at all of them.`,
    references: refs(
      MSD_FOD,
      CC_ANORGASMIA,
      MSD_FSIAD,
      FDA_TAINTED,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["female-sexual-interest-arousal-disorder", "reduced-genital-sensitivity", "low-libido", "medication-induced-sexual-dysfunction", "orgasm-difficulties", "sexual-wellness-education"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "painful-orgasm",
    summary: "Painful orgasm (dysorgasmia) is pain in the genitals, pelvis or lower tummy during or after orgasm. It can affect anyone. Causes include pelvic floor muscle problems, infections, endometriosis, prostate conditions and some medicines, and most causes can be treated once they are found.",
    seoTitle: "Painful orgasm (dysorgasmia): causes and treatment",
    seoDescription: "Pain during or after orgasm in women and men: common causes such as pelvic floor tension, infection, endometriosis and prostatitis, tests and treatment.",
    facts: `Common signs: dull, sharp or burning pain during or after orgasm
Affects: people of any gender, with sex or masturbation
Common causes: pelvic floor tension, infections, endometriosis, prostatitis, medicines
See a doctor: if it happens often, or with fever or blood in urine or semen`,
    body: `## Overview

**Medical name:** dysorgasmia. **Common names:** painful orgasm, pain after orgasm, painful climax; in men it often overlaps with painful ejaculation.

Cleveland Clinic describes dysorgasmia as pain during or after orgasm. The pain can be dull, sharp or burning, and may be felt in the genitals, pelvis, lower abdomen or back passage. It can happen with any kind of orgasm and during sex or masturbation.

Orgasm involves rhythmic contractions of the pelvic floor muscles and, in people with a uterus, the uterus; in people with a prostate, the prostate and the tubes that carry semen. Anything that makes these tissues inflamed, tense or sensitive can make those contractions painful.

Dysorgasmia affects people of any gender. This page covers everyone; for men, see also [pain during sex or ejaculation in men](/sexual-health/mens-health/sexual-pain).

i> Painful orgasm is a recognised medical symptom, not something you must put up with. Cleveland Clinic notes it is not uncommon, yet many people never mention it to a doctor.

## Symptoms

Cleveland Clinic describes:

- pain that is mild or intense, lasting from a moment to up to an hour;
- pain in one place or spreading across the pelvis, genitals or abdomen;
- pain with intercourse, masturbation or any type of orgasm.

A 2024 case report and review in *Women's Health* describes symptoms in some women lasting from minutes to days, sometimes with other symptoms such as anxiety or poor sleep.

Many people start avoiding sex or orgasm because of the pain, which can affect desire and relationships.

!> Get prompt medical advice if painful orgasm comes with fever, blood in your urine or semen, unusual discharge, new pelvic pain between sexual activity, or pain that is severe.

## Causes

Cleveland Clinic groups the causes into physical, emotional and psychological, often in combination.

**Physical causes in people with a uterus and ovaries:**

- pelvic floor dysfunction, where the muscles cannot fully relax (see [pelvic floor muscle spasm](/sexual-health/sexual-pain-disorders/pelvic-floor-muscle-spasm));
- [endometriosis](/sexual-health/reproductive-health/endometriosis), where tissue similar to the womb lining grows elsewhere;
- ovarian cysts and growths in the uterus such as [fibroids](/sexual-health/reproductive-health/uterine-fibroids);
- [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease) (an infection of the womb, tubes or ovaries);
- nerve damage or inflammation around the pelvis.

**Physical causes in people with a prostate:**

- [prostatitis](/sexual-health/mens-health/prostatitis) (inflammation of the prostate) and chronic pelvic pain syndrome;
- pelvic floor dysfunction;
- sexually transmitted infections such as chlamydia, gonorrhoea and trichomoniasis;
- blockage of the ejaculatory ducts;
- complications after surgery, such as prostate removal or hernia repair;
- prostate cancer (an uncommon cause).

**Medicines:** Cleveland Clinic lists some antidepressants, including tricyclics, SSRIs and MAO inhibitors.

**Emotional and psychological factors:** anxiety, depression, stress, relationship problems, low self-esteem, shame learned from cultural or religious messages, and past sexual abuse or assault.

The European Association of Urology (EAU) describes pelvic floor muscle pain that may be linked to overactivity of, or trigger points (tender knots) in, the pelvic floor muscles, a common thread in many people with dysorgasmia.

## Risk factors

- **Pelvic pain conditions** such as endometriosis, chronic pelvic pain or prostatitis.
- **Pelvic or prostate surgery.**
- **Untreated sexually transmitted infections.**
- **Some antidepressants.**
- **Anxiety, stress or past sexual trauma,** which can increase pelvic floor tension.

## Types and classification

There is no formal classification. Doctors may describe:

- **Lifelong or acquired:** present since sexual activity began, or starting later.
- **By timing:** pain during orgasm, or pain that starts afterwards and lingers.
- **By cause:** muscular, inflammatory or infective, gynaecological, prostate-related, nerve-related, medicine-related, or psychological.
- **Idiopathic:** no clear cause is found despite assessment.

The *Women's Health* review notes that the evidence on dysorgasmia in women is scarce and mostly from case reports, and that no validated guidelines exist yet. Related conditions include [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia) (pain during sex) and [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain).

## Diagnosis

Cleveland Clinic describes a review of medical and sexual history followed by examination and tests. A doctor may ask where and when the pain occurs, how long it lasts, about periods, contraception, past infections, urinary or bowel symptoms, surgery, medicines and mood.

- **Examination:** a pelvic examination, or a genital and digital rectal examination (to feel the prostate), including a check of pelvic floor muscle tension.
- **Tests:** urine, blood or swab tests for infections, including STIs.
- **Imaging:** ultrasound, CT, MRI or X-ray if a structural cause such as cysts, fibroids or a duct blockage is suspected.
- **PSA blood test** in some men, to look for prostate problems.
- **Referral:** to a gynaecologist, urologist, pelvic floor physiotherapist or sex therapist.

**What else it can be:** [painful erection](/sexual-health/mens-health/painful-erection), [vulvodynia](/sexual-health/womens-health/vulvodynia), period-related pain, bladder pain or bowel conditions.

## Conventional medical treatment

Treatment depends on the cause. Cleveland Clinic lists:

- **antibiotics** for pelvic inflammatory disease or sexually transmitted infections;
- **hormonal treatment** for endometriosis or fibroids;
- **pelvic floor physiotherapy** and breathing techniques to help the muscles relax and coordinate;
- **surgery** for some causes, such as endometriosis, fibroids, ejaculatory duct blockage or prostate cancer;
- **alpha-blockers** (medicines that relax muscle in the prostate and bladder neck) for some prostate-related causes;
- **reviewing antidepressants** with the prescriber;
- **muscle relaxants, anti-inflammatory medicines or pain relief** in some cases;
- **counselling or therapy** for stress, anxiety or past trauma.

Pelvic floor physiotherapy for tense muscles focuses on relaxation, not just strengthening; a physiotherapist will advise which exercises suit you. Never stop or change a prescribed medicine without advice. Most people improve once the underlying cause is treated, though pelvic pain conditions can take time.

## Lifestyle and prevention

- **Practise safer sex** and have regular STI testing; Cleveland Clinic notes this lowers the risk of infection-related dysorgasmia. See [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).
- **Manage stress and anxiety,** which can keep pelvic muscles tense.
- **Try relaxed breathing** before and after sex.
- **Avoid constipation and straining,** which can affect the pelvic floor.
- **Communicate with partners:** slowing down, changing positions or pausing can reduce pain while you seek help.
- **Stay active,** with gentle stretching and movement.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted remedies chosen to match a person's symptoms. Some people with pelvic pain consult homoeopaths.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no studies showing that homoeopathy helps painful orgasm.

!> Homoeopathy is not a substitute for diagnosis. Painful orgasm can be caused by infections, endometriosis or prostate conditions that need medical treatment, so see a doctor first and tell them about any remedy you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda may interpret pelvic pain as an imbalance of the doshas, particularly vata, and traditional care includes herbal preparations, oil massage, diet and lifestyle routines.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat dysorgasmia.

!> Ayurvedic care is not a substitute for medical assessment. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in harmful amounts. Do not use Ayurveda to delay seeing a doctor, especially if you have fever, discharge or blood in urine or semen.

## Herbal medicine: traditional use and evidence

T> Herbal teas and supplements are used traditionally for period pain, pelvic discomfort and prostate symptoms.

S> There is no good clinical evidence that herbal products prevent or relieve painful orgasm. NCCIH notes that supplements can interact with prescription medicines, that product contents may not match their labels, and that many have not been tested in pregnancy or breastfeeding.

!> Herbal products are not a substitute for finding and treating the cause. Check with a doctor or pharmacist before taking any supplement, especially if you take blood thinners, antidepressants, or diabetes or blood-pressure medicines.

## When to see a doctor

Cleveland Clinic advises seeking care for intense pain, pain with every or nearly every orgasm, pain with fever, blood in the urine or semen, or pain that makes you avoid sex.

- **Routine visit:** repeated pain during or after orgasm, even if mild.
- **Specialist:** a gynaecologist, urologist, pelvic floor physiotherapist or sex therapist.
- **Prompt care:** pain with fever, unusual discharge, burning when passing urine, or blood in urine or semen.
- **Urgent care:** severe pelvic or abdominal pain with fever, vomiting or fainting. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Is it normal to feel pain after orgasm?

Pain that is regular, strong or lasting is not something you have to accept or ignore. Cleveland Clinic describes dysorgasmia as a recognised condition with treatable causes.

### Can men get painful orgasms?

Yes. In men, painful orgasm is often linked to prostatitis, pelvic floor tension, infections, ejaculatory duct blockage or surgery such as prostate removal. See [pain during sex or ejaculation in men](/sexual-health/mens-health/sexual-pain).

### Can endometriosis cause painful orgasm?

Yes. Cleveland Clinic lists endometriosis among physical causes, and the *Women's Health* review describes it in case reports. Pain with periods, sex and orgasm together is worth discussing with a doctor.

### Could an STI be the cause?

It can be. Infections such as chlamydia, gonorrhoea and trichomoniasis can inflame the reproductive organs. Testing is simple, and treatment can clear the infection.

### Will Kegel exercises help?

It depends on the cause. If pelvic floor muscles are too tight, a physiotherapist will usually focus first on relaxing them rather than strengthening. Get assessed before starting a strengthening programme.

### Can antidepressants cause painful orgasm?

Cleveland Clinic lists some antidepressants among possible causes. If you notice pain after starting a medicine, talk to your prescriber; do not stop the medicine suddenly.

### Is it psychological?

Sometimes anxiety, stress or past trauma play a part, often by tightening pelvic muscles. But physical causes are common, so a medical assessment is the first step, and psychological support can be added alongside.

### What if no cause is found?

When no cause is found, doctors call it idiopathic. Pelvic floor physiotherapy, pain management and sex therapy can still help, and the problem should be reviewed again if it changes.`,
    references: refs(
      CC_DYSORGASMIA,
      "Dysorgasmia in women: case report and preliminary assessment guide – Beerten SG, Coteur K. Women's Health (London), 2024. https://pmc.ncbi.nlm.nih.gov/articles/PMC11378201/",
      CC_HYPERTONIC,
      EAU_CPP,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["dyspareunia", "pelvic-floor-muscle-spasm", "sexual-pain", "endometriosis", "prostatitis", "chronic-pelvic-pain"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vaginismus",
    summary: "Vaginismus is when the muscles around the vagina tighten automatically when something is about to go in, making penetration painful, difficult or impossible. It is not a choice or anyone's fault. Treatment with education, pelvic floor physiotherapy, vaginal trainers and psychosexual therapy helps most people.",
    seoTitle: "Vaginismus: symptoms, causes and treatment",
    seoDescription: "Vaginismus explained: why the vaginal muscles tighten, how it relates to painful sex and GPPPD, and how physiotherapy, trainers and therapy help.",
    facts: `Main sign: automatic tightening of vaginal muscles with tampons, sex or examinations
Types: primary (penetration never possible) or secondary (develops later)
Treatment: education, pelvic floor physiotherapy, vaginal trainers, psychosexual therapy
Outlook: most people improve with treatment, which may take weeks to months`,
    body: `## Overview

**Medical name:** vaginismus. In the current American Psychiatric Association diagnostic manual (DSM-5), vaginismus is grouped with painful sex under [genito-pelvic pain/penetration disorder](/sexual-health/womens-health/genito-pelvic-pain-penetration-disorder) (GPPPD).

Vaginismus is an automatic, involuntary tightening of the pelvic floor muscles around the vagina when something is inserted or about to be inserted, such as a tampon, finger, penis or speculum. The NHS stresses that it is an automatic reaction you do not have control over. The tightening can make penetration painful, difficult or impossible.

It involves the pelvic floor muscles (the sling of muscles at the base of the pelvis) and the nervous system's protective response to expected pain. It affects women and people with a vagina, at any age.

**How it relates to other pages:**

- **[Dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)** means pain during sex from any cause. Vaginismus is one cause.
- **[GPPPD](/sexual-health/womens-health/genito-pelvic-pain-penetration-disorder)** is the umbrella diagnosis that includes vaginismus, painful penetration and fear of pain.
- **[Vulvodynia](/sexual-health/womens-health/vulvodynia)** is long-lasting pain of the vulva. Vulval pain can trigger vaginismus, and the two often occur together.
- **[Pelvic floor muscle spasm](/sexual-health/sexual-pain-disorders/pelvic-floor-muscle-spasm)** describes muscles that stay tight more generally, not only with penetration.

i> Vaginismus is not your fault and does not mean anything is "wrong" with you or your relationship. It is a recognised, treatable condition.

## Symptoms

The NHS and healthdirect Australia describe:

- the vaginal muscles tightening when something is inserted, often with burning or stinging pain;
- difficulty or inability to insert a tampon, have penetrative sex or have a cervical screening test;
- fear or anxiety about penetration, so that even the thought of it can trigger tightening;
- avoiding sex, tampons or examinations.

Some people have symptoms every time; others only in certain situations, such as with a partner but not with a tampon. Many people with vaginismus enjoy other kinds of sexual touch and can feel desire and reach orgasm.

## Causes

The NHS notes that causes are not always clear. Cleveland Clinic describes the main theory as a cycle: fear of pain leads the muscles to tighten automatically, tightening makes penetration painful, and pain increases fear.

Possible contributors listed by the NHS, healthdirect and Cleveland Clinic:

- **Psychological:** anxiety or fear about sex or pain, fear of pregnancy or intimacy, depression, and relationship problems.
- **Past experiences:** a painful first sexual experience, an unpleasant medical examination, difficult childbirth, or sexual assault or abuse (see [trauma and sexual difficulties](/sexual-health/intimacy-wellness/trauma-and-sexual-difficulties)).
- **Beliefs:** being taught that sex is shameful or wrong.
- **Physical triggers:** painful conditions such as [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), urinary infections, sexually transmitted infections, [endometriosis](/sexual-health/reproductive-health/endometriosis) or ongoing pain conditions, which teach the body to expect pain.

Cleveland Clinic notes that some people have no identifiable psychological trigger.

## Risk factors

- **Anxiety** or a general tendency to worry.
- **Past painful sex,** examinations or childbirth.
- **Sexual trauma.**
- **Limited sex education** or strongly negative messages about sex.
- **Vulval or vaginal pain conditions,** including infections and vulvodynia.

## Types and classification

healthdirect describes:

- **Primary vaginismus:** penetration has never been possible.
- **Secondary vaginismus:** penetration was possible before but no longer is, for example after childbirth, menopause, an infection or a painful experience.

Cleveland Clinic notes that symptoms may happen with every attempt at penetration or only in certain situations (sometimes called global and situational vaginismus).

There is no widely used severity scale in everyday practice. Doctors may formally diagnose GPPPD when symptoms have lasted at least 6 months and cause distress, as described in the MSD Manual.

## Diagnosis

Diagnosis is mostly based on your description. The NHS explains that a GP will ask about symptoms and may examine the vagina briefly to rule out other causes such as infection, then may refer you to a specialist such as a sex therapist.

You are in control of any examination. Cleveland Clinic describes ways to make it easier: discussing it first, using a mirror to see what is happening, and holding the clinician's hand. The MSD Manual notes that many people cannot tolerate a full examination, that explaining each step reduces anxiety, and that an examination can be postponed. You can say stop at any time.

**What else it can be:** [vulvodynia](/sexual-health/womens-health/vulvodynia), [vaginal dryness](/sexual-health/womens-health/vaginal-dryness), infections, skin conditions such as [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), or a structural difference in the hymen or vagina.

## Conventional medical treatment

The NHS, healthdirect and Cleveland Clinic describe these treatments, often combined:

- **Education:** understanding the pelvic floor and the fear–tension–pain cycle.
- **Pelvic floor physiotherapy:** a specialist physiotherapist teaches you to notice, control and relax the pelvic floor muscles.
- **Vaginal trainers (dilators):** smooth, tampon-shaped objects in gradually increasing sizes, used at your own pace at home to help the body adjust to penetration.
- **Psychosexual therapy or counselling:** talking therapy to address fears, past experiences and feelings about the body and sex.
- **Relaxation techniques:** mindfulness, breathing and gentle touch.
- **Sensate focus:** structured touching exercises with a partner that remove pressure to have penetrative sex.
- **Medicines:** healthdirect mentions medicines and botulinum toxin injections but notes there is limited evidence for injections.

A partner can be involved if you wish. Cleveland Clinic notes that improvement may take several weeks to months, that most people are helped by treatment, and that in one study it cites, 80 percent of women responded well to a combination of therapies.

**What the research says:** a Cochrane review (five trials, four with usable data from 282 women) found no clear advantage of systematic desensitisation (gradual exposure with relaxation) over control treatments, but the trials were small and at moderate or high risk of bias, so a benefit cannot be ruled out. Better research is needed.

## Lifestyle and prevention

- **Learn about your anatomy:** a mirror and a simple diagram help many people feel more confident. See [sexual wellness education](/sexual-health/intimacy-wellness/sexual-wellness-education).
- **Take penetration off the table for a while:** enjoying other kinds of intimacy reduces pressure.
- **Practise relaxation:** slow breathing and gentle pelvic floor relaxation exercises.
- **Use lubricant** when you try insertion.
- **Treat infections promptly** to avoid the body learning to expect pain.
- **Communicate:** sharing what is happening with a partner, and agreeing a pace, helps both of you.
- **Seek help early:** the longer pain and fear continue, the stronger the cycle can become.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted remedies chosen to match a person's physical and emotional symptoms, and some people try it for anxiety or muscle tension.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good studies of homoeopathy for vaginismus.

!> Homoeopathy has not been shown to help vaginismus and is not a substitute for assessment, physiotherapy or psychosexual therapy, which are the recognised treatments.

## Ayurveda: traditional understanding and evidence

T> Ayurveda may view pain and muscle tension as linked to vata imbalance and emphasises calming routines, oil massage (abhyanga), diet and practices such as yoga and breathing (pranayama).

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat vaginismus. Relaxation and breathing practices may support the relaxation skills that physiotherapists teach.

!> Ayurvedic approaches are not a substitute for medical care. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Do not put oils or products not designed for vaginal use inside the vagina.

## Herbal medicine: traditional use and evidence

T> Calming herbal teas and supplements are used traditionally to ease anxiety and tension.

S> There is no good clinical evidence that herbal products treat vaginismus. NCCIH notes that "natural" does not always mean safe, giving the example of kava, which can cause liver disease, and that supplements can interact with medicines.

!> Herbal products are not a substitute for recognised treatment. Check with a doctor or pharmacist before using any herbal product, especially if you take antidepressants or other medicines, or are pregnant or breastfeeding.

## When to see a doctor

- **Routine visit:** if you cannot use tampons, have sex or have a cervical screening test because of tightening or pain, or if fear of penetration affects your life or relationship.
- **Specialist:** a pelvic health physiotherapist, psychosexual therapist, sexual health clinic or gynaecologist.
- **Prompt care:** new pain with discharge, itching, sores or bleeding, which may be an infection.
- **Support:** if past sexual assault or abuse is part of your story, specialist trauma support can help alongside treatment.

## Frequently asked questions

### Is vaginismus my fault?

No. The NHS describes it as an automatic reaction you do not control. It is a recognised condition, and treatment helps most people.

### Does vaginismus mean I do not want sex?

Not necessarily. Many people with vaginismus feel desire and enjoy other kinds of sexual touch. The problem is the body's protective reaction to penetration, not lack of interest.

### What are vaginal trainers?

They are smooth, tampon-shaped objects in gradually increasing sizes. Used at your own pace, usually after guidance from a physiotherapist or therapist, they help the body learn that insertion can be comfortable.

### Can vaginismus start later in life?

Yes. This is called secondary vaginismus. It can follow childbirth, menopause, an infection, a painful experience or a stressful time.

### How long does treatment take?

Cleveland Clinic notes that improvement may take several weeks to months. Progress is often gradual, and it is fine to go at your own pace.

### Can I have a cervical screening test if I have vaginismus?

Talk to the clinician beforehand. A smaller speculum, more time, a different position or stopping when you ask can help. You remain in control throughout.

### Will I be able to have penetrative sex?

Most people who complete treatment improve, and many go on to have comfortable penetrative sex. Some people decide that penetration is not important to them, and that is a valid choice too.

### Should my partner be involved?

It can help, but it is your choice. Partners can join sensate focus exercises or therapy sessions, and understanding the condition helps them support you without pressure.

### Is vaginismus the same as vulvodynia?

No. Vaginismus is muscle tightening with penetration; vulvodynia is long-lasting pain in the vulva without a clear cause. They can occur together, and pain from vulvodynia can trigger vaginismus.`,
    references: refs(
      NHS_VAGINISMUS,
      "Vaginismus – healthdirect Australia, 2025. https://www.healthdirect.gov.au/vaginismus",
      CC_VAGINISMUS,
      "Interventions for vaginismus – Cochrane review (Melnik T, Hawton K, McGuire H), 2012. https://www.cochrane.org/evidence/CD001760_interventions-vaginismus",
      MSD_GPPPD,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["genito-pelvic-pain-penetration-disorder", "dyspareunia", "vulvodynia", "pelvic-floor-muscle-spasm", "trauma-and-sexual-difficulties", "sexual-wellness-education"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "genito-pelvic-pain-penetration-disorder",
    summary: "Genito-pelvic pain/penetration disorder (GPPPD) is the formal diagnosis used when difficulty with vaginal penetration, pain with penetration, fear of that pain, or tightening of the pelvic floor has lasted at least 6 months and causes distress. It brings together conditions once diagnosed separately, such as vaginismus and painful sex.",
    seoTitle: "Genito-pelvic pain/penetration disorder (GPPPD) explained",
    seoDescription: "What GPPPD means, how it links vaginismus, painful sex and vulvodynia, the four symptom areas, causes, assessment and team-based treatment.",
    facts: `What it is: an umbrella diagnosis for penetration difficulty, pain, fear of pain and muscle tightening
Diagnosis: symptoms for at least 6 months that cause significant distress
Includes: vaginismus and painful penetration; often overlaps with vulvodynia
Treatment: team approach, pelvic floor physiotherapy, psychological therapy, treating physical causes`,
    body: `## Overview

**Medical name:** genito-pelvic pain/penetration disorder (GPPPD). **Common names:** painful penetration, sexual pain disorder; it includes what used to be diagnosed separately as [vaginismus](/sexual-health/womens-health/vaginismus) and [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).

GPPPD is a diagnosis in the DSM-5-TR, the diagnostic manual of the American Psychiatric Association. Cleveland Clinic notes that the DSM-5 groups vaginismus and dyspareunia under GPPPD. Pain, fear of pain and muscle tightening so often occur together that it helps to assess and treat them as one picture.

It involves the vulva, vagina and pelvic floor muscles, and the nervous system's processing of pain, together with emotions, relationships and culture. It affects women and people with a vagina.

**How this page fits with related pages:**

- **GPPPD** is the overall diagnosis: this page explains the criteria, the model of care and the team approach.
- **[Vaginismus](/sexual-health/womens-health/vaginismus)** describes the involuntary muscle tightening, and its specific treatment with trainers and physiotherapy.
- **[Dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)** describes pain during sex from any cause, in any gender, including deep pelvic causes.
- **[Vulvodynia](/sexual-health/womens-health/vulvodynia)** is a long-lasting vulval pain condition that often sits underneath GPPPD. The MSD Manual lists provoked vestibulodynia (pain when the vaginal entrance is touched) and vulvodynia among the conditions the GPPPD diagnosis covers.

i> A diagnosis of GPPPD does not mean the pain is "all in the mind". It reflects that physical and psychological factors usually act together, and both deserve treatment.

## Symptoms

The MSD Manual describes four symptom areas. A person needs at least one, persisting or recurring:

1. **Difficulty with vaginal penetration** during intercourse.
2. **Marked vulvovaginal or pelvic pain** during penetration or attempts at it.
3. **Marked fear or anxiety** about pain before, during or because of penetration.
4. **Marked tensing or tightening of the pelvic floor muscles** during attempted penetration.

People often describe burning, stinging, sharp or aching pain; a feeling of "hitting a wall"; dread before sex; and avoiding intimacy, tampons or examinations. Symptoms can also affect self-esteem, mood and relationships.

## Causes

The MSD Manual describes GPPPD using a **biopsychosocial model**, meaning several kinds of factors interact:

- **Biological:** pelvic floor muscle dysfunction, [endometriosis](/sexual-health/reproductive-health/endometriosis), vaginal infections, and hormonal changes (such as menopause or some oral contraceptives) that reduce lubrication or thin the tissues.
- **Psychological:** past abuse, anxiety about pain, catastrophising (expecting the worst), hypervigilance (being constantly on guard for pain), and a **fear–avoidance cycle** in which fear leads to tension and avoidance, which keeps the pain going.
- **Relationship (interpersonal):** how a partner responds matters. The MSD Manual notes that both overly solicitous and negative partner responses are linked to worse outcomes, while supportive, encouraging responses help.
- **Social and cultural:** limited sex education, misinformation, negative cultural or religious attitudes to sexuality, and stress.

## Risk factors

- **Pelvic pain conditions** such as vulvodynia or endometriosis.
- **Recurrent vaginal infections.**
- **Hormonal changes,** including menopause.
- **Anxiety,** depression or a history of sexual trauma (see [trauma and sexual difficulties](/sexual-health/intimacy-wellness/trauma-and-sexual-difficulties)).
- **Limited or negative sex education.**
- **Relationship strain** or pressure to have penetrative sex.

## Types and classification

The MSD Manual explains that the DSM-5-TR criteria require:

- symptoms that have **lasted at least 6 months**;
- **significant distress**;
- symptoms **not better explained** by another mental health or medical condition, relationship stressors, or a medicine or substance.

Because of the exclusion rule, a clear physical cause such as untreated genitourinary syndrome of menopause may be diagnosed and treated as that condition instead.

**How common is it?** The MSD Manual reports that in a Spanish primary care meta-analysis, GPPPD was present in 11 percent of women. Cleveland Clinic reports that about 3 in 4 women experience painful sex at some point in their lives, though most do not meet the criteria for GPPPD.

## Diagnosis

The MSD Manual describes assessment as follows:

- **History:** medical, gynaecological and sexual history, including menopause status, taken within a biopsychosocial framework. Questionnaires such as the Female Sexual Function Index may support diagnosis.
- **Examination (only with consent):** looking at the vulva; a cotton-swab test, gently touching points around the vaginal entrance to map where it hurts; and a gentle internal check of the pelvic floor (levator ani) muscles for tension. Speculum and internal examinations are done only if tolerated.
- **Pacing:** many people cannot tolerate a full examination; explaining each step reduces anxiety, and the examination can be postponed.
- **Tests:** swabs for infection when indicated, and further tests if endometriosis or another cause is suspected.

**What else it can be:** [vaginal dryness](/sexual-health/womens-health/vaginal-dryness), [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause), infections, skin conditions such as [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), endometriosis, or pain linked to a relationship in which sex is not wanted or safe.

## Conventional medical treatment

The MSD Manual recommends comprehensive care, often by a team that may include a gynaecologist, pelvic floor physiotherapist, psychologist and sex therapist.

- **Treat physical causes first:** for example dryness, infection, or menopause-related tissue changes.
- **Pelvic floor physiotherapy:** described by the MSD Manual as a mainstay of care. It may include relaxation training, myofascial release (hands-on release of tight muscle and connective tissue), biofeedback (using a sensor to see muscle activity) and self-dilation with trainers.
- **Psychological therapy:** cognitive behavioural therapy (CBT) is the most studied; mindfulness-based therapy and individual or couples sex therapy also help.
- **Pain education:** understanding how pain persists and how the nervous system can become sensitised.
- **Medicines:** depending on the cause, doctors may consider local anaesthetic creams, nerve-pain medicines, lubricants and moisturisers, or local hormone treatment for menopause-related changes. Muscle relaxants or botulinum toxin injections are sometimes used for pelvic muscle tension.

The MSD Manual notes that lubricants and moisturisers help dryness and that oil-based products should not be used with condoms. Treatment is individual and gradual, and progress is often measured in comfort and confidence, not just penetration.

## Lifestyle and prevention

- **Respect your own pace:** sex should never be painful or pressured. Agreeing to pause penetration while you get help is healthy.
- **Broaden intimacy:** non-penetrative touch keeps closeness without triggering fear.
- **Communicate with partners:** supportive, encouraging responses help most.
- **Practise relaxation and breathing:** these support physiotherapy and reduce pelvic floor tension.
- **Use lubricant** and allow plenty of time for arousal.
- **Treat infections and dryness early.**
- **Look after mental health:** anxiety and low mood affect pain.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted remedies chosen to match a person's physical and emotional symptoms. Some people with sexual pain seek homoeopathic care.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good studies of homoeopathy for GPPPD.

!> Homoeopathy has not been shown to help GPPPD and is not a substitute for assessment, pelvic floor physiotherapy or psychological therapy.

## Ayurveda: traditional understanding and evidence

T> Ayurveda takes a whole-person view of health and may address pain, anxiety and the relationship through herbal preparations, diet, oil massage, yoga and breathing practices.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat GPPPD. Yoga and breathing may support relaxation, which is part of standard care.

!> Ayurvedic care is not a substitute for medical assessment and treatment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Speak to a doctor before using any product, especially during pregnancy or breastfeeding.

## Herbal medicine: traditional use and evidence

T> Herbal remedies are used in many traditions to calm anxiety, ease muscle tension or soothe the skin.

S> There is no good clinical evidence that herbal products treat GPPPD. NCCIH notes that supplements can interact with medicines, that some products contain undeclared drugs, and that "natural" does not always mean safe.

!> Herbal products are not a substitute for recognised treatment. Do not apply herbal preparations inside the vagina, as they can irritate sensitive tissue. Tell your doctor about any supplement, especially if you take antidepressants or nerve-pain medicines.

## When to see a doctor

- **Routine visit:** pain, fear or difficulty with penetration that keeps happening, even if it has not yet lasted 6 months. Early help can stop the fear–avoidance cycle becoming established.
- **Specialist:** a sexual health or psychosexual service, pelvic health physiotherapist, gynaecologist or vulval pain clinic.
- **Prompt care:** new pain with discharge, sores, bleeding, or fever.
- **Safety:** if sex is pressured or forced, or you feel unsafe in your relationship, contact a doctor, local support service or, in an emergency, 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Why did doctors combine vaginismus and painful sex into one diagnosis?

The two overlap a great deal: pain causes tightening, and tightening causes pain. Grouping them under GPPPD describes the whole picture, so that assessment and treatment address all parts of it.

### Is GPPPD a mental health condition?

It appears in a psychiatric diagnostic manual, but that does not mean the pain is imagined. The MSD Manual describes biological, psychological, relationship and cultural factors working together, and treatment covers all of them.

### Do I need all four symptoms to have GPPPD?

No. According to the criteria described in the MSD Manual, one of the four symptom areas is enough, as long as it has lasted at least 6 months and causes significant distress.

### What is the fear–avoidance cycle?

Pain leads to fear of pain; fear makes the muscles tense and leads to avoiding sex; tension makes the next attempt more painful. Treatment works by breaking this cycle gently and gradually.

### Can my partner make it better or worse?

Partner responses matter. The MSD Manual notes that both overly protective and negative responses are linked to worse outcomes, while supportive, encouraging responses help. Couples therapy can help partners learn what is helpful.

### What happens in pelvic floor physiotherapy?

A specialist physiotherapist assesses your pelvic floor, with your consent, and teaches relaxation, breathing and awareness. They may use biofeedback, hands-on techniques and graded trainers. You decide what you are comfortable with at each step.

### How is GPPPD different from vulvodynia?

Vulvodynia is long-lasting vulval pain without a clear cause, which may happen even without touch. GPPPD is specifically about penetration. Many people have both, and treating the vulval pain is part of treating GPPPD.

### Can GPPPD happen after menopause?

Yes. Lower oestrogen can make tissues thinner and drier, which can cause pain and then fear and tension. Treating the tissue changes is usually the first step.

### Will I need surgery?

Surgery is not a standard treatment for GPPPD itself. For some specific causes, such as endometriosis or some forms of vulvodynia that do not respond to other treatment, a specialist may discuss surgical options.`,
    references: refs(
      MSD_GPPPD,
      CC_VAGINISMUS,
      CC_DYSPAREUNIA,
      NHS_VAGINISMUS,
      NHS_VULVODYNIA,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["vaginismus", "dyspareunia", "vulvodynia", "pelvic-floor-muscle-spasm", "vaginal-dryness", "trauma-and-sexual-difficulties"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "dyspareunia",
    summary: "Dyspareunia is the medical term for pain in the genitals or pelvis during or after sex. It can affect anyone. Pain at the entrance is often linked to dryness, infection or skin problems; deeper pain to conditions such as endometriosis or pelvic floor tension. Most causes can be treated.",
    seoTitle: "Dyspareunia (pain during sex): causes and treatment",
    seoDescription: "Pain during or after sex in women and men: entry and deep pain, common causes, how doctors find the cause, and treatments that help.",
    facts: `What it is: genital or pelvic pain during or after sex, in any gender
Types: superficial (entry) pain or deep pain; lifelong or acquired
Common causes: dryness, infections, skin conditions, pelvic floor tension, endometriosis
See a doctor: whenever sex is repeatedly painful, sooner with bleeding, discharge or fever`,
    body: `## Overview

**Medical name:** dyspareunia. **Common names:** pain during sex, painful intercourse, superficial vaginal pain, deep pain during intercourse, genital pain.

Cleveland Clinic defines dyspareunia as genital pain during or after sexual intercourse. In people with a vulva, the pain can be at the entrance (the vulva) or deeper inside (the vagina, uterus or pelvis). Cleveland Clinic notes that men can also have dyspareunia, feeling pain in the head or shaft of the penis, the testicles or the pelvis.

Dyspareunia is a **symptom** with many possible causes, not a single disease. This page gives an overview of pain during sex for everyone and points to the pages for specific causes:

- **[Vaginismus](/sexual-health/womens-health/vaginismus):** involuntary tightening of the vaginal muscles with penetration.
- **[Genito-pelvic pain/penetration disorder (GPPPD)](/sexual-health/womens-health/genito-pelvic-pain-penetration-disorder):** the formal diagnosis when penetration pain, fear or tightening last 6 months or more and cause distress.
- **[Vulvodynia](/sexual-health/womens-health/vulvodynia):** long-lasting vulval pain without a clear cause.
- **Men:** see [pain during sex or ejaculation in men](/sexual-health/mens-health/sexual-pain) and [painful erection](/sexual-health/mens-health/painful-erection).

i> Sex should not hurt. Pain during sex is common and is a reason to see a doctor, not something to push through.

## Symptoms

Pain can be:

- **at the entrance** when penetration begins (superficial or entry pain);
- **deep inside** with deeper penetration, sometimes only in certain positions (deep or collision pain);
- burning, stinging, sharp, aching or throbbing;
- present during sex, afterwards, or both;
- felt in the penis, testicles or pelvis in men.

Cleveland Clinic also describes **positional pain**, felt in some positions and often linked to the pelvic floor muscles, dryness or infection.

Pain can lead to anxiety before sex, reduced desire, difficulty with arousal and orgasm, and avoiding intimacy.

!> See a doctor promptly if painful sex comes with bleeding after sex or between periods, unusual discharge, sores, fever, or new pelvic pain. These can be signs of infection or other conditions that need treatment.

## Causes

Cleveland Clinic lists these groups of causes.

**Superficial (entry) pain:**

- not enough lubrication, a common cause, linked to low arousal, [vaginal dryness](/sexual-health/womens-health/vaginal-dryness), menopause, breastfeeding or medicines;
- infections, including [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis) and [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections);
- skin conditions of the vulva, such as [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus) and other [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions);
- [vulvodynia](/sexual-health/womens-health/vulvodynia) and [vaginismus](/sexual-health/womens-health/vaginismus);
- injury or trauma, including having sex too soon after childbirth or surgery, or tears.

**Deep pain:**

- [endometriosis](/sexual-health/reproductive-health/endometriosis);
- pelvic floor dysfunction (see [pelvic floor muscle spasm](/sexual-health/sexual-pain-disorders/pelvic-floor-muscle-spasm));
- bladder and bowel conditions;
- pelvic congestion syndrome (enlarged veins in the pelvis);
- other pelvic conditions, such as [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease).

**In men:** infections, skin conditions, a [tight foreskin](/sexual-health/mens-health/tight-foreskin), [Peyronie's disease](/sexual-health/mens-health/peyronies-disease), [prostatitis](/sexual-health/mens-health/prostatitis) and pelvic floor tension are among causes covered on the men's pages.

**Psychological factors:** Cleveland Clinic notes that psychological factors can contribute. Anxiety, stress, past trauma and relationship difficulties can reduce arousal and tighten muscles, making pain worse.

## Risk factors

- **Hormonal changes:** perimenopause, menopause and breastfeeding.
- **Recent childbirth or pelvic surgery.**
- **Recurrent infections** or untreated sexually transmitted infections.
- **Pelvic conditions** such as endometriosis.
- **Medicines** that reduce lubrication or arousal.
- **Anxiety, depression** or a history of sexual trauma.

## Types and classification

Doctors commonly describe dyspareunia by:

- **Location:** superficial (entry) or deep.
- **Timing:** lifelong (since sexual activity began) or acquired (starting after a period of pain-free sex).
- **Pattern:** every time (complete) or only in some situations or positions.

When penetration pain in people with a vagina has lasted at least 6 months and causes significant distress, doctors may diagnose [GPPPD](/sexual-health/womens-health/genito-pelvic-pain-penetration-disorder), as the MSD Manual explains.

**How common is it?** Cleveland Clinic reports that about 3 in 4 women experience painful sex at some point, and that up to 28 percent of people in the US will have it at least once, which may be an underestimate because many people do not seek help.

## Diagnosis

Cleveland Clinic describes:

- **History:** where and when it hurts (entry or deep, every time or sometimes), when it started, periods, childbirth, menopause, contraception, medicines, past infections, bladder and bowel symptoms, and how you feel about sex and your relationship.
- **Examination:** a pelvic examination, and sometimes a rectal examination. In men, a genital examination. You can ask for the examination to stop at any time.
- **Tests:** vaginal fluid and urine tests for infection, and STI testing.
- **Imaging:** a transvaginal ultrasound to look at the pelvic organs.
- **Laparoscopy** (keyhole surgery to look inside the pelvis), rarely, if other tests are inconclusive and endometriosis is suspected.

The MSD Manual describes a gentle cotton-swab test to map pain around the vaginal entrance and a check of the pelvic floor muscles for tension.

## Conventional medical treatment

Treatment depends on the cause. Cleveland Clinic and the MSD Manual describe:

- **Lubricants and moisturisers** for dryness. The MSD Manual notes oil-based products should not be used with condoms.
- **Local hormone treatment** (vaginal oestrogen) when low oestrogen is the cause, and other prescription options for menopause-related pain.
- **Treating infections** with appropriate medicines, and testing and treating partners where needed.
- **Treating skin conditions** of the vulva or penis.
- **Pelvic floor physiotherapy**, which Cleveland Clinic describes as often first-line for pelvic floor dysfunction.
- **Treating deeper causes,** such as endometriosis, with hormonal medicines or surgery.
- **Psychological and sex therapy,** including cognitive behavioural therapy (CBT), mindfulness and couples therapy.
- **Pain relief:** Cleveland Clinic mentions taking an over-the-counter pain reliever before sex as a self-care step; ask a pharmacist which is suitable for you.

Many people improve once the cause is found, though chronic pain conditions can take months of combined treatment.

## Lifestyle and prevention

Cleveland Clinic suggests self-care steps such as:

- avoiding perfumed products in the genital area;
- trying different positions, especially ones that give you control of depth;
- relaxing before sex, for example with a warm bath;
- using an ice pack wrapped in a cloth afterwards if you feel sore.

Also helpful:

- **allow plenty of time for arousal** and use lubricant;
- **communicate:** agree with a partner to stop or change what you are doing if it hurts;
- **wait until you have healed** after childbirth or surgery, and ask your clinician when it is safe;
- **practise safer sex** and test for STIs;
- **look after stress, sleep and mental health.**

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted remedies chosen to match a person's symptoms. Some people try homoeopathy for pelvic pain or pain with sex.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good studies showing that homoeopathy helps dyspareunia.

!> Homoeopathy has not been shown to help pain during sex and is not a substitute for finding the cause. Infections, endometriosis and skin conditions need medical diagnosis and treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda views pain and dryness in terms of dosha imbalance, especially vata, and traditional care may include oils, herbal preparations, diet, yoga and routines for calm.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat dyspareunia.

!> Ayurvedic care is not a substitute for medical assessment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Oils can weaken latex condoms, and products not designed for vaginal use can cause irritation or infection.

## Herbal medicine: traditional use and evidence

T> Herbal preparations, including plant-based creams and supplements, are used traditionally for menopause symptoms, pelvic discomfort and skin soreness.

S> There is no good clinical evidence that herbal products treat dyspareunia. NCCIH notes that supplements can interact with medicines, that labels may not match the contents, and that many products have not been tested in pregnancy or breastfeeding.

!> Herbal products are not a substitute for diagnosis and treatment. Avoid applying herbal products to the genitals, which can cause irritation or allergic reactions, and tell your doctor about any supplement you take.

## When to see a doctor

- **Routine visit:** sex that is painful more than occasionally, or pain that makes you avoid sex.
- **Specialist:** a gynaecologist, urologist, sexual health clinic, pelvic health physiotherapist or psychosexual therapist.
- **Prompt care:** pain with bleeding, unusual discharge, sores, or burning when passing urine.
- **Urgent care:** severe pelvic pain with fever, vomiting or fainting. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Is some pain during sex normal?

Sex should not be painful. Occasional mild discomfort, for example from a position or not enough lubrication, can happen, but repeated pain is a reason to see a doctor.

### Can men have dyspareunia?

Yes. Cleveland Clinic notes that men can feel pain in the penis, testicles or pelvis during or after sex. Causes include infections, skin conditions, a tight foreskin and prostate problems.

### What is the difference between entry pain and deep pain?

Entry pain is felt at the vaginal opening as penetration begins and is often linked to dryness, infection, skin conditions, vulvodynia or vaginismus. Deep pain is felt with deeper penetration and is more often linked to pelvic conditions such as endometriosis or pelvic floor tension.

### How is dyspareunia different from vaginismus?

Dyspareunia is the general term for pain during sex. Vaginismus is one specific cause, where the vaginal muscles tighten automatically with penetration.

### Can painful sex be caused by not enough foreplay?

Yes. Not enough lubrication is one of the most common causes, and arousal increases lubrication. Allowing more time and using lubricant helps many people.

### Is painful sex after childbirth normal?

It is common, especially with stitches, tears or while breastfeeding, which lowers oestrogen. It usually improves, but if pain continues, see a doctor or women's health physiotherapist. See [sex and intimacy after childbirth](/sexual-health/womens-health/postpartum-sexual-health).

### Will my doctor need to examine me?

An examination often helps find the cause, but it is done only with your consent, gently, and you can ask to stop at any time. Sometimes it is done over more than one visit.

### Can stress cause pain during sex?

Stress and anxiety can reduce arousal and tighten pelvic floor muscles, both of which can cause or worsen pain. Physical causes should still be checked.

### Can dyspareunia be treated?

Yes. Most causes can be treated once found, whether with lubricants, hormone treatment, medicines for infection, physiotherapy or therapy. Long-standing pain may need a combination of treatments over several months.`,
    references: refs(
      CC_DYSPAREUNIA,
      MSD_GPPPD,
      NHS_DRYNESS,
      CC_PFD,
      EAU_CPP,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["vaginismus", "genito-pelvic-pain-penetration-disorder", "vulvodynia", "vaginal-dryness", "sexual-pain", "endometriosis"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vulvodynia",
    summary: "Vulvodynia is long-lasting pain in the vulva (the outer genitals), lasting at least 3 months, without a clear cause such as infection or a skin disease. The vulva usually looks normal. It can be triggered by touch or occur on its own, and a combination of treatments helps many people manage it.",
    seoTitle: "Vulvodynia and vestibulodynia: symptoms and treatment",
    seoDescription: "Vulvodynia explained: burning or sore vulval pain without a clear cause, provoked and unprovoked types, diagnosis, and treatments that help.",
    facts: `Main sign: burning, stinging, throbbing or sore vulval pain for at least 3 months
Types: provoked or unprovoked; localised (such as vestibulodynia) or generalised
Diagnosis: made after infections and skin conditions are ruled out
Treatment: usually a combination, such as physiotherapy, nerve-pain medicines and therapy`,
    body: `## Overview

**Medical name:** vulvodynia. A common form is **vestibulodynia** (previously called vulvar vestibulitis), pain at the vestibule, the area around the vaginal entrance. **Common names:** vulval pain, chronic vulvar pain.

The NHS describes vulvodynia as pain in the vulva that lasts at least 3 months and has no specific cause. The vulva is the outer part of the female genitals, including the labia, clitoris and vaginal entrance. The US National Institute of Child Health and Human Development (NICHD) explains that vulvodynia is diagnosed when there is no clear cause such as an infection or cancer.

It involves the nerves and skin of the vulva, the pelvic floor muscles, and the way the nervous system processes pain. It affects women and people with a vulva.

**How it relates to other pages:**

- **[Dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)** (pain during sex) is a common effect of vulvodynia, especially vestibulodynia.
- **[Vaginismus](/sexual-health/womens-health/vaginismus)** can develop when the body learns to expect vulval pain, and the two often occur together.
- **[GPPPD](/sexual-health/womens-health/genito-pelvic-pain-penetration-disorder)** is the wider diagnosis for penetration pain; the MSD Manual lists provoked vestibulodynia and vulvodynia among the conditions it covers.
- **[Pelvic floor muscle spasm](/sexual-health/sexual-pain-disorders/pelvic-floor-muscle-spasm)** often accompanies vulvodynia.

i> Vulvodynia is a real pain condition, not imagined and not caused by anything you did. A 2023 review in the Journal of Midwifery & Women's Health reports that it affects about 7 percent of American women.

## Symptoms

The NHS describes:

- pain in the vulva that feels burning, throbbing, stabbing or sore;
- pain affecting all of the vulva or just one part;
- pain that comes and goes or is constant;
- pain triggered by touch, such as inserting a tampon, sex, tight clothing or sitting;
- pain that spreads to the inner thighs, around the anus or to the urethra (where urine comes out).

The vulva usually looks normal. The NHS notes that vulvodynia can affect sleep, concentration and sexual relationships, and many people also experience anxiety or low mood because of the pain.

## Causes

The exact cause is unknown. NICHD and the NHS describe factors that may cause or contribute:

- **nerve changes:** injury, irritation or over-sensitivity of the nerves that carry sensation from the vulva, and possibly more nerve fibres than usual in the vestibule;
- **inflammation:** higher levels of inflammatory substances in vulval tissue;
- **previous vaginal infections,** and heightened sensitivity to thrush (Candida) or other organisms;
- **hormonal factors:** falling oestrogen levels and changes in hormone receptors in vulval tissue;
- **pelvic floor muscles:** weakness or spasm of the pelvic floor;
- **genetic factors,** such as a tendency to chronic inflammation or widespread pain.

Vulvodynia is not a sexually transmitted infection, is not contagious and is not caused by poor hygiene.

## Risk factors

Because the cause is unclear, risk factors are not well defined. Associations described by NICHD and the NHS include:

- repeated vaginal infections, especially thrush;
- hormonal change, including menopause;
- pelvic floor muscle problems;
- other chronic pain conditions, possibly through shared genetic tendencies.

## Types and classification

NICHD describes vulvodynia by where the pain is and what triggers it:

- **Generalised:** pain across the whole vulval area.
- **Localised:** pain confined to one area, such as the vestibule (vestibulodynia).
- **Provoked:** pain triggered by contact, such as sex, tampon use, a gynaecological examination or tight clothing.
- **Spontaneous (unprovoked):** pain without a known trigger.

**Provoked vestibulodynia** is pain at the vaginal entrance triggered by touch; NICHD notes it was formerly called vulvar vestibulitis. It is an important cause of pain with penetrative sex. Vulvodynia is by definition long-lasting (chronic), at least 3 months.

## Diagnosis

The NHS explains that a GP or specialist will:

- ask about your symptoms, past skin conditions or infections, and whether sex is painful;
- look at the vulva and vagina, and gently touch different areas with a cotton bud to find where it hurts (the cotton-swab test);
- take a swab to rule out infection.

NICHD notes that vulvodynia is usually diagnosed after other causes of vulval pain, such as infections and skin diseases, have been ruled out. If no cause is found, you may be referred to a specialist, such as a gynaecologist, vulval clinic or pain service.

**What else it can be:** [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [genital herpes](/sexual-health/sti-genital-infections/genital-herpes) and other infections, [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus) and other [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions), [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause), [vaginismus](/sexual-health/womens-health/vaginismus) and nerve pain such as pudendal neuralgia.

## Conventional medical treatment

The NHS explains that treatment aims to manage pain, often through a team that may include a gynaecologist, physiotherapist, psychologist and pain specialist, and that no single treatment works for everyone. Options described by the NHS and NICHD include:

- **Local anaesthetic (numbing) creams or ointments** applied to the vulva.
- **Nerve-pain medicines,** such as some antidepressants or anticonvulsants used in low amounts for pain rather than mood or seizures.
- **Pelvic floor physiotherapy,** including relaxation, manual therapy and biofeedback.
- **Vaginal trainers** to reduce fear and tension with penetration.
- **Psychological therapies** such as cognitive behavioural therapy (CBT) or psychosexual therapy, to help manage pain and its effect on mood and relationships.
- **Injections** of steroids or local anaesthetic in some cases.
- **Surgery (vestibulectomy)** to remove the painful tissue in localised provoked vestibulodynia, usually only when other treatments have not helped.

**What the research says:** a 2023 review in the *Journal of Midwifery & Women's Health* found that only a few treatments, including multimodal physical therapy, acupuncture and some topical and combined treatments, are supported by at least one randomised trial. The authors recommend trying the least invasive of these first, but caution that the overall evidence is weak because there are few large, rigorous trials.

Many people find their pain improves with a combination of treatments, though it can take time to find what works.

## Lifestyle and prevention

There is no known way to prevent vulvodynia, but the NHS suggests ways to reduce irritation and flare-ups:

- **wear loose cotton underwear** and avoid tight clothes;
- **use pads rather than tampons** if tampons hurt;
- **avoid perfumed products, douching and hot baths;**
- **use an emollient** (a plain moisturiser) on the vulva, asking a pharmacist or GP which one;
- **try different positions and use lubricant** during sex;
- **avoid sitting in one position for long periods,** or use a soft cushion;
- **manage stress** with activities such as yoga or mindfulness.

NICHD notes that some doctors suggest dietary changes such as a low-oxalate diet; discuss this with your doctor before changing your diet, as evidence is limited. Talking openly with a partner and exploring non-painful intimacy can protect your relationship while you get treatment.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted remedies chosen to match a person's symptoms. NICHD lists homoeopathy among complementary approaches that some people with vulvodynia use, alongside relaxation, massage and acupuncture.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good-quality trials of homoeopathy for vulvodynia.

!> Being used by some people is not the same as being proven to work. Homoeopathy is not a substitute for assessment to rule out infections and skin conditions, or for recognised pain treatments.

## Ayurveda: traditional understanding and evidence

T> Ayurveda may interpret burning pain as an imbalance of pitta (the dosha linked to heat) and use cooling herbs, oils, diet and stress-reducing practices.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat vulvodynia. Yoga and relaxation, which the NHS suggests for stress, may help some people cope with pain.

!> Ayurvedic care is not a substitute for medical assessment and treatment. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Avoid applying herbal oils or pastes to the vulva without medical advice, as the skin may already be very sensitive.

## Herbal medicine: traditional use and evidence

T> Soothing plant-based creams, washes and sitz baths are used traditionally for vulval soreness.

S> There is no good clinical evidence that herbal products treat vulvodynia. NCCIH notes that "natural" does not always mean safe, that supplements can interact with medicines, and that product contents may not match their labels.

!> Herbal products are not a substitute for recognised treatment. Plant extracts and fragrances can irritate or cause allergic reactions on vulval skin, and supplements can interact with nerve-pain medicines and antidepressants. Check with your doctor or pharmacist first.

## When to see a doctor

- **Routine visit:** vulval pain, burning or soreness that keeps coming back or has lasted more than a few weeks, or pain that makes sex, tampons, sitting or exercise difficult.
- **Specialist:** a vulval clinic, gynaecologist, pelvic health physiotherapist, pain service or psychosexual therapist if pain persists.
- **Prompt care:** vulval pain with sores, blisters, discharge, a rash, skin changes, bleeding or fever, which may be an infection or skin condition.
- **Support:** if pain is affecting your mood or sleep, ask for help with that too.

## Frequently asked questions

### Is vulvodynia an infection?

No. Vulvodynia is diagnosed when infections and skin conditions have been ruled out. It is not contagious and cannot be passed to a partner.

### Why does my vulva look normal if it hurts so much?

The NHS notes that the vulva usually looks normal in vulvodynia. The pain comes from the nerves and the way the nervous system processes pain signals, not from visible damage.

### What is vestibulodynia?

It is vulvodynia localised to the vestibule, the area around the vaginal entrance. Provoked vestibulodynia, triggered by touch or penetration, is a common form.

### Will thrush treatment help?

Only if thrush is actually present. Vulvodynia is diagnosed after infection has been ruled out, so if you keep getting symptoms that feel like thrush, ask for a swab to check before using more treatment.

### Can I still have sex?

Many people find ways to enjoy intimacy, for example with non-penetrative touch, plenty of lubricant, different positions, and pain treatment. Never push through pain; that can strengthen the pain–fear cycle.

### Do antidepressants mean my doctor thinks the pain is psychological?

No. Some antidepressants and anticonvulsants, used in low amounts, calm nerve pain. They are prescribed for the pain, not because the pain is imagined.

### Is surgery an option?

For localised provoked vestibulodynia, the NHS notes that surgery to remove the painful area may be offered, usually only if other treatments have not worked.

### Does vulvodynia go away?

It varies. Some people improve a great deal with treatment, while others manage it as a long-term condition with flare-ups. The NHS notes that no single treatment works for everyone, so combining approaches is common.

### Can vulvodynia affect my mental health?

Living with chronic pain can affect mood, sleep, confidence and relationships. Psychological support, including CBT, is part of standard care and helps with both coping and pain.`,
    references: refs(
      NHS_VULVODYNIA,
      "About vulvodynia – Eunice Kennedy Shriver National Institute of Child Health and Human Development (NIH), 2017. https://www.nichd.nih.gov/health/topics/vulvodynia/conditioninfo",
      "What causes vulvodynia? – Eunice Kennedy Shriver National Institute of Child Health and Human Development (NIH), 2017. https://www.nichd.nih.gov/health/topics/vulvodynia/conditioninfo/causes",
      "What are the treatments for vulvodynia? – Eunice Kennedy Shriver National Institute of Child Health and Human Development (NIH), 2017. https://www.nichd.nih.gov/health/topics/vulvodynia/conditioninfo/treatments",
      "Evaluation and treatment of vulvodynia: state of the science – Schlaeger JM et al. Journal of Midwifery & Women's Health, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC10107324/",
      MSD_GPPPD,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["dyspareunia", "vaginismus", "genito-pelvic-pain-penetration-disorder", "pelvic-floor-muscle-spasm", "vulvar-skin-conditions", "vulvovaginal-candidiasis"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "pelvic-floor-muscle-spasm",
    summary: "Pelvic floor muscle spasm (hypertonic or overactive pelvic floor) is when the muscles at the base of the pelvis stay tight and cannot relax properly. It can affect anyone and may cause pelvic pain, painful sex, bladder and bowel problems, and erection or ejaculation pain. Specialist physiotherapy is the main treatment.",
    seoTitle: "Pelvic floor muscle spasm (hypertonic pelvic floor)",
    seoDescription: "Tight, overactive pelvic floor muscles in women and men: symptoms, causes, how it is assessed, and physiotherapy, biofeedback and other treatment.",
    facts: `What it is: pelvic floor muscles that stay tight or in spasm and cannot fully relax
Affects: people of any gender
Common signs: pelvic pain, painful sex, bladder or bowel difficulty, pain with erection or ejaculation
Main treatment: pelvic floor physiotherapy focused on relaxation, with biofeedback`,
    body: `## Overview

**Medical name:** hypertonic pelvic floor, also called non-relaxing or overactive pelvic floor, a type of pelvic floor dysfunction. The European Association of Urology (EAU) describes a related condition, primary pelvic floor muscle pain syndrome. **Common names:** pelvic floor spasm, tight pelvic floor.

The pelvic floor is a hammock of muscles at the base of the pelvis. It supports the bladder, bowel and, depending on anatomy, the uterus and vagina or the prostate. These muscles need to tighten and relax at the right times for passing urine and stools, for sex and for orgasm.

Cleveland Clinic describes a hypertonic pelvic floor as one in which the pelvic floor muscles are in spasm or constantly contracted, so they cannot relax or coordinate properly. The tightness may be temporary or constant.

It affects people of any gender. Cleveland Clinic lists erectile dysfunction and pain with erection or ejaculation among its symptoms, as well as pain during sex in women.

**How it relates to other pages:** pelvic floor spasm is a common contributor to [vaginismus](/sexual-health/womens-health/vaginismus) (tightening specifically with penetration), [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia), [vulvodynia](/sexual-health/womens-health/vulvodynia), [painful orgasm](/sexual-health/sexual-pain-disorders/painful-orgasm), [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain) and, in men, chronic [prostatitis](/sexual-health/mens-health/prostatitis) or pelvic pain syndrome.

i> A pelvic floor can be too tight as well as too weak. Cleveland Clinic notes that hypertonic pelvic floor is often undiagnosed and that data suggest it may occur in as many as 1 in 10 people.

## Symptoms

Cleveland Clinic lists:

- **pain:** in the pelvis, lower back or hips, the genitals or the back passage;
- **bladder:** pain, needing to pass urine often, burning, or difficulty starting or keeping a steady flow;
- **bowel:** constipation, straining, difficulty emptying, or pain with passing wind;
- **sexual:** pain during sex, difficulty reaching orgasm, erectile dysfunction, or pain with erection or ejaculation.

Symptoms usually develop slowly and may worsen over time. They often overlap with bladder or bowel conditions, which can delay diagnosis.

!> Get prompt medical advice if pelvic symptoms come with blood in urine or stools, fever, unexplained weight loss, or new numbness in the genitals or buttocks. Sudden numbness with loss of bladder or bowel control is an emergency: call 112 in India, 000 in Australia, or your local emergency number.

## Causes

Cleveland Clinic and the EAU describe causes and contributors including:

- **habits:** regularly holding in urine or stools, or straining;
- **injury or trauma:** pelvic surgery (such as hysterectomy or prostate removal), pregnancy and childbirth, or accidents;
- **posture and sitting:** prolonged sitting, or unusual posture or walking;
- **other pain conditions:** irritable bowel syndrome, endometriosis, vulvodynia or prostate pain, which can lead the muscles to "guard" (tighten protectively);
- **emotional factors:** stress, anxiety and depression, and past abuse;
- **trigger points:** the EAU notes that pelvic floor muscle pain may be linked to overactivity of, or trigger points (tender knots) within, the pelvic floor muscles.

Often a cycle develops: pain causes tightening, and tightening causes more pain.

## Risk factors

- **Chronic pelvic, bladder or bowel conditions.**
- **Pelvic surgery,** childbirth or injury.
- **Long periods of sitting.**
- **Chronic constipation or straining.**
- **Stress, anxiety** or a history of sexual or physical trauma.

## Types and classification

Cleveland Clinic describes **pelvic floor dysfunction** as a common condition in which the pelvic floor muscles cannot relax and coordinate properly. A hypertonic pelvic floor, where the muscles are in spasm or constantly contracted, is one form of it and the focus of this page. Pelvic floor muscles can also be weak, which needs a different approach, so assessment matters before choosing exercises.

Cleveland Clinic notes that the contraction may be **temporary or constant**.

The EAU classifies chronic pelvic pain conditions by the main area affected, including **primary pelvic floor muscle pain syndrome**, primary vulvar pain syndrome and primary prostate pain syndrome, recognising that these often overlap.

## Diagnosis

Cleveland Clinic describes:

- **History:** symptoms, bladder and bowel habits, sexual function, past surgery or childbirth, and stress.
- **Physical examination:** a check of how well you can tighten and relax the pelvic floor, looking for spasm, tender knots or weakness. This may include a gentle internal vaginal or rectal examination, only with your consent.
- **Tests, if needed:** anorectal manometry (pressure measurement in the back passage), electromyography (muscle activity), defecography (an imaging test of bowel emptying) and urodynamic tests (bladder function).

The MSD Manual describes gentle internal palpation of the levator ani muscles (part of the pelvic floor) to check for hypertonicity in people with painful penetration.

**What else it can be:** urinary infection, [prostatitis](/sexual-health/mens-health/prostatitis), [endometriosis](/sexual-health/reproductive-health/endometriosis), bladder pain syndrome, bowel conditions, and nerve pain such as pudendal neuralgia, which the NHS describes as causing pain or numbness in the genitals, perineum or anus, often worse when sitting.

## Conventional medical treatment

Cleveland Clinic describes pelvic floor physiotherapy as the main treatment:

- **Pelvic floor physiotherapy** with a physiotherapist trained in pelvic health, focusing on learning to relax and coordinate the muscles, not just strengthen them.
- **Biofeedback:** sensors show muscle activity on a screen so you can learn to relax the muscles. Cleveland Clinic describes it as the most common treatment for pelvic floor dysfunction, usually with physiotherapy.
- **Relaxation techniques:** diaphragmatic (belly) breathing, stretching, massage and gentle movement.
- **Manual therapy:** hands-on release of tight muscles and trigger points.
- **Treating contributing problems:** for example, stool softeners for constipation, or treatment of bladder, bowel or gynaecological conditions.
- **Medicines** to ease particular symptoms, in some cases.
- **Acupuncture or nerve stimulation,** which Cleveland Clinic lists among other options.
- **Trigger point injections** with local anaesthetic, corticosteroids or botulinum toxin, if other treatments do not help.
- **Psychological support** and sex therapy, especially where pain affects sex, mood or relationships.

Cleveland Clinic notes that the condition is treatable and that most people get partial or complete relief, though it may take time.

## Lifestyle and prevention

- **Do not hold on for too long** when you need to pass urine or open your bowels, and avoid straining.
- **Prevent constipation** with fibre, fluids and activity.
- **Break up long sitting** with standing and walking.
- **Practise belly breathing:** slow breaths that let the pelvic floor drop and relax.
- **Get assessed before doing strengthening exercises:** if your pelvic floor is already tight, strengthening alone may not help.
- **Manage stress:** yoga, mindfulness and relaxation can reduce muscle tension.
- **Communicate with partners:** go slowly, use lubricant and stop if sex hurts.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted remedies chosen to match a person's symptoms, and some people use it for muscle tension or pelvic pain.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition in 2015. There are no good studies of homoeopathy for pelvic floor spasm.

!> Homoeopathy has not been shown to help pelvic floor muscle spasm and is not a substitute for assessment and pelvic floor physiotherapy.

## Ayurveda: traditional understanding and evidence

T> Ayurveda may link muscle tension and pain with vata imbalance and recommends warm oil massage, diet, yoga and breathing practices to promote calm.

S> NCCIH notes that few well-designed clinical trials of Ayurveda exist and that there is little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat pelvic floor spasm. Breathing and gentle movement, which are part of yoga, are also part of standard physiotherapy for relaxation.

!> Ayurvedic care is not a substitute for medical assessment and physiotherapy. NCCIH warns that some Ayurvedic products contain lead, mercury or arsenic. Speak to a doctor before taking any preparation, especially if you take other medicines.

## Herbal medicine: traditional use and evidence

T> Herbs with a reputation for relaxing muscles or easing anxiety have long been used in many traditions.

S> There is no good clinical evidence that herbal products treat pelvic floor spasm. NCCIH notes that "natural" does not always mean safe, giving the example of kava, which can cause liver disease, and that supplements can interact with medicines.

!> Herbal products are not a substitute for recognised treatment. Check with a doctor or pharmacist first, especially if you take muscle relaxants, nerve-pain medicines, antidepressants or blood thinners, or are pregnant or breastfeeding.

## When to see a doctor

- **Routine visit:** ongoing pelvic, genital or rectal pain; pain with sex, erection or ejaculation; or bladder or bowel symptoms that do not settle.
- **Specialist:** a pelvic health physiotherapist, gynaecologist, urologist, colorectal specialist or pain clinic.
- **Prompt care:** blood in urine or stools, fever, or unexplained weight loss.
- **Emergency:** sudden numbness of the genitals or buttocks with loss of bladder or bowel control, or severe pelvic pain with fever or fainting. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Can men have pelvic floor spasm?

Yes. Men have pelvic floor muscles too. Cleveland Clinic lists erectile dysfunction and pain with erection or ejaculation among the symptoms, and prostate surgery among possible causes. It often overlaps with chronic prostatitis or pelvic pain syndrome.

### Should I do Kegel exercises?

Not before assessment. Kegels strengthen the pelvic floor, but if the muscles are already too tight, the first step is usually learning to relax them. A pelvic health physiotherapist can tell you which exercises suit you.

### Can stress make my pelvic floor tight?

Yes. Cleveland Clinic lists stress, anxiety and depression among contributing factors. Many people unconsciously clench these muscles when stressed, much like tensing the shoulders.

### How is this different from vaginismus?

Vaginismus is tightening specifically when something is inserted into the vagina. Pelvic floor spasm is broader: the muscles may stay tight much of the time and cause bladder, bowel and pelvic pain as well as sexual pain.

### Does an internal examination hurt?

It should be gentle and is done only with your consent. You can ask the clinician to stop at any time, and the examination can be adapted or postponed.

### What is biofeedback?

Biofeedback uses sensors to show your pelvic floor muscle activity on a screen, so you can see when you are tightening and practise relaxing. Cleveland Clinic describes it as a common treatment alongside physiotherapy.

### How long does treatment take?

It varies. Cleveland Clinic notes that the condition is treatable and most people get partial or complete relief, but it may take time and regular practice.

### Can a tight pelvic floor cause constipation?

Yes. If the muscles cannot relax during a bowel movement, stools are harder to pass. Cleveland Clinic notes that experts estimate up to half of people with long-term constipation also have pelvic floor dysfunction.

### Can sitting too much cause pelvic floor problems?

Cleveland Clinic lists prolonged sitting among contributing factors. Breaking up sitting time, adjusting your posture and staying active can help.`,
    references: refs(
      CC_HYPERTONIC,
      CC_PFD,
      EAU_CPP,
      NHS_PUDENDAL,
      MSD_GPPPD,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["chronic-pelvic-pain", "vaginismus", "dyspareunia", "painful-orgasm", "prostatitis", "vulvodynia"],
  },
];
