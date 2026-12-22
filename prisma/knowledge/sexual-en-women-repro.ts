import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Batch: women's reproductive conditions (endometriosis, adenomyosis, fibroids, prolapse, Bartholin's cyst,
// vulvar skin conditions, PCOS/PMOS) and their effect on sexual health.

const NCCIH_HOMEOPATHY = "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy";
const NCCIH_AYURVEDA = "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth";
const NCCIH_SUPPLEMENTS = "Using dietary supplements wisely – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/using-dietary-supplements-wisely";
const refs = (...lines: string[]) => lines.join("\n");

/** Shared safety wording for the Ayurveda and herbal sections (kept identical across pages on purpose). */
const AYURVEDA_SAFETY = "Some Ayurvedic preparations have been found to contain lead, mercury or arsenic, and some herbs can interact with prescribed medicines (for example blood thinners, diabetes or blood-pressure medicines). Speak to your doctor or pharmacist before taking any product, especially if you are pregnant, trying to conceive or breastfeeding.";

export const SH_WOMEN_REPRO: ShSeedArticle[] = [
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "endometriosis",
    summary: "Endometriosis is a long-term condition where tissue similar to the lining of the womb grows elsewhere, usually in the pelvis. It can cause painful periods, pelvic pain, pain during or after sex and difficulty getting pregnant. Treatment can ease symptoms and support sexual wellbeing.",
    seoTitle: "Endometriosis: symptoms, pain during sex and treatment",
    seoDescription: "What endometriosis is, its symptoms including painful sex, how it is diagnosed and treated, fertility, and what the evidence says about traditional approaches.",
    facts: `Common signs: severe period pain, pelvic pain, pain during or after sex, heavy periods
How common: about 1 in 10 women of reproductive age worldwide (WHO)
Sex and intimacy: deep pain during or after sex is common and can be treated
See a doctor: if period or pelvic pain affects daily life, sex or sleep`,
    body: `## Overview

**Medical name:** endometriosis. **Common names:** endo. Sexual problems linked to it are sometimes called endometriosis-associated sexual dysfunction.

Endometriosis is a condition in which cells similar to the lining of the womb (the endometrium) grow in other parts of the body. The NHS explains that it most often affects the ovaries, fallopian tubes and the lining of the pelvis, and can also involve the bladder and bowel, and less often places such as the chest. It belongs to the female reproductive system, but it can affect the bladder, bowel and overall wellbeing.

The World Health Organization (WHO) estimates that endometriosis affects about 10% (190 million) of women and girls of reproductive age worldwide. healthdirect Australia states that about 1 in 9 Australian females develop it. It can affect anyone who has periods, including trans men and non-binary people with a uterus.

WHO describes endometriosis as a chronic (long-term) condition with no cure at present, but many treatments can control symptoms and improve quality of life.

i> Period pain that stops you from going to school, work or daily activities is not something you should simply put up with. It is worth talking to a doctor.

## Symptoms

Symptoms vary a great deal. Some people have severe pain; others have few symptoms. The NHS lists:

- severe period pain and heavy periods;
- pelvic pain at other times of the month;
- **pain during or after sex**;
- pain when passing urine or opening the bowels, especially during a period;
- extreme tiredness;
- difficulty getting pregnant;
- low mood or anxiety.

healthdirect also mentions bloating, irregular bleeding and pain in the thigh or leg.

### Effect on sex and intimacy

Pain during sex (dyspareunia) is common in endometriosis. It can be felt deep in the pelvis and can continue after sex has ended. WHO notes that painful sex due to endometriosis can lead people to interrupt or avoid sex, which can affect the sexual health of both partners. Fear of pain, tiredness, low mood and some hormonal treatments can also reduce desire. See [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia) and [low libido](/sexual-health/sexual-desire-libido/low-libido).

!> Sudden, severe pain in the lower abdomen, especially with fainting, a fever or a possible pregnancy, needs urgent assessment. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department.

## Causes

The cause of endometriosis is not known. WHO notes that research links it to changes in the immune system, and that people with endometriosis have higher rates of other immune-related conditions. A family history may play a part.

Endometriosis is not caused by anything a person has done, and it is not infectious or sexually transmitted.

## Risk factors

Because the cause is not clear, risk factors are not well defined. What is known:

- **Having periods:** WHO notes it can affect women from their first period to the menopause, whatever their ethnic background or social status.
- **Family history:** having a close relative with endometriosis may increase the chance.
- **Other conditions:** people with endometriosis are more likely to have other immune-related conditions, and it often occurs together with [adenomyosis](/sexual-health/reproductive-health/adenomyosis).

## Types and classification

healthdirect explains that doctors may grade endometriosis in four stages (minimal, mild, moderate and severe) based on where the tissue is and how much there is. A higher stage does not necessarily mean more pain: some people with small amounts of endometriosis have severe pain.

Doctors also describe where it is found, such as on the lining of the pelvis, as cysts on the ovaries, or deeper into organs such as the bowel or bladder. Extensive disease is usually treated in specialist centres (RCOG).

## Diagnosis

Diagnosis is often delayed. WHO gives an average delay of between 4 and 12 years, partly because pain is normalised and symptoms overlap with other conditions.

- **History:** your doctor will ask about periods, pain, sex, bladder and bowel symptoms and fertility. A pain diary can help.
- **Examination:** an abdominal and, with your consent, an internal examination.
- **Imaging:** a transvaginal ultrasound scan, and sometimes an MRI scan. WHO notes imaging can support a clinical diagnosis. The European Society of Human Reproduction and Embryology (ESHRE) guideline of 2022 made major changes to the role of diagnostic laparoscopy. RCOG cautions that a normal scan does not rule endometriosis out.
- **Laparoscopy:** keyhole surgery with a camera can confirm endometriosis and sometimes treat it at the same time (NHS).

**What else it can be:** irritable bowel syndrome, [pelvic inflammatory disease](/sexual-health/sti-genital-infections/pelvic-inflammatory-disease), [adenomyosis](/sexual-health/reproductive-health/adenomyosis), [uterine fibroids](/sexual-health/reproductive-health/uterine-fibroids), ovarian cysts or [chronic pelvic pain](/sexual-health/sexual-pain-disorders/chronic-pelvic-pain) from other causes.

## Conventional medical treatment

There is no cure, but treatment aims to reduce pain, protect fertility where wanted and improve quality of life. Options are chosen together with you.

- **Pain relief:** anti-inflammatory painkillers and other pain medicines. A specialist pain team may help if first treatments do not work.
- **Hormonal treatments:** such as the combined pill or patch, progestogen-only methods, a hormone-releasing intrauterine device, or GnRH-based medicines. RCOG notes these may take 3 to 6 months to work. Most are contraceptive, so they are not used while trying to get pregnant, and symptoms may return when they stop.
- **Surgery:** laparoscopic surgery to remove patches or cysts. A hysterectomy (removal of the womb) may be considered for some people, but healthdirect notes it does not always relieve pain.
- **Fertility care:** WHO notes that fertility treatments such as ovulation induction, insemination or IVF may be recommended. See [female infertility](/sexual-health/fertility-infertility/female-infertility).
- **Physiotherapy and psychological support:** WHO and healthdirect mention physiotherapy, pelvic floor work and psychological therapy such as cognitive behavioural therapy (CBT) to help with pain and quality of life.

### Help with painful sex

Treating the endometriosis often eases pain during sex. A pelvic health physiotherapist can help with pelvic floor muscle tension. Many couples find it helps to plan intimacy for times in the cycle when pain is lower, try positions that allow shallower penetration, use lubricant, and enjoy non-penetrative touch. A psychosexual or relationship counsellor can help partners talk openly.

## Lifestyle and prevention

There is no known way to prevent endometriosis. Self-care can help alongside medical treatment:

- **Regular activity** and gentle exercise may help with pain and mood.
- **Heat** (a heat pad or warm bath) can ease cramping.
- **Sleep and pacing:** tiredness is common; planning rest helps.
- **Not smoking and limiting alcohol** support overall health.
- **Support:** patient organisations, counselling and talking with partners, family or employers can reduce isolation.
- **Sexual wellbeing:** honest conversation, lubricant, different positions and pain-free forms of intimacy all count as a healthy sex life.

## Homoeopathy: traditional use and evidence

T> Homoeopathy is based on the idea that highly diluted substances can prompt the body to heal itself. Some people use it for period pain or pelvic pain.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific health condition, and that a 2015 Australian government review found no reliable evidence that it works for any condition. There are no good-quality trials showing benefit in endometriosis.

!> Homoeopathy is not a treatment for endometriosis and should not delay assessment or take the place of medical care. NCCIH notes some products labelled homoeopathic contain active ingredients that can cause side effects. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda is a traditional Indian system of medicine that takes a whole-person view of health, using plant preparations, diet, routine and yoga. Traditional practitioners may describe painful periods in terms of an imbalance of the body's energies (doshas).

S> NCCIH notes that well-designed clinical trials of Ayurveda are few and that evidence for most uses is limited. There is no reliable evidence that any Ayurvedic preparation treats endometriosis.

!> Ayurvedic care is not a substitute for medical assessment or treatment of endometriosis. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Many cultures have used plants for period pain. Chinese herbal medicine is one tradition that has been studied for endometriosis.

S> A Cochrane review (2012) found only two small trials of Chinese herbal medicine for endometriosis, of limited quality and without a placebo comparison. The authors concluded that more rigorous research is needed before its role can be judged. Good clinical evidence for herbal treatment of endometriosis is lacking.

!> Herbal products are not a proven treatment for endometriosis and should not delay or take the place of medical care. "Natural" does not always mean safe: NCCIH warns that supplements can interact with medicines and have often not been tested in pregnancy. Do not stop or change prescribed treatment without talking to your doctor.

## When to see a doctor

- **Routine visit:** period pain that affects daily life, pelvic pain between periods, pain during or after sex, or pain when passing urine or opening the bowels with periods.
- **Specialist:** a GP may refer you to a gynaecologist or a specialist endometriosis service, especially for severe or deep disease.
- **Fertility:** if you have been trying to get pregnant without success, ask about referral to a fertility specialist.
- **Urgent care:** very heavy bleeding, fever with pelvic pain, or pain not controlled by your usual medicines.

!> Sudden, severe abdominal pain with fainting, or with a possible pregnancy, is an emergency. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is very painful period pain normal?

Some period pain is common, but pain that stops you doing everyday things, or that is not helped by usual painkillers, is not something to accept. It may be a sign of endometriosis or another condition. A doctor can assess it.

### Why does sex hurt with endometriosis?

Endometriosis tissue and scarring in the pelvis, especially behind the uterus, can be pressed during deep penetration. Pelvic floor muscles may also tighten in response to pain. Treatment, physiotherapy and changes such as different positions often help.

### Will endometriosis affect my sex life forever?

Not necessarily. Many people find that sex becomes more comfortable once the endometriosis is treated and pain is managed. Talking openly with a partner and, if needed, a counsellor can help keep intimacy close and enjoyable.

### Can I get pregnant if I have endometriosis?

Many people with endometriosis conceive naturally, although it may take longer for some (RCOG). WHO notes that endometriosis is found in a substantial share of people with infertility. If you are having difficulty, a fertility specialist can advise.

### Is endometriosis cancer?

No. Endometriosis is not cancer. It is a long-term inflammatory condition that can be managed with treatment.

### Can a scan show endometriosis?

Ultrasound or MRI can show some types of endometriosis, but RCOG notes that a normal scan does not rule it out. Laparoscopy can confirm it and allows treatment at the same time.

### Does a hysterectomy cure endometriosis?

A hysterectomy may help some people, but healthdirect notes it does not always relieve pain, and it ends the ability to carry a pregnancy. It is a major decision to discuss fully with a specialist.

### Does pregnancy cure endometriosis?

No. Some people notice fewer symptoms during pregnancy, but pregnancy is not a treatment and symptoms may return afterwards. Decisions about pregnancy should be based on your own wishes.

### Can diet or exercise help?

Regular activity, good sleep and a balanced diet support general health and may help some people cope with pain. They do not replace medical treatment, and no specific diet has been proven to treat endometriosis.

### Do herbal or Ayurvedic remedies help endometriosis?

Good clinical evidence is lacking. A Cochrane review found only small, limited trials of Chinese herbal medicine. Some products can interact with medicines, so talk to your doctor before using any.`,
    references: refs(
      "Endometriosis (fact sheet) – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/endometriosis",
      "Endometriosis – NHS (UK), 2024. https://www.nhs.uk/conditions/endometriosis/",
      "Endometriosis – healthdirect Australia, 2025. https://www.healthdirect.gov.au/endometriosis",
      "ESHRE guideline: endometriosis – European Society of Human Reproduction and Embryology, 2022. https://www.eshre.eu/Guidelines-and-Legal/Guidelines/Endometriosis-guideline",
      "Endometriosis (patient information) – Royal College of Obstetricians and Gynaecologists, 2023. https://www.rcog.org.uk/for-the-public/browse-our-patient-information/endometriosis/",
      "Chinese herbal medicine for endometriosis – Cochrane review, 2012. https://www.cochrane.org/evidence/CD006568_chinese-herbs-endometriosis",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["adenomyosis", "dyspareunia", "chronic-pelvic-pain", "female-infertility", "uterine-fibroids", "low-libido"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "adenomyosis",
    summary: "Adenomyosis is a condition where the lining of the womb grows into its muscular wall. It can cause heavy, painful periods, pelvic pain and pain during or after sex, though many people have no symptoms. Hormonal treatments, pain relief and sometimes procedures can help.",
    seoTitle: "Adenomyosis: symptoms, painful sex and treatment options",
    seoDescription: "What adenomyosis is, symptoms including heavy periods and pain during sex, diagnosis, treatment, and the evidence on traditional approaches.",
    facts: `Common signs: heavy or painful periods, pelvic pain, pain during or after sex
No symptoms: about 1 in 3 people with adenomyosis (healthdirect)
Usually affects: people over 35 to 40, often after pregnancy
See a doctor: if periods or pain affect daily life or sex`,
    body: `## Overview

**Medical name:** adenomyosis (uterine adenomyosis).

Adenomyosis is a condition in which the lining of the womb (the endometrium) grows into the muscle of the womb wall (the myometrium). The NHS describes it this way, and notes that the womb can become enlarged. It belongs to the female reproductive system.

It is a benign (non-cancerous) condition. The NHS says it usually affects women over 35, but anyone who has periods can be affected, including trans men and non-binary people with a uterus. MedlinePlus notes it most often affects women aged 35 to 50 who have had at least one pregnancy.

Adenomyosis is related to, but different from, [endometriosis](/sexual-health/reproductive-health/endometriosis), where similar tissue grows outside the womb. The two often occur together.

## Symptoms

healthdirect notes that about 1 in 3 people with adenomyosis have no symptoms. When symptoms occur, they can include:

- heavy periods, or periods that last longer;
- painful periods, which may get worse over time;
- pelvic pain, bloating or a feeling of fullness in the abdomen;
- **pain during or after sex**;
- tiredness or dizziness from iron deficiency (anaemia) caused by heavy bleeding.

Jean Hailes, an Australian women's health organisation, also lists bleeding between periods, lower back pain, and bowel changes.

### Effect on sex and intimacy

Pain during or after sex (dyspareunia) can occur because the enlarged, tender womb is pressed during penetration. Heavy or long periods, tiredness and worry about pain can also reduce interest in sex and affect body confidence. The American Family Physician review (2022) notes dyspareunia is less common than heavy bleeding and period pain, but it can still have a large effect on relationships. See [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).

## Causes

The cause is not clear (NHS). Jean Hailes lists possible explanations that are still being studied, including injury to the womb lining (for example from surgery or childbirth), changes in the immune system and hormonal influences.

Adenomyosis is not infectious, is not caused by sex, and is not caused by anything a person has done.

## Risk factors

The NHS, healthdirect and the American Family Physician review list:

- **age:** usually over 35 to 40, although it can be diagnosed in younger people;
- **previous pregnancy and childbirth;**
- **previous surgery or procedures on the womb;**
- **endometriosis:** people with endometriosis are more likely to have adenomyosis.

## Types and classification

There is no single agreed staging system for patients. Doctors may describe adenomyosis as:

- **diffuse**, spread through much of the womb wall; or
- **focal**, in one area. The American Family Physician review notes focal adenomyosis can look like a fibroid on scans, and MRI can help tell them apart.

It is a long-term condition while periods continue, and it often occurs with [uterine fibroids](/sexual-health/reproductive-health/uterine-fibroids) or endometriosis.

## Diagnosis

- **History:** your doctor will ask about periods, pain, sex and plans for pregnancy.
- **Examination:** an abdominal examination and, with consent, an internal examination. The womb may feel enlarged or tender.
- **Blood tests:** to check for anaemia if bleeding is heavy (healthdirect).
- **Ultrasound:** a transvaginal (internal) ultrasound gives clearer images and is usually the first test.
- **MRI:** may be used if the ultrasound is unclear (NHS, MedlinePlus).

Diagnosis can take time because symptoms overlap with other conditions.

**What else it can be:** [endometriosis](/sexual-health/reproductive-health/endometriosis), [uterine fibroids](/sexual-health/reproductive-health/uterine-fibroids), polyps in the womb lining or thickening of the womb lining (endometrial hyperplasia) (NHS).

## Conventional medical treatment

Treatment depends on symptoms and on whether you want a future pregnancy. MedlinePlus notes that many people do not need treatment.

- **Pain relief:** anti-inflammatory painkillers (NSAIDs), sometimes with paracetamol.
- **Medicines for heavy bleeding:** such as tranexamic acid (NHS).
- **Hormonal treatments:** a hormone-releasing intrauterine system (IUS), the combined pill, progestogen-only pills or an implant. These thin the womb lining and can reduce bleeding and pain. They are also contraceptives.
- **Uterine artery embolisation:** a procedure that blocks blood supply to the affected tissue; Jean Hailes notes it is not recommended for people planning pregnancy.
- **Surgery:** removal of affected areas in some cases, or endometrial ablation. A hysterectomy (removal of the womb) is the only cure according to the NHS, but it ends the ability to carry a pregnancy.

**Fertility:** the NHS notes adenomyosis can make pregnancy more difficult and raises the risk of miscarriage. If you are planning a pregnancy, ask for specialist advice. See [female infertility](/sexual-health/fertility-infertility/female-infertility).

### Help with painful sex

Treating heavy bleeding and pain often makes sex more comfortable. Some people find shallower positions, lubricant, timing intimacy away from periods and non-penetrative intimacy helpful. A pelvic health physiotherapist or psychosexual counsellor can help.

## Lifestyle and prevention

healthdirect notes there is no known way to prevent adenomyosis. Self-care that may help symptoms:

- **heat** from warm baths or heat packs;
- **regular, gentle exercise** and enough rest;
- **iron-rich foods**, and asking your doctor about iron levels if bleeding is heavy;
- **not smoking and limiting alcohol** for general health;
- **talking with your partner** about pain and intimacy, and seeking support if low mood develops.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen to match a person's symptoms. Some people use it for heavy or painful periods.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. There are no good-quality trials of homoeopathy for adenomyosis.

!> Homoeopathy is not a treatment for adenomyosis and should not delay assessment or take the place of medical care, especially if heavy bleeding is causing anaemia. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, aims to restore balance through diet, routine, yoga and plant-based preparations. Heavy or painful periods are traditionally described as an imbalance of the body's energies.

S> NCCIH notes that well-designed trials of Ayurveda are few and evidence is limited for most uses. There is no reliable evidence that Ayurvedic preparations treat adenomyosis.

!> Ayurveda is not a substitute for medical assessment or treatment of adenomyosis. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Plants have been used in many traditions to ease period pain and heavy bleeding.

S> Jean Hailes notes there is not enough evidence for non-medical treatments of adenomyosis. Good clinical trials of herbal products for adenomyosis are lacking.

!> Herbal products are not a proven treatment for adenomyosis and should not delay or take the place of medical care. NCCIH warns that supplements can interact with medicines and have often not been tested in pregnancy. Do not stop or change prescribed treatment without your doctor's advice.

## When to see a doctor

- **Routine visit:** heavy or painful periods affecting daily life, pelvic pain, pain during or after sex, or tiredness that may be from anaemia.
- **Specialist:** your GP may refer you to a gynaecologist for scans and treatment options.
- **Planning pregnancy:** ask for advice before trying to conceive if you have adenomyosis.
- **Urgent care:** very heavy bleeding, feeling faint or breathless, or severe pain not helped by usual painkillers.

!> If you feel faint, have chest pain or severe breathlessness with heavy bleeding, call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is adenomyosis the same as endometriosis?

No. In adenomyosis the tissue grows into the muscle of the womb wall; in endometriosis similar tissue grows outside the womb. They often occur together and share some symptoms.

### Why does sex hurt with adenomyosis?

The womb can become enlarged and tender, so deep penetration may press on it and cause pain during or after sex. Treating the condition, changing positions and using lubricant can help.

### Is adenomyosis cancer?

No. Adenomyosis is a benign (non-cancerous) condition.

### Can I get pregnant with adenomyosis?

Many people with adenomyosis do become pregnant. The NHS notes it can make pregnancy more difficult and raises the risk of miscarriage, so specialist advice before and during pregnancy is sensible.

### Does adenomyosis go away after the menopause?

Symptoms are linked to periods, so they often ease once periods stop. Talk to your doctor about what to expect in your situation.

### Do I need treatment if I have no symptoms?

Usually not. MedlinePlus notes most people do not need treatment, and treatment is aimed at symptoms such as heavy bleeding and pain.

### Is a hysterectomy the only option?

No. Pain relief, hormonal treatments and other procedures help many people. A hysterectomy is usually considered only when other treatments have not worked and future pregnancy is not wanted.

### Can heavy periods make me tired?

Yes. Heavy bleeding can lead to iron deficiency anaemia, which causes tiredness, dizziness and breathlessness. A simple blood test can check this.

### Do natural or herbal treatments help adenomyosis?

There is not enough evidence that herbal, homoeopathic or Ayurvedic products treat adenomyosis. Some can interact with medicines. Talk to your doctor before using any.`,
    references: refs(
      "Adenomyosis – NHS (UK), 2026. https://www.nhs.uk/conditions/adenomyosis/",
      "Adenomyosis – healthdirect Australia, 2026. https://www.healthdirect.gov.au/adenomyosis",
      "Adenomyosis – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2026. https://medlineplus.gov/ency/article/001513.htm",
      "Schrager S, et al. Adenomyosis: diagnosis and management – American Family Physician, 2022. https://www.aafp.org/pubs/afp/issues/2022/0100/p33.html",
      "Adenomyosis – Jean Hailes for Women's Health, 2026. https://www.jeanhailes.org.au/health-a-z/ovaries-uterus/adenomyosis",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["endometriosis", "uterine-fibroids", "dyspareunia", "chronic-pelvic-pain", "female-infertility"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "uterine-fibroids",
    summary: "Uterine fibroids are common non-cancerous growths in or around the womb. Many cause no symptoms, but some cause heavy or painful periods, pelvic pressure or pain during sex. Treatment depends on symptoms, the fibroids' size and position, and plans for pregnancy.",
    seoTitle: "Uterine fibroids: symptoms, sex and treatment options",
    seoDescription: "What fibroids are, symptoms including heavy periods and pain during sex, diagnosis, treatment choices, fertility and the evidence on traditional care.",
    facts: `What they are: non-cancerous growths of muscle in or around the womb
Common signs: heavy or painful periods, pelvic pressure, frequent urination, pain during sex
Many people: have no symptoms and need no treatment
See a doctor: if periods or pressure symptoms affect daily life`,
    body: `## Overview

**Medical name:** uterine fibroids, also called leiomyomas or myomas. **Common names:** fibroids, womb fibroids.

Fibroids are non-cancerous (benign) growths that develop in or around the womb (uterus). The NHS describes them as common, and notes that they do not always need treatment. They belong to the female reproductive system.

They mainly affect people who have not yet reached the menopause, although anyone with a womb can develop them, including trans men and non-binary people with a uterus. MedlinePlus notes they most often affect women of childbearing age. healthdirect notes that symptoms usually ease after the menopause.

## Symptoms

Many people with fibroids have no symptoms and find out only during a routine examination or scan. When symptoms occur, the NHS, healthdirect and MedlinePlus list:

- heavy periods, long periods or bleeding between periods;
- painful periods;
- pelvic or lower back pain, or a feeling of pressure or fullness in the lower tummy;
- needing to pass urine often, or constipation, when fibroids press on the bladder or bowel;
- **pain or discomfort during sex**;
- difficulty getting pregnant, and in some cases miscarriage or early labour.

Symptoms depend on where the fibroids are, how big they are and how many there are.

### Effect on sex and intimacy

Fibroids can cause pain or discomfort during sex, especially large fibroids or those near the cervix. Heavy or unpredictable bleeding, tiredness from anaemia, and a swollen tummy can also affect desire, body confidence and spontaneity. These effects usually improve when symptoms are treated. See [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).

## Causes

The exact cause of fibroids is not known (NHS). They grow from the muscle of the womb and are influenced by the body's reproductive hormones, which is why they tend to settle after the menopause.

Fibroids are not caused by sex, are not infectious and are not cancer.

## Risk factors

The NHS and MedlinePlus list factors that make fibroids more likely:

- **not having reached the menopause**, and older age before the menopause;
- **never having had a full-term pregnancy**;
- **overweight or obesity**;
- **high blood pressure or diabetes** (NHS);
- **Black or Asian background:** MedlinePlus notes Black women often develop fibroids younger and may have larger ones with worse symptoms;
- **a close relative** (mother or sister) with fibroids;
- **starting periods early** (before age 10) or **vitamin D deficiency** (MedlinePlus).

MedlinePlus notes the risk falls with each pregnancy and with long-term use of the contraceptive pill or injection.

## Types and classification

Fibroids are described by where they grow (healthdirect):

- **Intramural:** within the muscle wall of the womb.
- **Subserosal (subserous):** on the outer wall of the womb, sometimes pressing on the bladder or bowel.
- **Submucosal:** on the inner wall, bulging into the womb cavity.
- **Pedunculated:** attached to the womb by a stalk.

Fibroids vary from very small to large, and a person may have one or many.

## Diagnosis

- **History:** your doctor will ask about periods, pain, bladder and bowel symptoms, sex and plans for pregnancy.
- **Examination:** of the abdomen and pelvis, including an internal examination with your consent (NHS).
- **Ultrasound scan:** usually the main test, to check the number, size and position of fibroids.
- **Blood tests:** to check for anaemia if bleeding is heavy.
- **Further tests** such as MRI or a look inside the womb (hysteroscopy) may be arranged by a specialist.

Fibroids are sometimes found by chance during other scans, including pregnancy scans.

**What else it can be:** [adenomyosis](/sexual-health/reproductive-health/adenomyosis), [endometriosis](/sexual-health/reproductive-health/endometriosis), polyps of the womb lining, ovarian cysts, or, rarely, cancer of the womb. Unusual bleeding, especially after the menopause, always needs checking.

## Conventional medical treatment

Many fibroids need no treatment. healthdirect explains that treatment depends on symptoms, the type, size and number of fibroids, age, and whether a future pregnancy is wanted.

- **Medicines for pain:** anti-inflammatory painkillers.
- **Medicines for heavy bleeding:** such as tranexamic acid, or hormonal treatments including the combined pill or a hormone-releasing intrauterine device (NHS, healthdirect). Some hormone treatments can shrink fibroids for a time.
- **Uterine artery embolisation:** a non-surgical procedure that blocks the blood supply to fibroids so they shrink.
- **High-intensity focused ultrasound:** offered in some centres (healthdirect).
- **Myomectomy:** surgery to remove fibroids while keeping the womb, often chosen by people who want a future pregnancy.
- **Endometrial ablation:** treatment of the womb lining to reduce bleeding (NHS).
- **Hysterectomy:** removal of the womb, usually for people who have finished having children or do not want them.

The NHS notes some treatments affect fertility or pregnancy, so tell your doctor if you plan to have children. Untreated heavy bleeding can cause iron deficiency anaemia, and large fibroids can cause urinary problems.

### Sex during and after treatment

Most people can continue having sex if it is comfortable. Your team will advise how long to wait after a procedure or operation. If pain or worry about intimacy continues after treatment, a pelvic health physiotherapist or psychosexual counsellor can help.

## Lifestyle and prevention

There is no proven way to prevent fibroids. General health steps may help:

- **keeping to a healthy weight** and staying active;
- **managing blood pressure and diabetes** with your doctor;
- **iron-rich foods**, and asking about iron levels if periods are heavy;
- **not smoking and limiting alcohol**;
- **talking openly** with a partner about discomfort and trying positions or forms of intimacy that are comfortable.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances selected for a person's symptoms. Some people use it for heavy periods or fibroids.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that homoeopathy shrinks fibroids or reduces bleeding.

!> Homoeopathy is not a treatment for fibroids and should not delay assessment or take the place of medical care, particularly if heavy bleeding is causing anaemia. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, describes growths and heavy bleeding in terms of imbalances of the body's energies and uses diet, routine and plant preparations to restore balance.

S> NCCIH notes that well-designed trials of Ayurveda are few and evidence is limited for most uses. There is no reliable evidence that Ayurvedic preparations shrink fibroids.

!> Ayurveda is not a substitute for medical assessment or treatment of fibroids. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Many herbal traditions have used plants for heavy or painful periods.

S> Good clinical evidence that herbal products shrink fibroids or control fibroid symptoms is lacking. NCCIH notes that supplements are generally not reviewed for safety and effectiveness before they are sold.

!> Herbal products are not a proven treatment for fibroids and should not delay or take the place of medical care. They can interact with medicines and have often not been tested in pregnancy. Do not stop or change prescribed treatment without your doctor's advice.

## When to see a doctor

- **Routine visit:** heavy or painful periods affecting daily life, pelvic pressure, frequent urination, constipation, or pain during sex.
- **Specialist:** your GP may refer you to a gynaecologist to discuss treatment choices.
- **Planning pregnancy:** ask for advice if you know you have fibroids.
- **Urgent care:** very heavy bleeding, sudden severe pelvic pain, or feeling faint or breathless.
- **Always check:** any bleeding after the menopause.

!> If you have very heavy bleeding with fainting, chest pain or severe breathlessness, call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Are fibroids cancer?

No. Fibroids are non-cancerous growths. Unusual bleeding still needs checking, because other conditions can cause similar symptoms.

### Do all fibroids need treatment?

No. Many fibroids cause no symptoms and need no treatment. Treatment is for symptoms such as heavy bleeding, pain or pressure, or when fibroids affect fertility.

### Can fibroids make sex painful?

Yes. The NHS and healthdirect list pain or discomfort during sex as a symptom. Changing positions, using lubricant and treating the fibroids can help.

### Can I get pregnant with fibroids?

Many people with fibroids become pregnant. The NHS notes that, rarely, fibroids can cause fertility problems or miscarriage. A specialist can advise.

### Will fibroids go away on their own?

Fibroids often shrink and symptoms usually ease after the menopause. Before the menopause, they may stay the same, grow or occasionally shrink.

### Can I keep my womb if I have fibroids?

Often, yes. Medicines, embolisation and myomectomy can treat fibroids without removing the womb. The best option depends on your fibroids and your plans.

### Can fibroids cause tiredness?

Heavy bleeding from fibroids can lead to iron deficiency anaemia, which causes tiredness and breathlessness. A blood test can check your iron level.

### Will fibroids affect my sex life after a hysterectomy?

Many people find sex more comfortable once heavy bleeding and pain have stopped. Ask your surgical team how long to wait before having sex, and speak to them if you notice changes afterwards.

### Can diet or herbal products shrink fibroids?

There is no reliable evidence that any diet or herbal product shrinks fibroids. Keeping to a healthy weight supports general health. Talk to your doctor before taking any supplement.`,
    references: refs(
      "Fibroids – NHS (UK), 2026. https://www.nhs.uk/conditions/fibroids/",
      "Uterine fibroids – healthdirect Australia, 2026. https://www.healthdirect.gov.au/fibroids",
      "Uterine fibroids – MedlinePlus (US National Library of Medicine), 2025. https://medlineplus.gov/uterinefibroids.html",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["adenomyosis", "endometriosis", "dyspareunia", "female-infertility"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "pelvic-organ-prolapse",
    summary: "Pelvic organ prolapse is when the womb, bladder or bowel bulges into the vagina because the supporting muscles and tissues have weakened. It can cause heaviness, a bulge, bladder or bowel problems and discomfort or reduced sensation during sex. Pelvic floor training, pessaries and surgery can help.",
    seoTitle: "Pelvic organ prolapse: symptoms, sex and treatment",
    seoDescription: "Pelvic organ prolapse: types, symptoms including effects on sex, risk factors, pelvic floor training, pessaries, surgery and evidence on traditional care.",
    facts: `Common signs: heaviness or dragging, a bulge in the vagina, bladder or bowel problems
How common: about 1 in 10 women over 50 have some symptoms (RCOG)
Sex and intimacy: discomfort, reduced sensation or worry about sex; treatment helps
See a doctor: for any lump in or around the vagina (not an emergency)`,
    body: `## Overview

**Medical name:** pelvic organ prolapse. **Common names:** prolapse, prolapsed womb, dropped bladder.

The NHS describes pelvic organ prolapse as when the womb (uterus), bladder or bowel bulges into the vagina. It happens when the pelvic floor, the hammock of muscles and tissues that supports the pelvic organs, becomes weakened or stretched. It involves the female reproductive, urinary and digestive systems.

It affects people with a vagina, most often after childbirth and the menopause. RCOG states that about 1 in 10 women over 50 have some symptoms. Prolapse is not life-threatening, but it can affect comfort, confidence and sex.

i> A prolapse can be embarrassing to talk about, but it is very common and doctors and physiotherapists treat it every day. You can ask for a female doctor and for a chaperone.

## Symptoms

The NHS notes many people have no symptoms. When present, they include:

- a feeling of heaviness, dragging or pressure in the vagina or lower tummy;
- a bulge or lump you can see or feel in or near the vagina;
- bladder problems such as leaking urine, needing to go often, or feeling that the bladder has not emptied;
- bowel problems such as constipation or difficulty emptying the bowel;
- **pain, discomfort or numbness during sex**.



### Effect on sex and intimacy

RCOG notes that prolapse can cause anxiety about sex, discomfort, or reduced sensation during intercourse. Some people worry that sex could make the prolapse worse, or feel self-conscious about how the vagina looks or feels. Leaking urine during sex can also affect confidence. Treatment and practical changes help many people return to comfortable sex.

## Causes

The NHS explains that prolapse happens when the pelvic floor muscles and tissues weaken. Common contributing causes include:

- pregnancy and vaginal childbirth;
- ageing, and lower oestrogen after the menopause;
- long-term pressure on the pelvic floor from constipation and straining, a persistent cough, heavy lifting or excess weight;
- previous pelvic surgery, such as a hysterectomy.

## Risk factors

The NHS and MedlinePlus list:

- **pregnancy and childbirth**, the main risk factors;
- **age and the menopause**;
- **overweight or obesity**;
- **long-term constipation**;
- **a persistent cough**, for example from smoking or lung disease;
- **pelvic surgery** such as hysterectomy, and radiotherapy (MedlinePlus);
- **conditions affecting connective tissue**, such as joint hypermobility syndrome, Marfan syndrome and Ehlers-Danlos syndromes (NHS).

## Types and classification

Prolapse is named by which part bulges into the vagina (RCOG, MedlinePlus):

- **Anterior wall prolapse (cystocele):** the bladder bulges into the front wall of the vagina.
- **Posterior wall prolapse (rectocele):** the rectum bulges into the back wall; the small bowel may also bulge (enterocele).
- **Uterine prolapse:** the womb drops into the vagina. If it comes fully outside the body, it is called procidentia.
- **Vault prolapse:** the top of the vagina drops after a hysterectomy.

The NHS notes that prolapse is graded from 1 to 4 by how far it has dropped, with 4 being severe. More than one type can occur together.

## Diagnosis

- **History:** your doctor will ask about symptoms, childbirth, bladder and bowel habits and sex.
- **Examination:** an examination of the vagina, sometimes using a speculum, possibly while lying and standing or bearing down. You can ask for a female doctor and a chaperone (NHS).
- **Bladder tests:** if you have bladder symptoms, you may be referred for further tests.

**What else it can be:** a [Bartholin's cyst](/sexual-health/womens-health/bartholins-cyst) or other vaginal lump, vaginal or cervical growths, or bladder problems without prolapse. Any new lump should be checked.

## Conventional medical treatment

The NHS notes that no treatment is needed if there are no symptoms or the prolapse is not bothering you. Options include:

- **Pelvic floor muscle training (PFMT):** RCOG recommends a course of 3 to 6 months with a specialist women's health physiotherapist. It may not cure the prolapse but is likely to improve symptoms, and is worth continuing even if surgery is planned.
- **Vaginal pessary:** a plastic or silicone device placed in the vagina to support the organs. It needs regular cleaning or changing and may take more than one fitting.
- **Vaginal oestrogen:** hormone cream, tablets or a ring may help symptoms, especially after the menopause (NHS).
- **Surgery:** options include repair of the vaginal walls, vaginal hysterectomy, and procedures that support the top of the vagina or womb. RCOG notes complication rates are higher with mesh, and the NHS states vaginal mesh surgery is no longer routinely done in the NHS unless there is no alternative. Discuss risks fully with a specialist.

### Sex with a prolapse, a pessary or after surgery

RCOG explains that sex is possible with certain types of pessary; some people remove the pessary before sex and put it back afterwards. After surgery, RCOG advises avoiding sex for 6 to 8 weeks and notes pain during sex is a recognised risk. One operation (colpocleisis) closes the vagina, so vaginal sex is not possible afterwards; this is usually offered only to people who do not plan to have vaginal sex. Lubricant, comfortable positions and emptying the bladder before sex can help. If vaginal dryness after the menopause is part of the problem, see [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause).

## Lifestyle and prevention

The NHS suggests these steps to help prevent a prolapse or stop it getting worse:

- **pelvic floor exercises**, done regularly, including during and after pregnancy;
- **keeping to a healthy weight**;
- **preventing constipation** with fibre and enough water, and avoiding straining;
- **avoiding heavy lifting and high-impact exercise** if you have a prolapse;
- **stopping smoking**, which can reduce coughing.

Low-impact activity such as walking and swimming is usually comfortable.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances selected for a person's symptoms, and some traditional homoeopathic texts describe remedies for a "bearing down" feeling.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. A prolapse is a physical change in support tissues, and there is no evidence that homoeopathy can reverse it.

!> Homoeopathy is not a treatment for prolapse and should not delay assessment or take the place of pelvic floor training, pessaries or other medical care. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, links weakness of the pelvic organs with imbalances of the body's energies and uses diet, routine, yoga and plant preparations, especially after childbirth.

S> NCCIH notes that well-designed trials of Ayurveda are few and evidence is limited for most uses. There is no reliable evidence that Ayurvedic preparations treat prolapse. Gentle yoga may support general fitness, but strenuous straining or heavy lifting can worsen symptoms.

!> Ayurveda is not a substitute for medical assessment or treatment of prolapse. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Some herbal traditions have used plants to "tone" the womb or pelvic tissues, particularly after childbirth or during the menopause.

S> There is no good clinical evidence that herbal products strengthen the pelvic floor or treat prolapse. Pelvic floor muscle training is the non-surgical approach with the best support (RCOG, NHS).

!> Herbal products are not a proven treatment for prolapse and should not delay or take the place of medical care. NCCIH warns that supplements can interact with medicines, including hormone treatments. Do not stop or change prescribed treatment without your doctor's advice.

## When to see a doctor

- **Routine visit (not an emergency):** a lump or bulge in or around the vagina, heaviness or dragging, bladder or bowel problems, or discomfort during sex.
- **Specialist:** a women's health physiotherapist, gynaecologist or urogynaecologist for pessary fitting or surgery.
- **Sooner:** bleeding or a sore on a prolapse that comes outside the body, or a pessary causing pain, bleeding or unusual discharge.
- **Urgent care:** being unable to pass urine at all.

!> If you cannot pass urine at all and have severe lower tummy pain, seek urgent medical care. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is it safe to have sex with a prolapse?

Many people with a prolapse continue to have sex. If it is uncomfortable, try different positions, use lubricant and talk to your doctor or physiotherapist.

### Can I have sex with a pessary in place?

With some types, yes, although you or your partner may be aware of it. Others need to be removed before sex. Your clinician can advise on the right type for you (RCOG).

### Will pelvic floor exercises fix my prolapse?

They may not reverse it, but RCOG notes they are likely to improve symptoms. They work best when taught by a specialist physiotherapist and done regularly for several months.

### Does a prolapse affect sensation during sex?

Some people notice reduced sensation or a feeling of looseness. Pelvic floor training can improve muscle tone, and treatment of the prolapse often helps.

### How long after prolapse surgery can I have sex?

RCOG advises waiting 6 to 8 weeks after an operation. Your surgical team will give advice for your situation. Pain during sex is a recognised risk of some operations, so discuss this before surgery.

### Is prolapse dangerous?

Prolapse is not life-threatening, but it can affect quality of life. Problems such as not being able to pass urine need prompt care.

### Can young women get a prolapse?

It is more common after childbirth and the menopause, but younger people can have it, especially after a difficult vaginal birth or with connective tissue conditions.

### Is surgical mesh still used?

The NHS states vaginal mesh surgery is no longer routinely done in the NHS unless there is no alternative, and RCOG notes higher complication rates with mesh. Ask your surgeon about all options.

### Can herbs or homoeopathy treat a prolapse?

There is no good evidence that they can. Pelvic floor training, pessaries and surgery are the evidence-based options.`,
    references: refs(
      "Pelvic organ prolapse – NHS (UK), 2025. https://www.nhs.uk/conditions/pelvic-organ-prolapse/",
      "Pelvic organ prolapse (patient information) – Royal College of Obstetricians and Gynaecologists, 2022. https://www.rcog.org.uk/for-the-public/browse-our-patient-information/pelvic-organ-prolapse/",
      "Pelvic support problems – MedlinePlus (US National Library of Medicine), 2024. https://medlineplus.gov/pelvicsupportproblems.html",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["genitourinary-syndrome-of-menopause", "dyspareunia", "menopause-and-sexual-health", "postpartum-sexual-health", "bartholins-cyst"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "bartholins-cyst",
    summary: "A Bartholin's cyst is a fluid-filled lump at the side of the vaginal opening, caused by a blocked gland. Many are painless and settle on their own, but an infected cyst (abscess) can be very painful and needs prompt medical care. A cyst can make sex, sitting or walking uncomfortable.",
    seoTitle: "Bartholin's cyst and abscess: symptoms and treatment",
    seoDescription: "What a Bartholin's cyst is, signs of an abscess, causes including infections, self-care, antibiotics and drainage, effects on sex, and when to get urgent help.",
    facts: `Common signs: a soft lump on one side of the vaginal opening, sometimes painless
Abscess signs: intense pain, fever, feeling unwell, pus
Most affected: women aged 20 to 50
Do not: squeeze or try to drain the lump yourself`,
    body: `## Overview

**Medical name:** Bartholin's cyst; when infected, Bartholin's abscess. **Common names:** Bartholin gland cyst, vaginal cyst.

The Bartholin's glands are two small glands, one on each side of the vaginal opening, that make fluid to help lubricate the vulva and vagina. If the opening of a gland becomes blocked, fluid builds up and forms a cyst (a fluid-filled lump). If the fluid becomes infected, pus collects and forms an abscess. This involves the female reproductive system.

The NHS and healthdirect state that Bartholin's cysts are most common in women aged 20 to 50, but anyone with a vagina can be affected.

i> Most Bartholin's cysts are harmless. Any new lump around the vagina should still be checked by a doctor.

## Symptoms

The NHS describes the main sign as a soft lump on one side, near the vaginal opening, which may be painless and can range from the size of a pea to the size of a golf ball. Other symptoms can include:

- discomfort when walking, sitting or having sex;
- one side of the labia (vaginal lips) looking swollen;
- pain when passing urine (healthdirect).

**Signs of an abscess** (NHS, healthdirect):

- intense pain and a red, hot, swollen lump (redness may be harder to see on black or brown skin);
- a high temperature (fever) or feeling generally unwell;
- smelly pus or discharge.

### Effect on sex and intimacy

A cyst can make sex uncomfortable or painful, and an abscess usually makes sex too painful. Many people also worry that a lump in the genital area is an infection or cancer, which can affect confidence. It is fine to avoid sex until the lump has settled or been treated. Because some abscesses are linked to sexually transmitted infections (STIs), your doctor may suggest STI testing. See [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).

## Causes

A cyst forms when the gland's opening becomes blocked, and the NHS notes the reason is often unknown. Causes and triggers can include:

- **infection with common skin or bowel bacteria** (healthdirect);
- **sexually transmitted infections** such as gonorrhoea or chlamydia (NHS);
- **injury or scarring**, for example after childbirth or surgery in the area (healthdirect).

A Bartholin's cyst itself is not an STI and cannot be passed on, although an underlying infection may be.

## Risk factors

- **age** between about 20 and 50;
- **having had a Bartholin's cyst before**, which makes another more likely (healthdirect);
- **sexually transmitted infections**, which can lead to an abscess;
- **skin conditions around the vagina** such as dermatitis (healthdirect suggests treating these may lower the risk).

## Types and classification

- **Bartholin's cyst:** a blocked gland filled with fluid; may be painless.
- **Bartholin's abscess:** an infected cyst filled with pus; usually very painful and needs medical treatment.
- **Recurrent cysts:** some people get repeated cysts, which may need a different procedure.

## Diagnosis

- **Examination:** a doctor or nurse can usually diagnose a Bartholin's cyst by looking at and gently feeling the lump.
- **Swabs:** fluid may be tested for infection, including STIs, especially if the lump is drained (NHS).
- **Biopsy:** a small tissue sample may be taken to rule out other causes. MedlinePlus notes that in rare cases a biopsy may be suggested for older women to check for a tumour.

**What else it can be:** other cysts or boils on the vulva, an ingrown hair, [genital herpes](/sexual-health/sti-genital-infections/genital-herpes) sores, a [pelvic organ prolapse](/sexual-health/reproductive-health/pelvic-organ-prolapse), or, rarely, cancer of the vulva.

## Conventional medical treatment

The NHS notes many cysts get better without treatment.

- **Self-care:** sitting in a few inches of warm water several times a day for 3 to 4 days, or holding a warm cloth to the area, and simple painkillers such as paracetamol or ibuprofen (NHS). Do not squeeze or drain the cyst yourself.
- **Antibiotics:** for an infected cyst or abscess, and for any STI found.
- **Drainage:** if antibiotics do not help or the cyst keeps coming back, a doctor can make a small cut to drain it, under local or general anaesthetic. A small thin tube (catheter) may be left in place for about 4 weeks so the gland can keep draining (NHS).
- **Marsupialisation:** a minor operation that creates a permanent small opening so the gland can drain (healthdirect, MedlinePlus).
- **Gland removal:** considered when cysts keep returning (healthdirect, MedlinePlus).

### Sex after treatment

Most people are advised to avoid sex until the area has healed and any catheter has been removed. Your clinician will tell you when it is safe. If an STI was found, partners should be tested and treated before you have sex again; see [sexually transmitted infections](/sexual-health/sti-genital-infections/sexually-transmitted-infections).

## Lifestyle and prevention

healthdirect notes there is no known way to prevent a Bartholin's cyst. Steps that may lower the risk or help comfort:

- **using condoms** to lower the risk of STIs, which may reduce the chance of an abscess;
- **treating skin conditions** around the vulva;
- **gentle hygiene:** washing the vulva with plain water and avoiding perfumed products;
- **loose cotton underwear** while a cyst is present;
- **regular STI testing** if you have new or multiple partners.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances selected for a person's symptoms. Some practitioners suggest remedies for boils and swellings.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that it resolves Bartholin's cysts or abscesses.

!> Homoeopathy cannot treat an abscess or an infection and must never delay medical care. An abscess may need antibiotics or drainage. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, describes swellings and abscesses in terms of imbalances of the body's energies and traditionally uses warm applications and plant preparations.

S> NCCIH notes that well-designed trials of Ayurveda are few and evidence is limited for most uses. There is no reliable evidence that Ayurvedic preparations treat Bartholin's cysts or abscesses. Warm soaks, used in conventional self-care, are safe and comfortable for many people.

!> Ayurveda cannot treat an infected abscess and is not a substitute for medical assessment. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Many traditions have used herbal washes, poultices or oils for genital swellings.

S> There is no good clinical evidence that herbal products treat Bartholin's cysts. Some herbal washes, oils and essential oils can irritate the delicate skin of the vulva.

!> Herbal products cannot treat an abscess or infection and should not delay medical care. Do not apply undiluted oils or harsh preparations to the vulva. Do not stop or change prescribed antibiotics without your doctor's advice.

## When to see a doctor

- **Routine visit:** any new lump in or around the vagina, even if painless, or a cyst that keeps coming back.
- **Urgent appointment (same day):** the lump gets bigger and more painful over hours or days, contains pus, or you feel unwell or have a high temperature (NHS).
- **STI concerns:** if you have had a new partner or have unusual discharge, ask about STI testing.
- **Older age:** a new vulval lump after the menopause should always be checked.

!> If you have a very painful swelling with a high fever, chills or you feel very unwell, seek urgent medical care. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is a Bartholin's cyst a sexually transmitted infection?

No. The cyst itself is a blocked gland. Some abscesses are linked to STIs such as gonorrhoea or chlamydia, so testing may be offered.

### Will a Bartholin's cyst go away on its own?

Many small cysts settle without treatment, often helped by warm soaks. A painful, growing or pus-filled lump needs medical care.

### Can I have sex with a Bartholin's cyst?

If the cyst is small and painless, sex may be comfortable. If it hurts, or if there is an abscess, it is best to wait until it has been treated and healed.

### Should I pop or squeeze the lump?

No. The NHS advises not to squeeze or drain the cyst yourself, and to let a clinician deal with it. A doctor can drain it safely if needed.

### Can a Bartholin's cyst come back?

Yes. healthdirect notes cysts can return, especially if you have had one before. Marsupialisation or gland removal may be suggested for repeated cysts.

### Is a Bartholin's cyst cancer?

Almost always not. Rarely, a lump in this area can be a tumour, especially in older women, so doctors may take a small sample to check.

### Does draining a cyst hurt?

It is done with local or general anaesthetic, so you should not feel pain during the procedure. The area may be sore for a few days afterwards.

### Will it affect my fertility?

The Bartholin's glands are at the vaginal opening, away from the womb and ovaries. If an STI caused an abscess, prompt treatment of the infection helps protect fertility.

### Can herbal or homoeopathic remedies help?

There is no good evidence that they help, and they cannot treat an abscess. Warm soaks and simple painkillers are reasonable self-care while you arrange a medical review.`,
    references: refs(
      "Bartholin's cyst – NHS (UK), 2025. https://www.nhs.uk/conditions/bartholins-cyst/",
      "Bartholin's cysts – healthdirect Australia, 2025. https://www.healthdirect.gov.au/bartholins-cysts",
      "Bartholin cyst or abscess – MedlinePlus Medical Encyclopedia (US National Library of Medicine), 2026. https://medlineplus.gov/ency/article/001489.htm",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["vulvar-skin-conditions", "dyspareunia", "sexually-transmitted-infections", "gonorrhoea", "chlamydia"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "vulvar-skin-conditions",
    summary: "Several skin conditions can affect the vulva, including dermatitis, lichen sclerosus, lichen planus, lichen simplex and psoriasis. They can cause itching, soreness, splitting and pain during sex. Most can be well controlled with the right diagnosis, gentle skin care and prescribed treatment.",
    seoTitle: "Vulvar skin conditions: itching, soreness and sex",
    seoDescription: "Common vulval skin conditions such as dermatitis, lichen sclerosus and lichen planus: symptoms, effects on sex, diagnosis, treatment, skin care and self-checks.",
    facts: `Common signs: itching, soreness, burning, white or red patches, splitting skin
Sex and intimacy: pain or tearing during sex is common and treatable
Skin care: plain water or a soap substitute, no perfumed products
See a doctor: for itching or soreness that lasts, or any new lump, ulcer or skin change`,
    body: `## Overview

**Medical name:** vulval (vulvar) dermatoses. **Common names:** vulval skin conditions, vulvar skin disorders, vulval itch.

The vulva is the outer genital area, including the labia (lips), clitoris and the entrance to the vagina. Like skin anywhere on the body, it can be affected by inflammatory skin conditions. Because vulval skin is thin, moist and sensitive, these conditions often cause itching, soreness and pain during sex. They belong to the skin and the female reproductive system.

Vulval skin conditions can affect anyone with a vulva, at any age. They are not caused by poor hygiene, and most are not infections and cannot be passed to a partner.

i> Many people feel embarrassed about vulval itching or soreness and put off seeing a doctor. These conditions are common, and doctors can examine the area respectfully. You can ask for a female clinician and a chaperone.

## Symptoms

Symptoms depend on the condition but commonly include:

- itching, which can be intense and worse at night;
- soreness, burning or stinging;
- white, red or darker patches, or thickened, leathery skin;
- fragile skin that splits, bleeds or tears easily;
- changes in the shape of the vulva over time, such as narrowing of the vaginal entrance or the clitoral hood sticking down (in lichen sclerosus and lichen planus);
- pain when passing urine on sore skin.

### Effect on sex and intimacy

Pain or tearing during sex is common. The NHS notes that in lichen sclerosus, sex can become painful because the vulva may shrink or tighten. NHS hospital leaflets describe painful sex and narrowing of the vagina in vulval lichen planus. Itching and soreness can also reduce desire and make people self-conscious about their body. Treatment usually helps, and lubricants, and sometimes vaginal dilators, can make sex more comfortable. See [dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia).

## Causes

The main conditions and their causes are:

- **Irritant or allergic contact dermatitis:** inflammation from something touching the skin. Jean Hailes lists common triggers such as soaps, perfumed products, pads, wipes, laundry detergents, hair removal products, douches, and some condoms or lubricants. The NHS explains that irritants damage the outer skin layer, while allergens trigger an immune reaction.
- **Lichen sclerosus:** a long-term inflammatory condition causing white, fragile patches; see [lichen sclerosus](/sexual-health/reproductive-health/lichen-sclerosus).
- **Lichen planus:** an autoimmune-type inflammatory condition that can affect the vulva, vagina and mouth (American Family Physician review, 2008).
- **Lichen simplex chronicus:** thickened, leathery skin caused by long-term itching and scratching, often linked to eczema, heat, sweat or irritants (American Family Physician review).
- **Psoriasis:** a common skin condition that can affect the vulva and skin folds.

Infections such as thrush, and low oestrogen after the menopause, can cause similar symptoms and can occur alongside skin conditions.

## Risk factors

- **using perfumed products, wipes, douches or harsh soaps** on the vulva;
- **eczema or other allergies**, and **psoriasis** elsewhere on the skin;
- **heat, sweat and tight, synthetic clothing** (Jean Hailes);
- **life stages with low oestrogen**, such as after childbirth, while breastfeeding and after the menopause (Jean Hailes);

## Types and classification

Vulval skin conditions are usually grouped as:

- **Inflammatory dermatoses:** dermatitis (eczema), lichen simplex chronicus, psoriasis, lichen sclerosus and lichen planus.
- **Pain conditions without visible skin changes:** such as [vulvodynia](/sexual-health/womens-health/vulvodynia), where the NHS explains the vulva usually looks normal.
- **Infections:** such as [vaginal thrush](/sexual-health/womens-health/vulvovaginal-candidiasis), [genital herpes](/sexual-health/sti-genital-infections/genital-herpes) or warts, which have their own pages.

Lichen sclerosus and lichen planus are chronic (long-term) conditions. The American Family Physician review notes these conditions cannot be cured but can be effectively managed.

## Diagnosis

- **History:** your clinician will ask about symptoms, products you use, skin conditions elsewhere, and sex.
- **Examination:** a gentle look at the vulva, and sometimes the vagina and mouth.
- **Swabs:** to check for thrush or other infections.
- **Biopsy:** a small skin sample under local anaesthetic. The American Family Physician review notes a biopsy confirms the diagnosis and is recommended for any area that does not settle with treatment.
- **Patch testing:** may be arranged if allergic dermatitis is suspected.
- **Specialist referral:** to a dermatologist, gynaecologist or vulval clinic.

**What else it can be:** thrush, [genitourinary syndrome of menopause](/sexual-health/womens-health/genitourinary-syndrome-of-menopause), STIs, [vulvodynia](/sexual-health/womens-health/vulvodynia), or, rarely, pre-cancer or cancer of the vulva.

## Conventional medical treatment

Treatment depends on the diagnosis, but often combines skin care with prescribed medicines:

- **Avoiding triggers:** stopping irritating products often clears contact dermatitis (NHS).
- **Emollients:** moisturisers and soap substitutes protect and repair the skin (NHS, Primary Care Dermatology Society).
- **Topical corticosteroids:** prescription steroid ointments of different strengths are the main treatment for lichen sclerosus, lichen planus and lichen simplex. The NHS notes lichen sclerosus is usually treated first with a strong steroid ointment, then a weaker one or a moisturiser. They should be used exactly as prescribed and reduced gradually under medical advice.
- **Other prescribed creams:** such as calcineurin inhibitors for some people (Primary Care Dermatology Society).
- **Breaking the itch–scratch cycle:** treating itch, sometimes with medicines at night, is key in lichen simplex.
- **Numbing ointments, pelvic floor physiotherapy and psychological support** for pain during sex.
- **Surgery:** rarely, for severe scarring that makes sex or passing urine difficult (American Family Physician review).

### Long-term follow-up

The NHS notes that lichen sclerosus slightly increases the risk of vulval cancer, and the Primary Care Dermatology Society notes rare cancer risk with long-standing lichen planus. Regular follow-up and self-checks are advised. See a doctor about a lump, thickening, an ulcer that does not heal, or bleeding.

## Lifestyle and prevention

Gentle skin care helps all vulval skin conditions:

- **wash with plain water or a soap substitute**;
- **avoid perfumed soaps, bubble baths, wipes, douches, sprays and scented pads**;
- **wear loose cotton underwear** and avoid tight synthetic clothing;
- **pat dry** rather than rubbing;
- **use a lubricant** for sex if the skin is dry or tight, and check it does not irritate you;
- **get to know your vulva:** Jean Hailes encourages vulval self-checks for any new lump, ulcer, rash, mole change, soreness, itching or unusual bleeding.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's symptoms, and some practitioners suggest remedies for itching or skin conditions.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. There is no reliable evidence that homoeopathy treats lichen sclerosus, lichen planus or vulval dermatitis.

!> Homoeopathy is not a substitute for medical diagnosis and treatment of vulval skin conditions. Untreated lichen sclerosus can lead to scarring, so do not delay seeing a doctor. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, explains skin conditions in terms of imbalances of the body's energies and uses diet, routine and plant-based oils or pastes.

S> NCCIH notes that well-designed trials of Ayurveda are few and evidence is limited for most uses. There is no reliable evidence that Ayurvedic preparations treat vulval skin conditions. Some oils and plant pastes can irritate vulval skin or cause allergic dermatitis.

!> Ayurveda is not a substitute for medical assessment or prescribed treatment of vulval skin conditions. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Many traditions have used herbal washes, oils or creams to soothe itchy or sore skin.

S> There is no good clinical evidence that herbal products treat vulval skin conditions. Some plant extracts, essential oils and cosmetic products can cause irritant or allergic contact dermatitis, which can make vulval symptoms worse.

!> Herbal products are not a proven treatment and should not delay or take the place of medical care. Do not stop prescribed steroid ointments suddenly or change your treatment without your doctor's advice.

## When to see a doctor

- **Routine visit:** itching, soreness or burning that lasts more than a week or two or keeps coming back, white or thickened patches, or pain during sex.
- **Specialist:** a dermatologist, gynaecologist or vulval clinic for ongoing or unclear symptoms.
- **Prompt review:** a new lump, an ulcer or sore that does not heal, a change in a mole, bleeding from the vulva, or rapid change in an area of lichen sclerosus or lichen planus.
- **Urgent care:** being unable to pass urine because of swelling or pain.

!> If you cannot pass urine at all, or have severe swelling with fever, seek urgent medical care. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is vulval itching always thrush?

No. Thrush is common, but dermatitis, lichen sclerosus, lichen simplex and other conditions also cause itching. Repeated self-treatment for thrush without improvement is a reason to see a doctor.

### Can these skin conditions be passed to a partner?

Dermatitis, lichen sclerosus, lichen planus, lichen simplex and psoriasis are not infections and cannot be passed on through sex.

### Why does sex hurt with lichen sclerosus?

The NHS explains that the vulva may shrink or tighten and the skin can split. Treatment with steroid ointment, lubricant and sometimes dilators can make sex more comfortable.

### Are steroid ointments safe on the vulva?

When prescribed and used as directed, steroid ointments are the standard treatment for lichen sclerosus and lichen planus. Your doctor will explain how much to use and how often.

### Do these conditions increase cancer risk?

Lichen sclerosus slightly increases the risk of vulval cancer, and the risk is described as low. Regular self-checks and follow-up help pick up any changes early.

### Can I use normal soap on my vulva?

Perfumed soaps and bubble baths often irritate vulval skin. Plain water or a soap substitute is usually recommended.

### Will my vulva go back to normal?

Treatment usually controls symptoms well. Some scarring from long-standing lichen sclerosus or lichen planus may not reverse, which is why early treatment matters.

### Are natural oils better than prescribed creams?

No. There is no good evidence that natural oils treat these conditions, and some cause allergic reactions. A plain, fragrance-free emollient recommended by your doctor or pharmacist is a safer choice.`,
    references: refs(
      "Lichen sclerosus – NHS (UK), 2024. https://www.nhs.uk/conditions/lichen-sclerosus/",
      "O'Connell TX, et al. Non-neoplastic epithelial disorders of the vulva – American Family Physician, 2008. https://www.aafp.org/pubs/afp/issues/2008/0201/p321.html",
      "Lichen planus (patient information leaflet) – Primary Care Dermatology Society, 2025. https://www.pcds.org.uk/patient-info-leaflets/lichen-planus",
      "Contact dermatitis – NHS (UK), 2023. https://www.nhs.uk/conditions/contact-dermatitis/",
      "Vulvodynia (vulval pain) – NHS (UK), 2024. https://www.nhs.uk/conditions/vulvodynia/",
      "Vulval irritation and treatment – Jean Hailes for Women's Health, 2026. https://www.jeanhailes.org.au/health-topics/vulva-and-vagina/vulval-irritation-and-treatment/",
      "Vulval self-checks: learn how to get to know your vulva – Jean Hailes for Women's Health, 2023. https://jeanhailes.org.au/news/vulval-self-checks",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
    ),
    related: ["lichen-sclerosus", "vulvodynia", "vulvovaginal-candidiasis", "dyspareunia", "bartholins-cyst", "genitourinary-syndrome-of-menopause"],
  },
  // ---------------------------------------------------------------------------------------------------------------
  {
    slug: "polycystic-ovary-syndrome",
    summary: "Polycystic ovary syndrome (PCOS), now also called polyendocrine metabolic ovarian syndrome (PMOS), is a common hormonal condition that can cause irregular periods, excess hair, acne, weight changes and difficulty getting pregnant. It can also affect body image, mood and sexual wellbeing. Lifestyle support and treatment help.",
    seoTitle: "PCOS (PMOS): symptoms, sexual wellbeing and treatment",
    seoDescription: "PCOS (now also called PMOS): symptoms, diagnosis, treatment, fertility, effects on body image, mood and sex, and the evidence on traditional care.",
    facts: `How common: about 10–13% of women of reproductive age (WHO); up to 70% are undiagnosed
Common signs: irregular periods, excess hair, acne, weight gain, difficulty conceiving
New name: polyendocrine metabolic ovarian syndrome (PMOS), from 2026
Wellbeing: body image, mood and sexual wellbeing are part of care`,
    body: `## Overview

**Medical name:** polycystic ovary syndrome (PCOS). **New name:** polyendocrine metabolic ovarian syndrome (PMOS). Sexual problems linked to it are sometimes called PCOS-associated sexual dysfunction.

PCOS is a common, long-term hormonal condition affecting how the ovaries work, hormone levels and metabolism (how the body uses energy, including insulin). It involves the endocrine (hormone) and reproductive systems.

The World Health Organization (WHO) estimates that 10–13% of women of reproductive age have PCOS, and that up to 70% of them are undiagnosed. It affects people with ovaries, including trans men and non-binary people.

**Why the new name?** In May 2026 an international consensus, published in The Lancet and announced by the Endocrine Society, renamed the condition PMOS. The old name focused on ovarian "cysts", which are not actually increased in this condition and led to confusion. The new name will be phased in over three years. The Endocrine Society states there is no immediate change to how it is diagnosed or treated. This page uses both names.

i> Despite the old name, you do not need cysts on your ovaries to have PCOS, and having polycystic-looking ovaries alone does not mean you have it.

## Symptoms

Symptoms usually start around puberty and range from mild to severe (NHS). WHO and the NHS list:

- irregular, infrequent or absent periods;
- difficulty getting pregnant;
- excess hair on the face or body (hirsutism);
- thinning hair or hair loss from the scalp;
- acne or oily skin;
- weight gain or difficulty losing weight;
- darker, thick, velvety skin patches on the neck, armpits or groin;
- tiredness, low mood or anxiety.

### Effect on body image, mood and sex

WHO notes that PCOS can significantly reduce quality of life, and that people with PCOS may experience anxiety, depression, eating disorders and negative body image. Stigma around unwanted hair, weight and infertility can affect relationships.

The 2023 International Evidence-based PCOS Guideline advises clinicians to be aware that PCOS features can negatively affect body image, and to consider the many factors that can affect sexual function (psychosexual function), including weight, excess hair, mood, infertility and medicines. It recommends asking permission before discussing sex. Lower confidence, feeling less attractive, pressure around trying to conceive and low mood can all reduce desire and enjoyment. See [low libido](/sexual-health/sexual-desire-libido/low-libido) and [low sexual confidence](/sexual-health/intimacy-wellness/sexual-confidence).

## Causes

The exact cause is unknown. WHO notes that PCOS runs in families and develops when problems with hormone signalling lead to higher-than-normal androgen levels (hormones such as testosterone, present in everyone) and other hormonal imbalances. The NHS notes that insulin and testosterone may not work properly. Insulin resistance, where the body does not respond normally to insulin, is common.

PCOS is not caused by anything a person did, and it is not a sexually transmitted condition.

## Risk factors

- **family history** of PCOS or type 2 diabetes (WHO);
- **Asian background** (NHS);
- **excess weight**, which can make symptoms worse, though people of any weight can have PCOS.

PCOS itself raises the long-term risk of type 2 diabetes, high blood pressure, heart disease, fatty liver disease, sleep apnoea, and thickening or cancer of the womb lining (WHO, NHS). Regular check-ups help reduce these risks.

## Types and classification

Diagnosis uses internationally agreed criteria. WHO and the 2023 Guideline describe diagnosis in adults when at least two of the following are present, after other causes are ruled out:

1. signs of high androgens (such as excess hair or acne) or raised androgen levels on a blood test;
2. irregular or absent periods (ovulation problems);
3. polycystic ovaries on ultrasound, or, in adults, a raised anti-Müllerian hormone (AMH) blood level as an alternative.

People can have different combinations of features, so PCOS looks different from person to person. It is a long-term condition, and some symptoms may ease after the menopause (NHS).

## Diagnosis

- **History:** periods, hair growth, skin, weight, mood, sex and plans for pregnancy.
- **Examination:** blood pressure, weight, skin and hair.
- **Blood tests:** hormone levels, and to rule out other causes such as thyroid problems.
- **Ultrasound** of the ovaries, or AMH testing in adults. The 2023 Guideline advises against using ultrasound to diagnose PCOS in adolescents.
- **Health checks after diagnosis:** WHO advises tests for insulin resistance and heart risk. The Guideline recommends screening all adults and adolescents with PCOS for depression and all adults for anxiety.

**What else it can be:** thyroid disorders, high prolactin, other causes of [ovulation disorders](/sexual-health/fertility-infertility/ovulation-disorders), and, rarely, adrenal conditions.

## Conventional medical treatment

There is no cure, but treatment can control symptoms and reduce long-term risks. WHO recommends that treatment decisions are shared between the person and their clinician.

- **Healthy lifestyle:** recommended for everyone with PCOS, even without weight loss (WHO). The 2023 Guideline finds no single diet is better than another; healthy eating that suits the person is advised.
- **Regulating periods and reducing hair and acne:** the combined contraceptive pill, or an intrauterine system; anti-androgen medicines may be added (WHO, NHS).
- **Metabolic health:** metformin may be considered, particularly for people with a higher body weight (2023 Guideline). Weight-loss medicines may be offered in some situations (NHS).
- **Skin and hair:** acne treatments, creams for facial hair, and hair removal methods.
- **Fertility:** the Guideline recommends letrozole as the first-choice medicine to help ovulation for people with PCOS who are not ovulating. Other options include other ovulation medicines, ovarian surgery (laparoscopic ovarian drilling) and IVF. See [female infertility](/sexual-health/fertility-infertility/female-infertility).
- **Emotional wellbeing:** talking therapies for depression, anxiety or body image concerns (NHS).

### Support for sexual wellbeing

It is fine to raise sex, desire or body image with your doctor. Possible helps include treating unwanted hair or acne, reviewing medicines that may affect desire, treating low mood, and counselling for individuals or couples, especially when trying to conceive has made sex feel like a task.

## Lifestyle and prevention

PCOS cannot be prevented, but lifestyle helps symptoms and long-term health:

- **regular physical activity**, which benefits metabolism and mood whether or not weight changes;
- **balanced, enjoyable eating** that follows general healthy-eating advice;
- **sleep and stress management**;
- **not smoking and limiting alcohol**;
- **regular checks** of blood pressure, blood sugar and cholesterol;
- **kindness to yourself:** weight stigma is harmful, and the Guideline emphasises emotional wellbeing and quality of life.

## Homoeopathy: traditional use and evidence

T> Homoeopathy uses highly diluted substances chosen for a person's symptoms. Some people use it hoping to regulate periods.

S> NCCIH states there is little evidence that homoeopathy is effective for any specific health condition. There are no good-quality trials showing that homoeopathy improves PCOS.

!> Homoeopathy is not a treatment for PCOS and should not delay assessment or take the place of medical care, including checks for diabetes and heart risk. Tell your doctor about anything you use.

## Ayurveda: traditional understanding and evidence

T> Ayurveda, a traditional Indian system of medicine, links irregular periods and weight changes with imbalances of the body's energies and recommends diet, daily routine, yoga and plant preparations.

S> NCCIH notes that well-designed trials of Ayurveda are few and evidence is limited for most uses. There is no reliable evidence that Ayurvedic preparations treat PCOS. Diet, routine and yoga overlap with general healthy-living advice, which does help.

!> Ayurveda is not a substitute for medical assessment or treatment of PCOS, and makes no reliable fertility promise. ${AYURVEDA_SAFETY}

## Herbal medicine: traditional use and evidence

T> Many herbal and supplement products are promoted for PCOS, and acupuncture is used in some traditions.

S> The 2023 International Guideline states that inositol (a supplement) has limited harm but limited clinical benefit, should be considered experimental for fertility, and that these products have limited regulation with variable quality. A Cochrane review (2025) found acupuncture may have little or no effect on live birth compared with sham acupuncture, with low-quality evidence. Good evidence for herbal products in PCOS is lacking.

!> Supplements and herbal products are not a proven treatment for PCOS and should not delay or take the place of medical care. NCCIH warns that supplements can interact with medicines, such as diabetes medicines, and have often not been tested in pregnancy. Do not stop or change prescribed treatment without your doctor's advice.

## When to see a doctor

- **Routine visit:** irregular or absent periods, unwanted hair growth, acne, thinning hair, or difficulty losing weight.
- **Fertility:** if you have been trying to conceive without success, or have irregular periods and plan a pregnancy.
- **Specialist:** a gynaecologist or endocrinologist (hormone specialist) may be involved.
- **Mental health:** low mood, anxiety or eating concerns deserve support.
- **Prompt review:** very heavy bleeding, no periods for several months, or signs of diabetes such as great thirst and passing urine often.

!> If you have thoughts of harming yourself, seek help now: call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Why has PCOS been renamed PMOS?

The old name suggested ovarian cysts were the main problem, which caused confusion. The new name, polyendocrine metabolic ovarian syndrome, reflects the hormonal and metabolic features. The Endocrine Society states there is no immediate change to diagnosis or treatment.

### Do I have to have cysts on my ovaries to have PCOS?

No. WHO states that ovarian cysts are not required for diagnosis. Diagnosis is based on a combination of features.

### Can PCOS affect my sex drive?

It can. Mood, body image, excess hair, weight, fertility stress and some medicines can all affect desire. The 2023 Guideline encourages clinicians to discuss sexual wellbeing, with your permission.

### Can I get pregnant if I have PCOS?

Many people with PCOS become pregnant, sometimes with help. Lifestyle support and ovulation medicines, with letrozole as the first choice in the Guideline, help many people. A fertility specialist can advise.

### Does PCOS affect body image?

Many people with PCOS find that unwanted hair, acne or weight changes affect how they feel about their body. WHO recognises negative body image as part of the condition's effect. Treatment of symptoms and psychological support can help.

### Do I need to lose weight to manage PCOS?

Healthy eating and activity are recommended for everyone with PCOS, even without weight loss (WHO). For people with a higher weight, modest weight loss can improve symptoms. People of any weight can have PCOS.

### Will PCOS go away?

PCOS is long-term, but symptoms can be well controlled, and some may ease after the menopause (NHS). Long-term health checks remain important.

### Does the contraceptive pill treat PCOS?

The combined pill can regulate periods and may reduce acne and unwanted hair (WHO). It does not treat the underlying condition, and it is not suitable when trying to conceive.

### Are inositol or herbal supplements worth trying?

The 2023 Guideline says inositol has limited harm but limited benefit, and that supplements vary in quality. Good evidence for herbal products is lacking. Talk to your doctor before trying any supplement, especially if you take other medicines or are trying to conceive.

### Is PCOS linked to diabetes?

Yes. PCOS raises the risk of insulin resistance and type 2 diabetes. Regular checks of blood sugar, blood pressure and cholesterol are recommended.`,
    references: refs(
      "Polycystic ovary syndrome (fact sheet) – World Health Organization, 2026. https://www.who.int/news-room/fact-sheets/detail/polycystic-ovary-syndrome",
      "Polyendocrine metabolic ovarian syndrome (PMOS), previously polycystic ovary syndrome – NHS (UK), 2026. https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/",
      "Polycystic ovarian syndrome (PCOS) – healthdirect Australia, 2024. https://www.healthdirect.gov.au/polycystic-ovarian-syndrome-pcos",
      "Teede HJ, et al. Recommendations from the 2023 International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome – Human Reproduction, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC10477934/",
      "Polyendocrine Metabolic Ovarian Syndrome (PMOS): a new name to improve diagnosis and care – Endocrine Society, 2026. https://www.endocrine.org/news-and-advocacy/news-room/2026/pcos-name-change",
      "Acupuncture for polycystic ovary syndrome – Cochrane review, 2025. https://www.cochrane.org/evidence/CD007689_acupuncture-polycystic-ovarian-syndrome",
      NCCIH_HOMEOPATHY,
      NCCIH_AYURVEDA,
      NCCIH_SUPPLEMENTS,
    ),
    related: ["ovulation-disorders", "female-infertility", "low-libido", "sexual-confidence", "depression-and-sexual-health"],
  },
];
