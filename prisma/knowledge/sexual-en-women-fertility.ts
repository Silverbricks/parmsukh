import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: women's fertility (female infertility, ovulation disorders, blocked fallopian tubes, diminished ovarian
// reserve, recurrent pregnancy loss). Education only: no fertility promises (Drugs and Magic Remedies Act, India).

const WHO_INFERTILITY = "Infertility (fact sheet) – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/infertility";
const NHS_INF = "Infertility – NHS (UK), 2023. https://www.nhs.uk/conditions/infertility/";
const NHS_INF_CAUSES = "Infertility: causes – NHS (UK), 2023. https://www.nhs.uk/conditions/infertility/causes/";
const NHS_INF_DIAG = "Infertility: diagnosis – NHS (UK), 2023. https://www.nhs.uk/conditions/infertility/diagnosis/";
const NHS_INF_TREAT = "Infertility: treatment – NHS (UK), 2023. https://www.nhs.uk/conditions/infertility/treatment/";
const HD_INF = "Infertility – healthdirect Australia, 2025. https://www.healthdirect.gov.au/infertility";
const MEDLINE_INF = "Infertility – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2025. https://medlineplus.gov/ency/article/001191.htm";
const COCHRANE_ANTIOX = "Antioxidants for female subfertility (Vitamins and minerals for subfertility in women) – Cochrane review, 2020. https://www.cochrane.org/CD007807/MENSTR_antioxidants-female-subfertility";
const CC_ANOVULATION = "Anovulation – Cleveland Clinic, 2024. https://my.clevelandclinic.org/health/diseases/21698-anovulation";
const MSD_OVULATORY = "Ovulatory dysfunction – MSD Manual Professional Edition, 2026. https://www.msdmanuals.com/professional/gynecology-and-obstetrics/infertility-and-recurrent-pregnancy-loss/ovulatory-dysfunction";
const NHS_PMOS = "Polyendocrine metabolic ovarian syndrome (PMOS, formerly PCOS) – NHS (UK), 2026. https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/";
const NCCIH_CHASTEBERRY = "Chasteberry: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2025. https://www.nccih.nih.gov/health/chasteberry";
const CC_HYDROSALPINX = "Hydrosalpinx – Cleveland Clinic, 2026. https://my.clevelandclinic.org/health/diseases/24437-hydrosalpinx";
const MSD_TUBES = "Infertility problems with the fallopian tubes and abnormalities in the pelvis – MSD Manual Consumer Version, 2025. https://www.msdmanuals.com/home/women-s-health-issues/infertility-and-recurrent-miscarriage/infertility-problems-with-the-fallopian-tubes-and-abnormalities-in-the-pelvis";
const NHS_PID = "Pelvic inflammatory disease – NHS (UK), 2025. https://www.nhs.uk/conditions/pelvic-inflammatory-disease-pid/";
const NHS_ECTOPIC = "Ectopic pregnancy – NHS (UK), 2022. https://www.nhs.uk/conditions/ectopic-pregnancy/";
const HD_ECTOPIC = "Ectopic pregnancy – healthdirect Australia, 2025. https://www.healthdirect.gov.au/ectopic-pregnancy";
const ASRM_RESERVE_FACTS = "Ovarian reserve (predicting fertility potential in women), patient fact sheet – American Society for Reproductive Medicine (ReproductiveFacts.org), 2023. https://reproductivefacts.org/news-and-publications/fact-sheets-and-infographics/ovarian-reserve-predicting-fertility-potential-in-women";
const ASRM_RESERVE_OPINION = "Testing and interpreting measures of ovarian reserve: a committee opinion – American Society for Reproductive Medicine, 2020. https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/";
const MSD_EGGS = "Infertility problems with eggs (decreased ovarian reserve) – MSD Manual Consumer Version, 2024. https://www.msdmanuals.com/en-in/home/women-s-health-issues/infertility/problems-with-eggs";
const MSD_DOR = "Diminished ovarian reserve – MSD Manual Professional Edition, 2024. https://www.msdmanuals.com/professional/gynecology-and-obstetrics/infertility-and-recurrent-pregnancy-loss/diminished-ovarian-reserve";
const NCCIH_ASHWAGANDHA = "Ashwagandha: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2023. https://www.nccih.nih.gov/health/ashwagandha";
const ESHRE_RPL_PAPER = "ESHRE guideline: recurrent pregnancy loss: an update in 2022 – Human Reproduction Open (ESHRE Guideline Group on RPL), 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC9982362";
const ESHRE_RPL_PAGE = "Guideline on the management of recurrent pregnancy loss – European Society of Human Reproduction and Embryology, 2023. https://www.eshre.eu/Guidelines-and-Legal/Guidelines/Recurrent-pregnancy-loss";
const RCOG_RM = "Recurrent miscarriage (patient information) – Royal College of Obstetricians and Gynaecologists, 2023. https://www.rcog.org.uk/for-the-public/browse-our-patient-information/recurrent-miscarriage/";
const HD_MISCARRIAGE = "Miscarriage – healthdirect Australia, 2025. https://www.healthdirect.gov.au/miscarriage";
const MSD_RM = "Recurrent miscarriage – MSD Manual Consumer Version, 2024. https://www.msdmanuals.com/home/women-s-health-issues/infertility-and-recurrent-miscarriage/recurrent-miscarriage";
const NHS_MISCARRIAGE = "Miscarriage – NHS (UK), 2026. https://www.nhs.uk/conditions/miscarriage/";
const NCCIH_SUPPLEMENTS = "Using dietary supplements wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely";
const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const refs = (...lines: string[]) => lines.join("\n");

const ECTOPIC_BOX = `E> If you could be pregnant and have sudden, sharp or severe pain low in your tummy (often on one side), pain at the tip of a shoulder, heavy bleeding, or you feel very dizzy, faint or look very pale, this may be an ectopic pregnancy and is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department now.

[[find-help]]`;

