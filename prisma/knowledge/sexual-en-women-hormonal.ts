import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: women's hormonal health and life stages (premenstrual changes, menopause, low oestrogen, premature ovarian
// insufficiency, after childbirth, genitourinary syndrome of menopause) plus two all-gender pages (hormonal imbalance,
// thyroid conditions).

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_SUPPLEMENTS = "Using dietary supplements wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely";
const NCCIH_MENO = "Menopausal symptoms: in depth – National Center for Complementary and Integrative Health (NIH), 2017. https://www.nccih.nih.gov/health/menopausal-symptoms-in-depth";
const NCCIH_BLACK_COHOSH = "Black cohosh: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2024. https://www.nccih.nih.gov/health/black-cohosh";
const NCCIH_SOY = "Soy – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/soy";
const NCCIH_CHASTEBERRY = "Chasteberry: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/chasteberry";
const NCCIH_SJW = "St. John's wort: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/st-johns-wort";
const NCCIH_ASHWAGANDHA = "Ashwagandha: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2023. https://www.nccih.nih.gov/health/ashwagandha";
const NHS_MENO_TREATMENT = "Treatment for menopause and perimenopause – NHS (UK), 2026. https://www.nhs.uk/conditions/menopause/treatment/";
const NHS_MENO_SYMPTOMS = "Symptoms of menopause and perimenopause – NHS (UK), 2026. https://www.nhs.uk/conditions/menopause/symptoms/";
const NHS_HRT_RISKS = "Benefits and risks of hormone replacement therapy (HRT) – NHS (UK), 2023. https://www.nhs.uk/medicines/hormone-replacement-therapy-hrt/benefits-and-risks-of-hormone-replacement-therapy-hrt/";
const AMS_MHT = "What is menopausal hormone therapy (MHT) and is it safe? – Australasian Menopause Society, 2019. https://www.menopause.org.au/images/factsheets/What_is_MHT_and_is_it_safe_V7.pdf";
const HD_MENO = "Menopause: symptoms and treatments – healthdirect Australia, 2025. https://www.healthdirect.gov.au/menopause";
const HD_EARLY_MENO = "Premature and early menopause – healthdirect Australia, 2025. https://www.healthdirect.gov.au/early-menopause";
const HD_OESTROGEN = "Oestrogen – healthdirect Australia, 2024. https://www.healthdirect.gov.au/oestrogen";
const HD_TESTOSTERONE = "Testosterone – healthdirect Australia, 2024. https://www.healthdirect.gov.au/testosterone";
const WHO_MENO = "Menopause (fact sheet) – World Health Organization, 2024. https://www.who.int/news-room/fact-sheets/detail/menopause";
const TESTOSTERONE_CONSENSUS = "Global consensus position statement on the use of testosterone therapy for women – Journal of Clinical Endocrinology and Metabolism, 2019. https://pmc.ncbi.nlm.nih.gov/articles/PMC6821450/";
const NHS_VAG_DRYNESS = "Vaginal dryness – NHS (UK), 2025. https://www.nhs.uk/conditions/vaginal-dryness/";
const MLP_VAG_DRYNESS = "Vaginal dryness (atrophic vaginitis) – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2025. https://medlineplus.gov/ency/article/000892.htm";
const COCHRANE_VAG_OESTROGEN = "Local oestrogen for vaginal atrophy in postmenopausal women – Cochrane Database of Systematic Reviews, 2016. https://pmc.ncbi.nlm.nih.gov/articles/PMC7076628/";
const NHS_EARLY_MENO = "Early or premature menopause – NHS (UK), 2025. https://www.nhs.uk/conditions/early-menopause/";
const NHS_MISSED_PERIODS = "Missed or late periods – NHS (UK), 2026. https://www.nhs.uk/conditions/stopped-or-missed-periods/";
const ESHRE_POI = "Evidence-based guideline: premature ovarian insufficiency (ESHRE, ASRM, CRE-WHiRL and IMS) – Human Reproduction Open, 2024. https://pmc.ncbi.nlm.nih.gov/articles/PMC11631070/";
const NHS_PMS = "PMS (premenstrual syndrome) – NHS (UK), 2024. https://www.nhs.uk/conditions/pre-menstrual-syndrome/";
const HD_PMS = "Premenstrual syndrome (PMS) – healthdirect Australia, 2025. https://www.healthdirect.gov.au/premenstrual-syndrome-pms";
const NHS_LIBIDO = "Low sex drive (loss of libido) – NHS (UK), 2026. https://www.nhs.uk/conditions/loss-of-libido/";
const NHS_SEX_AFTER_BIRTH = "Sex and contraception after birth – NHS (UK), 2024. https://www.nhs.uk/conditions/baby/support-and-services/sex-and-contraception-after-birth/";
const PBB_SEX_AFTER_BIRTH = "Sex and intimacy after having a baby – Pregnancy, Birth and Baby (healthdirect Australia), 2025. https://www.pregnancybirthbaby.org.au/womens-health/wellbeing-and-lifestyle/sex-and-intimacy-after-having-a-baby";
const NHS_POSTNATAL_CHECK = "Your 6-week postnatal check – NHS (UK), 2026. https://www.nhs.uk/conditions/baby/support-and-services/your-6-week-postnatal-check/";
const NHS_PND = "Postnatal depression – NHS (UK), 2026. https://www.nhs.uk/conditions/post-natal-depression/";
const MLP_HORMONES = "Hormones – MedlinePlus (US National Library of Medicine), 2025. https://medlineplus.gov/hormones.html";
const MLP_PROLACTINOMA = "Prolactinoma – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2025. https://medlineplus.gov/ency/article/000336.htm";
const NHS_HYPO = "Underactive thyroid (hypothyroidism) – NHS (UK), 2025. https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/";
const NHS_HYPER = "Overactive thyroid (hyperthyroidism) – NHS (UK), 2023. https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/";
const HD_HYPO = "Hypothyroidism (underactive thyroid) – healthdirect Australia, 2024. https://www.healthdirect.gov.au/hypothyroidism";
const HD_HYPER = "Hyperthyroidism (thyrotoxicosis) – healthdirect Australia, 2024. https://www.healthdirect.gov.au/hyperthyroidism";
const BATES_THYROID = "Effect of thyroid hormone derangements on sexual function in men and women (Bates, Kohn, Pastuszak) – Sexual Medicine Reviews, 2020. https://pmc.ncbi.nlm.nih.gov/articles/PMC6525090/";
const FDA_SEXUAL_ENHANCEMENT = "Sexual enhancement and energy product notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud/tainted-sexual-enhancement-products";
const refs = (...lines: string[]) => lines.join("\n");

export const SH_WOMEN_HORMONAL: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "premenstrual-changes-and-sexual-health",
    summary: "In the days before a period, many people notice bloating, breast tenderness, tiredness or mood changes, and these can make sex feel less appealing or less comfortable for a while. Tracking symptoms, self-care and, if needed, medical treatment can help.",
    seoTitle: "Premenstrual changes and sexual discomfort",
    seoDescription: "How premenstrual symptoms such as bloating, breast tenderness and low mood can affect sex and intimacy, what helps, and when to see a doctor.",
    facts: `Common signs: bloating, breast tenderness, tiredness, irritability or low mood in the days before a period
Pattern: symptoms ease soon after the period starts
Try first: a symptom diary for at least two cycles, exercise, sleep and stress care
See a doctor: if symptoms disrupt daily life, work or relationships
Urgent: thoughts of self-harm or suicide need help now`,
    body: `## Overview

**Medical name:** premenstrual syndrome (PMS); a severe form is called premenstrual dysphoric disorder (PMDD). **Common names:** premenstrual changes, premenstrual sexual discomfort, "pre-period" symptoms.

Premenstrual syndrome is a group of physical and emotional symptoms that appear in the second half of the menstrual cycle, in the days or weeks before a period, and ease shortly after the period starts. It involves the reproductive and hormonal (endocrine) systems. The NHS notes that PMS can affect anyone who has periods.

This page looks at how those changes can affect sex, desire and closeness. PMS does not cause a sexual problem in everyone, but tender breasts, a bloated tummy, tiredness and irritability can understandably make sex feel less inviting or less comfortable for a few days each month. Knowing that the pattern is linked to the cycle can itself be reassuring for you and a partner.

i> If sex is painful at any time of the month, or if desire is low most of the time rather than just before a period, something other than PMS may be involved. See [pain during sex](/sexual-health/sexual-pain-disorders/dyspareunia) and [low libido](/sexual-health/sexual-desire-libido/low-libido).

## Symptoms

The NHS and healthdirect Australia list these common premenstrual symptoms:

- **physical:** bloating, cramping, breast tenderness, headaches, tiredness, spotty skin, greasy hair, changes in appetite or food cravings;
- **emotional:** mood swings, irritability, anxiety, feeling low or tearful, difficulty sleeping.

How these can affect sexual wellbeing:

- breast tenderness can make touch uncomfortable;
- bloating and cramps can make some positions or penetration less comfortable;
- tiredness, irritability and low mood can reduce interest in sex or make closeness harder;
- feeling self-conscious about bloating or skin changes can affect confidence.

Symptoms vary a lot between people and from cycle to cycle. Some people notice almost nothing; for others the symptoms interfere with work, social life or relationships. When emotional symptoms are severe, it may be premenstrual dysphoric disorder (PMDD), which healthdirect describes as a severe form of PMS with stronger emotional symptoms such as anger and anxiety.

!> If you have thoughts of harming yourself or ending your life, at any point in your cycle, get help straight away. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Causes

The exact cause of PMS is not fully understood. The NHS explains that it may be linked to the changes in hormone levels that happen during the menstrual cycle, and that some people seem more sensitive to these changes than others.

Things that can make premenstrual symptoms, and their effect on sex, feel worse include:

- **stress** and poor sleep;
- **relationship tension**, which tends to show more when mood is already low;
- **other conditions** that flare before a period, such as [endometriosis](/sexual-health/reproductive-health/endometriosis), migraine or depression;
- **smoking and heavy drinking**, which the NHS suggests avoiding.

## Risk factors

- **Having periods:** PMS can begin any time after periods start and continues until the menopause.
- **Sensitivity to hormone changes:** the NHS notes that some people are more affected by cycle-related hormone changes than others.
- **Stress and lifestyle:** stress, little physical activity, poor sleep, smoking and heavy drinking can make symptoms harder to manage.
- **Other conditions:** existing low mood or anxiety, or conditions that flare before a period, can add to premenstrual symptoms.

## Types and classification

- **Premenstrual symptoms:** mild changes that do not disrupt daily life. Healthdirect notes that most people who menstruate have some form of PMS.
- **Premenstrual syndrome (PMS):** symptoms that regularly come before a period and affect daily life to some degree.
- **Premenstrual dysphoric disorder (PMDD):** a severe form with marked emotional symptoms. Healthdirect, citing Queensland Health, gives a figure of about 3 to 8% of females.
- **Premenstrual worsening of another condition:** some long-term conditions get worse before a period; this is different from PMS itself.

## Diagnosis

There is no blood test for PMS. A doctor will usually:

- ask you to keep a **symptom diary** for at least two cycles, as the NHS suggests, noting when symptoms start and stop compared with your period;
- ask about mood, sleep, relationships, sex and how much the symptoms affect your life;
- ask about contraception, other medicines and other health conditions;
- examine you or arrange tests only if another cause is suspected.

**What else it can be:** depression or anxiety that is present all month, thyroid problems, [endometriosis](/sexual-health/reproductive-health/endometriosis) (which can cause pain during sex), perimenopause, or side effects of hormonal contraception or other medicines.

## Conventional medical treatment

Treatment depends on how much the symptoms affect you. The NHS and healthdirect describe:

- **Self-care first:** regular exercise, a balanced diet, good sleep and stress reduction such as yoga or meditation.
- **Pain relief:** simple over-the-counter painkillers for cramps and headaches, used as the packet or a pharmacist advises.
- **Hormonal treatment:** a doctor may suggest the combined contraceptive pill to steady hormone changes; healthdirect also mentions oestrogen patches or gel in some cases.
- **Antidepressants:** some antidepressants (SSRIs and SNRIs) are used for severe premenstrual mood symptoms or PMDD.
- **Cognitive behavioural therapy (CBT):** a talking therapy that helps with coping skills and mood.
- **Referral:** persistent or severe symptoms may lead to referral to a gynaecologist, psychiatrist or counsellor. Healthdirect notes surgery is considered only for severe symptoms that do not respond to other treatment.

Some of these medicines can themselves affect desire, so it is worth telling your doctor if sex or desire changes after starting treatment. See [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction).

## Lifestyle and prevention

- **Track your cycle.** Knowing when symptoms are likely helps you plan rest and talk with a partner in advance.
- **Stay active.** Regular exercise is one of the self-help measures the NHS recommends.
- **Eat regularly.** The NHS suggests a balanced diet and possibly smaller, more frequent meals.
- **Sleep and stress:** aim for regular sleep; yoga, meditation or mindfulness can help.
- **Limit alcohol and avoid smoking.**
- **Adapt intimacy.** On days when penetration or breast touch is uncomfortable, other kinds of closeness, gentler touch, a warm bath or simply talking can keep connection going without pressure.
- **Talk openly.** Explaining the monthly pattern to a partner can reduce misunderstandings and feelings of rejection. See [relationships and sexual wellbeing](/sexual-health/intimacy-wellness/relationship-wellbeing).

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's overall pattern of symptoms. Homoeopaths offer individualised remedies for premenstrual symptoms, including mood and breast tenderness.

S> The US National Center for Complementary and Integrative Health (NCCIH) reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. There is no good evidence that it helps premenstrual symptoms or their effect on sex.

!> Homoeopathy is not a proven treatment for PMS or PMDD and should not take the place of medical assessment, especially when mood symptoms are severe. NCCIH notes that some products labelled homoeopathic contain active ingredients that can cause side effects or interact with medicines.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional medicine system of India, views the menstrual cycle as part of the body's overall balance and traditionally recommends diet, daily routine, yoga and herbal preparations to ease premenstrual discomfort.

S> NCCIH notes that there are few well-designed clinical trials of Ayurvedic approaches and little scientific evidence for most uses. There is no reliable evidence that any Ayurvedic preparation treats PMS. The yoga, regular routine and stress reduction that Ayurveda encourages overlap with self-care measures that health services recommend.

!> Ayurvedic care is not a substitute for medical assessment of severe or changing symptoms. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts. Tell your doctor about any product you use, especially if you take other medicines, are pregnant, trying to conceive or breastfeeding.

## Herbal medicine: traditional use and evidence

T> Chasteberry (Vitex agnus-castus) has a long history of traditional use for menstrual complaints in Europe. Evening primrose oil and ginkgo are also used by some people for premenstrual symptoms.

S> NCCIH reports that some research suggests chasteberry may reduce PMS symptoms such as breast pain or tenderness, but the studies are of low to moderate quality and better evidence is needed. Healthdirect notes that there is little scientific evidence to support most supplements for PMS, and the NHS says evidence is limited for supplements such as vitamin B6, calcium, vitamin D and magnesium.

!> Herbal products are not a substitute for medical care when symptoms are severe. NCCIH advises that chasteberry may not be safe for people with hormone-sensitive conditions (such as breast, uterine or ovarian cancer) or during pregnancy and breastfeeding. St John's wort, sometimes taken for low mood, can weaken many medicines, including contraceptive pills and some antidepressants. Check with a doctor or pharmacist before taking any supplement.

## When to see a doctor

**Routine visit:**

- premenstrual symptoms affect your daily life, work, relationships or sex life;
- self-care has not helped after a few cycles;
- you are unsure whether symptoms are linked to your cycle (bring your diary);
- sex is painful, or desire has changed in a way that worries you.

**Specialist:** a GP may refer you to a gynaecologist, psychiatrist or counsellor if symptoms are severe or persistent.

**Urgent:** severe low mood, or thoughts of self-harm or suicide. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Frequently asked questions

### Is it normal to want sex less before a period?

Yes, many people notice changes in desire across the cycle. Tiredness, bloating, breast tenderness and low mood before a period can all make sex less appealing for a few days. If low desire lasts all month or upsets you, it is worth talking to a doctor.

### Why is sex uncomfortable just before my period?

Bloating, cramps and breast tenderness can make some positions or touch uncomfortable. Trying gentler touch, different positions or other forms of closeness can help. Pain during sex at other times of the month needs a medical check.

### What is the difference between PMS and PMDD?

PMDD is a severe form of PMS in which emotional symptoms such as anger, anxiety and low mood are much stronger. It can seriously affect work and relationships. It is treatable, so please talk to a doctor if this sounds like you.

### How do I know my symptoms are premenstrual?

Keeping a symptom diary for at least two cycles is the usual way. If symptoms cluster in the days before a period and ease once it starts, they are likely premenstrual. Symptoms that last all month suggest another cause.

### Can the contraceptive pill help?

A doctor may suggest the combined contraceptive pill to steady hormone changes and reduce symptoms. Hormonal contraception can affect desire in some people, so let your doctor know if you notice changes. The right choice depends on your health and preferences.

### Do antidepressants for PMS affect sex?

Some antidepressants can lower desire or delay orgasm. This does not happen to everyone, and there are often options if it does. Never change or stop a prescribed medicine without speaking to your doctor first.

### Does exercise really help?

Yes, regular exercise is one of the main self-help measures recommended by the NHS and healthdirect. It can improve mood, sleep and energy. It is safe for most people and has wider health benefits.

### Is chasteberry worth trying?

Some studies suggest it may ease breast tenderness and other symptoms, but the evidence is of low to moderate quality. It may not be safe in pregnancy, while breastfeeding or with hormone-sensitive conditions. Discuss it with a doctor or pharmacist first.

### How can I explain PMS to my partner?

Calm, honest conversation outside the difficult days usually works best. Explaining that the changes are linked to hormones, and suggesting what helps you, can reduce misunderstandings. Some couples find it useful to plan around the cycle together.

### Does PMS go away?

Premenstrual symptoms are tied to the menstrual cycle, so they end when periods stop after the menopause. Around perimenopause, cycles become irregular and symptoms may change. Treatment can help at any stage.`,
    references: refs(NHS_PMS, HD_PMS, NCCIH_CHASTEBERRY, NCCIH_SJW, NHS_LIBIDO, NCCIH_SUPPLEMENTS, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["low-libido", "dyspareunia", "endometriosis", "menopause-and-sexual-health", "depression-and-sexual-health", "relationship-wellbeing"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "menopause-and-sexual-health",
    summary: "Perimenopause and menopause can bring changes in desire, vaginal comfort, sleep, mood and body image that affect sex and intimacy. These changes are common and there are effective options, from lubricants and vaginal oestrogen to hormone therapy and talking therapies.",
    seoTitle: "Menopause and sexual health: changes and what helps",
    seoDescription: "How perimenopause and menopause can affect desire, comfort and intimacy, the benefits and risks of hormone therapy, and the evidence on herbal products.",
    facts: `Usual age: menopause most often happens between 45 and 55
Common sexual changes: vaginal dryness, pain during sex, lower desire
Effective options: lubricants, moisturisers, vaginal oestrogen, hormone therapy
See a doctor: if symptoms affect your life or relationships
Always check: any bleeding after menopause`,
    body: `## Overview

**Medical names:** menopause, perimenopause, menopausal transition. **Common names:** "the change", menopause-related sexual problems, reduced sexual desire during menopause.

Menopause is when periods stop for good because the ovaries stop releasing eggs and make much less oestrogen (the main female sex hormone). The World Health Organization (WHO) explains that it is confirmed after 12 months in a row without a period, with no other cause. **Perimenopause** is the time leading up to it, when hormone levels rise and fall unevenly and periods change. It affects women and anyone who has ovaries and periods, including some trans men and non-binary people.

The WHO notes that most women reach natural menopause between 45 and 55; healthdirect Australia gives an average age of 51 in Australia. Menopause before 40 is covered on our page on [premature ovarian insufficiency](/sexual-health/fertility-infertility/premature-ovarian-insufficiency).

This page is the overview of how menopause affects sex and intimacy as a whole: desire, arousal, comfort, mood, sleep, body image and relationships. Two related pages go deeper:

- [Genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause): the long-term vaginal, vulval and urinary changes caused by low oestrogen.
- [Low oestrogen](/sexual-health/hormonal-health/low-oestrogen): the hormone change itself and its other causes.

## Symptoms

The NHS and healthdirect list these menopause symptoms that most often affect sex:

- **vaginal dryness**, burning, irritation or itching, which can make sex painful;
- **reduced sex drive** (loss of libido);
- **urinary symptoms** such as needing to pass urine more often, pain or burning, and more urinary tract infections;
- **hot flushes and night sweats**, which disturb sleep;
- **mood changes**, low mood, anxiety and poor concentration;
- **tiredness**, joint pain and changes in weight or body shape that affect confidence.

Symptoms vary widely. The WHO notes that some women have few or no symptoms while others have severe ones. The NHS explains that perimenopause symptoms often last around 7 to 9 years, sometimes longer, and that some, such as vaginal dryness, can continue after menopause.

!> Any vaginal bleeding after menopause (12 months or more after your last period) should be checked promptly by a doctor. It is often caused by something minor, but it always needs assessment.

## Causes

The main cause is the fall in oestrogen as the ovaries wind down. Lower oestrogen makes the tissues of the vagina, vulva and urinary tract thinner, drier and less elastic, and it can reduce natural lubrication during arousal. Testosterone, which also plays a part in desire, falls gradually with age.

Many other things affect sex at this stage of life:

- **poor sleep** from night sweats, and tiredness;
- **mood changes**, stress, anxiety or depression;
- **body image** and confidence;
- **relationship factors**, a partner's own health (for example [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction)), or caring responsibilities;
- **medicines**, such as some antidepressants and blood pressure medicines (see [sexual side effects of medicines](/sexual-health/sexual-performance/medication-induced-sexual-dysfunction));
- **other health conditions**, including diabetes, thyroid disease and pelvic floor problems.

## Risk factors

- **Age:** most people reach menopause between 45 and 55.
- **Surgical or medical menopause:** removal of both ovaries, or chemotherapy or radiotherapy, can bring on menopause suddenly, often with stronger symptoms.
- **Breast cancer treatment:** some hormone treatments lower oestrogen further.
- **Smoking:** the NHS lists smoking among factors that raise the chance of early menopause.
- **Low arousal:** the NHS lists low arousal during sex among causes of vaginal dryness.
- **Ethnic background:** the NHS notes it can affect how severe symptoms are and how long they last.

## Types and classification

- **Perimenopause:** irregular periods and fluctuating hormones; pregnancy is still possible.
- **Menopause:** the final period, confirmed after 12 months without one.
- **Postmenopause:** the years after menopause.
- **Early menopause** (between 40 and 45) and **premature menopause** (before 40).
- **Induced menopause:** after surgery to remove both ovaries or after cancer treatment.

Sexual changes are often grouped as problems with desire, arousal, orgasm or pain. Several can happen together, and each may need a different approach.

## Diagnosis

Menopause is usually diagnosed from your age, symptoms and period pattern. Healthdirect notes that blood tests for oestrogen or FSH (follicle stimulating hormone) are generally not needed over the age of 45, because levels change from day to day. A doctor will:

- ask about periods, flushes, sleep, mood and urinary symptoms;
- ask, sensitively, about desire, arousal, comfort and pain during sex, and about your relationship and medicines;
- examine the vulva and vagina if you have dryness, pain or bleeding, to look for thinning and rule out other causes;
- arrange tests if something else is suspected, for example thyroid tests.

**What else it can be:** thyroid problems, depression, side effects of medicines, [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus), [pelvic organ prolapse](/sexual-health/reproductive-health/pelvic-organ-prolapse) or [vaginismus](/sexual-health/womens-health/vaginismus).

## Conventional medical treatment

### Hormone therapy (HRT or MHT)

Hormone replacement therapy, called menopausal hormone therapy (MHT) in Australia, replaces oestrogen. People who still have a womb also need a progestogen to protect the womb lining. It comes as tablets, patches, gels or sprays.

- **Benefits:** the Australasian Menopause Society (AMS) describes MHT as the most effective way of improving menopausal symptoms, and notes it helps protect bone density. Better sleep and fewer flushes often help desire and wellbeing indirectly.
- **Overall balance:** the NHS says the benefits usually outweigh the risks for most people, and the AMS says MHT is safe for most women in their 50s or within 10 years of menopause.
- **Breast cancer:** the NHS explains that combined HRT slightly raises breast cancer risk (about 5 extra cases per 1,000 women taking it for 5 years), that the risk rises with duration and falls after stopping, and that oestrogen-only HRT has little or no effect on risk.
- **Blood clots and stroke:** HRT tablets slightly raise the risk, though it remains very low; the NHS says patches, gels and sprays do not.
- **Who may not be able to use it:** people who have had a hormone-dependent cancer such as breast cancer are usually advised not to.

The right choice depends on your age, symptoms, medical history and preferences, and should be made with a doctor.

### Vaginal oestrogen

Low-dose oestrogen placed in the vagina (as a cream, pessary, tablet or ring) treats dryness, soreness and urinary symptoms. The NHS states that it does not increase the risk of breast cancer, blood clots or other conditions because very little reaches the rest of the body. It can be used alongside HRT. See [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause).

### Other options

- **Lubricants and vaginal moisturisers** for comfort, with or without hormones.
- **Testosterone:** the NHS notes a menopause specialist may prescribe testosterone for low desire in some people. A 2019 global consensus statement found that the only evidence-based use in women is for low sexual desire causing distress (hypoactive sexual desire disorder) after menopause, following full assessment, and that long-term safety is not established.
- **CBT** for hot flushes, night sweats, low mood and anxiety; non-hormonal medicines are available if hormones are not suitable.
- **Sex therapy or relationship counselling** for desire, arousal or relationship difficulties.
- **Pelvic floor physiotherapy** for pain, tightness or bladder symptoms.

## Lifestyle and prevention

Menopause cannot be prevented, but many things help:

- **Use a lubricant** for sex and a vaginal moisturiser regularly if you are dry.
- **Avoid perfumed soaps and washes** around the vulva.
- **Give arousal time.** Longer foreplay and non-penetrative sex can make sex more comfortable and enjoyable.
- **Stay active** and do pelvic floor exercises.
- **Sleep:** keep the bedroom cool and keep regular hours.
- **Stop smoking and limit alcohol.**
- **Look after your mood**, and seek help for low mood or anxiety.
- **Talk with your partner** about changes and what feels good now. See [age-related changes in sexual desire and function](/sexual-health/sexual-desire-libido/age-related-sexual-changes).
- **Contraception:** pregnancy is still possible during perimenopause. The NHS advises contraception for 2 years after the last period if you are 40 to 49, or 1 year if you are 50 or over.
- **Safer sex:** the WHO notes that vaginal thinning can increase the risk of HIV and other sexually transmitted infections, so condoms still matter with new partners.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies for menopausal symptoms such as hot flushes, mood changes and low desire, based on the idea that highly diluted substances prompt the body to restore balance.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. There is no good evidence that it helps menopausal or sexual symptoms.

!> Homoeopathy is not a proven treatment for menopausal symptoms and should not take the place of medical assessment, particularly for bleeding after menopause, severe low mood or painful sex. Tell your doctor about any remedy you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda regards menopause as a natural life transition. Traditional care focuses on diet, daily routine, yoga, breathing practices and herbal preparations intended to support balance during this time.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat menopausal sexual symptoms. NCCIH reports that a review of studies found yoga reduced physical and psychological menopausal symptoms, at least as well as other exercise.

!> Ayurvedic products are not a substitute for medical care. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts. Check with your doctor before using any product, especially if you take other medicines or have had a hormone-sensitive cancer.

## Herbal medicine: traditional use and evidence

T> Many plants are used for menopause, including black cohosh, soy and red clover (which contain plant oestrogens called phytoestrogens), dong quai, evening primrose oil and wild yam.

S> NCCIH summarises the evidence as follows. A 2023 review found black cohosh products may help hot flushes but not anxiety or low mood. Soy isoflavones may slightly reduce how often and how severely hot flushes occur, but the effect may be small and results are inconsistent. Results for red clover are inconsistent, and there is too little research on dong quai, evening primrose oil and wild yam to draw conclusions. None of these has good evidence for sexual symptoms. The NHS notes there is little evidence that herbal remedies such as red clover and black cohosh work or are safe, and healthdirect says there is no strong evidence that supplements or herbal remedies relieve menopausal symptoms. NCCIH also states that custom-mixed "bioidentical" hormones have not been shown to be safer or more effective than conventional hormone therapy.

!> Herbal products are not a substitute for medical care and can cause harm. NCCIH reports rare cases of serious liver damage in people taking black cohosh, and advises stopping it and seeing a doctor if you develop symptoms such as dark urine or jaundice. Phytoestrogens may not be suitable for people who should avoid oestrogen, such as after breast cancer. Dong quai may interact with the blood thinner warfarin. The NHS warns that herbal remedies can interact with other medicines, so speak to a GP or pharmacist first.

## When to see a doctor

**Routine visit:**

- menopausal symptoms affect your daily life, sleep, mood or relationships;
- sex is uncomfortable or painful, or desire has changed in a way that bothers you;
- you would like to discuss hormone therapy, vaginal oestrogen or other options;
- you have urinary symptoms or repeated urine infections.

**Specialist:** a menopause specialist, gynaecologist, pelvic floor physiotherapist or sex therapist may help if first treatments do not work, after cancer treatment, or with complex medical history.

**Prompt assessment:** any bleeding after menopause, bleeding after sex, or a new lump or sore on the vulva.

**Emergency:** sudden chest pain, breathlessness, a painful swollen leg, or signs of a stroke (face drooping, arm weakness, slurred speech). Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is it normal to lose interest in sex during menopause?

Yes, reduced sex drive is a common menopause symptom. Poor sleep, dryness, mood and life stress all play a part. It is still worth talking to a doctor, because several of these causes can be treated.

### Why does sex hurt after menopause?

Lower oestrogen makes the vaginal tissues thinner and drier, which can make penetration painful. Lubricants, moisturisers and vaginal oestrogen usually help. Pain that does not improve should be checked, as other conditions can also cause it.

### Is HRT safe?

For most people under 60 or within 10 years of menopause, health services such as the NHS and the Australasian Menopause Society say the benefits usually outweigh the risks. Risks depend on the type, your age and your health. A doctor can help you weigh them for your situation.

### Does HRT increase sex drive?

HRT can improve flushes, sleep, mood and vaginal comfort, which often helps desire indirectly. It does not work for everyone in this way. Testosterone may be considered by a specialist for persistent distressing low desire after menopause.

### Is vaginal oestrogen the same as HRT?

No. Vaginal oestrogen is a low dose placed in the vagina to treat local symptoms, and very little reaches the rest of the body. The NHS says it does not increase the risk of breast cancer or blood clots. It can be used alone or with HRT.

### Can I still get pregnant during perimenopause?

Yes, pregnancy is still possible until you have gone a full year (or two years if under 50) without a period. The NHS advises using contraception until then. A doctor can advise on methods that suit this stage.

### Do soy foods or black cohosh help?

Soy may slightly reduce hot flushes and black cohosh may help flushes, but the effects are modest and evidence for sexual symptoms is lacking. Black cohosh has rarely been linked with liver damage. Check with a doctor or pharmacist before trying either.

### Will these changes affect my relationship?

They can, but open conversation helps a great deal. Many couples find new ways to enjoy intimacy, including non-penetrative sex. Relationship counselling or sex therapy is available if you want support.`,
    references: refs(NHS_MENO_TREATMENT, NHS_HRT_RISKS, AMS_MHT, HD_MENO, WHO_MENO, TESTOSTERONE_CONSENSUS, NCCIH_MENO, NCCIH_BLACK_COHOSH, NCCIH_SOY, NCCIH_HOMEOPATHY),
    related: ["genitourinary-syndrome-of-menopause", "low-oestrogen", "premature-ovarian-insufficiency", "vaginal-dryness", "low-libido", "age-related-sexual-changes"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "low-oestrogen",
    summary: "Low oestrogen happens naturally at menopause and after childbirth, but it can also follow surgery, cancer treatment, very low body weight or intense exercise. It can cause vaginal dryness, painful sex, missed periods and, over time, weaker bones, so the cause is worth finding.",
    seoTitle: "Low oestrogen: causes, symptoms and sexual health",
    seoDescription: "What low oestrogen is, its causes beyond menopause, effects on periods, sex and bones, how it is assessed and the treatment options.",
    facts: `Common signs: vaginal dryness, painful sex, hot flushes, irregular or missed periods
Common causes: menopause, breastfeeding, removal of ovaries, cancer treatment, weight loss, intense exercise
Long-term risks: thinner bones (osteoporosis) and higher heart disease risk
See a doctor: for missed periods under 45, or dryness that does not settle`,
    body: `## Overview

**Medical terms:** hypo-oestrogenism, oestrogen deficiency. **Common names:** low oestrogen, low estrogen, oestrogen-related disorders.

Oestrogen is a group of hormones made mainly by the ovaries. Healthdirect Australia explains that it supports puberty and breast development, the menstrual cycle, fertility and pregnancy, bone strength and healthy cholesterol levels, and that people of all sexes make some oestrogen. It also keeps the tissues of the vagina, vulva and bladder moist, thick and elastic.

Low oestrogen is not a single disease. It is a hormone state with many possible causes. Some are normal life stages, like menopause or breastfeeding; others need medical attention. This page explains the hormone change itself and its causes. For life-stage pages see:

- [Menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health): the whole menopause transition and its effect on sex.
- [Genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause): the long-term vaginal and urinary changes caused by low oestrogen.
- [Premature ovarian insufficiency](/sexual-health/fertility-infertility/premature-ovarian-insufficiency): when the ovaries stop working normally before 40.

This page focuses on women and people with ovaries. In men, oestrogen balance is part of wider hormone health; see [hormonal imbalance and sexual health](/sexual-health/hormonal-health/hormonal-imbalance-and-sexual-health).

## Symptoms

Healthdirect lists these symptoms of low oestrogen:

- **vaginal dryness and pain during sex**;
- **hot flushes and night sweats**, and sleep problems;
- **mood swings**, anxiety or irritability, and memory problems or "brain fog";
- **bladder changes**, such as needing to pass urine more often;
- **joint pain and tiredness**;
- **changes to periods**, which may become irregular or stop.

Over time, low oestrogen increases the risk of **osteoporosis** (thinning bones) and **heart disease**. Low desire is also common, partly from discomfort and tiredness.

Symptoms depend on the cause and how quickly oestrogen falls. A sudden drop, for example after both ovaries are removed, often causes stronger symptoms than the gradual fall of natural menopause.

## Causes

**Natural life stages:**

- **menopause and perimenopause**, when the ovaries make less oestrogen;
- **after childbirth and while breastfeeding**: MedlinePlus notes that oestrogen is low right after childbirth and during breastfeeding, which can cause vaginal dryness.

**Ovaries stopping early or being removed:**

- **premature ovarian insufficiency**, which healthdirect explains may have genetic, autoimmune or treatment-related causes;
- **surgery to remove the ovaries** (oophorectomy);
- **chemotherapy or pelvic radiotherapy**.

**Signals from the brain being turned down:** the NHS lists **stress, sudden weight loss and excessive exercise** among causes of stopped periods. In these situations the brain can reduce its signals to the ovaries, and oestrogen may fall.

**Medicines:** MedlinePlus notes that medicines or hormone treatments used for breast cancer, endometriosis, fibroids or infertility can lower oestrogen, and the NHS lists cancer hormone treatments among causes of vaginal dryness. Some hormonal contraceptives can also cause vaginal dryness.

## Risk factors

- **Age:** most people reach menopause between 45 and 55.
- **Breastfeeding.**
- **Cancer treatment** or ovarian surgery.
- **Being underweight or losing weight suddenly.**
- **Excessive exercise.**
- **Smoking:** the NHS links it with early menopause, and MedlinePlus lists it among causes of vaginal dryness.
- **Family history** of early menopause, and some genetic conditions such as Turner syndrome or a fragile X premutation.
- **Autoimmune conditions**, which can affect the ovaries.

## Types and classification

Doctors usually describe low oestrogen by its cause:

- **physiological:** menopause, after childbirth, breastfeeding;
- **ovarian (primary):** the ovaries themselves are not working, as in premature ovarian insufficiency or after surgery;
- **central (hypothalamic or pituitary):** the brain's signals to the ovaries are reduced, for example by low weight, intense exercise, stress or a pituitary condition;
- **medicine-related:** caused by treatments that block or lower oestrogen.

It can be **temporary** (breastfeeding, recovery from weight loss) or **permanent** (after menopause or removal of the ovaries).

## Diagnosis

A doctor will ask about your periods, symptoms, weight, exercise, eating, stress, medicines, pregnancy and breastfeeding, and any surgery or cancer treatment. They may examine the vulva and vagina if you have dryness or pain.

Tests depend on your age and story:

- **pregnancy test** if periods have stopped;
- **blood tests** such as FSH (follicle stimulating hormone), oestradiol, prolactin and thyroid function; healthdirect notes that hormone tests are generally not needed to diagnose menopause over 45 because levels fluctuate;
- for suspected premature menopause, healthdirect describes raised FSH levels on two occasions, 4 to 6 weeks apart;
- **bone density scan** if low oestrogen has lasted a long time.

**What else it can be:** pregnancy, [polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome), [thyroid conditions](/sexual-health/hormonal-health/thyroid-and-sexual-health), a raised prolactin level, or vaginal dryness from infection, skin conditions or irritants.

## Conventional medical treatment

Treatment aims at the cause and at the symptoms:

- **Treating the cause:** restoring a healthy weight and energy intake, adjusting training, managing stress, or treating a thyroid or pituitary problem can allow oestrogen and periods to return.
- **Hormone therapy (HRT or MHT):** healthdirect explains that oestrogen can be given as tablets, gels or patches, with a progestogen if you still have a womb. For early menopause a doctor may recommend MHT or the combined pill, usually until about age 51.
- **Vaginal oestrogen:** creams, pessaries, tablets or a ring for local dryness and pain. MedlinePlus notes very little is absorbed into the body.
- **Lubricants and vaginal moisturisers:** helpful whatever the cause; MedlinePlus notes oil-based products can damage latex condoms.
- **Bone protection:** hormone therapy, weight-bearing exercise, calcium and vitamin D, and sometimes bone medicines.
- **After hormone-sensitive cancer:** hormone options may not be suitable; non-hormonal options are discussed with the cancer team.

For the benefits and risks of hormone therapy, see [menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health).

## Lifestyle and prevention

- **Eat enough** to fuel your activity.
- **Balance training with rest**, and talk to a doctor if periods stop while training hard.
- **Weight-bearing exercise** and calcium-rich foods support bones.
- **Avoid smoking** and limit alcohol.
- **Use a water-based or silicone lubricant** for sex and a moisturiser for daily comfort.
- **Avoid perfumed soaps, washes and douches** around the vulva.
- **Talk with partners** about comfort and what helps.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies for symptoms linked with hormonal change, such as flushes, mood changes and dryness.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. Homoeopathic remedies do not raise oestrogen levels or protect bones.

!> Homoeopathy is not a treatment for low oestrogen and should not take the place of finding its cause. Missed periods, early menopause or long-standing low oestrogen need medical assessment because of the risk to bones and the heart.

## Ayurveda: traditional understanding and evidence

T> Ayurveda views the menstrual cycle and menopause as part of the body's overall balance and traditionally uses diet, daily routine, yoga and herbal preparations to support women's health through life stages.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations correct low oestrogen or prevent its effects on bone.

!> Ayurvedic products are not a substitute for medical assessment and treatment. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts. Tell your doctor about any product you use.

## Herbal medicine: traditional use and evidence

T> Plants that contain phytoestrogens, such as soy and red clover, are traditionally used in the belief that they act like a gentle form of oestrogen.

S> NCCIH reports that soy may slightly reduce how often and how severely hot flushes occur, but the effect may be small and results are inconsistent. Soy supplements have not been shown to reduce breast cancer risk. There is no good evidence that phytoestrogens relieve vaginal dryness or protect bones in the way hormone therapy does.

!> Herbal products are not a substitute for medical care. NCCIH notes that soy above usual food amounts may not be safe in pregnancy, and that soy foods high in tyramine can interact with some antidepressants (MAO inhibitors). Phytoestrogens may not suit people who should avoid oestrogen, such as after breast cancer. Ask a doctor or pharmacist before using them.

## When to see a doctor

**Routine visit:**

- your periods stop or become very irregular before 45 (and you are not pregnant);
- vaginal dryness or painful sex lasts several weeks despite self-care;
- you have flushes, sleep or mood changes that affect daily life;
- periods stop while training hard or after weight loss.

**Specialist:** a gynaecologist, endocrinologist or menopause specialist if periods stop before 40, after cancer treatment, or if the cause is unclear.

**Prompt assessment:** bleeding after sex, between periods or after menopause; unusual discharge.

**Urgent:** if eating, weight or exercise feel out of control, ask a doctor for help soon. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### What does oestrogen do in the body?

It supports the menstrual cycle, fertility, pregnancy and bone strength, and keeps vaginal and bladder tissues healthy. It also affects cholesterol, mood and skin. People of all sexes make some oestrogen.

### Can young women have low oestrogen?

Yes. Breastfeeding, excessive exercise, sudden weight loss, stress, some medicines, and premature ovarian insufficiency can all lower oestrogen in younger women. Missed periods are often the first sign. A doctor can help find the cause.

### How is low oestrogen tested?

A doctor first considers your age, symptoms and periods. Blood tests such as FSH and oestradiol may help in younger people, but are usually not needed to diagnose menopause after 45. Other tests may check thyroid, prolactin or pregnancy.

### Why does low oestrogen make sex painful?

Oestrogen keeps the vaginal lining thick, moist and stretchy. When it falls, the tissue becomes thinner and drier, so friction during sex can hurt. Lubricants, moisturisers and vaginal oestrogen usually help.

### Does breastfeeding cause low oestrogen?

Yes, oestrogen is low after childbirth and while breastfeeding, which commonly causes vaginal dryness. This is usually temporary. A lubricant helps, and a doctor can advise if discomfort persists.

### Is low oestrogen bad for my bones?

Long-lasting low oestrogen raises the risk of osteoporosis, especially if it starts early. This is one reason doctors often recommend hormone therapy for early or premature menopause. Exercise, calcium and vitamin D also help.

### Can I raise oestrogen naturally?

When low oestrogen is caused by weight loss, excessive exercise or stress, addressing these can let periods return. After menopause or removal of the ovaries, lifestyle changes cannot raise oestrogen. Plant oestrogens have only small, inconsistent effects.

### Is vaginal oestrogen safe?

The NHS says vaginal oestrogen does not increase the risk of breast cancer, blood clots or other conditions because very little is absorbed. People who have had breast cancer should discuss it with their cancer team first.

### Can men have low oestrogen?

Men make smaller amounts of oestrogen, and imbalances can occur, often alongside testosterone changes. This page focuses on people with ovaries. See our page on hormonal imbalance and sexual health for an overview across genders.`,
    references: refs(HD_OESTROGEN, NHS_MISSED_PERIODS, NHS_VAG_DRYNESS, MLP_VAG_DRYNESS, HD_EARLY_MENO, NHS_EARLY_MENO, WHO_MENO, NCCIH_SOY, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["menopause-and-sexual-health", "genitourinary-syndrome-of-menopause", "premature-ovarian-insufficiency", "vaginal-dryness", "postpartum-sexual-health", "hormonal-imbalance-and-sexual-health"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "premature-ovarian-insufficiency",
    summary: "Premature ovarian insufficiency (POI) means the ovaries stop working normally before the age of 40. It causes irregular or absent periods, menopause-like symptoms and reduced fertility. Hormone therapy is usually recommended until the usual age of menopause to protect bones and the heart.",
    seoTitle: "Premature ovarian insufficiency (POI): signs and care",
    seoDescription: "What premature ovarian insufficiency is, its causes and symptoms, effects on sex and fertility, how it is diagnosed and why hormone therapy matters.",
    facts: `Definition: ovaries stop working normally before age 40
Common signs: missed or irregular periods, hot flushes, vaginal dryness, low desire
Diagnosis: period history plus a raised FSH blood test
Treatment: hormone therapy usually until about the average age of menopause
Fertility: natural pregnancy is much less likely but not always impossible`,
    body: `## Overview

**Medical name:** premature ovarian insufficiency (POI), also called primary ovarian insufficiency. **Older name:** premature ovarian failure. **Related terms:** premature menopause (before 40), early menopause (40 to 45).

POI is when the ovaries stop working normally before the age of 40. They release eggs less often or not at all and make much less oestrogen. It involves the reproductive and hormonal systems and affects women and anyone with ovaries.

Unlike natural menopause, ovarian function in POI can sometimes fluctuate, so periods may occasionally return and pregnancy, while much less likely, is not always impossible. The 2024 international evidence-based guideline from ESHRE (the European Society of Human Reproduction and Embryology), developed with ASRM and other societies, is the main reference for care.

POI affects sex in several ways: low oestrogen causes vaginal dryness and pain, desire may fall, and the diagnosis itself can be a shock that affects mood, body image, relationships and plans for a family. The guideline notes that POI can significantly affect sexual wellbeing and psychological health.

For related pages, see [low oestrogen](/sexual-health/hormonal-health/low-oestrogen), [menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health) and [female infertility](/sexual-health/fertility-infertility/female-infertility).

## Symptoms

Healthdirect Australia explains that symptoms are like those of natural menopause but can be more severe:

- **irregular or stopped periods**, often the first sign;
- **hot flushes and night sweats**, sleep problems;
- **vaginal dryness**, discomfort or pain during sex;
- **low libido**;
- **urinary symptoms**;
- **mood changes**, anxiety or low mood;
- headaches and joint pain;
- **difficulty getting pregnant**.

Some people have few symptoms and only find out when they have tests for missed periods or infertility. Symptoms may come and go if ovarian function fluctuates.

## Causes

The cause is often unknown. Healthdirect, the NHS and the ESHRE guideline describe these known causes:

- **genetic:** for example Turner syndrome or a premutation in the fragile X (FMR1) gene, and a family history of early menopause;
- **autoimmune:** the immune system affects the ovaries, sometimes alongside thyroid or adrenal autoimmune disease;
- **medical treatment (iatrogenic):** chemotherapy, radiotherapy or surgery to remove the ovaries;
- **other factors**: the NHS notes risk is higher with smoking and with being underweight.

## Risk factors

- **family history** of early or premature menopause;
- **genetic conditions** such as Turner syndrome or fragile X premutation;
- **autoimmune disease**;
- **cancer treatment** or ovarian surgery;
- **smoking**.

## Types and classification

- **Spontaneous POI:** happens without an obvious external cause; may be genetic, autoimmune or unexplained.
- **Iatrogenic POI:** caused by surgery, chemotherapy or radiotherapy.
- **Premature menopause** is the term often used once periods have stopped for good before 40; **early menopause** describes menopause between 40 and 45.

POI is a long-term condition, but ovarian activity can fluctuate in some people.

## Diagnosis

The ESHRE guideline recommends diagnosing POI in people under 40 who have had **at least 4 months of absent or irregular periods** together with a **raised FSH** (follicle stimulating hormone) blood level. A single raised FSH is now considered enough, with a repeat test after 4 to 6 weeks if the result is uncertain.

Further tests may include:

- a **pregnancy test**;
- **chromosome (genetic) tests**, including for Turner syndrome and fragile X premutation;
- **tests for related autoimmune conditions**, where your doctor thinks they are needed;
- **prolactin and thyroid function**, to rule out other causes;
- a **bone density scan** (DXA) at diagnosis, as the guideline recommends where available.

**What else it can be:** pregnancy, [polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome), periods stopping from low weight, intense exercise or stress, [thyroid conditions](/sexual-health/hormonal-health/thyroid-and-sexual-health), a raised prolactin level, or [diminished ovarian reserve](/sexual-health/fertility-infertility/diminished-ovarian-reserve) without POI.

## Conventional medical treatment

### Hormone therapy

The ESHRE guideline recommends hormone therapy (HT) **until the usual age of menopause**, whether or not you have symptoms, because it replaces the oestrogen your body would normally make. This helps protect bone strength and heart health, as well as easing symptoms. The guideline notes that untreated POI is linked with higher cardiovascular risk and reduced life expectancy. The NHS and healthdirect describe HRT or the combined contraceptive pill as options, and the Australasian Menopause Society advises continuing at least until the average age of menopause (51).

Much of what is known about the risks of hormone therapy comes from studies in women past natural menopause; in POI, hormone therapy replaces hormones the body would normally still be making, which is why guidelines recommend it until the usual age of menopause. Some people, such as those who have had certain breast cancers, may not be able to take hormones; a specialist will discuss alternatives.

**Hormone therapy is not contraception.** The guideline is clear on this, so use contraception if you do not want to become pregnant.

### Sexual wellbeing

- **Vaginal oestrogen** is recommended for genitourinary symptoms such as dryness and pain.
- **Lubricants and moisturisers** help comfort.
- **Testosterone** applied to the skin may be considered for persistent distressing low desire after other causes are ruled out; the guideline notes long-term safety data are lacking.
- **Sex therapy or counselling** can help with desire, pain or relationship strain.

### Fertility

The guideline explains that POI substantially reduces the chance of natural conception and that no treatment has been reliably shown to restore ovarian function. **Egg donation** is an established route to pregnancy. Options such as IVF with previously frozen eggs, surrogacy or adoption may also be discussed. See [female infertility](/sexual-health/fertility-infertility/female-infertility).

### Bone, heart and mind

Regular review of bone health, blood pressure and cholesterol, calcium and vitamin D if intake is low, and psychological support are part of care. The guideline recommends offering psychological assessment and referral to support groups.

## Lifestyle and prevention

POI usually cannot be prevented, but you can reduce its long-term effects:

- **take hormone therapy as advised** until the usual age of menopause;
- **weight-bearing exercise** and calcium-rich foods for bone strength;
- **stop smoking**, limit alcohol and keep a healthy weight for heart health;
- **use lubricants** and look after vaginal comfort;
- **seek emotional support**: many people find support groups and counselling helpful;
- **talk with your partner** about sex, fertility and feelings.

Before cancer treatment, ask about fertility preservation, such as freezing eggs or embryos.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies for menopausal-type symptoms and for menstrual irregularity.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. There is no evidence that it restores ovarian function or protects bone and heart health.

!> Homoeopathy is not a treatment for POI and must not take the place of hormone therapy. The ESHRE guideline advises that complementary therapies should not replace hormone therapy, because there is no good evidence they prevent the long-term effects of POI on bones and the heart.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally addresses menstrual irregularity and fertility concerns with diet, routine, yoga and herbal preparations.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. The ESHRE guideline found that herbal medicines and nutrient supplements lack sufficient evidence of effectiveness in POI.

!> Ayurvedic care is not a substitute for hormone therapy or fertility care. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts, which is a particular concern when trying to conceive. Discuss any product with your doctor.

## Herbal medicine: traditional use and evidence

T> Chinese herbal medicine, phytoestrogen-containing plants and other herbs are used by some people with POI, hoping to ease symptoms or improve fertility.

S> The ESHRE guideline found limited evidence of benefit for Chinese herbal medicine, although it did not appear to cause significant short-term harm. Acupuncture had limited evidence and did not appear to add benefit to hormone therapy. Other herbal medicines lacked sufficient evidence.

!> Herbal products are not a substitute for hormone therapy and do not protect bones or the heart. NCCIH notes that many supplements have not been tested in pregnancy or in people trying to conceive, and that supplements can interact with medicines. Tell your doctor about any product you take.

## When to see a doctor

**Routine visit:**

- your periods stop or become irregular for several months before the age of 40 (and you are not pregnant);
- you have hot flushes, vaginal dryness or low desire at a young age;
- you have difficulty getting pregnant;
- you have a family history of early menopause or a fragile X premutation and want advice.

**Specialist:** a gynaecologist, reproductive endocrinologist, fertility specialist or menopause service usually manages POI.

**Prompt help:** if the diagnosis is affecting your mood, sleep or relationships, ask for psychological support. If you have thoughts of self-harm, call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is POI the same as early menopause?

They overlap. POI means the ovaries stop working normally before 40; early menopause is between 40 and 45. In POI, ovarian activity can sometimes fluctuate, which is why the term "insufficiency" is used.

### Can I get pregnant with POI?

Natural pregnancy is much less likely, but not always impossible, because ovarian function can fluctuate. Egg donation is an established route to pregnancy. A fertility specialist can explain your options.

### Do I need contraception if I have POI?

If you do not want to become pregnant, yes. Pregnancy can occasionally happen, and hormone therapy does not work as contraception. Ask your doctor about suitable methods.

### Why should I take hormones if my symptoms are mild?

Hormone therapy in POI replaces oestrogen your body would normally make until about 50. It helps protect your bones and heart, not just ease symptoms. The international guideline recommends it whether or not you have symptoms, unless there is a medical reason not to.

### Are the risks of HRT the same as for older women?

Not necessarily. Most studies of HRT risks were in women past natural menopause, whereas in POI hormone therapy replaces hormones the body would normally still be making. Your specialist can explain the balance of benefits and risks for you.

### Will POI affect my sex life?

It can, through vaginal dryness, low desire and the emotional impact of the diagnosis. Vaginal oestrogen, lubricants, hormone therapy and counselling often help. Talking openly with your partner and doctor is a good first step.

### Is POI genetic?

Sometimes. Genetic causes include Turner syndrome and a fragile X premutation, and early menopause can run in families. Your doctor may offer genetic tests, which can also be important for relatives.

### Can diet or supplements reverse POI?

No treatment, conventional or complementary, has been shown to reliably restore ovarian function. A healthy diet, calcium and vitamin D support bone health. Supplements should not take the place of hormone therapy.

### Where can I find support?

Your specialist team can refer you to counselling and support groups. Many people find it helpful to connect with others who have POI. Partners may also benefit from support.`,
    references: refs(ESHRE_POI, NHS_EARLY_MENO, HD_EARLY_MENO, HD_OESTROGEN, AMS_MHT, WHO_MENO, NCCIH_SUPPLEMENTS, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["low-oestrogen", "menopause-and-sexual-health", "female-infertility", "diminished-ovarian-reserve", "genitourinary-syndrome-of-menopause", "low-libido"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "postpartum-sexual-health",
    summary: "After having a baby, healing, tiredness, hormone changes (especially while breastfeeding), body changes and new routines can all affect sex and desire. There is no set time to start having sex again. Pain, dryness and low mood are common and treatable.",
    seoTitle: "Sex and intimacy after childbirth",
    seoDescription: "When to have sex after birth, why dryness, pain and low desire are common, breastfeeding, contraception, pelvic floor recovery and when to get help.",
    facts: `When to start: there is no set time; wait until you feel ready and any tears have healed
Common: vaginal dryness (especially while breastfeeding), tiredness, lower desire
Contraception: pregnancy is possible from 3 weeks after birth, even when breastfeeding
See a doctor: pain during sex, incontinence, a vaginal bulge, or low mood
Urgent: thoughts of harming yourself or your baby`,
    body: `## Overview

**Medical terms:** postpartum (postnatal) sexual health. **Related names:** postpartum sexual dysfunction, reduced sexual interest after childbirth, breastfeeding-associated sexual problems.

The months after giving birth bring big physical, hormonal and emotional changes. It is common for sex, desire and closeness to change for a while. This page covers the person who gave birth, and also touches on how partners can be affected. It involves the reproductive, hormonal and pelvic floor systems, and mental health.

The NHS states that there are no rules about when to start having sex again after giving birth. Pregnancy, Birth and Baby (healthdirect Australia) says you can decide when you are ready, based on your doctor's advice and how you feel; some doctors suggest waiting 4 to 6 weeks before vaginal sex, and it is best to wait until any tears or wounds have healed.

i> Sex after a baby is not something to rush or feel pressured into. Being close in other ways, such as cuddling, massage or talking, can keep a relationship connected while your body recovers.

## Symptoms

Common changes include:

- **vaginal dryness**: Pregnancy, Birth and Baby explains this is common because of low oestrogen and, while breastfeeding, high prolactin, and that it often lasts 2 to 3 months or longer;
- **pain or discomfort during sex**, especially after a tear, episiotomy (a cut to widen the vaginal opening) or a difficult birth, or around a caesarean scar;
- **lower desire**, linked to tiredness, broken sleep, stress, body image and breastfeeding;
- **tender or leaking breasts** during sex when breastfeeding;
- **pelvic floor symptoms** such as leaking urine or wind, a feeling of heaviness, or a vaginal bulge;
- **worries** about pain, a changed body, getting pregnant again or hurting the healing area.

Partners can also notice lower desire, worry and tiredness. Experiences vary: some people feel ready within weeks, others take many months.

!> If you have thoughts of harming yourself or your baby, get help straight away. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Causes

- **Healing:** tears, stitches, episiotomy or a caesarean wound take time to heal.
- **Hormones:** oestrogen is low after birth and while breastfeeding, which thins and dries the vaginal tissue.
- **Tiredness and broken sleep.**
- **Pelvic floor changes** after pregnancy and vaginal birth.
- **Mental health:** postnatal depression, anxiety or a traumatic birth experience can greatly affect desire and comfort.
- **Body image** and feeling "touched out" from caring for a baby.
- **Relationship changes**: new roles, less time alone, and differing expectations.
- **Contraception and medicines**: some hormonal contraceptives and antidepressants can affect desire or lubrication.

## Risk factors

Difficulties are more likely after:

- a **difficult birth**, a tear, an episiotomy or a caesarean, which Pregnancy, Birth and Baby notes can mean recovery takes longer;
- a **traumatic birth** experience;
- **breastfeeding**, because of low oestrogen and high prolactin;
- **postnatal depression or anxiety**;
- **exhaustion, stress** and little support at home.

## Types and classification

Postpartum sexual difficulties are usually described by what is affected:

- **pain** during sex (see [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia));
- **low desire** (see [low libido](/sexual-health/sexual-desire-libido/low-libido));
- **arousal or lubrication** problems (see [vaginal dryness](/sexual-health/womens-health/vaginal-dryness));
- **pelvic floor problems** such as incontinence or [pelvic organ prolapse](/sexual-health/reproductive-health/pelvic-organ-prolapse);
- **emotional and relationship** difficulties.

Most changes are **temporary** and improve over months. Some, such as ongoing pain or prolapse, need specific treatment.

## Diagnosis

Your postnatal check is a good time to raise any concerns. The NHS explains that at the 6-week postnatal check you may be offered an examination to see whether stitches have healed, will be asked about contraception and mood, and should tell the doctor if sex is painful or if you have trouble holding in urine, wind or faeces, or pain in the area between the vagina and anus (the perineum).

A doctor, midwife or nurse may:

- ask about your birth, healing, pain, bleeding, breastfeeding, mood and relationship;
- examine the perineum, vagina and any scar;
- check for infection or problems with healing;
- assess the pelvic floor and screen for depression and anxiety.

**What else it can be:** infection, a poorly healed tear or scar tissue, [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [vaginismus](/sexual-health/womens-health/vaginismus), prolapse, or postnatal depression.

## Conventional medical treatment

- **Lubricants:** a water-based or silicone lubricant can make sex more comfortable; the NHS suggests one from a pharmacy.
- **Vaginal oestrogen:** Pregnancy, Birth and Baby suggests asking a doctor or pharmacist about an oestrogen cream for dryness.
- **Pelvic floor physiotherapy:** a physiotherapist can help with pelvic floor recovery, incontinence and involuntary tightening of the vaginal muscles.
- **Treatment of healing problems:** infection, scar tissue or an unhealed tear may need medical or, occasionally, surgical treatment.
- **Postnatal depression and anxiety:** the NHS describes talking therapies such as cognitive behavioural therapy (CBT) and antidepressants, many of which are safe while breastfeeding.
- **Counselling and sex therapy:** for relationship strain, birth trauma or lasting difficulties with desire or pain.
- **Contraception:** a doctor or nurse can advise on methods that are safe after birth and while breastfeeding.

Most people find that comfort and desire improve as healing continues, sleep improves and breastfeeding reduces or stops.

## Lifestyle and prevention

- **Go slowly.** Try gentle exploration with your own fingers first, as the NHS suggests, and stop if it hurts.
- **Use lubricant** generously, especially while breastfeeding.
- **Try different positions** that let you control depth and pace.
- **Feed or express before sex** if breasts leak, as Pregnancy, Birth and Baby suggests.
- **Pelvic floor exercises** can aid recovery and change how sex feels.
- **Rest when you can**, and share night-time care where possible.
- **Talk with your partner** about worries and what feels good; intimacy without penetration counts.
- **Use contraception.** The NHS explains you can get pregnant from 3 weeks after birth, even if you are breastfeeding and your periods have not returned, and that it is usually recommended to wait at least 12 months before becoming pregnant again.
- **Respect and consent.** No one should be pressured into sex. In Australia, 1800RESPECT (1800 737 732) supports people affected by sexual or family violence; in India or elsewhere, contact local services or emergency numbers.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies after childbirth for recovery, mood and low desire.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. There is no good evidence that it helps postpartum sexual difficulties.

!> Homoeopathy is not a proven treatment and should not take the place of postnatal checks, care for healing problems or treatment for postnatal depression. NCCIH notes some liquid homoeopathic products contain alcohol, which matters when breastfeeding. Tell your midwife or doctor about any remedy.

## Ayurveda: traditional understanding and evidence

T> Ayurveda gives special importance to the postnatal period, with traditional care focused on rest, warm nourishing food, oil massage and herbal preparations to support recovery and breastfeeding.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. Rest, good nutrition and support are sensible, but there is no reliable evidence that Ayurvedic preparations improve postpartum sexual function.

!> Ayurvedic products are not a substitute for postnatal care. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts, which can pass to a baby through breast milk. Check with your doctor or midwife before taking any product while breastfeeding.

## Herbal medicine: traditional use and evidence

T> Many cultures use herbal teas and preparations after childbirth for healing, milk supply and wellbeing.

S> There is little research on herbal products for postpartum sexual problems. NCCIH notes that many dietary supplements have not been tested in breastfeeding mothers. NCCIH advises that black cohosh and chasteberry may not be safe during breastfeeding.

!> Herbal products are not a substitute for medical care after birth. "Natural" does not always mean safe, and NCCIH warns that products marketed for sexual enhancement may contain hidden prescription drugs. Ask a doctor, midwife or pharmacist before taking any herbal product while breastfeeding.

## When to see a doctor

**Routine visit:**

- sex is still painful at your 6-week check or later;
- dryness or low desire is causing distress;
- you have leaking urine, wind or faeces, a vaginal bulge or pelvic heaviness;
- you need contraception advice;
- emotional concerns or memories of a difficult birth persist beyond 6 weeks, as Pregnancy, Birth and Baby suggests.

**Specialist:** a pelvic floor physiotherapist, gynaecologist, perinatal mental health service or sex therapist.

**Prompt help:** heavy bleeding, fever, a wound that is red, hot or discharging, or severe pain.

**Emergency:** thoughts of harming yourself or your baby, very heavy bleeding, or feeling very unwell. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### How soon can I have sex after giving birth?

There is no set time. Wait until you feel ready physically and emotionally and any tears or wounds have healed. Some doctors suggest waiting 4 to 6 weeks before vaginal sex.

### Why is sex painful after having a baby?

Healing tissue, stitches, scar tissue and dryness from low oestrogen can all cause pain. Going slowly and using lubricant often help. If pain continues, see a doctor or pelvic floor physiotherapist.

### Why am I so dry while breastfeeding?

Breastfeeding keeps oestrogen low and prolactin high, which reduces natural lubrication. It often lasts 2 to 3 months or longer and usually improves after breastfeeding stops. A lubricant helps, and a doctor can suggest a vaginal oestrogen cream.

### Is it normal not to want sex after a baby?

Yes. Tiredness, broken sleep, hormones, body changes and caring for a baby commonly lower desire. Partners can be affected too. If low desire continues or worries you, talk to a doctor.

### Can I get pregnant while breastfeeding?

Yes. You can get pregnant from 3 weeks after birth, even if you are breastfeeding and your periods have not returned. Use contraception every time unless you want another pregnancy.

### Will my vagina feel different after birth?

Some people notice changes in sensation or tone after a vaginal birth. Pelvic floor exercises and time often help. A pelvic floor physiotherapist can assess and guide recovery.

### Could low mood be affecting my sex life?

Yes. Postnatal depression and anxiety can strongly reduce desire and enjoyment. They are common and treatable with talking therapy and, if needed, medicines that are often safe in breastfeeding. Please speak to your doctor, midwife or nurse.

### How can my partner help?

By being patient, sharing night-time care and household tasks, and talking openly without pressure. Physical closeness without sex can be reassuring. Partners can also seek support if they are struggling.

### What if I had a traumatic birth?

A difficult birth can affect how you feel about sex and your body. Counselling and perinatal mental health services can help. Tell your doctor or midwife how you feel.`,
    references: refs(NHS_SEX_AFTER_BIRTH, PBB_SEX_AFTER_BIRTH, NHS_POSTNATAL_CHECK, NHS_PND, MLP_VAG_DRYNESS, NCCIH_SUPPLEMENTS, NCCIH_BLACK_COHOSH, NCCIH_CHASTEBERRY, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["low-oestrogen", "vaginal-dryness", "dyspareunia", "low-libido", "pelvic-organ-prolapse", "depression-and-sexual-health"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "hormonal-imbalance-and-sexual-health",
    summary: "Hormones such as testosterone, oestrogen, prolactin and thyroid hormone all help shape desire, arousal and fertility, in all genders. When one is too high or too low, sex can be affected. A doctor can test for the common causes, and most are treatable.",
    seoTitle: "Hormonal imbalance and sexual health (all genders)",
    seoDescription: "How testosterone, oestrogen, prolactin and thyroid hormone affect desire, erections, lubrication and fertility, how imbalances are tested and treated.",
    facts: `Who: people of all genders
Hormones often involved: testosterone, oestrogen, prolactin, thyroid hormone
Common signs: low desire, erection problems, vaginal dryness, irregular periods, infertility
Tests: blood tests chosen by a doctor from your symptoms
Caution: "hormone balancing" supplements may contain undeclared ingredients`,
    body: `## Overview

**Medical terms:** endocrine causes of sexual dysfunction. **Common names:** hormonal imbalance, hormonal sexual dysfunction.

Hormones are the body's chemical messengers. MedlinePlus explains that they are made by glands such as the pituitary, thyroid and adrenal glands, the ovaries and the testes, and that they influence growth, metabolism, sexual function, reproduction and mood. It also notes that too much or too little of a hormone can be serious.

This page is an overview for **all genders** of how hormone problems can affect sex. It points to more detailed pages:

- [Low testosterone](/sexual-health/hormonal-health/low-testosterone) and [hormonal imbalance in men](/sexual-health/hormonal-health/male-hormonal-imbalance)
- [Low oestrogen](/sexual-health/hormonal-health/low-oestrogen) and [menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health)
- [Polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome)
- [Thyroid conditions and sexual health](/sexual-health/hormonal-health/thyroid-and-sexual-health)

i> Hormones are only one part of sexual health. Relationships, mood, stress, other illnesses and medicines matter just as much, and often more. A normal hormone test does not mean your concern is not real.

## Symptoms

Possible signs that hormones may be involved:

**In anyone:**

- low sexual desire;
- tiredness, low mood or poor concentration;
- changes in weight, hair or skin;
- difficulty conceiving.

**In men and people with testes:** healthdirect Australia lists reduced libido, erection problems, low energy, low mood, less body hair, swollen or tender breasts, reduced muscle strength and infertility as symptoms of low testosterone.

**In women and people with ovaries:** irregular or absent periods, vaginal dryness and pain during sex, hot flushes, excess hair growth or acne, and loss of libido.

**With a high prolactin level:** MedlinePlus lists low libido, irregular or missed periods, milky nipple discharge when not breastfeeding and infertility in women, and low libido, erectile dysfunction, breast enlargement and infertility in men. A large pituitary tumour can also cause headaches and vision changes.

## Causes

Common hormonal causes of sexual problems include:

- **Low testosterone (hypogonadism):** healthdirect lists causes in men including testicular damage, pituitary problems, obesity, Klinefelter syndrome, diabetes and some medicines. In women, testosterone falls gradually until menopause, and the contraceptive pill, oral steroids and pituitary conditions can lower it.
- **Low oestrogen:** menopause, breastfeeding, removal of the ovaries, cancer treatment, low body weight or intense exercise.
- **High prolactin:** most often from a prolactinoma, a non-cancerous pituitary tumour, according to MedlinePlus; some medicines and an underactive thyroid can also raise prolactin.
- **Thyroid disease:** both underactive and overactive thyroid can affect desire, erections, ejaculation and periods.
- **Polycystic ovary syndrome (PCOS):** a common hormonal condition affecting periods, hair, skin and fertility.
- **Medicines:** the NHS lists hormonal contraception, some blood pressure medicines and antidepressants among causes of low sex drive.
- **Other illness:** diabetes, obesity and long-term illness affect hormone levels and sexual function.

## Risk factors

- **Age:** hormone levels change at menopause and gradually with age.
- **Obesity and type 2 diabetes**, linked with lower testosterone.
- **Pituitary or testicular conditions**, past surgery or radiotherapy.
- **Cancer treatment**, including hormone treatments.
- **Certain medicines**, including oral steroids (healthdirect) and some blood pressure medicines and antidepressants (NHS).
- **Autoimmune conditions** such as thyroid disease.
- **Family history** of thyroid or other endocrine disease.

## Types and classification

Hormonal causes are usually grouped by the hormone and the gland involved:

- **sex hormones:** testosterone, oestrogen and progesterone;
- **pituitary hormones:** prolactin, LH and FSH (which control the ovaries and testes);
- **thyroid hormones;**
- **adrenal hormones** such as cortisol, rarely a cause.

Problems can be **primary** (the ovaries, testes or thyroid themselves) or **secondary** (the pituitary or brain signals), and **temporary** or **long-term**.

## Diagnosis

A doctor will take a full history, including sexual symptoms, periods, erections, fertility, mood, sleep, medicines, alcohol, supplements and relationships, and may examine you.

Blood tests are chosen from your symptoms. They may include:

- **testosterone**, and sometimes LH and FSH;
- **oestradiol and FSH** in people with periods, when relevant;
- **prolactin**;
- **thyroid function**;
- **blood sugar** and cholesterol.

MedlinePlus notes that thyroid function is checked when prolactin is high, because an underactive thyroid can mimic a prolactinoma. An MRI scan of the pituitary may be needed if prolactin is high or several pituitary hormones are low.

**What else it can be:** depression, anxiety, stress, relationship difficulties, side effects of medicines, [diabetes](/sexual-health/sexual-performance/diabetes-and-sexual-health) or heart disease. These often need to be addressed at the same time.

## Conventional medical treatment

Treatment depends on the cause:

- **Testosterone replacement** for men with confirmed low testosterone and symptoms, after assessment.
- **Hormone therapy** (oestrogen, with progestogen if needed) for low oestrogen from menopause or premature ovarian insufficiency; vaginal oestrogen for dryness.
- **Testosterone for women:** a 2019 global consensus statement found the only evidence-based use is for distressing low desire after menopause, with long-term safety not established.
- **Prolactinoma:** MedlinePlus explains that medicine is usually effective, with surgery or radiotherapy for some.
- **Thyroid treatment:** thyroid hormone replacement for an underactive thyroid, and anti-thyroid medicine, radioactive iodine or surgery for an overactive thyroid.
- **PCOS care:** lifestyle changes and medicines for periods, hair, skin and fertility.
- **Reviewing medicines** that may be contributing, with your doctor.
- **Sexual treatments:** PDE5 inhibitors for erections, lubricants, sex therapy and relationship counselling, alongside hormone treatment.

Hormone treatment should only be started after proper testing and monitored by a doctor.

## Lifestyle and prevention

- **Keep a healthy weight** and stay active; obesity affects several hormones.
- **Sleep well**; poor sleep affects hormones and desire.
- **Limit alcohol** and avoid smoking.
- **Avoid unprescribed hormones** and products bought online that claim to contain them.
- **Manage stress** and look after mental health.
- **Manage long-term conditions** such as diabetes.
- **Be wary of "hormone balancing" products** sold online.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies for symptoms they attribute to hormonal imbalance, including low desire and irregular periods.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. Homoeopathic remedies have not been shown to change hormone levels.

!> Homoeopathy is not a treatment for hormone disorders and should not take the place of proper testing. Conditions such as a prolactinoma, thyroid disease or low testosterone need medical diagnosis and treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally explains hormonal and reproductive health in terms of balance in the body, using diet, routine, yoga and herbal or mineral preparations. Some herbs, such as ashwagandha, are traditionally used for vitality.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. For ashwagandha, NCCIH reports limited evidence that it may raise testosterone and improve sperm quality in men, and not enough evidence for female infertility or menopause.

!> Ayurvedic products are not a substitute for diagnosis and treatment. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts. Ashwagandha is not recommended for people with thyroid disorders, in pregnancy or breastfeeding, or for people with hormone-sensitive prostate cancer, and it can interact with several medicines.

## Herbal medicine: traditional use and evidence

T> Many herbal products are marketed to "balance hormones" or boost libido, in all genders.

S> Good clinical evidence that herbal products correct hormone disorders is lacking. NCCIH warns that "natural" does not always mean safe, that what is on the label may not be what is in the product, and that products marketed for sexual enhancement may contain hidden prescription drugs or other undeclared ingredients. The US FDA warns that many products marketed for sexual enhancement are likely to be contaminated with dangerous hidden ingredients.

!> Herbal products are not a substitute for medical care. Herbs can interact with medicines: for example, NCCIH lists possible interactions between ashwagandha and medicines for diabetes, blood pressure and thyroid conditions, and St John's wort weakens many medicines. Speak to a doctor or pharmacist before using any product.

## When to see a doctor

**Routine visit:**

- low desire, erection problems, vaginal dryness or painful sex that bothers you;
- irregular or missed periods, or difficulty conceiving;
- breast enlargement in a man, or milky nipple discharge when not breastfeeding;
- unexplained tiredness, weight change or mood change.

**Specialist:** an endocrinologist, gynaecologist, urologist or fertility specialist, depending on the cause.

**Prompt help:** new headaches with changes in vision may point to a pituitary problem and need prompt assessment.

**Emergency:** MedlinePlus notes that sudden bleeding into a pituitary tumour (pituitary apoplexy), often with the worst headache of your life, is a medical emergency. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can hormones really affect my sex drive?

Yes. Testosterone, oestrogen, prolactin and thyroid hormone all play a part in desire and sexual function. But relationships, stress, mood and health matter just as much. A doctor can help work out which factors apply to you.

### Which blood tests check for hormonal imbalance?

There is no single "hormone panel" for everyone. A doctor chooses tests based on your symptoms, such as testosterone, prolactin, thyroid function, FSH or oestradiol. Your doctor will tell you if a test needs to be taken at a particular time.

### Do women need testosterone?

Women make testosterone in the ovaries and adrenal glands, and it contributes to desire. Testosterone treatment for women is only supported by evidence for distressing low desire after menopause. Blood levels alone are not used to diagnose low desire.

### What is prolactin and why does it matter?

Prolactin is a pituitary hormone that supports breast milk production. High levels outside pregnancy and breastfeeding can lower desire and cause erection problems, missed periods and infertility. The cause, often a non-cancerous pituitary tumour, is usually treatable with medicine.

### Can the contraceptive pill cause hormonal sexual problems?

The NHS lists hormonal contraception among possible causes of low sex drive, and some methods can cause dryness. Many people have no such effects. If you notice changes, a doctor can discuss other methods.

### Are online "hormone balancing" supplements safe?

Many are untested, and some products sold for sexual enhancement have been found to contain hidden prescription drugs. They can interact with other medicines. Speak to a doctor or pharmacist before using them.

### Can stress affect hormones?

Yes. Stress, poor sleep and low body weight can affect the hormones that control periods and desire. Managing stress, sleep and nutrition helps overall health. See our page on stress and sexual health.

### Can men have too much oestrogen?

Men naturally make some oestrogen. An imbalance between testosterone and oestrogen can cause breast enlargement (gynaecomastia) and other symptoms. A doctor can look for the cause.

### Will treating the hormone problem fix my sex life?

It often helps, but not always completely. Sexual problems usually have several causes, so treatment may also include sex therapy, relationship support or treatment for erections or dryness. Your doctor can plan a combined approach.`,
    references: refs(MLP_HORMONES, HD_TESTOSTERONE, MLP_PROLACTINOMA, HD_OESTROGEN, NHS_LIBIDO, FDA_SEXUAL_ENHANCEMENT, TESTOSTERONE_CONSENSUS, NCCIH_SUPPLEMENTS, NCCIH_ASHWAGANDHA, NCCIH_HOMEOPATHY),
    related: ["low-testosterone", "male-hormonal-imbalance", "low-oestrogen", "polycystic-ovary-syndrome", "thyroid-and-sexual-health", "low-libido"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "genitourinary-syndrome-of-menopause",
    summary: "Genitourinary syndrome of menopause (GSM), also called vaginal atrophy, is the thinning and drying of the vulva, vagina and urinary tract caused by low oestrogen. It can cause dryness, pain during sex and urinary symptoms. Unlike hot flushes it usually does not settle on its own, but treatment works well.",
    seoTitle: "Genitourinary syndrome of menopause (vaginal atrophy)",
    seoDescription: "Symptoms and causes of vaginal atrophy (GSM), how it affects sex and the bladder, and treatments including lubricants, moisturisers and vaginal oestrogen.",
    facts: `Also called: vaginal atrophy, atrophic vaginitis
Common signs: vaginal dryness, burning, itching, pain during sex, urinary symptoms
Cause: low oestrogen, most often after menopause
Treatment: moisturisers, lubricants, low-dose vaginal oestrogen
See a doctor: for bleeding after menopause or after sex`,
    body: `## Overview

**Medical name:** genitourinary syndrome of menopause (GSM). **Older and common names:** vaginal atrophy, atrophic vaginitis, vulvovaginal atrophy.

GSM describes the changes in the vulva, vagina, urethra (the tube that carries urine) and bladder that happen when oestrogen is low, most often after menopause. The tissues become thinner, drier, less elastic and more easily irritated. MedlinePlus explains that when vaginal dryness results from low oestrogen it is called atrophic vaginitis. The newer name, GSM, reflects that the changes affect urinary as well as genital and sexual health.

It affects women and anyone who has been through menopause or has low oestrogen for another reason, such as breastfeeding or cancer treatment.

This page focuses on the long-term tissue changes and their treatment. For the menopause transition as a whole, including desire, mood and hormone therapy, see [menopause and sexual health](/sexual-health/womens-health/menopause-and-sexual-health). For the hormone change and its other causes, see [low oestrogen](/sexual-health/hormonal-health/low-oestrogen). For dryness at any age, see [vaginal dryness](/sexual-health/womens-health/vaginal-dryness).

## Symptoms

MedlinePlus, the NHS and healthdirect describe:

**Genital:**

- vaginal dryness, soreness, itching or burning;
- slight discharge;
- irritation from soaps or clothing.

**Sexual:**

- pain or discomfort during sex;
- reduced lubrication with arousal;
- light bleeding after sex.

**Urinary:**

- needing to pass urine more often, including at night;
- pain or burning when passing urine;
- more frequent urinary tract infections (UTIs) or UTI-like symptoms;
- leaking urine.

The NHS notes that vaginal dryness can continue after menopause, unlike hot flushes, which often ease with time. Symptoms range from mild to severe, and some people only notice them during sex.

!> Bleeding after menopause, or after sex, should always be checked by a doctor, even if you think it is due to dryness.

## Causes

The main cause is **low oestrogen**. Oestrogen keeps the vaginal and urinary tissues thick, moist and elastic, and supports healthy blood flow and natural lubrication. When it falls, the tissue becomes thinner, drier and less stretchy.

MedlinePlus lists these causes of low-oestrogen vaginal changes:

- **menopause**;
- **surgical removal of the ovaries**;
- **pelvic radiotherapy or chemotherapy**;
- **medicines or hormone treatments** for breast cancer, endometriosis, fibroids or infertility;
- **after childbirth and during breastfeeding**.

Scented soaps, washes, douches and perfumes can make symptoms worse.

## Risk factors

- **being postmenopausal**, especially some years after the last period;
- **early, premature or surgical menopause**;
- **breast cancer treatment**, particularly treatments that block or lower oestrogen;
- **smoking**, which MedlinePlus links with vaginal dryness;
- **low arousal during sex**, which the NHS lists among causes of vaginal dryness.

## Types and classification

GSM is usually described by the main symptoms (genital, sexual, urinary) and by severity, from mild dryness noticed only during sex to constant soreness and recurrent infections. It is usually a **long-term** condition, because the low oestrogen that causes it continues after menopause.

It is linked with:

- [pain during sex (dyspareunia)](/sexual-health/sexual-pain-disorders/dyspareunia);
- recurrent urinary tract infections;
- [pelvic organ prolapse](/sexual-health/reproductive-health/pelvic-organ-prolapse), which can occur alongside it;
- [low libido](/sexual-health/sexual-desire-libido/low-libido), often secondary to discomfort.

## Diagnosis

Diagnosis is usually based on your symptoms and an examination. A doctor or nurse will:

- ask about dryness, pain, sex, bladder symptoms, bleeding and any cancer treatment;
- gently examine the vulva and vagina, looking for pale, thin, dry or easily irritated tissue;
- check a urine sample if you have urinary symptoms;
- take swabs if infection is possible.

Blood tests for hormone levels are not usually needed.

**What else it can be:** [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [bacterial vaginosis](/sexual-health/womens-health/bacterial-vaginosis), sexually transmitted infections, [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus) or other [vulvar skin conditions](/sexual-health/womens-health/vulvar-skin-conditions), contact irritation, and, rarely, cancer of the vulva, vagina or womb (especially with bleeding).

## Conventional medical treatment

### Non-hormonal options

- **Vaginal moisturisers**, used regularly, help daily comfort.
- **Lubricants** (water-based or silicone) used during sex reduce friction. MedlinePlus notes oil-based products can damage latex condoms and diaphragms.
- **Avoiding irritants** such as perfumed soaps, washes and douches.

### Vaginal oestrogen

Low-dose oestrogen placed directly in the vagina, as a cream, pessary, tablet or ring, is the main medical treatment.

- **Effectiveness:** a 2016 Cochrane review of 30 trials found that vaginal oestrogen preparations relieved symptoms better than placebo (low-quality evidence), with no clear difference between creams, tablets and rings.
- **Safety:** the NHS states that vaginal oestrogen does not increase the risk of breast cancer, blood clots or other conditions, because very little reaches the rest of the body, and is considered safe for long-term use. The Australasian Menopause Society says it is safe for long-term use, except after breast cancer, where specialist advice is needed.
- **Urine infections:** MedlinePlus notes it may lower the risk of urinary tract infections.
- **With HRT:** MedlinePlus notes systemic hormone therapy alone may not be enough, and vaginal oestrogen can be added.

### Other options

Specialists may consider other prescription treatments that act on the vaginal tissue, and pelvic floor physiotherapy for pain or tightness. People who have had breast cancer should discuss all options with their cancer team.

## Lifestyle and prevention

- **Moisturise regularly**, not just before sex.
- **Use plenty of lubricant** and allow more time for arousal.
- **Wash the vulva with water** or an unperfumed product; avoid douches.
- **Wear breathable cotton underwear.**
- **Take time over arousal** if you are sexually active, with or without a partner; non-penetrative sex is equally valid.
- **Stop smoking.**
- **Use condoms with new partners**: the WHO notes that thinner vaginal tissue may increase the risk of HIV and other sexually transmitted infections.
- **Pelvic floor exercises** may help bladder symptoms.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies for vaginal dryness and irritation after menopause.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. There is no good evidence that homoeopathy restores the vaginal or urinary tissues.

!> Homoeopathy is not a proven treatment for GSM and should not take the place of medical assessment, especially for bleeding, recurrent urine infections or persistent pain. Effective, safe treatments such as moisturisers and vaginal oestrogen are available.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links dryness in later life with changes in the body's balance and recommends diet, oils and herbal preparations to restore moisture.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat GSM.

!> Ayurvedic products are not a substitute for medical assessment and treatment. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts. Oils and herbal preparations applied to delicate vulval and vaginal skin can irritate it, and oils can weaken latex condoms. Check with a doctor first.

## Herbal medicine: traditional use and evidence

T> Phytoestrogen-containing plants (such as soy and red clover), black cohosh and herbal creams or gels are used by some people for vaginal dryness.

S> Good clinical evidence that herbal products relieve GSM is lacking. NCCIH summaries of studies on soy, red clover and black cohosh focus mainly on hot flushes, where effects are small or inconsistent. The NHS notes there is little evidence that herbal remedies for menopause work or are safe.

!> Herbal products are not a substitute for medical care. Phytoestrogens may not be suitable for people who should avoid oestrogen, such as after breast cancer, and black cohosh has rarely been linked with liver damage. Herbal products can interact with other medicines, so check with a doctor or pharmacist before using them.

## When to see a doctor

**Routine visit:**

- dryness, soreness or itching that lasts several weeks despite self-care;
- pain during sex;
- frequent or recurrent urinary symptoms;
- you would like to discuss vaginal oestrogen or other treatments, including after cancer.

**Specialist:** a gynaecologist, menopause specialist, urogynaecologist or pelvic floor physiotherapist if symptoms do not improve.

**Prompt assessment:** any bleeding after menopause or after sex, unusual discharge, or a lump, sore or skin change on the vulva.

**Urgent:** fever with back or side pain and urinary symptoms may be a kidney infection and needs same-day care. Call 112 in India, 000 in Australia, or your local emergency number if you are very unwell.

## Frequently asked questions

### Is GSM the same as vaginal atrophy?

Yes. GSM is the newer name for vaginal atrophy or atrophic vaginitis. It reflects that low oestrogen affects the bladder and urethra as well as the vulva and vagina.

### Does it go away on its own?

Often not. The NHS notes that vaginal dryness can continue after menopause, unlike some other symptoms that ease with time. Treatment is effective and can be used long term.

### Is vaginal oestrogen safe to use for years?

The NHS and the Australasian Menopause Society describe low-dose vaginal oestrogen as safe for long-term use, because very little is absorbed. After breast cancer, the decision should be made with your cancer team.

### What is the difference between a lubricant and a moisturiser?

A lubricant is used at the time of sex to reduce friction. A vaginal moisturiser is used regularly to keep the tissue more comfortable day to day. Many people use both.

### Can GSM cause urine infections?

Low oestrogen changes the tissues around the urethra and bladder, and recurrent urinary tract infections are a recognised symptom. MedlinePlus notes vaginal oestrogen may lower the risk. See a doctor for any urine infection.

### I am on HRT; why am I still dry?

Systemic hormone therapy does not always fully treat vaginal symptoms. Vaginal oestrogen can be added alongside HRT. Talk to your doctor.

### Can younger women get GSM-type changes?

Yes. Breastfeeding, removal of the ovaries, cancer treatment and some medicines can cause similar low-oestrogen changes at any age. See our pages on low oestrogen and vaginal dryness.

### Will sex help or make it worse?

Comfortable, unhurried sex with enough arousal is usually fine, but painful sex can cause tension and more pain. Using lubricant, going slowly and treating the dryness first usually helps. Stop if it hurts and seek advice.

### Should I worry about bleeding after sex?

Light bleeding can happen with thin tissue, but it should always be checked, especially after menopause. A doctor will want to rule out other causes. Do not assume it is only dryness.`,
    references: refs(COCHRANE_VAG_OESTROGEN, MLP_VAG_DRYNESS, NHS_VAG_DRYNESS, NHS_HRT_RISKS, AMS_MHT, NHS_MENO_SYMPTOMS, NHS_MENO_TREATMENT, WHO_MENO, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["menopause-and-sexual-health", "low-oestrogen", "vaginal-dryness", "dyspareunia", "pelvic-organ-prolapse", "lichen-sclerosus"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "thyroid-and-sexual-health",
    summary: "Both an underactive and an overactive thyroid can affect desire, arousal, erections, ejaculation, periods and fertility, in all genders. Thyroid problems are common, easy to test for with a blood test, and treating them often improves sexual symptoms.",
    seoTitle: "Thyroid conditions and sexual health (all genders)",
    seoDescription: "How underactive and overactive thyroid can affect desire, erections, ejaculation, periods and fertility, how thyroid disease is tested and treated.",
    facts: `Who: people of all genders; thyroid disease is more common in women
Possible effects: low desire, erection problems, early or delayed ejaculation, period changes
Test: a simple thyroid function blood test
Treatment: often improves sexual symptoms, at least partly
Caution: some supplements can interfere with thyroid treatment`,
    body: `## Overview

**Medical terms:** hypothyroidism (underactive thyroid), hyperthyroidism (overactive thyroid), thyroid-related sexual dysfunction.

The thyroid is a butterfly-shaped gland in the front of the neck. Its hormones control how fast the body uses energy (metabolism) and affect almost every organ, including the heart, brain, ovaries and testes. When the thyroid makes too little or too much hormone, many body systems are affected, including sexual function.

This page is for **all genders**. Healthdirect Australia notes that thyroid conditions are more common in females, and the NHS notes that Hashimoto's disease, the main cause of an underactive thyroid, usually starts between 30 and 50, but anyone can be affected.

A 2020 review in *Sexual Medicine Reviews* found that men with underactive or overactive thyroid have higher rates of sexual problems, and that treating the thyroid at least partly reverses them. In women, the findings were more mixed. The authors note that most studies are small, so the evidence is limited.

For other hormone causes, see [hormonal imbalance and sexual health](/sexual-health/hormonal-health/hormonal-imbalance-and-sexual-health).

## Symptoms

### Underactive thyroid (hypothyroidism)

The NHS and healthdirect list tiredness, feeling cold, weight gain, constipation, low mood, poor concentration, dry skin and hair, hair loss, a hoarse voice, and irregular or heavy periods. Healthdirect notes it may make it harder to become pregnant, and the NHS lists an underactive thyroid among causes of low sex drive. Symptoms usually develop slowly.

Possible sexual effects:

- **low desire**;
- **erectile dysfunction** and **delayed ejaculation** in men, which the 2020 review linked with hypothyroidism;
- reduced arousal, lubrication and satisfaction in some women;
- **irregular or heavy periods** and reduced fertility.

### Overactive thyroid (hyperthyroidism)

The NHS and healthdirect list anxiety, irritability, mood swings, poor sleep, tiredness and weakness, heat sensitivity, a fast or irregular heartbeat, trembling, weight loss, a swollen neck (goitre) and changes in periods.

Possible sexual effects:

- **premature (early) ejaculation**, which the 2020 review linked with hyperthyroidism;
- **erectile dysfunction**, with mixed evidence;
- changes in desire, and sexual difficulties linked to anxiety and fatigue;
- **period changes** and reduced fertility.

!> The NHS describes thyroid storm as a sudden and life-threatening flare-up of an overactive thyroid. If someone with an overactive thyroid suddenly becomes very unwell, for example with a racing heart or confusion, get help immediately. Call 112 in India, 000 in Australia, or your local emergency number.

## Causes

**Underactive thyroid:** the NHS and healthdirect describe Hashimoto's disease (an autoimmune condition) as the most common cause, with others including thyroid surgery or radiotherapy, treatment for an overactive thyroid, some medicines (such as lithium), and iodine deficiency.

**Overactive thyroid:** the NHS says Graves' disease, an autoimmune condition, accounts for about 4 in 5 cases. Others include thyroid nodules, thyroiditis (which can follow childbirth) and some medicines such as amiodarone.

**How thyroid problems affect sex:** thyroid hormones interact with the sex hormones; the 2020 review notes, for example, lower testosterone levels in men with hypothyroidism. Tiredness, low mood and anxiety also play a part. The authors state that the exact mechanisms remain unknown.

## Risk factors

- **Being female**, for both underactive and overactive thyroid.
- **Family history** of thyroid disease.
- **Other autoimmune conditions.**
- **Recent childbirth**, which healthdirect notes can be followed by thyroiditis.
- **Previous thyroid surgery, radiotherapy or radioactive iodine.**
- **Certain medicines**, such as lithium or amiodarone.

## Types and classification

- **Overt hypothyroidism** and **subclinical hypothyroidism** (a mildly abnormal blood test with few or no symptoms).
- **Overt hyperthyroidism** and **subclinical hyperthyroidism**.
- **Autoimmune thyroid disease** (Hashimoto's, Graves'), sometimes with thyroid antibodies but normal hormone levels.
- **Thyroiditis** (inflammation of the thyroid), which healthdirect notes can follow childbirth, viral infections or some medicines.

The 2020 review notes evidence for sexual effects is strongest for overt (clear-cut) thyroid disease; findings for subclinical disease and thyroid antibodies alone are conflicting.

## Diagnosis

A thyroid problem is diagnosed with a **thyroid function blood test**, which measures thyroid-stimulating hormone (TSH) and thyroxine (T4). Healthdirect notes it may also check for thyroid antibodies.

A doctor will also:

- ask about energy, weight, mood, periods, fertility, sexual function, medicines and family history;
- examine the neck;
- refer you to an endocrinologist for further tests (such as a thyroid scan or ultrasound) if the cause of an overactive thyroid is unclear.

When sexual problems are the main concern, a doctor may check thyroid function alongside other tests such as testosterone, prolactin and blood sugar.

**What else it can be:** depression, anxiety, [low testosterone](/sexual-health/hormonal-health/low-testosterone), [diabetes](/sexual-health/sexual-performance/diabetes-and-sexual-health), medicine side effects, [menopause](/sexual-health/womens-health/menopause-and-sexual-health), or relationship and stress factors.

## Conventional medical treatment

**Underactive thyroid:** treated with thyroid hormone replacement, usually taken long term, with regular blood tests to get the dose right. The NHS and healthdirect warn that the wrong dose can cause side effects, including symptoms of an overactive thyroid.

**Overactive thyroid:** the NHS describes three main options, usually chosen with an endocrinologist:

- **anti-thyroid medicines** to reduce hormone production, sometimes with beta-blockers for palpitations and tremor;
- **radioactive iodine**, which may later leave the thyroid underactive;
- **surgery** to remove some or all of the thyroid.

**Sexual symptoms:** the 2020 review found that treating hypo- or hyperthyroidism generally improved erectile function in men, and treating hyperthyroidism improved premature ejaculation. In women, treatment improved some areas such as desire and satisfaction, though not always all. If sexual problems continue once thyroid levels are stable, other treatments for erections, ejaculation, dryness or desire, and sex or relationship therapy, can help.

**Pregnancy:** healthdirect advises anyone planning a pregnancy, pregnant or breastfeeding to see their doctor or endocrinologist, as thyroid treatment may need adjusting.

## Lifestyle and prevention

Most thyroid disease cannot be prevented, but you can support your health and treatment:

- **take thyroid treatment as prescribed** and attend blood tests;
- **tell your doctor about all supplements**, as some can affect thyroid treatment;
- **eat a balanced diet**;
- **stay active, sleep well and manage stress**;
- **avoid smoking** and limit alcohol for your general health;
- **talk with your partner** while treatment takes effect; sexual symptoms may take time to improve.

## Homoeopathy: traditional use and evidence

T> Homoeopaths offer individualised remedies for symptoms such as tiredness, weight change and low desire that may be linked with thyroid problems.

S> NCCIH reports that Australia's National Health and Medical Research Council found no reliable evidence in 2015 that homoeopathy is effective for any health condition. Homoeopathy cannot correct thyroid hormone levels.

!> Homoeopathy is not a treatment for thyroid disease and must not take the place of thyroid testing or prescribed treatment. Untreated thyroid disease can affect the heart, bones, pregnancy and mental health. Do not change your thyroid medicine without your doctor.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally addresses symptoms such as fatigue, weight change and low vitality with diet, routine, yoga and herbal or mineral preparations. Ashwagandha is one herb traditionally used for vitality and stress.

S> NCCIH notes that there are few well-designed clinical trials of Ayurveda and little scientific evidence for most uses. There is no reliable evidence that Ayurvedic preparations treat thyroid disease.

!> Ayurvedic products are not a substitute for thyroid treatment. NCCIH states that ashwagandha is not recommended for people with thyroid disorders and may interact with thyroid hormone medicines. NCCIH also warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts. Tell your doctor about any product you take.

## Herbal medicine: traditional use and evidence

T> Various herbs, seaweed-based and "thyroid support" products are sold to boost energy, metabolism or libido.

S> Good clinical evidence that herbal products treat thyroid disease or thyroid-related sexual problems is lacking. NCCIH warns that what is on a supplement label may not be what is in the product, and that products sold for sexual enhancement may contain hidden prescription drugs.

!> Herbal products are not a substitute for medical care. Healthdirect notes that iodine supplements are among the triggers of thyroiditis, and NCCIH notes that ashwagandha may interact with thyroid medicines. Speak to a doctor or pharmacist before using any product.

## When to see a doctor

**Routine visit:**

- low desire, erection or ejaculation problems, vaginal dryness or period changes, together with tiredness, weight change, feeling cold or hot, or mood changes;
- a swelling in the neck;
- difficulty conceiving;
- you have thyroid disease and sexual symptoms continue despite treatment.

**Specialist:** an endocrinologist for an overactive thyroid or difficult-to-control thyroid disease; a urologist, gynaecologist or sex therapist for persistent sexual symptoms.

**Prompt help:** a very fast or irregular heartbeat, marked weight loss, or eye pain, swelling or vision changes.

**Emergency:** a sudden severe worsening of symptoms, such as a racing heart or confusion, chest pain or fainting. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can an underactive thyroid lower my sex drive?

Yes. The NHS lists an underactive thyroid among causes of low sex drive. Tiredness, low mood and hormone changes all play a part. Treatment often helps.

### Can thyroid problems cause erectile dysfunction?

Research links both underactive and overactive thyroid with erection problems in men, more consistently for underactive thyroid. Treating the thyroid generally improves erections. Erection problems have many causes, so a full check is worthwhile.

### Is there a link between thyroid and premature ejaculation?

Studies have linked an overactive thyroid with early ejaculation and an underactive thyroid with delayed ejaculation. Treating the overactive thyroid has been found to improve early ejaculation. Evidence comes mostly from small studies.

### Can thyroid disease affect periods and fertility?

Yes. Both conditions can change periods, and healthdirect notes an underactive thyroid can make it harder to become pregnant. If you are planning a pregnancy, your doctor may check and adjust treatment.

### How long after treatment will my sex life improve?

It varies. Thyroid levels can take weeks to months to settle, and sexual symptoms may improve gradually. If problems continue once levels are stable, other causes and treatments should be considered.

### Should everyone with a sexual problem have a thyroid test?

Not always, but doctors often check thyroid function when sexual symptoms come with tiredness, weight change, mood change or period changes. It is a simple blood test. Ask your doctor if you are concerned.

### Is ashwagandha safe if I have thyroid disease?

NCCIH states that ashwagandha is not recommended for people with thyroid disorders and may interact with thyroid medicines. Speak to your doctor before using it or any other supplement.

### Can thyroid problems start after having a baby?

Yes. Healthdirect notes that thyroiditis (inflammation of the thyroid) can follow childbirth. Tell your doctor if you feel unwell, very tired or anxious in the months after birth.

### Does thyroid disease affect men and women differently?

Thyroid disease is more common in women. Research on sexual effects is clearer in men, where erection and ejaculation problems are well described. In women, effects on desire, arousal and satisfaction have been found in some studies but not all.`,
    references: refs(NHS_HYPO, NHS_HYPER, HD_HYPO, HD_HYPER, BATES_THYROID, NHS_LIBIDO, NCCIH_ASHWAGANDHA, NCCIH_SUPPLEMENTS, NCCIH_HOMEOPATHY, NCCIH_AYURVEDA),
    related: ["hormonal-imbalance-and-sexual-health", "erectile-dysfunction", "premature-ejaculation", "delayed-ejaculation", "low-libido", "female-infertility"],
  },
];