export const SH_WOMEN_FERTILITY: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "female-infertility",
    summary: "Female infertility means difficulty getting pregnant because of a problem with ovulation, the fallopian tubes, the womb or hormones. It is common, often has a cause that can be found, and there are many ways to be assessed and supported. Fertility involves both partners, so both are usually checked.",
    seoTitle: "Female infertility: causes, tests and treatment options",
    seoDescription: "What female infertility is, common causes, when to seek advice, how it is assessed and treated, and what research says about traditional approaches.",
    facts: `Definition: no pregnancy after 12 months or more of regular unprotected sex (WHO)
How common: about 1 in 6 people of reproductive age worldwide experience infertility in their lifetime (WHO)
See a doctor: after 12 months of trying, or after 6 months if you are 35 or older
Urgent: severe tummy pain, shoulder-tip pain or fainting when you could be pregnant`,
    body: `## Overview

**Medical name:** female infertility (female factor infertility). **Common names:** difficulty getting pregnant, trouble conceiving, subfertility.

The World Health Organization (WHO) defines infertility as not achieving a pregnancy after 12 months or more of regular unprotected sex. It is called **primary** if a person has never been pregnant and **secondary** if they have been pregnant before. Female infertility is infertility linked to the female reproductive system: the ovaries (which release eggs), the fallopian tubes (which carry the egg to the womb), the womb (uterus) and the hormones that control them.

Infertility is common. WHO estimates that about 1 in 6 people of reproductive age worldwide experience it at some point in their lives. healthdirect Australia reports that it affects about 1 in 6 Australian couples who are trying to conceive, and the NHS says that around 1 in 7 couples may have difficulty conceiving.

Fertility is a shared matter. Problems can be found in either partner, in both, or in neither, so a male partner is usually assessed at the same time (see [male infertility](/sexual-health/fertility-infertility/male-infertility)).

i> Not getting pregnant straight away is normal. The NHS reports that more than 8 in 10 couples where the woman is under 40 conceive within a year of regular unprotected sex.

## Symptoms

The main sign of infertility is not becoming pregnant. Many people have no other symptoms. Some have signs that point to a possible cause:

- **irregular, very infrequent or absent periods**, which can mean eggs are not being released regularly (see [ovulation disorders](/sexual-health/fertility-infertility/ovulation-disorders));
- **very painful periods, pain during sex or long-term pelvic pain**, which can occur with [endometriosis](/sexual-health/reproductive-health/endometriosis);
- **very heavy periods**, which can occur with [uterine fibroids](/sexual-health/reproductive-health/uterine-fibroids);
- **excess hair growth, acne or weight changes**, which can occur with [polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome);
- **hot flushes or periods stopping before 40**, which can point to [premature ovarian insufficiency](/sexual-health/fertility-infertility/premature-ovarian-insufficiency);
- **repeated pregnancy losses** (see [recurrent pregnancy loss](/sexual-health/fertility-infertility/recurrent-pregnancy-loss)).

Infertility can also bring emotional strain: worry, sadness, guilt, stress in the relationship and changes in sexual desire. These are common and understandable (see [sexual difficulties linked to fertility problems](/sexual-health/fertility-infertility/fertility-related-sexual-difficulties)).

## Causes

WHO groups female causes into four main areas:

- **Tubal problems:** blocked or damaged fallopian tubes, often after untreated sexually transmitted infections, pelvic infection or surgery (see [blocked fallopian tubes](/sexual-health/fertility-infertility/blocked-fallopian-tubes)).
- **Womb problems:** conditions such as endometriosis, fibroids or a womb that formed differently before birth.
- **Ovarian problems:** such as polycystic ovary syndrome and other problems with egg development or release, and a reduced number of eggs (see [diminished ovarian reserve](/sexual-health/fertility-infertility/diminished-ovarian-reserve)).
- **Hormonal (endocrine) problems:** imbalances in the hormones made by the brain's hypothalamus and pituitary gland, the thyroid and other glands.

The NHS adds problems with cervical mucus, scarring from pelvic or cervical surgery, and sterilisation. It also lists some medicines and drugs that can affect fertility, including long-term or high-dose non-steroidal anti-inflammatory medicines, chemotherapy, some antipsychotic medicines, and illegal drugs such as cannabis and cocaine. Do not stop a prescribed medicine on your own; talk to your doctor if you are planning a pregnancy.

In about a quarter of cases, the NHS says, no cause is found (see [unexplained infertility](/sexual-health/fertility-infertility/unexplained-infertility)).

## Risk factors

- **Age:** fertility declines with age. MedlinePlus notes that it begins to fall around age 35.
- **Weight:** being very overweight or underweight, or having an eating disorder, can affect ovulation.
- **Sexually transmitted infections**, especially [chlamydia](/sexual-health/sti-genital-infections/chlamydia), which can damage the tubes without causing symptoms.
- **Smoking**, including passive smoking, and heavy drinking.
- **Excessive exercise** and poor nutrition.
- **Severe stress**, which the NHS notes can affect ovulation in severe cases.
- **Previous pelvic surgery, pelvic infection or tubal sterilisation.**
- **Long-term conditions** such as thyroid disease, diabetes, autoimmune and blood-clotting disorders (MedlinePlus).

## Types and classification

- **Primary infertility:** never having been pregnant.
- **Secondary infertility:** difficulty conceiving again after a previous pregnancy.
- **By cause:** ovulatory, tubal, uterine, cervical, hormonal, or unexplained. healthdirect notes that ovulation problems are involved in about 40% of female infertility.
- **Combined factors:** more than one cause, or causes in both partners, are common.

## Diagnosis

A GP or gynaecologist will ask about your periods, past pregnancies, sexual health, medicines, lifestyle and how long you have been trying, and will usually examine you. A partner is usually asked to have a semen test. The NHS and MedlinePlus describe tests such as:

- **a blood test for progesterone** in the second half of the cycle to check whether you are ovulating, and other hormone tests (for example thyroid hormones, and the hormones that stimulate the ovaries);
- **a test for chlamydia**, which can affect fertility;
- **a pelvic ultrasound scan**, often transvaginal, to look at the womb and ovaries;
- **tests of the fallopian tubes**, such as a hysterosalpingogram (an X-ray with dye) or a contrast ultrasound;
- **laparoscopy** (keyhole surgery with a camera), usually only if a problem such as endometriosis or tubal damage is likely.

**What else it can be:** a male factor, timing of sex away from the fertile window, an early pregnancy loss that went unnoticed, or a general health condition affecting hormones.

## Conventional medical treatment

Treatment depends on the cause, your age and how long you have been trying. The NHS and healthdirect describe three main approaches:

- **Medicines** to help the ovaries release eggs (ovulation induction), and treatment of underlying conditions such as thyroid problems or high prolactin.
- **Surgery**, for example to treat endometriosis, remove some fibroids or polyps, or treat tubal problems in selected cases.
- **Assisted conception**, such as intrauterine insemination (IUI, placing prepared sperm into the womb) or in vitro fertilisation (IVF, where eggs are fertilised in a laboratory and an embryo is placed in the womb). Donor eggs, donor sperm or surrogacy are options for some people.

Treatments have risks. The NHS lists multiple pregnancy (twins or more) and a slightly raised risk of ectopic pregnancy with IVF. Fertility treatment cannot ensure a pregnancy, and success depends strongly on age and cause. Choose a licensed clinic and ask for clear information about likely outcomes, risks and costs.

MedlinePlus notes that as many as 1 in 5 couples diagnosed with infertility eventually become pregnant without treatment.

## Lifestyle and prevention

- **Healthy weight:** aim for a weight that is healthy for you; the NHS notes that a body mass index of 30 or more reduces fertility.
- **Stop smoking** and avoid alcohol when trying to conceive (NHS).
- **Timing:** the NHS says that having sex every 2 to 3 days without contraception means most people aged 39 or under will conceive within a year, without needing to time sex exactly.
- **Supplements before pregnancy:** the NHS advises folic acid when trying to conceive; ask a doctor or pharmacist what is right for you.
- **Protect against infections:** use condoms with new partners and get tested for sexually transmitted infections, as untreated infections can damage the tubes.
- **Look after your wellbeing:** fertility worries can affect mood, sleep and intimacy. Counselling, support groups and open conversations between partners help many people.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms and constitution. Some people consult homoeopaths when trying to conceive, often hoping for a gentle, whole-person approach.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific health condition, and that Australia's National Health and Medical Research Council found no reliable evidence that it is effective for any condition (2015). The NHS states that there is no evidence that complementary therapies are effective for fertility problems.

!> Homoeopathy is not a proven treatment for infertility and should not delay assessment by a doctor, especially if you are 35 or older, when time matters. Tell your fertility team about any remedy you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional medicine system of India, sees fertility as linked to overall balance, digestion and healthy reproductive tissue. Traditional care combines diet, daily routine, yoga, cleansing practices and plant-based preparations, some of which have been used for centuries as women's reproductive tonics.

S> NCCIH notes that few well-designed clinical trials have tested Ayurvedic approaches and that there is little scientific evidence for most uses. There is no good clinical evidence that any Ayurvedic preparation improves the chance of pregnancy.

!> Ayurvedic care is not a substitute for medical assessment or fertility treatment. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts, which is a particular concern if you may become pregnant. Speak to your doctor before taking any product, and do not change prescribed treatment without advice.

## Herbal medicine: traditional use and evidence

T> Many cultures have used plants and nutritional supplements to support the menstrual cycle and fertility, and "fertility" supplements are widely sold.

S> A 2020 Cochrane review of 63 trials found low- to very low-quality evidence that antioxidant supplements may improve clinical pregnancy rates in women with fertility problems, and was uncertain whether they increase live births. NCCIH notes that many supplements have not been tested in pregnancy, that labels may not match contents, and that supplements can interact with medicines.

!> No herbal product or supplement has been shown to reliably help people get pregnant, and herbal care is no substitute for medical assessment. Some herbs are unsafe in early pregnancy, which you may not yet know about. Tell your doctor about every supplement you take, especially if you are having fertility treatment.

## When to see a doctor

- **Routine:** after 12 months of trying if you are under 35, or after 6 months if you are 35 or older (healthdirect).
- **Sooner:** if your periods are irregular or absent, you have very painful periods or pain during sex, you have had pelvic infection, surgery or cancer treatment, or you or your partner know of a possible fertility problem.
- **Specialist:** a GP can refer you to a gynaecologist or fertility clinic for further tests and treatment.
- **Support:** if fertility worries are affecting your mood or relationship, ask about counselling.

${ECTOPIC_BOX}

## Frequently asked questions

### How long should we try before seeing a doctor?

healthdirect advises seeing a doctor after 12 months of trying if you are under 35, or after 6 months if you are 35 or older. See a doctor sooner if you have irregular periods, known health conditions, or other concerns. Both partners should be assessed.

### Is infertility always the woman's problem?

No. Causes can be found in either partner, in both, or in neither. Male partners are usually offered a semen test early in assessment.

### Does age really affect fertility?

Yes. Fertility declines with age, and MedlinePlus notes it begins to fall around 35. Age also affects how well fertility treatment works, which is why earlier assessment is advised from 35.

### Can stress cause infertility?

The NHS notes that severe stress can affect ovulation and also affects relationships and sex drive. Stress is rarely the only cause, and infertility itself is stressful. Support and counselling can help with both.

### Can I still get pregnant without treatment?

Many people can. MedlinePlus reports that as many as 1 in 5 couples diagnosed with infertility eventually conceive without treatment. Your doctor can explain your own situation.

### Does having had chlamydia affect fertility?

Untreated chlamydia can spread to the fallopian tubes and cause scarring, sometimes without any symptoms. Testing and prompt treatment lower this risk. Tell your doctor if you have had pelvic infection.

### Is IVF the only option?

No. Depending on the cause, options include treating an underlying condition, medicines to help ovulation, surgery and IUI as well as IVF. Your specialist will explain which options suit your situation.

### Are fertility supplements worth taking?

Evidence is limited. A Cochrane review found low-quality evidence that antioxidants may improve pregnancy rates, and was uncertain about live births. The NHS advises folic acid when trying to conceive; ask a doctor or pharmacist before taking anything else.

### Can herbal or traditional remedies help me get pregnant?

There is no good evidence that homoeopathic, Ayurvedic or herbal remedies improve the chance of pregnancy, and some products carry risks. They should never delay medical assessment. Always tell your doctor what you are taking.

### Where can I find emotional support?

Fertility clinics usually offer counselling, and many countries have patient support groups. Talking with your partner, friends or a counsellor can ease the strain. See [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health) for more.`,
    references: refs(
      WHO_INFERTILITY,
      NHS_INF,
      NHS_INF_CAUSES,
      NHS_INF_DIAG,
      NHS_INF_TREAT,
      HD_INF,
      MEDLINE_INF,
      COCHRANE_ANTIOX,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["ovulation-disorders", "blocked-fallopian-tubes", "diminished-ovarian-reserve", "unexplained-infertility", "male-infertility", "polycystic-ovary-syndrome"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "ovulation-disorders",
    summary: "An ovulation disorder means the ovaries release an egg irregularly or not at all (anovulation). It is one of the most common causes of difficulty getting pregnant. Irregular or absent periods are the main sign, and the cause, often a hormone imbalance, can usually be found and treated.",
    seoTitle: "Ovulation disorders and anovulation: causes and treatment",
    seoDescription: "Why ovulation can stop or become irregular, common causes such as PCOS and thyroid problems, how it is tested, treatment options and traditional approaches.",
    facts: `Also called: anovulation, ovulatory dysfunction
Main sign: irregular, infrequent or absent periods
Most common cause: polycystic ovary syndrome (PCOS, also called PMOS)
See a doctor: if periods are irregular or stop, or you are not conceiving`,
    body: `## Overview

**Medical name:** ovulatory dysfunction; **anovulation** when no egg is released and **oligo-ovulation** when eggs are released only occasionally. **Common names:** not ovulating, irregular ovulation.

Ovulation is the release of a mature egg from an ovary, usually once in each menstrual cycle. It is controlled by hormones from the hypothalamus and pituitary gland in the brain and by the ovaries themselves. An ovulation disorder means this process is irregular or has stopped. It belongs to the reproductive and hormonal (endocrine) systems and affects women and anyone with ovaries.

Ovulation problems are a leading cause of female infertility. Cleveland Clinic states that anovulation causes about 30% of infertility cases, and healthdirect Australia reports that ovulatory disorders are involved in about 40% of female infertility.

## Symptoms

Cleveland Clinic and the MSD Manual describe:

- **irregular or infrequent periods**, or periods that stop altogether (amenorrhoea);
- **unusually heavy or very light bleeding**, or bleeding at unpredictable times;
- **no change in cervical mucus** mid-cycle (the clear, stretchy mucus that often appears around ovulation);
- **difficulty getting pregnant.**

Depending on the cause, there may be other signs: acne, extra facial or body hair and weight gain (with PCOS); milky nipple discharge or headaches (with high prolactin); tiredness, feeling cold or weight change (with thyroid problems); or hot flushes and vaginal dryness (with premature ovarian insufficiency).

A regular period does not always mean ovulation is happening, and some people with ovulation problems notice no symptoms until they try to conceive.

## Causes

Most ovulation disorders are caused by hormone imbalances. Common causes include:

- **Polycystic ovary syndrome (PCOS):** the most common cause. The NHS now also calls it polyendocrine metabolic ovarian syndrome (PMOS) and explains that the ovaries often do not release an egg each month. Cleveland Clinic states it causes about 70% of anovulation cases. See [polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome).
- **Hypothalamic causes (functional hypothalamic amenorrhoea):** the brain reduces the signals that drive ovulation, often linked to very low body weight, intense long-term exercise, eating disorders or severe stress.
- **High prolactin (hyperprolactinaemia):** from a benign pituitary growth (prolactinoma), some medicines or breastfeeding.
- **Thyroid problems:** both an underactive and an overactive thyroid can stop ovulation (NHS). See [thyroid conditions and sexual health](/sexual-health/hormonal-health/thyroid-and-sexual-health).
- **[Premature ovarian insufficiency](/sexual-health/fertility-infertility/premature-ovarian-insufficiency):** the ovaries stop working normally before 40.
- **Other conditions and medicines:** diabetes, obesity, depression, and some hormonal medicines (MSD Manual).
- **Natural life stages:** ovulation is often irregular in the first years after periods start, during breastfeeding, and in the years before menopause.

## Risk factors

- being significantly overweight or underweight;
- very intense exercise or rapid weight loss;
- severe or long-lasting stress;
- thyroid disease, diabetes or pituitary problems;
- some medicines that raise prolactin or affect hormones;
- approaching menopause.

## Types and classification

- **Anovulation:** no ovulation.
- **Oligo-ovulation:** infrequent or irregular ovulation.
- **By where the problem starts:** in the hypothalamus or pituitary gland (low stimulating hormones), in the ovary itself (as in PCOS or premature ovarian insufficiency), or from other hormone problems such as thyroid disease or high prolactin.
- **Temporary or long-term:** for example, anovulation linked to weight loss or breastfeeding may resolve, while PCOS is usually long-term.

## Diagnosis

A doctor will ask about your periods, weight changes, exercise, stress, medicines and any symptoms such as hair growth or nipple discharge. Tests described by Cleveland Clinic, the MSD Manual and the NHS include:

- **a progesterone blood test** in the second half of the cycle to confirm whether ovulation has happened;
- **home ovulation (LH) urine kits**, which detect the hormone surge before ovulation;
- **blood tests** for thyroid hormones, prolactin, the hormones that stimulate the ovaries (FSH and LH), and male-type hormones (androgens);
- **a pelvic ultrasound scan** to look at the ovaries and womb lining and to follow egg development.

Body temperature charting is sometimes used but, the MSD Manual notes, is often inaccurate.

**What else it can be:** pregnancy, early menopause, a womb condition causing irregular bleeding, side effects of hormonal contraception, or a condition outside the reproductive system.

## Conventional medical treatment

Treatment aims at the cause and at your goals, whether that is regular cycles, managing symptoms or becoming pregnant.

- **Lifestyle changes:** reaching a healthier weight (gaining or losing), adjusting very intense exercise and managing stress can restore ovulation for some people.
- **Treating the underlying condition:** for example, thyroid medicine for an underactive thyroid, or medicines that lower prolactin.
- **Ovulation induction:** medicines that help the ovaries release an egg, such as aromatase inhibitors, anti-oestrogens and, if these do not work, injected gonadotrophins (hormones that stimulate the ovaries). The MSD Manual notes that insulin-sensitising medicine may be added for some people with PCOS.
- **Laparoscopic ovarian drilling** for PCOS in some cases where medicines have not worked (NHS).
- **Assisted conception** such as IUI or IVF if other treatments do not lead to pregnancy.

Ovulation medicines need medical monitoring. The MSD Manual describes risks including multiple pregnancy and ovarian hyperstimulation syndrome (an over-response of the ovaries that can occasionally be serious). Never take fertility medicines without a prescription and supervision.

## Lifestyle and prevention

- **Weight:** for people with PCOS who are overweight, modest weight loss can help restore cycles; for people who are underweight, regaining weight helps restore hormone signals.
- **Balanced activity:** regular exercise is healthy, but very intense training with low energy intake can switch off ovulation.
- **Nutrition:** regular, balanced meals with enough energy; seek specialist help for disordered eating.
- **Stress and sleep:** good sleep and stress management support hormone balance.
- **Smoking and alcohol:** stopping smoking and avoiding alcohol are advised when trying to conceive (NHS).
- **Track your cycle:** keeping a note of your periods helps your doctor spot a problem early.

## Homoeopathy: traditional use and evidence

T> Homoeopaths may offer individualised remedies for irregular periods or difficulty conceiving, based on a person's overall symptoms.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition (2015). There is no good evidence that homoeopathy restores ovulation.

!> Homoeopathy does not take the place of medical assessment. Irregular or absent periods can have causes, such as thyroid disease, a pituitary growth or premature ovarian insufficiency, that need proper diagnosis and treatment.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally links irregular cycles to imbalance of the body's doshas and to digestion and metabolism. Traditional care emphasises diet, regular routines, yoga and plant-based preparations.

S> NCCIH notes that few well-designed clinical trials have tested Ayurvedic approaches and that there is little scientific evidence for most uses. There is no reliable evidence that any Ayurvedic preparation restores ovulation.

!> Ayurvedic care is no substitute for diagnosis and treatment of the cause. Some Ayurvedic products have been found to contain lead, mercury or arsenic, which is a concern if you may become pregnant. Check with your doctor before taking any product, and do not change prescribed medicines without advice.

## Herbal medicine: traditional use and evidence

T> Chasteberry (*Vitex agnus-castus*) has a long history of traditional use for gynaecological complaints and is promoted today for menstrual problems and infertility.

S> NCCIH states that there is not enough reliable evidence to know whether chasteberry helps with infertility, and that its use in pregnancy or breastfeeding may be unsafe. It may not be safe for people with breast, uterine or ovarian cancer.

!> Herbal products are not a proven treatment for ovulation disorders and can affect hormones in ways that are hard to predict. Do not use them alongside fertility medicines without your doctor's advice, and stop and seek advice if you think you are pregnant.

## When to see a doctor

- **Routine:** if your periods are irregular, very infrequent or have stopped (and you are not pregnant), or you have been trying to conceive for 12 months (6 months if 35 or older).
- **Sooner:** if you also have milky nipple discharge, headaches or changes in vision, hot flushes before 40, rapid unexplained weight change, or signs of an eating disorder.
- **Specialist:** a gynaecologist, endocrinologist or fertility specialist may be involved depending on the cause.
- **Urgent:** severe pelvic pain, very heavy bleeding, or feeling faint, especially while taking fertility medicines or if you could be pregnant.

${ECTOPIC_BOX}

## Frequently asked questions

### Can I have periods without ovulating?

Yes. Cleveland Clinic notes that having a period does not always mean you have ovulated; bleeding can happen without an egg being released. A progesterone blood test or ovulation kit can help show whether you are ovulating.

### How do I know if I am ovulating?

Regular cycles and mid-cycle changes in cervical mucus are signs, and home LH urine kits can detect the hormone surge before ovulation. A progesterone blood test arranged by a doctor is a more reliable check.

### What is the most common cause of not ovulating?

Polycystic ovary syndrome (PCOS), which the NHS now also calls PMOS. Cleveland Clinic states it causes about 70% of anovulation cases. Thyroid problems, high prolactin and very low body weight are other causes.

### Can exercise stop ovulation?

Very intense, long-term exercise, especially with low food intake or low body weight, can reduce the brain's signals to the ovaries and stop ovulation. This often improves when energy intake and training are balanced.

### Can stress stop my periods?

Severe stress can disrupt the hormones that control ovulation. A doctor should still check for other causes, as stress is not always the explanation.

### Will losing weight help with PCOS?

For people with PCOS who are overweight, losing some weight can help restore regular ovulation in some cases. Your doctor or a dietitian can help you plan safe, realistic changes.

### Are fertility tablets safe?

Ovulation medicines are widely used but need a prescription and monitoring. Risks include multiple pregnancy and ovarian hyperstimulation syndrome. Never take them without medical supervision.

### Does irregular ovulation mean I cannot get pregnant?

No. Many people with ovulation problems conceive, some without treatment and some with help. A doctor can find the cause and explain the options.

### Can herbs such as chasteberry help?

NCCIH states there is not enough reliable evidence to know whether chasteberry helps with infertility, and it may be unsafe in pregnancy. Talk to your doctor before using any herbal product, especially with fertility medicines.`,
    references: refs(
      CC_ANOVULATION,
      MSD_OVULATORY,
      NHS_PMOS,
      NHS_INF_CAUSES,
      NHS_INF_TREAT,
      HD_INF,
      NCCIH_CHASTEBERRY,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["female-infertility", "polycystic-ovary-syndrome", "premature-ovarian-insufficiency", "thyroid-and-sexual-health", "diminished-ovarian-reserve"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "blocked-fallopian-tubes",
    summary: "Blocked or damaged fallopian tubes can stop an egg and sperm from meeting, causing difficulty getting pregnant, and raise the risk of an ectopic pregnancy. It often causes no symptoms. Common causes include past pelvic infection and endometriosis, and tests can check whether the tubes are open.",
    seoTitle: "Blocked fallopian tubes: causes, tests and treatment",
    seoDescription: "How fallopian tubes become blocked, why it affects fertility and ectopic pregnancy risk, tests such as HSG, treatment options and traditional approaches.",
    facts: `Also called: tubal factor infertility, fallopian tube blockage, hydrosalpinx (fluid-filled tube)
Common signs: often none; sometimes pelvic pain
Main causes: pelvic inflammatory disease (often from chlamydia or gonorrhoea), endometriosis, surgery
Urgent: severe tummy pain, shoulder-tip pain or fainting when you could be pregnant`,
    body: `## Overview

**Medical name:** tubal occlusion or tubal factor infertility; a blocked tube filled with fluid is called a **hydrosalpinx**. **Common names:** blocked tubes, fallopian tube blockage.

The fallopian tubes are two narrow tubes that run from the womb towards the ovaries. Each month an egg released from an ovary is picked up by a tube, where it may meet sperm and be fertilised; the early embryo then travels down the tube to the womb. If a tube is blocked, scarred or damaged, sperm and egg may not meet, or a fertilised egg may not reach the womb. This belongs to the female reproductive system.

WHO lists tubal disorders, such as blocked fallopian tubes, among the main causes of female infertility, and the NHS lists blocked or damaged tubes as one of the most common causes. Damaged tubes also raise the risk of an ectopic pregnancy, where a pregnancy grows outside the womb, usually in a tube.

## Symptoms

Blocked tubes often cause **no symptoms**, and many people only find out during tests for difficulty getting pregnant. Cleveland Clinic notes that when a hydrosalpinx causes symptoms, these can include:

- **pelvic or lower tummy pain**, which may be worse during or after a period;
- **unusual vaginal discharge.**

The underlying cause may also cause symptoms, such as very painful periods or pain during sex with endometriosis, or pain, fever and discharge during a pelvic infection.

!> Symptoms of pelvic inflammatory disease, such as lower tummy pain, fever, pain during sex or unusual discharge, need prompt medical care, because early treatment lowers the risk of tube damage.

## Causes

The MSD Manual and Cleveland Clinic list:

- **[Pelvic inflammatory disease (PID)](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease):** infection of the womb, tubes or ovaries, most often from sexually transmitted infections such as [chlamydia](/sexual-health/sti-genital-infections/chlamydia) and [gonorrhoea](/sexual-health/sti-genital-infections/gonorrhoea). The MSD Manual notes that chlamydia can infect the tubes without causing symptoms.
- **[Endometriosis](/sexual-health/reproductive-health/endometriosis):** tissue similar to the womb lining growing outside the womb can scar or block the tubes.
- **A previous ectopic pregnancy.**
- **Pelvic or abdominal surgery**, including surgery for a burst appendix, which can leave scar tissue (adhesions).
- **Other inflammation**, such as tuberculosis affecting the pelvis or inflammatory bowel disease.
- **Tubal sterilisation**, which deliberately blocks the tubes.
- **Fibroids** near the tube openings, in some cases (NHS).

WHO also notes that tubal damage can follow complications of unsafe abortion or infection after childbirth.

## Risk factors

- past sexually transmitted infections or pelvic inflammatory disease, especially repeated episodes;
- endometriosis;
- previous pelvic, abdominal or tubal surgery;
- a previous ectopic pregnancy;
- infection after childbirth, miscarriage or abortion;
- a history of tuberculosis affecting the pelvis, or inflammatory bowel disease (MSD Manual).

## Types and classification

- **Proximal blockage:** near the womb.
- **Distal blockage:** at the far end of the tube near the ovary, often with fluid building up (hydrosalpinx).
- **One tube (unilateral) or both tubes (bilateral):** with one open tube, natural pregnancy is still possible.
- **Severity:** from mild narrowing or scarring to complete blockage and severe damage. Cleveland Clinic describes hydrosalpinx as ranging from mild to severe.

## Diagnosis

A doctor will ask about past infections, surgery, pelvic pain and previous pregnancies. The NHS and MSD Manual describe these tests:

- **Hysterosalpingogram (HSG):** an X-ray taken while a dye is passed through the cervix into the womb; if the dye spills out of the ends of the tubes, they are open. The MSD Manual notes that about 15% of results wrongly suggest a blockage, so results may need confirming.
- **Contrast ultrasound** (hysterosalpingo-contrast-ultrasonography or sonohysterography): fluid is passed into the womb and followed on ultrasound, without X-rays.
- **Laparoscopy:** keyhole surgery with a camera, sometimes with dye, usually used when a problem is likely, such as after pelvic infection or endometriosis.
- **Chlamydia testing**, and treatment if positive, before procedures that pass fluid through the cervix.
- **Pelvic ultrasound**, which may show a fluid-filled tube.

**What else it can be:** other causes of infertility such as ovulation problems or male factor; a false blockage on HSG caused by muscle spasm; ovarian cysts or other pelvic masses causing pain.

## Conventional medical treatment

Treatment depends on where the blockage is, how damaged the tubes are, your age and other fertility factors.

- **Antibiotics** for active pelvic infection, with partner testing and treatment.
- **Tubal surgery** to remove scar tissue or open a blocked tube, mainly for selected younger people with mild damage. The NHS and MSD Manual note that tubal surgery carries a higher risk of ectopic pregnancy.
- **IVF:** because IVF bypasses the tubes, it is often recommended when both tubes are badly damaged. The MSD Manual notes that the chance of a normal pregnancy after repairing a badly damaged tube is small, which is one reason IVF is often advised.
- **Removing or blocking a hydrosalpinx before IVF:** Cleveland Clinic explains that fluid from a hydrosalpinx can be harmful to embryos, and that removing the tube (salpingectomy) is linked with better IVF results. If both tubes are removed, natural pregnancy is no longer possible.
- **Reversal of sterilisation** is possible in some cases, but the NHS notes it may not restore fertility.

Your specialist can explain the expected chances and risks for your situation; no treatment can ensure a pregnancy.

## Lifestyle and prevention

- **Prevent sexually transmitted infections:** use condoms with new or casual partners.
- **Get tested:** regular sexual health checks, especially with a new partner, help find chlamydia, which often has no symptoms.
- **Treat infections early and completely,** and make sure partners are treated too.
- **Seek care quickly** for pelvic pain, fever or unusual discharge.
- **General health:** not smoking, a healthy weight and limiting alcohol support fertility overall.
- **Emotional support:** tubal infertility can bring grief or anger, especially after an infection; support and counselling can help.

## Homoeopathy: traditional use and evidence

T> Some homoeopaths offer remedies with the aim of easing pelvic symptoms or supporting fertility.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition (2015). There is no evidence that homoeopathy can open blocked or scarred fallopian tubes.

!> Homoeopathy cannot unblock fallopian tubes and is not a substitute for medical treatment of pelvic infection or for fertility care. Pelvic infection needs prescribed antibiotics promptly to reduce the risk of tube damage.

## Ayurveda: traditional understanding and evidence

T> Ayurveda describes some causes of infertility in terms of obstruction or imbalance in the body's channels, and traditional care may include diet, cleansing therapies and plant-based preparations.

S> NCCIH notes that few well-designed clinical trials have tested Ayurvedic approaches. There is no reliable scientific evidence that any Ayurvedic treatment opens blocked or damaged fallopian tubes.

!> Ayurvedic care is not a substitute for medical diagnosis, antibiotics for infection, or fertility treatment. Some Ayurvedic products contain lead, mercury or arsenic. Be cautious about any procedure or product that claims to clear blocked tubes, and talk to your doctor first.

## Herbal medicine: traditional use and evidence

T> Herbal preparations, packs and massages are sometimes promoted for "unblocking" tubes or improving fertility.

S> There is no good clinical evidence that any herbal product, abdominal pack or massage opens blocked fallopian tubes. NCCIH warns that supplements can interact with medicines and that labels may not reflect what a product contains.

!> Herbal products cannot clear tubal blockage and should not delay medical assessment, particularly as time and age affect fertility treatment. Tell your doctor about any herbs you use, as some are unsafe in early pregnancy.

## When to see a doctor

- **Routine:** if you have been trying to conceive for 12 months (6 months if 35 or older), or sooner if you have had pelvic infection, endometriosis, an ectopic pregnancy or pelvic surgery.
- **Prompt care:** for pelvic pain with fever, unusual discharge or pain during sex, which may be pelvic infection.
- **Specialist:** a gynaecologist or fertility specialist can arrange tubal tests and discuss options.

People with damaged tubes have a higher risk of ectopic pregnancy. healthdirect Australia notes that about 1 in 100 pregnancies is ectopic and that symptoms usually appear between weeks 4 and 12. If you become pregnant, ask your doctor whether an early scan is advised to check where the pregnancy is.

${ECTOPIC_BOX}

## Frequently asked questions

### Can I get pregnant with one blocked tube?

Often, yes, if the other tube is open and healthy and you ovulate. Your doctor will consider the health of both tubes, ovulation and other fertility factors.

### Do blocked tubes cause symptoms?

Often they cause none. Some people with a hydrosalpinx have pelvic pain or unusual discharge. Many only find out during fertility tests.

### Is the HSG test painful?

Many people feel period-like cramps during and shortly after the test. Your clinic can advise on simple pain relief beforehand. It usually takes only a short time.

### Can blocked tubes be unblocked?

Sometimes. Surgery can open or repair some tubes, mainly when damage is mild. When damage is severe, IVF is often advised because it does not depend on the tubes.

### Why might a doctor suggest removing a tube before IVF?

Cleveland Clinic explains that fluid from a hydrosalpinx can be harmful to embryos. Removing the affected tube is linked with better IVF results. Your specialist will discuss whether this applies to you.

### Does chlamydia always cause blocked tubes?

No, but untreated chlamydia can spread and cause pelvic inflammatory disease, which can scar the tubes, sometimes without symptoms. Testing and prompt treatment lower the risk.

### Do blocked tubes increase the risk of ectopic pregnancy?

Yes. Damaged tubes and tubal surgery increase the risk. If you become pregnant, an early scan can check where the pregnancy is, and you should know the warning signs.

### Can herbs, massage or packs open blocked tubes?

There is no good evidence that herbs, massage or abdominal packs open blocked tubes. They should not delay medical assessment or treatment.

### Can I prevent tubal damage?

Using condoms, regular sexual health testing and prompt treatment of infections lower the risk. See a doctor quickly about pelvic pain with fever or unusual discharge.`,
    references: refs(
      CC_HYDROSALPINX,
      MSD_TUBES,
      NHS_INF_DIAG,
      NHS_INF_TREAT,
      NHS_PID,
      NHS_ECTOPIC,
      HD_ECTOPIC,
      WHO_INFERTILITY,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["female-infertility", "pelvic-inflammatory-disease", "chlamydia", "endometriosis", "unexplained-infertility"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "diminished-ovarian-reserve",
    summary: "Diminished ovarian reserve means the ovaries hold fewer eggs than expected for a person's age, which can lower fertility and the response to fertility treatment. It is mainly linked to age but can follow ovarian surgery or cancer treatment. Test results guide planning but cannot predict exactly who will conceive.",
    seoTitle: "Diminished ovarian reserve: tests, meaning and options",
    seoDescription: "What diminished ovarian reserve means, causes, what AMH and follicle-count tests can and cannot tell you, treatment options and traditional approaches.",
    facts: `Also called: low ovarian reserve, decreased ovarian reserve, low egg count
Common signs: usually none; regular periods are common
Main tests: AMH blood test and antral follicle count on ultrasound
Key point: a low result does not mean pregnancy is impossible`,
    body: `## Overview

**Medical name:** diminished (or decreased) ovarian reserve (DOR). **Common names:** low egg reserve, low egg count, low AMH.

Ovarian reserve describes the number of eggs remaining in the ovaries and, broadly, a person's fertility potential. People are born with all the eggs they will ever have, and the number falls steadily over life. Diminished ovarian reserve means there are fewer eggs, and sometimes eggs of lower quality, than expected for age. The MSD Manual defines it as a decrease in the quantity and/or quality of eggs that impairs fertility. It belongs to the reproductive system and affects women and anyone with ovaries.

It is different from [premature ovarian insufficiency](/sexual-health/fertility-infertility/premature-ovarian-insufficiency), where the ovaries stop working normally before 40 and periods become irregular or stop, although the two can overlap.

i> The MSD Manual states that diminished ovarian reserve does not mean that pregnancy is impossible.

## Symptoms

Diminished ovarian reserve usually causes **no symptoms**. Many people still have regular periods. It is usually discovered:

- during tests for difficulty getting pregnant;
- when the ovaries respond less than expected to fertility medicines;
- sometimes alongside shorter cycles or other changes as menopause approaches.

If periods become irregular or stop, or hot flushes start before 40, see a doctor to check for premature ovarian insufficiency.

## Causes

- **Age:** the main cause. The MSD Manual explains that egg number and quality may begin to fall from around 30 and decline rapidly after 40.
- **Ovarian surgery:** for example removal of ovarian cysts, including endometriosis cysts, can reduce the number of eggs (MSD Manual).
- **Cancer treatment:** the NHS notes that chemotherapy can cause the ovaries to fail; pelvic radiotherapy can also affect them.
- **Conditions affecting the ovaries**, including premature ovarian insufficiency and some genetic or autoimmune conditions.
- **Unknown:** in many younger people with low reserve, no clear cause is found.

## Risk factors

- increasing age, particularly over 35;
- previous surgery on the ovaries;
- [endometriosis](/sexual-health/reproductive-health/endometriosis), particularly when it affects the ovaries or has needed ovarian surgery;
- previous chemotherapy or pelvic radiotherapy;
- smoking, which the NHS notes affects fertility.

## Types and classification

- **Age-related:** the expected decline with age.
- **Diminished for age:** lower than expected for someone of that age, sometimes with an identifiable cause.
- **Associated conditions:** premature ovarian insufficiency, where ovarian function is lost before 40.

There is no single agreed cut-off: laboratories use different methods and ranges, and ReproductiveFacts (American Society for Reproductive Medicine, ASRM) notes that results can vary from cycle to cycle.

## Diagnosis

Testing is usually offered as part of a fertility assessment, especially from age 35, after ovarian surgery, or after a poor response to fertility medicines (MSD Manual). Tests include:

- **anti-Müllerian hormone (AMH):** a blood test that can be done at any point in the cycle; a low level suggests fewer remaining follicles (egg sacs);
- **antral follicle count (AFC):** a transvaginal ultrasound early in the cycle to count small follicles in the ovaries;
- **follicle-stimulating hormone (FSH) and oestradiol:** blood tests early in the cycle; a high FSH can suggest reduced reserve.

The ASRM committee opinion (2020) states that AMH and antral follicle count are the most reliable measures. It also states that these markers predict how many eggs are likely to be collected during IVF, but are poor predictors of natural conception, should not be used to screen people who have not tried to conceive, and should not on their own be used to deny fertility treatment. ReproductiveFacts adds that no single test can predict a person's ability to get pregnant.

**What else it can be:** premature ovarian insufficiency, early menopause, a temporary hormonal change (for example while using some hormonal contraception), or a laboratory variation.

## Conventional medical treatment

There is no treatment that increases the number of eggs in the ovaries. Care focuses on your goals and age, and is individualised:

- **Prompt assessment and planning** with a fertility specialist, as age affects outcomes.
- **Ovulation induction or IVF** with medicines to stimulate the ovaries; the MSD Manual notes that low follicle counts make pregnancy after IVF less likely, and the specialist will explain the expected response.
- **Donor eggs or embryos:** ReproductiveFacts and the MSD Manual describe these as an option for some people, especially those older than about 42 or after unsuccessful treatment.
- **Fertility preservation:** egg or embryo freezing may be discussed before cancer treatment or ovarian surgery, or by some people who want to delay pregnancy; success depends strongly on age.
- **Counselling and support** throughout.

Be cautious of treatments or add-ons promoted as "boosting" egg reserve; ask your specialist for the evidence behind any extra treatment.

## Lifestyle and prevention

Age-related decline cannot be prevented, but you can protect your general and reproductive health:

- **Do not smoke**, and avoid alcohol when trying to conceive (NHS).
- **Healthy weight, balanced diet and regular activity.**
- **Plan ahead:** if you have endometriosis, need ovarian surgery or are facing cancer treatment, ask about the effect on fertility and preservation options beforehand.
- **Do not delay seeking advice:** if you are 35 or older and have been trying for 6 months, see a doctor.
- **Look after your wellbeing:** a low reserve result can be distressing. Counselling and support groups can help you process the news and make decisions.

## Homoeopathy: traditional use and evidence

T> Some people consult homoeopaths hoping to support egg quality or hormone balance.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition (2015). There is no evidence that homoeopathy increases ovarian reserve or improves egg quality.

!> Homoeopathy cannot restore eggs and is not a substitute for specialist fertility advice. Delay can matter with diminished ovarian reserve, so do not postpone assessment while trying remedies.

## Ayurveda: traditional understanding and evidence

T> Ayurveda traditionally values herbs such as ashwagandha and shatavari as tonics for reproductive health and vitality, alongside diet, routine and yoga.

S> NCCIH notes that few well-designed clinical trials have tested Ayurvedic approaches. It states that ashwagandha should be avoided in pregnancy and breastfeeding, that rare cases of liver injury have been reported, and that it may interact with thyroid, diabetes and blood-pressure medicines. There is no reliable evidence that any Ayurvedic preparation increases ovarian reserve.

!> Ayurvedic preparations are not a proven treatment for diminished ovarian reserve and are no substitute for fertility care. Some Ayurvedic products contain lead, mercury or arsenic. Tell your fertility team about anything you take, especially during IVF.

## Herbal medicine: traditional use and evidence

T> Supplements and herbal products are widely marketed for "egg quality" or ovarian reserve.

S> A 2020 Cochrane review of antioxidant supplements in women with fertility problems found low- to very low-quality evidence of a possible effect on clinical pregnancy and was uncertain whether they increase live births. It did not show that any supplement increases the number of eggs. NCCIH warns that supplement labels may not reflect contents and that supplements can interact with medicines.

!> No herbal product or supplement has been shown to increase ovarian reserve, and these products are no substitute for medical care. Check with your doctor before taking anything, particularly alongside fertility medicines or if you may be pregnant.

## When to see a doctor

- **Routine:** if you are 35 or older and have been trying to conceive for 6 months, or under 35 and trying for 12 months.
- **Before treatment:** if you are planning ovarian surgery, chemotherapy or pelvic radiotherapy and may want children, ask about fertility preservation first.
- **Sooner:** if your periods become irregular or stop, or you have hot flushes, before 40.
- **Specialist:** a fertility specialist can interpret test results in the context of your age and history.
- **Urgent:** severe pelvic pain, breathlessness or marked swelling of the tummy during or after fertility treatment needs same-day medical care.

## Frequently asked questions

### Does a low AMH mean I cannot get pregnant?

No. The ASRM states that ovarian reserve markers are poor predictors of natural conception. A low result suggests fewer eggs remain, but many people with low AMH still conceive. Your specialist will consider your age and history.

### Should I have an AMH test to check my fertility if I am not trying yet?

The ASRM advises that ovarian reserve tests should not be used to screen people who have not tried to conceive, because they do not predict current natural fertility. A doctor can discuss your plans and any risk factors with you.

### Is diminished ovarian reserve the same as early menopause?

Not exactly. Diminished ovarian reserve means fewer eggs than expected, often with regular periods. Premature ovarian insufficiency means the ovaries stop working normally before 40, usually with irregular or absent periods.

### Can I increase my egg count?

No treatment has been shown to increase the number of eggs. Care focuses on making the best use of the time and eggs available, which is why early specialist advice helps.

### Does egg quality matter as much as egg number?

Yes. ReproductiveFacts notes that the chance of pregnancy is mainly related to egg quality, which falls with age. Ovarian reserve tests mainly measure quantity.

### Will IVF work with low ovarian reserve?

IVF can still be an option, but fewer eggs are usually collected and the chance of pregnancy per cycle is lower. Your specialist can explain expected outcomes and alternatives, including donor eggs.

### Should I freeze my eggs?

Egg freezing may be worth discussing, especially before cancer treatment or ovarian surgery. Its success depends strongly on age when eggs are frozen. A fertility specialist can explain the likely outcomes and costs.

### Do supplements improve egg quality?

Evidence is limited. A Cochrane review found low-quality evidence that antioxidants may affect pregnancy rates and was uncertain about live births. Check with your doctor before taking supplements.

### Can Ayurvedic or herbal remedies help?

There is no reliable evidence that they increase ovarian reserve. Some herbs, such as ashwagandha, should be avoided in pregnancy and can interact with medicines. Always tell your fertility team what you take.`,
    references: refs(
      ASRM_RESERVE_FACTS,
      ASRM_RESERVE_OPINION,
      MSD_EGGS,
      MSD_DOR,
      NHS_INF_CAUSES,
      MEDLINE_INF,
      COCHRANE_ANTIOX,
      NCCIH_ASHWAGANDHA,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["female-infertility", "premature-ovarian-insufficiency", "ovulation-disorders", "endometriosis", "unexplained-infertility"],
  },

  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "recurrent-pregnancy-loss",
    summary: "Recurrent pregnancy loss means losing two or more pregnancies (some guidelines use three). It is heartbreaking and is not caused by anything a person did. Specialist tests can sometimes find a treatable cause, often no cause is found, and many people still go on to have a successful pregnancy with support.",
    seoTitle: "Recurrent pregnancy loss (recurrent miscarriage) explained",
    seoDescription: "What recurrent miscarriage is, known causes, recommended tests and treatments, emotional support, when to seek urgent care and traditional approaches.",
    facts: `Also called: recurrent miscarriage
Definition: two or more pregnancy losses (ESHRE); three or more early miscarriages (RCOG)
How common: up to 1 in 25 couples for two or more losses (healthdirect); about 1 in 100 women for three or more (RCOG)
Urgent: heavy bleeding, severe pain, shoulder-tip pain or feeling faint in pregnancy`,
    body: `## Overview

**Medical name:** recurrent pregnancy loss (RPL). **Common names:** recurrent miscarriage, repeated miscarriage.

A miscarriage is the loss of a pregnancy before the baby can survive outside the womb. Miscarriage is common: healthdirect Australia reports that about 1 in 4 pregnancies end in miscarriage before 14 weeks, and most are a one-off event. Recurrent pregnancy loss means this has happened more than once.

Definitions differ slightly. The European Society of Human Reproduction and Embryology (ESHRE) guideline (updated 2022) defines recurrent pregnancy loss as the loss of two or more pregnancies, not counting ectopic and molar pregnancies. The UK Royal College of Obstetricians and Gynaecologists (RCOG) uses three or more early miscarriages, which need not be one after another. healthdirect reports that two or more losses affect up to 1 in 25 couples, and RCOG states that three or more affect about 1 in 100 women.

This belongs to the reproductive system and affects women and couples, including partners who share the loss.

i> Pregnancy loss is not caused by everyday activities such as working, exercise, sex or a minor fall. The ESHRE guideline summary notes there is no evidence that stress directly causes pregnancy loss. Most people blame themselves; it is very rarely anything they did.

## Symptoms

Each miscarriage may cause:

- **vaginal bleeding**, from spotting to heavy bleeding, sometimes with clots or tissue;
- **cramping or pain** in the lower tummy or back;
- **loss of pregnancy symptoms** such as nausea or breast tenderness;
- sometimes **no symptoms**, with the loss found on a scan.

Recurrent loss also has a heavy emotional impact. RCOG notes that anxiety, depression and post-traumatic stress can occur after recurrent miscarriage, for both partners. Grief can return with each loss, at anniversaries, or in a new pregnancy. These feelings are normal and help is available.

healthdirect advises emergency care for very heavy bleeding (soaking one or more pads in an hour), severe tummy pain, shoulder-tip pain, fever or smelly discharge, or feeling faint, dizzy or unwell.

## Causes

The cause can lie with the pregnancy, the woman or the male partner, and often more than one factor is involved. RCOG and the MSD Manual describe:

- **Chromosome problems in the pregnancy:** RCOG states that abnormal chromosomes cause about half of all miscarriages. These usually happen by chance.
- **Chromosome rearrangements in a parent:** RCOG notes that in about 6 in 100 couples with three miscarriages, one parent carries a rearrangement that does not affect their own health.
- **Antiphospholipid syndrome (APS):** an autoimmune condition that makes blood more likely to clot and is a recognised, treatable cause.
- **Womb shape:** RCOG notes that a differently shaped womb, such as one with a septum (a dividing wall), is found in about 13 in 100 women with recurrent miscarriage. ESHRE also suggests checking for [adenomyosis](/sexual-health/reproductive-health/adenomyosis).
- **Hormonal and medical conditions:** poorly controlled diabetes, thyroid problems, [polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome) and high prolactin may raise the risk (RCOG).
- **Age:** RCOG explains that the risk of miscarriage rises with the woman's age; ESHRE also highlights paternal age and lifestyle.

The MSD Manual states that no cause is found in up to half of women. This is called **unexplained** recurrent pregnancy loss, and it often has a hopeful outlook.

## Risk factors

- the woman's age, especially over 35, and older paternal age;
- the number of previous losses;
- being significantly overweight or underweight;
- smoking and excess alcohol or caffeine (RCOG), and lifestyle factors in the male partner (ESHRE);
- antiphospholipid syndrome, poorly controlled diabetes or thyroid disease;
- a parent carrying a chromosome rearrangement.

## Types and classification

- **Primary:** losses with no previous live birth.
- **Secondary:** losses after a previous live birth.
- **Early losses:** in the first trimester (most common); **later losses:** in the second trimester, which may have different causes such as cervical weakness.
- **Explained or unexplained:** whether a cause is found.

ESHRE recommends that the outlook is based on the woman's age and her complete pregnancy history, including the number of losses and any live births.

## Diagnosis

Assessment is usually through a specialist recurrent miscarriage or early pregnancy clinic. ESHRE and RCOG describe:

- **a full history** of each loss, general health, family history and lifestyle for both partners;
- **blood tests for antiphospholipid antibodies**, which RCOG notes need two positive results at least 12 weeks apart;
- **thyroid function tests**, and tests for diabetes where relevant;
- **a pelvic ultrasound** (sometimes 3D) to check the shape of the womb, and to look for adenomyosis (ESHRE);
- **genetic testing of pregnancy tissue** from a loss, and of both partners' chromosomes when indicated, with genetic counselling if a problem is found.

ESHRE advises against some tests in routine practice, such as HLA (tissue-type) testing, and notes that most of its recommendations rest on low- or very low-quality evidence; it found no evidence to support some add-on treatments.

**What else it can be:** an ectopic pregnancy or molar pregnancy (which are not counted as miscarriages), or bleeding in pregnancy from another cause.

## Conventional medical treatment

Treatment depends on whether a cause is found. ESHRE and RCOG describe:

- **Antiphospholipid syndrome:** low-dose aspirin with heparin injections during pregnancy, under specialist care (RCOG).
- **Womb septum:** surgery may be discussed; ESHRE notes that evidence of benefit is uncertain and advises careful counselling.
- **Thyroid or diabetes problems:** treatment and good control before and during pregnancy. ESHRE advises that women with normal thyroid function who only have thyroid antibodies should not be treated with thyroid hormone.
- **Progesterone:** ESHRE suggests vaginal progesterone may improve live birth rates for women with three or more losses who have bleeding in a later pregnancy. RCOG states that progesterone has not been shown to help without bleeding.
- **Genetic causes:** genetic counselling to explain options.
- **Supportive care:** early scans for reassurance and a named contact in the next pregnancy may be offered.

ESHRE emphasises that couples should be told from the start that effective treatments are not always available, and that care should come from experienced staff with good listening skills. Be cautious of costly treatments offered without good evidence.

RCOG states that when recurrent miscarriage is unexplained, most women have a good chance of a successful pregnancy with support from their healthcare team. Each person's chances differ, and a specialist can talk through yours.

## Lifestyle and prevention

Most losses cannot be prevented, but these steps support a healthy pregnancy (RCOG, NHS):

- **Stop smoking** and avoid alcohol.
- **Limit caffeine**, as advised by RCOG.
- **Healthy weight**, balanced diet and regular, comfortable activity.
- **Folic acid** before and in early pregnancy, as advised for everyone trying to conceive.
- **Manage long-term conditions** such as diabetes or thyroid disease with your doctor before trying again.
- **Male partner health:** ESHRE recommends that lifestyle factors in the male partner, such as smoking, alcohol and weight, are also addressed.
- **Emotional care:** give yourselves time to grieve. Counselling, support groups and your clinic's support services can help, and partners may need support too.

## Homoeopathy: traditional use and evidence

T> Some people consult homoeopaths after repeated losses, hoping for support in a new pregnancy or relief from distress.

S> NCCIH states that there is little evidence that homoeopathy is effective for any specific health condition, and Australia's National Health and Medical Research Council found no reliable evidence of effectiveness for any condition (2015). There is no evidence that homoeopathy prevents miscarriage.

!> Homoeopathy is no substitute for specialist assessment, which can find treatable causes such as antiphospholipid syndrome. Do not stop or change prescribed treatment in pregnancy, and tell your care team about any remedy you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda has traditional approaches to care before conception and during pregnancy, including diet, daily routine, rest and plant-based preparations intended to support a healthy pregnancy.

S> NCCIH notes that few well-designed clinical trials have tested Ayurvedic approaches and that some products may contain harmful substances, so people who are pregnant should consult a healthcare provider. There is no reliable evidence that any Ayurvedic preparation prevents pregnancy loss.

!> Ayurvedic care is not a substitute for medical assessment and treatment. NCCIH warns that some Ayurvedic preparations contain lead, mercury or arsenic in toxic amounts, which can harm a developing baby. Do not take any product while trying to conceive or during pregnancy without checking with your doctor.

## Herbal medicine: traditional use and evidence

T> Many cultures have herbal traditions for "strengthening" the womb or preventing miscarriage.

S> There is no good clinical evidence that any herbal product prevents recurrent pregnancy loss. NCCIH notes that many supplements have not been tested in pregnancy, that labels may not match contents, that supplements can interact with medicines, and that some can increase bleeding risk, which matters if you are prescribed blood-thinning treatment.

!> Herbal remedies are not a proven treatment for recurrent pregnancy loss, and some herbs may be unsafe in pregnancy. Check with your doctor or midwife before taking any herb or supplement, and never use one in place of prescribed treatment.

## When to see a doctor

- **After two or more losses:** ask your doctor about referral for assessment; healthdirect notes that tests may be recommended after two or more miscarriages, and the NHS advises talking to a GP after three or more.
- **Before trying again:** a pre-pregnancy visit helps with planning, managing health conditions and arranging early support.
- **In a new pregnancy:** contact your early pregnancy service early for a plan and reassurance scans.
- **Emotional support:** speak to your doctor if you feel persistently low, anxious or unable to cope; see [depression and sexual health](/sexual-health/intimacy-wellness/depression-and-sexual-health).

${ECTOPIC_BOX}

## Frequently asked questions

### Did I cause my miscarriages?

Almost certainly not. Most miscarriages are caused by chromosome problems in the pregnancy that happen by chance. The ESHRE guideline summary notes there is no evidence that stress directly causes pregnancy loss.

### After how many losses should I ask for tests?

ESHRE uses two or more losses as the definition, and healthdirect notes that tests may be recommended after two. Some services, including in the UK, start tests after three. Ask your doctor about referral after two losses.

### What is the chance my next pregnancy will be successful?

It depends mainly on your age and full pregnancy history. RCOG states that when no cause is found, most women have a good chance of a successful pregnancy with support. A specialist can give a more personal estimate.

### What if no cause is found?

This is common: the MSD Manual states that no cause is found in up to half of women. It can be frustrating, but unexplained recurrent loss often has a hopeful outlook, and supportive care in the next pregnancy is valued by many couples.

### Should my partner be tested too?

Yes, in some cases. Chromosome testing of both partners may be advised, and ESHRE recommends looking at the male partner's age and lifestyle, such as smoking, alcohol and weight.

### Does progesterone help prevent miscarriage?

ESHRE suggests vaginal progesterone may help women with three or more losses who have bleeding in a later pregnancy. RCOG states it has not been shown to help otherwise. Your specialist will advise whether it applies to you.

### Are immune treatments worth trying?

Many immune tests and treatments are offered without good evidence. ESHRE advises against several and suggests only one, for a small group with four or more unexplained losses, on low-quality evidence. Treatments can have risks and costs. Ask your specialist about the evidence before agreeing to any.

### How long should we wait before trying again?

This is a personal decision and depends on your physical recovery, test results and emotional readiness. Your doctor can advise you, particularly if tests or treatment are planned first.

### Can herbal or traditional remedies prevent another loss?

There is no good evidence that homoeopathic, Ayurvedic or herbal remedies prevent pregnancy loss, and some products are unsafe in pregnancy. Talk to your doctor before taking anything.

### Where can I find support?

Your clinic or early pregnancy unit can usually connect you with counselling. Miscarriage support organisations exist in many countries, and talking with others who have been through loss can help. Partners grieve too and may need support.`,
    references: refs(
      ESHRE_RPL_PAPER,
      ESHRE_RPL_PAGE,
      RCOG_RM,
      HD_MISCARRIAGE,
      MSD_RM,
      NHS_MISCARRIAGE,
      NCCIH_SUPPLEMENTS,
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["female-infertility", "polycystic-ovary-syndrome", "adenomyosis", "thyroid-and-sexual-health", "depression-and-sexual-health"],
  },
];
