import type { ShSeedArticle } from "./types";

// Drafted 20 Dec 2026 for owner review. AI-assisted; every reference was opened and checked when drafted.
// Semen reference values are the WHO (6th edition, 2021) values exactly as listed in NICE guideline NG257 (2026),
// recommendation 1.17.1. No doses, no product names, no fertility promises (Drugs and Magic Remedies Act, India).

// ---- Verified references (one line each: "Title – Publisher, Year. https://…") ----
const R = {
  nice: "Fertility problems: assessment and treatment (NICE guideline NG257) – National Institute for Health and Care Excellence (NICE), 2026. https://www.nice.org.uk/guidance/ng257",
  whoInf: "Infertility (fact sheet) – World Health Organization, 2025. https://www.who.int/news-room/fact-sheets/detail/infertility",
  whoSemen: "WHO laboratory manual for the examination and processing of human semen, sixth edition – World Health Organization, 2021. https://www.who.int/publications/i/item/9789240030787",
  nhsLsc: "Low sperm count – NHS (UK), reviewed 2024. https://www.nhs.uk/conditions/low-sperm-count/",
  nhsInf: "Infertility – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/infertility/",
  nhsCauses: "Infertility: causes – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/infertility/causes/",
  nhsTreat: "Infertility: treatment – NHS (UK), reviewed 2023. https://www.nhs.uk/conditions/infertility/treatment/",
  nhsSteroids: "Anabolic steroid misuse – NHS (UK), reviewed 2026. https://www.nhs.uk/conditions/anabolic-steroid-misuse/",
  nhsHerbal: "Herbal medicines and complementary therapies – NHS (UK), reviewed 2026. https://www.nhs.uk/tests-and-treatments/herbal-medicines-and-complementary-therapies/",
  hmSteroids: "Can steroids make you infertile? – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/ask-the-doc/can-steroids-make-you-infertile",
  hmInf: "Male infertility – Healthy Male (Andrology Australia), accessed 2026. https://healthymale.org.au/mens-health/infertility",
  bhc: "Infertility in men – Better Health Channel (Victoria State Government), reviewed 2023. https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/infertility-in-men",
  hdInf: "Infertility – healthdirect Australia, reviewed 2025. https://www.healthdirect.gov.au/life-stages/pregnancy-and-post-natal-health/about-infertility",
  mpSemen: "Semen analysis – MedlinePlus (US National Library of Medicine), updated 2025. https://medlineplus.gov/lab-tests/semen-analysis/",
  mpMi: "Male infertility – MedlinePlus (US National Library of Medicine), updated 2024. https://medlineplus.gov/maleinfertility.html",
  cochrane: "Antioxidants for male subfertility (Cochrane systematic review) – Cochrane, 2022. https://www.cochrane.org/evidence/CD007411_antioxidants-male-subfertility",
  fda: "Sexual enhancement and energy product notifications – US Food and Drug Administration, 2026. https://www.fda.gov/drugs/medication-health-fraud-notifications/sexual-enhancement-and-energy-product-notifications",
  tga: "Sexual enhancement supplements found to contain undeclared prescription medicines – Therapeutic Goods Administration (Australia), 2026. https://www.tga.gov.au/safety/safety-monitoring-and-information/safety-alerts/sexual-enhancement-supplements-found-contain-undeclared-prescription-medicines",
  nccihHom: "Homeopathy: what you need to know – National Center for Complementary and Integrative Health (NIH), 2021. https://www.nccih.nih.gov/health/homeopathy",
  nccihAy: "Ayurvedic medicine: in depth – National Center for Complementary and Integrative Health (NIH), 2019. https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth",
  nccihAsh: "Ashwagandha: usefulness and safety – National Center for Complementary and Integrative Health (NIH), 2023. https://www.nccih.nih.gov/health/ashwagandha",
  ayurSR: "Rathi I, et al. Effectiveness of Ayurveda intervention in the management of infertility: a systematic review – Cureus, 2024. https://pmc.ncbi.nlm.nih.gov/articles/PMC11073818/",
  wosnitzer: "Wosnitzer M, Goldstein M, Hardy MP. Review of azoospermia – Spermatogenesis, 2014. https://pmc.ncbi.nlm.nih.gov/articles/PMC4124057/",
  liu: "Liu Y, et al. Sexual dysfunction in infertile men: a systematic review and meta-analysis – Sexual Medicine, 2022. https://pmc.ncbi.nlm.nih.gov/articles/PMC9386642/",
  starc: "Starc A, et al. Infertility and sexual dysfunctions: a systematic literature review – Acta Clinica Croatica, 2019. https://pmc.ncbi.nlm.nih.gov/articles/PMC6971809/",
  alirezaei: "Alirezaei S, Taghipour A, Latifnejad Roudsari R. The effect of infertility counseling interventions on marital and sexual satisfaction of infertile couples: a systematic review and meta-analysis – International Journal of Reproductive BioMedicine, 2022. https://pmc.ncbi.nlm.nih.gov/articles/PMC9644646/",
  eshre: "Romualdi D, et al. (ESHRE Guideline Group on Unexplained Infertility). Evidence-based guideline: unexplained infertility – Human Reproduction, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC10546081/",
  mja: "Costello MF, et al. Recommendations from the 2024 Australian evidence-based guideline for unexplained infertility – Medical Journal of Australia, 2024. https://mja.com.au/node/20240",
};
const refs = (...lines: string[]) => lines.join("\n");

// ---- Shared traditional-medicine sections (SRS §11.1, §11.4). Page-specific sentences are passed in. ----
type Trad = { topic: string; outcome: string; hom?: string; ay?: string; herbT?: string; herbS?: string; herbBox?: string };

const homoeopathy = (t: Trad) => `## Homoeopathy: traditional use and evidence

T> Homoeopathy uses very diluted preparations made from plants, animals or minerals, chosen by a practitioner to match a person's overall symptoms and temperament. Some people consult a homoeopath about ${t.topic}.

S> The US National Center for Complementary and Integrative Health (NCCIH) states that there is little evidence that homoeopathy is effective for any specific health condition, and reports that a 2015 Australian government assessment found no reliable evidence that it works for any health condition. We found no good-quality clinical trials showing that homoeopathy improves ${t.outcome}.${t.hom ? ` ${t.hom}` : ""}

!> Homoeopathy has not been shown to help with ${t.topic} and is not a substitute for medical assessment or treatment. The chance of pregnancy falls with age, especially the female partner's age, so please do not let any remedy delay fertility tests. Tell your doctor about anything you take: NCCIH notes that some products labelled homoeopathic have contained substantial amounts of active ingredients.`;

const ayurveda = (t: Trad) => `## Ayurveda: traditional understanding and evidence

T> Ayurveda, the traditional medical system of India, links fertility with shukra dhatu, the body tissue it associates with semen and reproduction. Traditional care focuses on diet, daily routine, sleep, cleansing (shodhana) and pacifying (shamana) therapies, and herbal preparations chosen by a practitioner.

S> A 2024 systematic review of Ayurvedic treatment for infertility found only two small randomised trials in men, both in men with low sperm counts (one tested ashwagandha, the other a multi-herb formula), plus individual case reports. The trials reported better semen test results, but the authors called for larger and more rigorous studies, and side effects were poorly reported. NCCIH notes that few well-designed trials of Ayurvedic approaches exist. NICE advises that the effectiveness of complementary therapies for fertility problems has not been properly evaluated.${t.ay ? ` ${t.ay}` : ""}

!> There is no reliable evidence that Ayurvedic treatment increases pregnancy or live-birth rates for ${t.topic}. It should not delay or take the place of medical assessment. NCCIH warns that some Ayurvedic preparations have contained lead, mercury or arsenic in amounts that can be toxic, so avoid unregulated products bought online and tell your doctor and pharmacist about anything you use.`;

const herbal = (t: Trad) => `## Herbal medicine: traditional use and evidence

T> ${t.herbT ?? "Many plants are used in traditional medicine around the world for male vitality and fertility. Ashwagandha (Withania somnifera), a herb from the Ayurvedic tradition, is among the most widely used and studied. Antioxidant supplements are also widely marketed for \"sperm health\"."}

S> ${t.herbS ?? "NCCIH describes the evidence on ashwagandha as limited: small studies suggest that taking it for a few months may raise testosterone and improve sperm quality, but NCCIH does not report evidence that it increases pregnancies or live births. A 2022 Cochrane review of antioxidants for men with fertility problems rated the evidence on live birth as very low certainty; when studies at high risk of bias were removed, there was no evidence of more live births, and mild stomach upset was more common with antioxidants. NICE (2026) recommends against offering supplements or antioxidants to improve sperm DNA integrity. The NHS also notes that some herbal remedies, such as extracts of Tripterygium wilfordii root, can themselves reduce sperm production or affect testicle size."}

!> ${t.herbBox ?? `Herbal products are not a substitute for fertility assessment or medical treatment for ${t.topic}. NCCIH reports rare cases of liver injury linked to ashwagandha, advises avoiding it in pregnancy, breastfeeding and thyroid disorders, and lists possible interactions with medicines for diabetes and high blood pressure, immunosuppressants and sedatives. The NHS warns that herbal medicines can interact with medicines such as antidepressants, statins and warfarin (a blood thinner), and that unlicensed products bought online may not be safe. The US FDA and Australia's TGA have repeatedly found "natural" sexual enhancement supplements that contain undeclared prescription medicines.`}`;

const traditional = (t: Trad) => [homoeopathy(t), ayurveda(t), herbal(t)].join("\n\n");

/** Shared lifestyle bullets for the male pages (NICE NG257 1.6–1.13; NHS; Better Health Channel). */
const MALE_LIFESTYLE = `- **Alcohol:** NICE advises that excessive alcohol harms semen quality, while drinking within low-risk weekly guidance, spread over several days, is unlikely to affect it.
- **Smoking:** smoking is associated with poorer semen quality; stopping improves general health and is worth doing for both partners.
- **Weight:** NICE notes that men with a body mass index (BMI) of 30 or more have an increased risk of reduced fertility. Regular activity and a balanced diet help.
- **Heat:** higher scrotal temperature is linked with lower semen quality, though it is uncertain whether loose underwear improves fertility. Saunas and prolonged heat exposure at work are worth discussing.
- **Drugs and medicines:** anabolic steroids, testosterone not prescribed for fertility, cannabis and cocaine can all affect sperm. Ask your doctor before changing any prescribed medicine.
- **Work exposures:** pesticides, solvents and some heavy metals may affect sperm; workplace occupational health teams can advise.
- **Infections:** using condoms outside a trying-to-conceive relationship lowers the risk of sexually transmitted infections such as [chlamydia](/sexual-health/sti-genital-infections/chlamydia), which can affect the reproductive tract.
- **Caffeine:** NICE found no consistent evidence linking tea, coffee or cola with fertility problems.`;

export const SH_MALE_FERTILITY: ShSeedArticle[] = [
  // ------------------------------------------------------------------------------------------------ male-infertility
  {
    slug: "male-infertility",
    summary: "Male infertility means a problem in the male reproductive system contributes to a couple not conceiving after a year of regular unprotected sex. It is common, usually causes no symptoms, and both partners should be assessed together.",
    seoTitle: "Male infertility: causes, tests and treatment options",
    seoDescription: "What male infertility is, common causes, how semen analysis and other tests work, treatment options, lifestyle factors and when to see a doctor.",
    facts: `Also called: male factor infertility, male subfertility
Common signs: usually none apart from not conceiving
See a doctor: after 12 months of trying, or sooner if the female partner is 35–36 or older or a problem is suspected
Key test: semen analysis, with both partners assessed together`,
    body: `## Overview

**Male infertility** (also called male factor infertility or male subfertility) means that a problem with sperm, hormones, the testicles or the tubes that carry sperm is contributing to a couple's difficulty in conceiving. It involves the male reproductive system: the testicles (which make sperm and testosterone), the epididymis and vas deferens (tubes that store and carry sperm), the prostate and seminal vesicles (which add fluid to semen), and the hormone signals from the brain that control them all.

The World Health Organization (WHO) defines infertility as the failure to achieve a pregnancy after 12 months or more of regular unprotected sexual intercourse, and estimates that about **one in six people** of reproductive age worldwide experience infertility in their lifetime. Infertility is a couple's concern. Healthy Male (Andrology Australia) estimates that male factors alone explain roughly 20–30% of infertility in couples, with both partners contributing in many more. For this reason NICE (UK) advises that couples with problems conceiving are seen **together** from the start.

Male infertility is common, it is nobody's fault, and it is often possible to find a cause. Many couples affected by it still have children, naturally or with treatment.

## Symptoms

Most men with a fertility problem feel completely well. The main sign is simply that a pregnancy has not happened. Less often there are signs of an underlying cause, such as:

- difficulty with erections or ejaculation, or very little semen
- pain, a lump or swelling in the scrotum (see [testicular lumps and swelling](/sexual-health/mens-health/testicular-lumps-and-swelling))
- a swelling of the veins above a testicle, which may be a [varicocele](/sexual-health/mens-health/varicocele)
- signs of low hormone levels, such as reduced facial or body hair, low sex drive or breast tissue swelling

!> Sudden, severe pain in a testicle can be [testicular torsion](/sexual-health/mens-health/testicular-torsion), which is an emergency. Call 112 in India, 000 in Australia, or your local emergency number, or go to an emergency department straight away.

## Causes

WHO groups male causes into blockages of the reproductive tract (often after infection or injury), hormonal disorders, failure of the testicles to make sperm, and sperm with abnormal shape, movement or quality. Healthy Male and the NHS describe the main causes as:

- **Sperm production problems:** genetic conditions such as Klinefelter syndrome, a [varicocele](/sexual-health/mens-health/varicocele), testicles that did not descend in childhood ([undescended testicle](/sexual-health/mens-health/undescended-testicle)), testicular injury, infection or inflammation (for example after mumps), testicular cancer and its treatment, and severe illness.
- **Hormone problems:** low hormone signals from the pituitary gland, or low testosterone ([hypogonadism](/sexual-health/hormonal-health/low-testosterone)). See [hormones and male fertility](/sexual-health/fertility-infertility/male-hormonal-fertility-concerns).
- **Blockages:** scarring after infection, surgery or injury, vasectomy, or being born without the vas deferens. The Better Health Channel estimates blockages cause around one in three cases of male infertility.
- **Ejaculation and sexual problems:** erectile difficulties, [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation) (semen going backwards into the bladder) or [inability to ejaculate](/sexual-health/mens-health/anejaculation).
- **Medicines and drugs:** testosterone therapy and anabolic steroids switch off the body's own sperm production; chemotherapy can severely reduce sperm; some medicines (for example sulfasalazine, which lowers sperm numbers temporarily), opioids, cannabis and cocaine can also affect sperm.

The NHS notes that many cases of abnormal semen remain unexplained.

## Risk factors

- smoking, heavy drinking and recreational drug use
- obesity (a BMI of 30 or more)
- past sexually transmitted infections, mumps affecting the testicles, or groin or testicular surgery
- cancer treatment (chemotherapy or radiotherapy)
- use of anabolic steroids or non-prescribed testosterone
- occupational exposure to heat, pesticides, solvents or some heavy metals
- older age: NICE notes that male fertility declines with age, though less than female fertility does

## Types and classification

Doctors usually describe male infertility by the semen result and by where the problem lies:

- **By semen result:** [low sperm count](/sexual-health/fertility-infertility/low-sperm-count) (oligozoospermia), [no sperm in the semen](/sexual-health/fertility-infertility/azoospermia) (azoospermia), [poor sperm motility](/sexual-health/fertility-infertility/poor-sperm-motility) (asthenozoospermia) and [abnormal sperm morphology](/sexual-health/fertility-infertility/abnormal-sperm-morphology) (teratozoospermia). These can occur together.
- **By location:** problems with hormone signals (pre-testicular), with the testicles themselves (testicular), or with the passage of sperm, such as blockage or ejaculation problems (post-testicular).
- **Primary or secondary:** a man who has never fathered a pregnancy, or one who has in the past.

## Diagnosis

A doctor will usually see both partners. NICE recommends assessment after one year of regular unprotected vaginal intercourse, or referral straight away if the female partner is 36 or over or either partner has a known cause or risk factor. For the man, assessment usually includes:

1. **History:** general health, childhood conditions such as undescended testicles, past infections or surgery, medicines, supplements, steroid use, alcohol, smoking, work, and sexual function. The setting should allow sensitive topics to be discussed privately.
2. **Semen analysis:** the key test. NICE compares results with WHO reference values (see [low sperm count](/sexual-health/fertility-infertility/low-sperm-count)). If the first result is abnormal, it is repeated, ideally about three months later, or as soon as possible if no sperm or very few sperm are found.
3. **Examination and blood tests:** after two abnormal semen results, NICE advises an examination of the scrotum and testicles and considering blood tests for testosterone and the pituitary hormones (gonadotrophins) that drive the testicles.
4. **Further tests when needed:** genetic tests (chromosome tests and Y chromosome tests) for no sperm or very low counts, a scrotal ultrasound, or a urine test after ejaculation if retrograde ejaculation is suspected.

NICE does not recommend routine sperm DNA fragmentation tests or routine antisperm antibody tests. A semen result is not a pass-or-fail verdict on fertility: it is one part of the couple's assessment.

## Conventional medical treatment

Treatment depends on the cause and on the female partner's assessment, and is planned with a specialist such as a urologist, andrologist or fertility doctor. Options include:

- **Treating a hormone cause:** NICE recommends gonadotrophin therapy for men with hypogonadotropic hypogonadism (low pituitary hormone signals). It advises against androgens (testosterone-type medicines) for semen abnormalities.
- **Reviewing medicines and drugs:** stopping anabolic steroids, and reviewing medicines that affect sperm, with medical guidance.
- **Treating infection:** antibiotics are used when an infection is identified.
- **Surgery:** repairing some blockages, or treating a varicocele in men with reduced semen results who are trying to conceive naturally.
- **Sperm retrieval:** collecting sperm directly from the testicle or epididymis when there are none in the semen.
- **Assisted reproduction:** intrauterine insemination (IUI), in vitro fertilisation (IVF), or intracytoplasmic sperm injection (ICSI), where a single sperm is injected into each egg. Donor sperm is another option some couples choose.
- **Counselling:** NICE advises offering counselling before, during and after investigation and treatment.

No treatment can promise a pregnancy. Healthy Male notes that about half of couples who have not conceived after 12 months will conceive naturally in the following year, and MedlinePlus notes that many couples treated for infertility go on to have children.

## Lifestyle and prevention

Not every cause can be prevented, but these steps support general and reproductive health:

${MALE_LIFESTYLE}

When trying to conceive, the NHS suggests having sex every two to three days without contraception, rather than trying to time sex exactly. Stress affects both partners; see [sexual difficulties linked to fertility problems](/sexual-health/fertility-infertility/fertility-related-sexual-difficulties).

${traditional({ topic: "male infertility", outcome: "sperm quality or pregnancy rates in couples affected by male infertility" })}

## When to see a doctor

- **Routine visit:** if you have not conceived after a year of regular unprotected sex, or after six months if the female partner is 35–36 or older (thresholds differ slightly between the UK and Australia).
- **Sooner:** if you know of a possible cause, such as undescended testicles, past testicular surgery or cancer treatment, a varicocele, or steroid use.
- **Before cancer treatment:** ask about sperm freezing before chemotherapy or radiotherapy starts.
- **Promptly:** for a new lump or swelling in a testicle, or pain, discharge or burning when passing urine.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Does male infertility mean I can never father a child?

No. Many men with a fertility problem become fathers, either naturally or with treatment such as IVF or ICSI. The outlook depends on the cause and on the female partner's fertility. A specialist can talk through realistic options.

### Should my partner be tested as well?

Yes. NICE recommends that couples are seen together because both partners are affected by decisions about tests and treatment. Problems are often found in both partners, or in neither.

### Can I tell from my semen whether I am fertile?

No. The look, colour or amount of semen does not show how many healthy sperm it contains. Only a laboratory semen analysis can measure this.

### Is male infertility linked to erections or sex drive?

Usually not. Most men with low sperm counts have normal erections and desire. However, a hormone problem can affect both, and sexual or ejaculation problems can themselves make conception harder.

### Will testosterone help my fertility?

No. Testosterone and anabolic steroids switch off the signals that drive sperm production and can lower or stop it. NICE advises against androgens to treat semen problems. Talk to a doctor before starting or stopping any hormone.

### How long does a semen test take to change?

Sperm take around three months to develop, which is why NICE suggests repeating an abnormal test about three months later. Lifestyle changes may take a similar time to show any effect.

### Are fertility supplements worth taking?

The evidence is weak. A Cochrane review found very low-certainty evidence for antioxidants on live births, and NICE recommends against offering supplements for sperm DNA damage. Discuss any supplement with your doctor.

### Is it embarrassing to talk about this?

Fertility doctors discuss these topics every day, and consultations are confidential. Infertility can feel isolating, and support or counselling is available for men as well as women.`,
    references: refs(R.whoInf, R.nice, R.hmInf, R.nhsCauses, R.nhsLsc, R.bhc, R.mpMi, R.cochrane, R.nccihHom, R.fda),
    related: ["low-sperm-count", "azoospermia", "varicocele", "male-hormonal-fertility-concerns", "unexplained-infertility", "fertility-related-sexual-difficulties"],
  },

  // ------------------------------------------------------------------------------------------------ low-sperm-count
  {
    slug: "low-sperm-count",
    summary: "A low sperm count (oligozoospermia) means there are fewer sperm in the semen than the WHO reference value. It usually causes no symptoms, is found on a semen test, and pregnancy may still be possible naturally or with treatment.",
    seoTitle: "Low sperm count (oligozoospermia): causes and tests",
    seoDescription: "What a low sperm count means, WHO semen reference values, possible causes, how semen analysis is done, treatment options and when to see a doctor.",
    facts: `Also called: oligozoospermia, oligospermia
Common signs: usually none apart from difficulty conceiving
Key test: semen analysis, repeated if abnormal
WHO lower reference value: 16 million sperm per millilitre (39 million per ejaculate)`,
    body: `## Overview

A **low sperm count**, medically called **oligozoospermia** (also oligospermia), means there are fewer sperm in the semen than expected. When there are no sperm at all, the term is [azoospermia](/sexual-health/fertility-infertility/azoospermia). A low count is one of the most common findings when a couple has fertility tests.

It concerns the male reproductive system, mainly the testicles, which make sperm continuously under the control of hormones from the brain. The NHS notes that a low sperm count can affect any man who produces sperm, at any age. It can make conception harder, but it does not mean it is impossible: natural conception may still happen, and fertility treatments can help.

### WHO reference values

Laboratories compare results with reference values from the WHO laboratory manual for semen testing (sixth edition, 2021). NICE's 2026 guideline lists these lower reference values:

- semen volume: 1.4 millilitres or more
- sperm concentration: 16 million sperm per millilitre or more
- total sperm number: 39 million per ejaculate or more
- total motility (sperm moving): 42% or more; progressive motility (moving forward): 30% or more
- vitality (live sperm): 54% or more
- normal forms (shape): 4% or more

i> These are lower reference limits, not targets or a pass mark. Men below them can father children, and men above them can have fertility problems. Some laboratories and websites still quote older values, so ask your doctor to interpret your own report.

## Symptoms

Most men with a low sperm count have no symptoms. The NHS notes that the main sign is difficulty conceiving, and the count is usually discovered through fertility tests. Occasionally there are signs of a cause:

- a lump, swelling or ache in the scrotum, such as a [varicocele](/sexual-health/mens-health/varicocele)
- problems with ejaculation or a [reduced volume of semen](/sexual-health/mens-health/reduced-semen-volume)
- signs of hormone problems, such as less body or facial hair or low sex drive

Erections, orgasm and the appearance of semen are usually normal.

## Causes

Healthy Male (Andrology Australia), the NHS and MedlinePlus list many possible causes:

- **Testicular causes:** varicocele, undescended testicles in childhood, injury, past infection or inflammation (including mumps), and testicular cancer or its treatment.
- **Genetic causes:** for example Klinefelter syndrome or small missing parts of the Y chromosome.
- **Hormonal causes:** problems with the pituitary hormones that drive sperm production, or low testosterone. See [hormones and male fertility](/sexual-health/fertility-infertility/male-hormonal-fertility-concerns).
- **Medicines and drugs:** testosterone therapy and anabolic steroids (which can lower or stop sperm production), chemotherapy, sulfasalazine (temporary effect), opioids, cannabis and cocaine.
- **General health:** obesity, diabetes and serious illness.
- **Partial blockage** of the tubes that carry sperm.

Often no single cause is found.

## Risk factors

- smoking, heavy drinking and recreational drugs
- obesity
- heat exposure to the testicles, for example from saunas or some occupations
- workplace exposure to pesticides, solvents or some heavy metals
- past sexually transmitted infections or testicular surgery
- use of anabolic steroids or non-prescribed testosterone

## Types and classification

- **Mild to moderate oligozoospermia:** a count somewhat below the reference value.
- **Severe oligozoospermia:** very few sperm. NICE recommends genetic tests (Y chromosome) when the concentration is below 1 million per millilitre without a known cause, and considering chromosome tests (karyotype) when it is persistently below 5 million per millilitre.
- **Combined findings:** a low count often occurs with [poor motility](/sexual-health/fertility-infertility/poor-sperm-motility) or [abnormal morphology](/sexual-health/fertility-infertility/abnormal-sperm-morphology); doctors sometimes describe this as oligoasthenoteratozoospermia.

## Diagnosis

The main test is a **semen analysis**. MedlinePlus explains that you are usually asked to avoid ejaculating for about two to seven days beforehand; the laboratory gives exact instructions. The sample is checked for volume, sperm concentration and total count, movement, shape and other features such as white blood cells.

Because sperm counts vary from day to day, NICE recommends repeating an abnormal test, ideally about three months later, to allow a full cycle of sperm production. If there are very few sperm, the repeat is done sooner. After two abnormal results, a doctor will examine the scrotum and testicles and may check testosterone and pituitary hormone levels. The NHS lists further tests a specialist may arrange, including blood tests, a scrotal ultrasound and a urine test.

**Differential:** MedlinePlus notes that sperm count varies from day to day, and past high fevers are among the recognised influences on sperm, so a single low result is always checked with a repeat test. The female partner should be assessed at the same time.

## Conventional medical treatment

Treatment depends on the cause and on both partners' results:

- treating a hormone cause, for example gonadotrophin therapy for low pituitary hormone signals (NICE)
- stopping anabolic steroids or reviewing medicines that affect sperm, with medical advice
- treating a varicocele in selected men with reduced semen results who are trying to conceive naturally
- assisted reproduction: the NHS lists IVF and ICSI (one sperm injected into each egg) as options, and NICE advises considering ICSI when semen results are abnormal, depending on severity
- donor sperm, if the count is very low and the couple chooses this

NICE advises against using testosterone-type medicines for semen abnormalities. No treatment can promise a particular count or a pregnancy.

## Lifestyle and prevention

The NHS suggests these steps may help sperm health:

${MALE_LIFESTYLE}

When trying to conceive, the NHS suggests sex every two to three days without contraception.

${traditional({ topic: "a low sperm count", outcome: "sperm count or pregnancy rates in men with a low sperm count" })}

## When to see a doctor

- **Routine visit:** after a year of regular unprotected sex without conceiving, or after six months if your partner is 36 or older (NHS).
- **Sooner:** if you have a known risk, such as undescended testicles, previous testicular surgery, cancer treatment or steroid use.
- **To discuss results:** any semen report showing a low count, so it can be repeated and interpreted properly.
- **Promptly:** a new lump in a testicle.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Can we still get pregnant naturally with a low sperm count?

It may be possible. The NHS notes that natural conception can still happen, and suggests sex every two to three days. How likely it is depends on how low the count is and on your partner's fertility.

### Will one test tell me for sure?

No. Sperm counts vary between samples, so NICE recommends a repeat test if the first is abnormal, ideally about three months later.

### What is a normal sperm count?

NICE uses the WHO lower reference value of 16 million sperm per millilitre, or 39 million per ejaculate. These are reference limits, not a strict line between fertile and infertile.

### Does a low count affect erections or sex drive?

Not usually. Sperm count is separate from erections and desire, although a hormone problem can affect both.

### Can a low sperm count improve?

Sometimes, especially when a cause such as steroid use, a medicine or an infection is found and addressed. Results also vary naturally. A doctor can advise on what is likely in your situation.

### Do tight underwear or laptops cause a low count?

NICE notes that higher scrotal temperature is linked with lower semen quality, but it is uncertain whether loose underwear improves fertility. Avoiding prolonged heat to the groin is a reasonable step.

### Should I use a home sperm test?

Home tests give limited information and cannot replace a full laboratory semen analysis interpreted by a doctor. If you are concerned, see a doctor.

### Is a low sperm count linked to other health problems?

Sometimes. Causes such as hormone problems, genetic conditions or diabetes can affect general health too, which is one reason a medical assessment is worthwhile.`,
    references: refs(R.nice, R.whoSemen, R.nhsLsc, R.hmInf, R.mpSemen, R.nhsCauses, R.cochrane, R.nccihAsh, R.tga),
    related: ["male-infertility", "azoospermia", "poor-sperm-motility", "abnormal-sperm-morphology", "varicocele"],
  },

  // ------------------------------------------------------------------------------------------------ azoospermia
  {
    slug: "azoospermia",
    summary: "Azoospermia means there are no sperm in the semen. It is found in about 15% of men with infertility, and is caused either by a blockage or by the testicles making few or no sperm. Specialist assessment can often find the cause and discuss options.",
    seoTitle: "Azoospermia (no sperm in semen): causes and options",
    seoDescription: "What azoospermia is, obstructive and non-obstructive types, causes, hormone and genetic tests, sperm retrieval, ICSI and when to see a specialist.",
    facts: `Also called: no sperm in the semen; obstructive azoospermia (blockage) or non-obstructive azoospermia (low sperm production)
Common signs: usually none apart from difficulty conceiving
Key tests: two semen analyses, hormone blood tests, examination, genetic tests
Specialist: urologist, andrologist or fertility specialist`,
    body: `## Overview

**Azoospermia** means that no sperm can be found in a man's semen. It is a finding on a semen test rather than a disease in itself, and it has several possible causes. The man usually still ejaculates normally, and the semen often looks normal.

It involves the male reproductive system: either the testicles are not producing enough sperm, or sperm are produced but cannot get into the semen because of a blockage or absence of the tubes that carry them. A review in the journal Spermatogenesis reports that azoospermia is found in about **15% of infertile men**.

Finding out there are no sperm in a semen sample can be a shock. It is important to know that the cause can often be identified, that some causes can be treated, and that in many men sperm can still be found in the testicles or epididymis.

## Symptoms

Azoospermia itself usually causes no symptoms. Erections, orgasm and ejaculation are usually normal. Some men notice signs of an underlying cause:

- a low volume of semen (see [reduced semen volume](/sexual-health/mens-health/reduced-semen-volume))
- small or soft testicles
- signs of low testosterone, such as reduced body hair, low sex drive or breast tissue swelling ([gynaecomastia](/sexual-health/hormonal-health/gynaecomastia))
- a history of undescended testicles, groin surgery, vasectomy or cancer treatment

## Causes

The same review describes two main groups.

### Obstructive azoospermia

About 40% of men with azoospermia have a **blockage**. Sperm production is usually normal, but sperm cannot reach the semen. Causes include:

- vasectomy
- scarring after infection, for example of the epididymis ([epididymitis](/sexual-health/mens-health/epididymitis)) or after sexually transmitted infections
- injury or surgery in the groin or scrotum
- being born without the vas deferens (congenital bilateral absence of the vas deferens), which is linked with gene changes associated with cystic fibrosis

### Non-obstructive azoospermia

About 60% have **reduced sperm production**, from problems in the testicles or with the hormones that control them. Causes include:

- genetic conditions such as Klinefelter syndrome, or missing parts of the Y chromosome (microdeletions)
- undescended testicles, testicular injury, or inflammation such as mumps orchitis
- chemotherapy or radiotherapy
- hormone problems, including low pituitary hormone signals
- testosterone therapy or anabolic steroid use, which can stop sperm production

Problems with ejaculation, such as [retrograde ejaculation](/sexual-health/mens-health/retrograde-ejaculation), can also lead to no sperm in the ejaculate and are assessed separately.

## Risk factors

- previous vasectomy, groin or scrotal surgery
- past genital or sexually transmitted infections
- undescended testicles in childhood
- cancer treatment
- use of anabolic steroids or non-prescribed testosterone
- a family history of cystic fibrosis or of genetic causes of infertility

## Types and classification

- **Obstructive azoospermia:** a blockage or absence of the tubes; sperm production usually normal.
- **Non-obstructive azoospermia:** reduced or absent sperm production. It can be due to the testicles themselves (testicular failure) or to low hormone signals from the brain (hypogonadotropic hypogonadism), which is one of the more treatable causes.
- **Pre-testicular, testicular and post-testicular:** an alternative way of describing where the problem lies.

## Diagnosis

Because results vary, azoospermia is confirmed on at least two semen analyses. NICE advises that when no sperm are found, the repeat test is done **as soon as possible** rather than waiting three months.

A specialist will usually arrange:

1. **History and examination:** including testicle size and whether the vas deferens can be felt on each side.
2. **Hormone blood tests:** NICE advises considering testosterone and the pituitary hormones (gonadotrophins). The pattern helps tell blockage from production problems.
3. **Genetic tests:** NICE recommends chromosome testing (karyotype) and Y chromosome microdeletion testing for azoospermia with no known cause, and cystic fibrosis gene testing when a blockage or absent vas deferens is suspected. Genetic counselling is offered if a genetic cause is found.
4. **Imaging:** sometimes a scrotal or transrectal ultrasound to look for a blockage.
5. **Testicular biopsy:** occasionally, often combined with sperm retrieval.

**Differential:** retrograde ejaculation (checked with a urine test after ejaculation), anejaculation (no ejaculation), or an incomplete sample.

## Conventional medical treatment

Treatment depends on the type and is planned with a urologist, andrologist or fertility specialist, together with the female partner's assessment. NICE (2026) recommends:

- **Obstructive azoospermia:** surgical correction of the blockage, or surgical sperm retrieval, taking into account the female partner's fertility, how long the blockage has been present, the risks of surgery and the couple's preferences. Vasectomy reversal is one example of surgical correction.
- **Non-obstructive azoospermia:** surgical sperm retrieval, considering microscopic testicular sperm extraction (micro-TESE), in which a surgeon uses an operating microscope to look for areas of the testicle that are producing sperm.
- **Not offering sperm retrieval** when certain Y chromosome microdeletions (AZFa or AZFb) are present, because sperm are very unlikely to be found.
- **Hormone treatment:** gonadotrophin therapy for men with low pituitary hormone signals.

Sperm that are retrieved can be used fresh or frozen for **ICSI**, in which a single sperm is injected into each egg. The NHS and the Better Health Channel describe sperm retrieval as usually done under local anaesthetic. Where no sperm can be found, couples may consider donor sperm, adoption, or living without children; counselling helps with these decisions. No treatment can promise that sperm will be found or that a pregnancy will follow.

## Lifestyle and prevention

Many causes of azoospermia cannot be prevented, but some risks can be reduced:

- never use anabolic steroids or testosterone not prescribed by a doctor; if you have, stop and see a doctor early: Healthy Male notes that sperm recovery often takes a year or more and may need medical support
- use condoms to lower the risk of sexually transmitted infections, and get any genital infection treated promptly
- before chemotherapy or radiotherapy, ask about sperm freezing
- stop smoking, keep alcohol low and aim for a healthy weight for general and reproductive health

${traditional({ topic: "azoospermia", outcome: "sperm production in men with azoospermia", hom: "Azoospermia often needs hormone, genetic and surgical assessment that no traditional approach can provide.", ay: "No trials of Ayurvedic treatment in men with azoospermia were identified in that review." })}

## When to see a doctor

- **Specialist referral:** any semen result showing no sperm should be repeated and assessed by a specialist. NICE advises referral at presentation when a cause of infertility is known.
- **Before vasectomy or cancer treatment:** discuss sperm freezing if you may want children later.
- **Promptly:** a lump or swelling in a testicle, or pain and swelling with fever.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Does azoospermia mean I have no sperm at all?

Not necessarily. It means no sperm were found in the semen. With a blockage, the testicles usually still make sperm, and even with reduced production, sperm can sometimes be found in parts of the testicle.

### Can azoospermia be treated?

Some causes can. A blockage may be repaired, low pituitary hormones can be treated, and stopping steroids may allow recovery. In other cases, sperm retrieval with ICSI may be possible.

### What is sperm retrieval?

It is a minor operation to collect sperm directly from the epididymis or testicle. The sperm are then used for ICSI, where a single sperm is injected into an egg in the laboratory.

### Why do I need genetic tests?

Genetic causes such as Klinefelter syndrome, Y chromosome microdeletions or cystic fibrosis gene changes are important to find. They affect treatment choices and may matter for any children, so genetic counselling is offered.

### Will I need a second semen test?

Yes. NICE recommends a repeat test, done as soon as possible when no sperm are found, because a single sample can be misleading.

### Can I still have erections and ejaculate normally?

Usually yes. Most men with azoospermia have normal sexual function. Sperm make up only a small part of semen, so the semen often looks the same.

### Can anabolic steroids cause azoospermia?

Yes. Healthy Male explains that steroid use stops sperm production. Fertility often takes a year or more to recover after stopping, sometimes longer, and a doctor can monitor recovery and offer support.

### What if no sperm can be found?

Options may include donor sperm, adoption or deciding not to have children. Counselling can support you and your partner through these choices.`,
    references: refs(R.wosnitzer, R.nice, R.hmInf, R.bhc, R.nhsTreat, R.whoInf, R.hmSteroids, R.nccihAy),
    related: ["male-infertility", "low-sperm-count", "retrograde-ejaculation", "male-hormonal-fertility-concerns", "epididymitis"],
  },

  // ------------------------------------------------------------------------------------------------ poor-sperm-motility
  {
    slug: "poor-sperm-motility",
    summary: "Poor sperm motility (asthenozoospermia) means fewer sperm are moving, or moving forward well, than the WHO reference value. It is found on a semen test, usually causes no symptoms, and is one of several things doctors consider when a couple is having difficulty conceiving.",
    seoTitle: "Poor sperm motility (asthenozoospermia): what it means",
    seoDescription: "What poor sperm motility means on a semen test, WHO reference values, possible causes, how doctors assess it, treatment options and lifestyle steps.",
    facts: `Also called: asthenozoospermia, low sperm movement
Common signs: usually none, found on a semen analysis
WHO lower reference values: 42% of sperm moving, 30% moving forward
See a doctor: to discuss a semen report, or after 12 months of trying`,
    body: `## Overview

**Sperm motility** is how well sperm move. **Poor sperm motility**, medically called **asthenozoospermia**, means that fewer sperm than expected are moving, or that too few are swimming forward. Sperm need to swim through the cervix and womb to reach an egg, so motility is one of the main features a semen test measures.

It involves the male reproductive system: sperm are made in the testicles and mature in the epididymis, where they gain the ability to swim. WHO lists abnormal sperm movement, along with low sperm numbers and abnormal shape, among the causes of male infertility.

NICE's 2026 guideline lists the WHO reference values as **42% or more** of sperm moving (total motility) and **30% or more** moving forward (progressive motility). A semen report usually describes sperm as progressively motile, non-progressively motile (moving but not going forward) or immotile (not moving).

i> Results below these values do not mean a man cannot father a child, and results above them do not rule out a problem. Motility can vary between samples.

## Symptoms

There are usually no symptoms. Erections, ejaculation and the appearance of semen are normal. Poor motility is generally discovered only when a couple has tests because a pregnancy has not happened. Occasionally there are signs of a cause, such as a scrotal swelling ([varicocele](/sexual-health/mens-health/varicocele)), or burning on passing urine or discharge from the penis that could suggest infection.

## Causes

Healthy Male (Andrology Australia) explains that sperm function can be affected by:

- **genetic factors**
- **age**
- **infection or inflammation** of the reproductive or urinary tract, for example chlamydia or [epididymitis](/sexual-health/mens-health/epididymitis)
- conditions that also lower sperm production, such as a varicocele, hormone problems, or testosterone or anabolic steroid use

The NHS notes that long-term anabolic steroid misuse can reduce sperm count and sperm movement, and that cannabis and cocaine can reduce semen quality. Antisperm antibodies (the immune system reacting to sperm) are sometimes found, although NICE notes their significance is unclear. In many men no clear cause is found.

## Risk factors

- smoking, heavy drinking and recreational drug use
- obesity
- past sexually transmitted or genital infections
- varicocele
- heat exposure to the testicles
- workplace exposure to pesticides, solvents or some heavy metals
- anabolic steroids or non-prescribed testosterone

## Types and classification

- **Reduced progressive motility:** too few sperm moving forward.
- **Reduced total motility:** too few sperm moving at all.
- **Total immotility:** no moving sperm. This is rare; laboratories may then check sperm vitality (whether sperm are alive), for which NICE lists a WHO reference value of 54% or more live sperm.
- **Combined findings:** poor motility often occurs with a [low count](/sexual-health/fertility-infertility/low-sperm-count) or [abnormal morphology](/sexual-health/fertility-infertility/abnormal-sperm-morphology).

## Diagnosis

Motility is measured as part of a full semen analysis. MedlinePlus explains that the sample should be collected after about two to seven days without ejaculation, as the laboratory advises, and delivered promptly. Because results vary from sample to sample, NICE recommends repeating an abnormal test, ideally about three months later.

After two abnormal results, NICE advises examination of the scrotum and testicles, and considering testosterone and pituitary hormone blood tests. A doctor may also ask about infections, medicines, supplements, steroid use, alcohol, smoking and work, and may arrange a urine test or swabs if infection is suspected. The female partner should be assessed at the same time.

**Differential:** MedlinePlus notes that semen quality varies from day to day, so a single sample may not be representative; this is why tests are repeated before conclusions are drawn.

## Conventional medical treatment

Treatment depends on the cause and on both partners' results:

- **Infection:** antibiotics when an infection is identified. NICE advises against antibiotics for white cells in semen without an identified infection, because there is no evidence this improves pregnancy rates.
- **Varicocele:** NICE advises considering treatment for men with a varicocele found on examination who have reduced semen results and are trying to conceive naturally.
- **Medicines and steroids:** stopping anabolic steroids and reviewing medicines, with medical advice.
- **Assisted reproduction:** IUI, IVF or ICSI. NICE advises considering ICSI when semen results are abnormal, depending on severity.

There is no medicine that reliably improves motility on its own, and NICE advises against testosterone-type medicines for semen abnormalities.

## Lifestyle and prevention

${MALE_LIFESTYLE}

When trying to conceive, the NHS suggests sex every two to three days without contraception.

${traditional({ topic: "poor sperm motility", outcome: "sperm motility or pregnancy rates in men with poor motility", ay: "Neither trial in that review studied men whose main problem was poor motility." })}

## When to see a doctor

- **To discuss results:** any semen report showing poor motility, so it can be repeated and interpreted with your other results.
- **Routine visit:** after a year of trying without success, or after six months if your partner is 35–36 or older.
- **Promptly:** burning when passing urine, discharge from the penis, or pain or swelling in the testicles, which may signal an infection needing treatment.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is poor motility the same as a low sperm count?

No. Count is how many sperm there are; motility is how well they move. A man can have either, both, or neither.

### Can sperm motility change over time?

Yes. Results often vary between samples, and sperm take around three months to develop, which is why NICE suggests repeating an abnormal test after about three months.

### Can we still conceive naturally?

Many couples can, depending on how many sperm are moving and on the female partner's fertility. Fertility treatment such as IUI or ICSI is an option if natural conception does not happen.

### Do supplements improve sperm movement?

The evidence is weak. A Cochrane review rated the evidence for antioxidants on live birth as very low certainty. Discuss any supplement with your doctor, because some interact with medicines.

### Can an infection cause poor motility?

Yes. Infections or inflammation of the reproductive tract can affect how sperm work. If an infection is found, it can be treated with antibiotics.

### Does how I collect the sample matter?

Yes. Follow the laboratory's instructions exactly. MedlinePlus advises avoiding ejaculation for about two to seven days beforehand, and your provider will give specific instructions on collecting and delivering the sample.

### Does poor motility affect a baby's health?

A motility result is not a test of a future baby's health. If you have specific worries, such as a family history of a genetic condition, ask your doctor about genetic counselling.

### Can a varicocele cause poor motility?

A varicocele can affect sperm quality. NICE advises considering treatment for men with a varicocele and reduced semen results who are trying to conceive naturally.`,
    references: refs(R.nice, R.whoSemen, R.whoInf, R.hmInf, R.mpSemen, R.nhsCauses, R.cochrane, R.nhsHerbal),
    related: ["low-sperm-count", "abnormal-sperm-morphology", "male-infertility", "varicocele", "epididymitis"],
  },

  // ------------------------------------------------------------------------------------------------ abnormal-sperm-morphology
  {
    slug: "abnormal-sperm-morphology",
    summary: "Sperm morphology is the size and shape of sperm. Every man produces many irregular sperm, and the WHO reference value for normal forms is just 4%. A result below this is one factor doctors weigh when a couple is having difficulty conceiving.",
    seoTitle: "Abnormal sperm morphology: understanding sperm shape",
    seoDescription: "What sperm morphology means on a semen test, why the WHO reference is 4% normal forms, possible causes, how doctors assess results and next steps.",
    facts: `Also called: teratozoospermia, abnormal sperm shape
Common signs: none, found on a semen analysis
WHO lower reference value: 4% normal forms
Good to know: most sperm in every man are irregular in shape`,
    body: `## Overview

**Sperm morphology** means the size and shape of sperm. A typical sperm has an oval head, a short midpiece and a long tail. Under the microscope, the laboratory uses strict criteria to count what proportion of sperm have a normal shape. When that proportion is below the reference value, the report may say **abnormal morphology** or **teratozoospermia**.

It involves the male reproductive system, mainly the testicles, where sperm are formed. WHO lists abnormal sperm shape, along with low numbers and poor movement, among the causes of male infertility.

NICE's 2026 guideline lists the WHO lower reference value as **4% or more normal forms**. In other words, a man whose sample contains around 96% irregular sperm can still be within the reference range.

i> The word "abnormal" on a semen report sounds alarming, but irregularly shaped sperm are normal in every man. Morphology is only one part of the result and is interpreted together with sperm count and motility. Ask your doctor to explain your own report.

## Symptoms

There are no symptoms. Sperm shape cannot be seen or felt; it is found only through a semen analysis, usually done because a couple has been trying for a baby. Erections, ejaculation and the appearance of semen are unaffected.

## Causes

Healthy Male (Andrology Australia) and the NHS explain that sperm production and quality can be affected by:

- genetic factors and age
- infection or inflammation of the reproductive or urinary tract
- a [varicocele](/sexual-health/mens-health/varicocele), testicular injury, or testicles that did not descend in childhood
- hormone problems
- testosterone therapy or anabolic steroid use
- some medicines, chemotherapy, opioids, cannabis and cocaine
- obesity and smoking

Often no single cause is found, and many men with low morphology results have no identifiable problem.

## Risk factors

- smoking, heavy drinking and recreational drugs
- obesity
- heat exposure to the testicles
- workplace exposure to pesticides, solvents or some heavy metals
- past genital infections or testicular problems

## Types and classification

- **Isolated teratozoospermia:** low normal forms with normal count and motility. A doctor interprets its significance alongside the other results and the female partner's assessment.
- **Combined with other findings:** low morphology together with a [low count](/sexual-health/fertility-infertility/low-sperm-count) or [poor motility](/sexual-health/fertility-infertility/poor-sperm-motility).

## Diagnosis

Morphology is judged as part of a full semen analysis. Results vary from sample to sample. NICE notes that the reference ranges are only valid for tests done using the methods set out by WHO, and recommends repeating an abnormal analysis, ideally about three months later.

If results stay abnormal, a doctor may examine the testicles and consider hormone tests. The female partner should be assessed at the same time, because treatment decisions depend on both partners.

**Differential:** because WHO reference ranges only apply when WHO methods are used, results from laboratories using different methods should be compared with caution.

## Conventional medical treatment

There is no specific medicine to change sperm shape. A doctor will:

- look for and manage any cause, such as infection, a varicocele, steroid use or a hormone problem
- advise on general health and lifestyle
- discuss fertility treatment if a couple has not conceived; the choice depends on the whole semen result and the female partner's assessment, not on morphology alone

NICE advises considering ICSI when semen results are abnormal, taking severity into account, and advises against more elaborate sperm-selection add-ons (IMSI, which selects sperm by shape under very high magnification, and PICSI) in place of standard ICSI. It also advises against testosterone-type medicines for semen abnormalities.

## Lifestyle and prevention

${MALE_LIFESTYLE}

${traditional({ topic: "abnormal sperm morphology", outcome: "sperm shape or pregnancy rates in men with abnormal morphology", ay: "Neither trial in that review studied men whose main problem was sperm shape." })}

## When to see a doctor

- **To discuss results:** any semen report showing abnormal morphology, so it can be interpreted alongside count and motility.
- **Routine visit:** after a year of trying without success, or after six months if your partner is 35–36 or older.
- **Promptly:** a new lump or swelling in a testicle.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Why is the "normal" percentage so low?

Because the criteria are strict and most sperm in every man are irregular. NICE lists the WHO lower reference value as 4% normal forms.

### Does abnormal morphology mean a baby would have problems?

A morphology result is not a test of a future baby's health. If you have specific worries, for example about a family history of a genetic condition, ask your doctor about genetic counselling.

### Can morphology improve?

Results vary between samples. Addressing causes such as smoking, steroid use or infection may help some men, but there is no treatment that reliably changes sperm shape.

### Is low morphology on its own a reason for IVF?

Not usually on its own. Decisions about fertility treatment depend on the whole semen result, how long a couple has been trying, and the female partner's fertility.

### Why do different laboratories give different results?

Laboratory methods differ. NICE notes that WHO reference ranges only apply when the WHO methods are used, so results from different laboratories may not be directly comparable.

### Are special sperm-selection techniques better?

NICE advises against using high-magnification shape-based selection (IMSI) as an add-on to ICSI, and against PICSI in preference to standard ICSI, because they have not been shown to improve outcomes.

### Do supplements improve sperm shape?

There is no reliable evidence that supplements improve morphology or pregnancy rates. A Cochrane review rated the evidence for antioxidants on live birth as very low certainty.

### Should I worry about one abnormal result?

One result is only a starting point. Results vary, and a doctor will usually repeat the test and look at the whole picture before drawing conclusions.`,
    references: refs(R.nice, R.whoSemen, R.whoInf, R.hmInf, R.mpSemen, R.nhsCauses, R.cochrane, R.fda),
    related: ["low-sperm-count", "poor-sperm-motility", "male-infertility", "unexplained-infertility"],
  },

  // ------------------------------------------------------------------------------------------------ male-hormonal-fertility-concerns
  {
    slug: "male-hormonal-fertility-concerns",
    summary: "Hormones from the brain and testicles control sperm production. Hormone problems, and taking testosterone or anabolic steroids, can lower or stop sperm production. A doctor can test hormone levels, look for the cause and explain the options.",
    seoTitle: "Hormones and male fertility: testosterone and steroids",
    seoDescription: "How hormones control sperm production, why testosterone and anabolic steroids can reduce sperm, signs of hormone problems, tests and treatment.",
    facts: `Also called: hormonal causes of male infertility, hypogonadism
Common signs: difficulty conceiving, low sex drive, less body hair, small or soft testicles, tiredness
Key point: testosterone and anabolic steroids can reduce or stop sperm production
See a doctor: before starting testosterone, or if trying to conceive with hormone concerns`,
    body: `## Overview

Sperm production depends on a chain of hormone signals. The hypothalamus in the brain signals the pituitary gland, which releases two hormones called **gonadotrophins**: follicle-stimulating hormone (FSH) and luteinising hormone (LH). LH tells the testicles to make testosterone, and FSH together with testosterone inside the testicles drives sperm production. This system is called the hypothalamic–pituitary–testicular axis.

A **hormonal fertility concern** means a problem in this chain that may contribute to difficulty conceiving. Low testosterone due to a problem in the testicles or brain is called **hypogonadism** (see [low testosterone](/sexual-health/hormonal-health/low-testosterone)). WHO lists hormonal disorders, including pituitary or testicular tumours, among the causes of male infertility.

Many men are surprised to learn that **taking testosterone, or anabolic steroids used for bodybuilding, can lower fertility**. Testosterone from outside the body signals the brain to reduce LH and FSH, so the testicles make less sperm.

!> Testosterone is not a fertility treatment. NICE advises against androgens (testosterone-type medicines) to treat semen problems. If you are trying for a baby, or might in future, talk to a doctor before starting or stopping any hormone.

## Symptoms

Some men have no symptoms apart from difficulty conceiving. Others notice:

- low sex drive ([low libido](/sexual-health/sexual-desire-libido/low-libido)) or [erection problems](/sexual-health/mens-health/erectile-dysfunction)
- reduced facial or body hair
- smaller or softer testicles
- tiredness, low mood, or loss of muscle strength
- breast tissue swelling ([gynaecomastia](/sexual-health/hormonal-health/gynaecomastia))
- after stopping steroids: low mood, tiredness, low sex drive and difficulty sleeping

These signs have many other causes, so blood tests are needed.

## Causes

- **Testosterone therapy and anabolic steroids:** Healthy Male lists these among causes of reduced sperm production, and the NHS lists reduced sperm production, infertility, shrinking testicles, breast development and erectile dysfunction among the effects of anabolic steroid misuse in men.
- **Pituitary problems (secondary hypogonadism):** for example a pituitary tumour, some genetic conditions, severe illness, and opioid use.
- **Testicular problems (primary hypogonadism):** for example Klinefelter syndrome, undescended testicles, mumps orchitis, injury, or chemotherapy.
- **Obesity:** which is linked with reduced fertility.
- **Some medicines:** NICE advises doctors to ask about prescription medicines such as testosterone replacement and finasteride, and recreational drugs such as anabolic steroids and cannabis.

The NHS notes that hypogonadism can be caused by a tumour, illegal drug use or Klinefelter syndrome.

## Risk factors

- use of anabolic steroids, testosterone or other hormones bought without a prescription
- long-term opioid use
- obesity and type 2 diabetes
- past cancer treatment
- head injury or pituitary disease
- undescended testicles in childhood

## Types and classification

- **Primary hypogonadism (testicular failure):** the testicles themselves do not work properly.
- **Secondary (hypogonadotropic) hypogonadism:** the brain does not send enough LH and FSH. NICE recommends a specific hormone treatment for this type.
- **Hormone suppression by medicines or steroids:** recovery after stopping is possible but can be slow, and varies between men.

## Diagnosis

A doctor will ask about symptoms, medicines, supplements and any steroid or testosterone use. Please answer honestly: it is confidential and it changes the advice. Assessment may include:

1. **Examination:** body hair, breast tissue, and testicle size.
2. **Semen analysis:** compared with WHO reference values (see [low sperm count](/sexual-health/fertility-infertility/low-sperm-count)).
3. **Blood tests:** NICE advises considering testosterone and gonadotrophin levels for men with two or more abnormal semen results. Other pituitary hormones may be checked if a pituitary problem is suspected.
4. **Further tests:** genetic tests or a scan of the pituitary gland if a specific cause is suspected.

The female partner should be assessed at the same time.

## Conventional medical treatment

Treatment depends on the cause and is led by a specialist such as an endocrinologist, andrologist or fertility doctor:

- **Hypogonadotropic hypogonadism:** NICE recommends gonadotrophin therapy, which replaces the missing pituitary signals and can stimulate sperm production. The Better Health Channel notes this helps the small number of men with insufficient gonadotrophin levels.
- **Steroid or testosterone suppression:** stopping, with medical support. The NHS notes that stopping anabolic steroids suddenly can cause withdrawal symptoms such as depression and tiredness, and a GP can arrange support. Healthy Male notes that fertility often takes a year or more to recover after stopping steroids, and recovery may need medical support.
- **Other hormone treatment:** NICE advises that gonadotrophin or anti-oestrogen treatment for men with abnormal semen results but no hypogonadotropic hypogonadism should only be used within clinical trials.
- **Treating the underlying cause:** for example a pituitary tumour.
- **Assisted reproduction:** IVF or ICSI, or sperm retrieval where needed.

Men who need testosterone for symptoms of hypogonadism but want to keep their fertility should discuss options with a specialist before starting.

## Lifestyle and prevention

- never use testosterone or anabolic steroids that were not prescribed for you, and be wary of "testosterone boosters" sold online or in gyms
- aim for a healthy weight with regular activity and a balanced diet
- prioritise sleep and manage stress
- keep alcohol within low-risk guidance and avoid recreational drugs
- if you take opioids or other long-term medicines, ask your doctor whether they could affect your hormones; do not stop prescribed medicines without advice

${traditional({ topic: "hormone-related fertility problems", outcome: "hormone levels or fertility in men with hormone problems", herbBox: "Herbal products are not a substitute for hormone testing or medical treatment for hormone-related fertility problems. So-called \"testosterone boosters\" make claims that are not supported by good evidence. NCCIH notes rare liver injury linked to ashwagandha, advises against it in pregnancy, breastfeeding and thyroid disorders, and advises men with hormone-sensitive prostate cancer to avoid it because it may raise testosterone. The NHS warns that herbal medicines can interact with medicines such as antidepressants, statins and warfarin. The US FDA and Australia's TGA have repeatedly found \"natural\" sexual enhancement products that contain undeclared prescription medicines." })}

## When to see a doctor

- **Before starting testosterone:** for any reason, if you may want children.
- **If you have used steroids or testosterone:** and are trying to conceive, or have symptoms after stopping.
- **Routine visit:** symptoms such as low sex drive, reduced body hair or small testicles, or difficulty conceiving after a year.
- **Promptly:** a new lump in a testicle.
- **Emergency:** sudden, severe testicle pain. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Will testosterone help me get my partner pregnant?

No. Testosterone from outside the body switches off the brain's signals to the testicles and can lower or stop sperm production. NICE advises against androgens for semen problems.

### Can fertility return after anabolic steroid use?

Often it can, but Healthy Male notes that recovery commonly takes a year or more, longer after longer use, and may need medical support. A doctor can monitor semen results and hormone levels.

### Should I stop prescribed testosterone if we want a baby?

Do not stop prescribed hormones on your own. Talk to your prescriber or a fertility specialist, who can plan a safe change.

### What hormone tests are usually done?

Usually testosterone and the pituitary hormones LH and FSH. NICE advises considering these blood tests for men with two or more abnormal semen results.

### Can hormone problems be treated?

Some can. NICE recommends gonadotrophin therapy for men with low pituitary hormone signals, and treating an underlying cause such as a pituitary tumour may help.

### Do testosterone boosters work?

There is no good evidence that supplements sold as testosterone boosters improve fertility. Some products sold for male vitality have been found to contain undeclared medicines.

### Can being overweight affect my hormones and fertility?

It can. NICE notes that men with a BMI of 30 or more have an increased risk of reduced fertility. A doctor can check hormone levels if you have symptoms.

### Does low sex drive mean low testosterone?

Not always. Low sex drive has many causes, including stress, relationship issues and medicines. A blood test can check testosterone.`,
    references: refs(R.nice, R.hmInf, R.nhsSteroids, R.hmSteroids, R.nhsCauses, R.bhc, R.whoInf, R.nccihAsh, R.fda, R.tga),
    related: ["male-infertility", "low-testosterone", "low-sperm-count", "azoospermia", "gynaecomastia"],
  },

  // ------------------------------------------------------------------------------------------------ fertility-related-sexual-difficulties
  {
    slug: "fertility-related-sexual-difficulties",
    summary: "Trying to conceive, fertility tests and treatment can put strain on a couple's sex life, causing low desire, erection or orgasm difficulties, or pain. Sexual difficulties can also make conception harder. These problems are common, affect people of all genders, and support is available.",
    seoTitle: "Sexual difficulties linked to fertility problems",
    seoDescription: "How trying to conceive and fertility treatment can affect desire, erections, orgasm and intimacy for all genders, and what support and treatment can help.",
    facts: `Also called: fertility-associated sexual dysfunction
Who it affects: men, women and couples of any gender
Common signs: low desire, "sex on schedule" stress, erection or ejaculation difficulty, pain, avoiding sex
Help: fertility team, GP, counsellor or sex therapist`,
    body: `## Overview

**Sexual difficulties linked to fertility problems** (also called fertility-associated sexual dysfunction) describes changes in desire, arousal, erection, orgasm, ejaculation, comfort or sexual satisfaction that arise in the context of trying to conceive, infertility, or fertility investigations and treatment. It is not a single diagnosis but a common pattern that can affect **anyone**: men, women, and couples of any gender or sexual orientation.

The relationship works both ways. A 2019 systematic review notes that sexual difficulties can be a cause of infertility (for example when erection or ejaculation problems prevent sperm reaching the egg) and can also be triggered by infertility and its treatment. NICE advises fertility teams to tell couples that stress in either partner can affect the relationship and is likely to reduce desire and how often they have sex, which can itself add to fertility problems.

WHO notes that infertility can cause significant distress, depression, anxiety and low self-esteem, as well as social stigma. Sexual difficulties in this situation are understandable reactions to pressure, not a personal failing.

## Symptoms

Symptoms vary between people and can change over a treatment cycle:

- **Loss of desire or spontaneity:** sex starts to feel like a task focused on conception ("sex on schedule").
- **Erection or ejaculation difficulties:** especially on "fertile days" or when a sample is needed for testing. See [erectile dysfunction](/sexual-health/mens-health/erectile-dysfunction) and [delayed ejaculation](/sexual-health/mens-health/delayed-ejaculation).
- **Arousal, lubrication or orgasm difficulties** and reduced sexual satisfaction.
- **Pain during sex** ([dyspareunia](/sexual-health/sexual-pain-disorders/dyspareunia)), which may relate to an underlying condition such as [endometriosis](/sexual-health/reproductive-health/endometriosis).
- **Avoiding sex or intimacy**, or tension and conflict between partners.
- **Emotional signs:** anxiety, low mood, guilt, grief after unsuccessful cycles, and feeling less attractive or less "masculine" or "feminine".

!> Seek urgent help if you have thoughts of self-harm or feel unable to cope. In an emergency call 112 in India, 000 in Australia, or your local emergency number.

## Causes

- **Psychological pressure:** a 2022 meta-analysis of infertile men suggested that the psychological burden of infertility, including distress, lower self-esteem and treatment pressure, may be a main reason for sexual difficulties.
- **Timed intercourse:** the 2019 review describes how treatment can make sex feel regulated and controlled, losing its spontaneity and erotic appeal.
- **Medical procedures and tests:** repeated examinations, producing semen samples on demand, and hormone treatments.
- **Emotional strain:** grief after miscarriage or failed cycles, stigma, and differences in how partners cope.
- **Shared medical causes:** some conditions affect both fertility and sexual function, for example hormone problems such as [low testosterone](/sexual-health/hormonal-health/low-testosterone), diabetes, endometriosis or [polycystic ovary syndrome](/sexual-health/hormonal-health/polycystic-ovary-syndrome).
- **Medicines:** some antidepressants and other medicines affect desire, arousal or orgasm.

## Risk factors

- longer duration of infertility and repeated unsuccessful treatment
- secondary infertility (difficulty conceiving after a previous pregnancy), which the 2019 review linked with worse sexual function
- pre-existing anxiety, depression or relationship difficulties
- painful gynaecological conditions
- strong family or social pressure to have children
- conditions that affect both fertility and sexual function, such as diabetes or hormone disorders

## Types and classification

There is no separate diagnostic category. Doctors describe the specific difficulty, for example:

- [low libido](/sexual-health/sexual-desire-libido/low-libido) (low desire)
- erectile dysfunction, premature or delayed ejaculation, or [anejaculation](/sexual-health/mens-health/anejaculation)
- female arousal or orgasm difficulties
- pain during sex or [vaginismus](/sexual-health/womens-health/vaginismus)

Difficulties may be **situational** (only around fertile days or sample collection) or **general**, and **new** or **long-standing**.

### How common is it?

Studies vary widely. The 2019 systematic review found reported rates of sexual dysfunction of 43–90% in women and 48–58% in men with infertility. A 2022 meta-analysis found that infertile men had about 2.7 times higher odds of sexual dysfunction than comparison groups, with lower scores for desire, erection and orgasm, though the studies were few and varied.

## Diagnosis

A doctor, fertility specialist or sexual health clinician will usually:

1. **Talk with you, together and separately if you wish:** about the difficulty, when it happens, relationship factors, mood and stress. NICE advises that fertility assessment should include sexual history and take place in a setting where sensitive issues can be discussed.
2. **Review medical causes:** hormone problems, diabetes, pain conditions, and medicines.
3. **Examine and test where needed:** for example hormone tests for low desire with other symptoms, or assessment for causes of pain.
4. **Screen for anxiety and depression**, which commonly occur alongside.

**Differential:** an underlying medical condition (such as low testosterone or endometriosis) rather than stress alone; medicine side effects; or a sexual difficulty that existed before trying to conceive.

## Conventional medical treatment

- **Counselling:** NICE advises offering counselling before, during and after fertility investigation and treatment, by someone not directly involved in the couple's treatment. A 2022 meta-analysis found counselling improved marital satisfaction, though evidence for sexual satisfaction was weaker.
- **Psychosexual or sex therapy:** individual or couples therapy, including approaches that reduce pressure and rebuild intimacy apart from conception.
- **Treating specific problems:** for example PDE5 inhibitors (a class of prescription medicines) for erectile dysfunction where appropriate, pelvic floor physiotherapy for pain, or treating an underlying condition.
- **Practical fertility options:** NICE recommends offering a consultation to discuss options for conception for people who cannot, or would find it very difficult to, have vaginal intercourse. Options may include home or clinic insemination, help with sample collection, or freezing a sample in advance.
- **Treating depression or anxiety** where present, considering effects of medicines on sexual function.

Many people find that sexual difficulties ease once the pressure lessens, but support should not wait.

## Lifestyle and prevention

- **Separate sex for pleasure from sex for conception:** keep some intimacy that is not about fertile days. The NHS suggests sex every two to three days throughout the cycle rather than strictly timed sex.
- **Talk openly:** share feelings with your partner; healthdirect notes that partners may react differently and encourages talking problems through.
- **Look after wellbeing:** regular activity, sleep, limiting alcohol, and not smoking help mood and sexual function.
- **Seek support early:** fertility clinics, counsellors and support organisations can help.
- **Learn together:** understanding how stress affects desire and arousal can reduce blame. See [stress and sexual health](/sexual-health/intimacy-wellness/stress-and-sexual-health) and [relationships and sexual wellbeing](/sexual-health/intimacy-wellness/relationship-wellbeing).

${traditional({
  topic: "sexual difficulties linked to fertility problems",
  outcome: "sexual function or fertility in people with fertility-related sexual difficulties",
  herbT: "Many plants have been used traditionally for desire, vitality and fertility in men and women. Ashwagandha (Withania somnifera), from the Ayurvedic tradition, is widely sold for stress and vitality.",
  herbS: "NCCIH describes the evidence on ashwagandha as limited; NCCIH reports that some preparations may help with insomnia and stress, but it does not report good evidence that it improves sexual function or pregnancy rates. NICE advises that the effectiveness of complementary therapies for fertility problems has not been properly evaluated. The 2023 ESHRE guideline on unexplained infertility advises that oral antioxidants, acupuncture and inositol are probably not recommended for improving the chance of pregnancy.",
  herbBox: "Herbal products are not a substitute for medical or psychological care for sexual difficulties linked to fertility problems. NCCIH advises avoiding ashwagandha in pregnancy and breastfeeding, which matters for anyone trying to conceive, notes rare liver injury, and lists interactions with medicines for diabetes, blood pressure and thyroid conditions and with sedatives. The NHS advises against herbal medicines during pregnancy and breastfeeding and warns of interactions with medicines such as antidepressants. The US FDA and Australia's TGA have repeatedly found \"natural\" sexual enhancement products containing undeclared prescription medicines.",
})}

## When to see a doctor

- **Routine visit:** if sexual difficulties are affecting your relationship, wellbeing, or ability to conceive. Tell your fertility team: it is a common issue they can help with.
- **Specialist:** a psychosexual therapist, counsellor, urologist, gynaecologist or sexual health clinic for persistent problems.
- **Promptly:** new pain during sex, or erection problems with other symptoms such as chest pain on exertion, which may signal a medical cause.
- **Urgent help:** thoughts of self-harm, or feeling unable to cope. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Is it normal for our sex life to suffer while trying to conceive?

It is very common. Studies report high rates of sexual difficulties in people with infertility, and NICE notes that stress is likely to reduce desire and how often couples have sex.

### Can sexual problems cause infertility?

They can contribute. Difficulties with erection, ejaculation or pain can make vaginal intercourse at fertile times difficult. Fertility teams can offer options such as insemination.

### What can I do if I cannot produce a semen sample on the day?

Tell the clinic in advance; it is a common difficulty. Ask what options they offer, which may include collecting at home or freezing a sample beforehand, and ask about treatment if the problem persists.

### Does timed sex really help?

The NHS suggests sex every two to three days rather than strictly timed sex, which can ease pressure and still cover the fertile window.

### Is counselling only for women?

No. NICE recommends offering counselling to people experiencing fertility problems, and men are affected too. Couples counselling can help both partners.

### Will these difficulties go away after we conceive or stop treatment?

Many people find things improve when the pressure lifts, but not always. Early support helps prevent difficulties becoming long-standing.

### Can fertility medicines affect desire?

NICE notes that the stress of fertility problems and their treatment is likely to reduce desire. If you notice changes in mood or desire during treatment, discuss them with your fertility team.

### Are we the only couple struggling with this?

No. Infertility affects about one in six people during their lifetime according to WHO, and sexual and emotional strain is a common part of that experience.

### Can medicines for erections be used while trying to conceive?

Erectile dysfunction is treatable, and prescription treatments such as PDE5 inhibitors exist. Ask your doctor whether treatment is suitable for you while you are trying to conceive.`,
    references: refs(R.starc, R.liu, R.alirezaei, R.nice, R.whoInf, R.hdInf, R.nhsLsc, R.eshre, R.nccihAsh, R.nhsHerbal),
    related: ["male-infertility", "unexplained-infertility", "erectile-dysfunction", "low-libido", "stress-and-sexual-health", "relationship-wellbeing"],
  },

  // ------------------------------------------------------------------------------------------------ unexplained-infertility
  {
    slug: "unexplained-infertility",
    summary: "Unexplained infertility means a couple has not conceived despite regular unprotected sex, and standard tests in both partners have not found a cause. It affects roughly a quarter to a third of infertile couples, and many still conceive naturally or with treatment.",
    seoTitle: "Unexplained infertility: tests, options and support",
    seoDescription: "What unexplained infertility means, which tests come first, expectant management, IUI and IVF options, lifestyle, emotional support and evidence.",
    facts: `Also called: idiopathic infertility, unexplained subfertility
Who it affects: couples; both partners are assessed
How common: around 1 in 4 (NHS) to about 30% (ESHRE) of infertile couples
Key point: a diagnosis made only after standard tests in both partners are normal`,
    body: `## Overview

**Unexplained infertility** (also called idiopathic infertility or unexplained subfertility) means that a couple has not conceived after at least 12 months of regular unprotected vaginal intercourse, and standard tests in **both partners** have not found a cause. It is a diagnosis of exclusion: it is made only after the main causes have been looked for and not found.

It involves the reproductive systems of both partners. The 2023 European Society of Human Reproduction and Embryology (ESHRE) guideline describes it as infertility in a couple with apparently normal ovarian function, fallopian tubes, uterus, cervix and pelvis, adequate frequency of intercourse, and normal male testicular function, anatomy and semen. It affects couples of any background; the page applies to heterosexual couples and others using their own eggs and sperm.

Estimates of how common it is vary. The NHS says no cause is found in around one in four cases of infertility in the UK, and the ESHRE guideline and 2024 Australian guideline estimate about 30% of infertile couples.

i> "Unexplained" does not mean "untreatable" or "hopeless". It means current routine tests cannot pinpoint a reason. Many couples with unexplained infertility conceive naturally over time or with treatment.

## Symptoms

The only sign is that a pregnancy has not happened. By definition, both partners usually feel well, menstrual cycles are usually regular, and semen results are within the reference range. If new symptoms appear, such as painful periods, pain during sex, irregular cycles, or testicular changes, they should be reported because they may point to a cause.

## Causes

By definition, no cause is found on standard tests. Routine tests check the main factors (ovulation, tubes, uterus and semen) but cannot measure every step of conception, such as how egg and sperm interact or how an embryo implants, so some problems may go undetected. This remains uncertain. Factors known to affect fertility in general also matter:

- **Age:** NICE notes that female fertility, and to a lesser extent male fertility, declines with age.
- **Lifestyle:** smoking, heavy drinking and obesity affect fertility in both partners.
- **Timing and frequency of sex:** less frequent intercourse lowers the chance each cycle.
- **Stress:** NICE notes that stress can reduce desire and the frequency of sex.

## Risk factors

- the female partner's age, especially over the mid-thirties
- longer duration of trying to conceive
- smoking (including passive smoking), heavy drinking, and being overweight or underweight
- never having been pregnant before (the Australian guideline notes this can mean a less favourable outlook)

## Types and classification

- **Primary unexplained infertility:** no previous pregnancy together.
- **Secondary unexplained infertility:** difficulty conceiving after a previous pregnancy.
- **By prognosis:** the ESHRE guideline advises that decisions about treatment should be based on the couple's predicted chance of natural conception, using factors such as the female partner's age, how long they have been trying, previous treatment and previous pregnancies.

## Diagnosis

The diagnosis is reached after a basic set of tests in both partners. The ESHRE guideline describes:

1. **History from both partners:** medical, reproductive and sexual history.
2. **Semen analysis:** at least one analysis using WHO methods, repeated after three months if below the reference values. See [male infertility](/sexual-health/fertility-infertility/male-infertility).
3. **Checking ovulation:** ESHRE notes this is not routinely needed for women with regular cycles; NICE recommends a mid-cycle progesterone blood test to confirm ovulation. See [ovulation disorders](/sexual-health/fertility-infertility/ovulation-disorders).
4. **Checking the fallopian tubes:** with an X-ray dye test (hysterosalpingography) or an ultrasound contrast test. See [blocked fallopian tubes](/sexual-health/fertility-infertility/blocked-fallopian-tubes).
5. **Checking the uterus:** often with ultrasound.

ESHRE does not recommend routine extra tests such as diagnostic laparoscopy, post-coital tests, sperm DNA fragmentation tests or antisperm antibody tests when basic results are normal. NICE suggests considering a blood test for coeliac disease in people with unexplained fertility problems.

**Differential:** conditions that can be missed include mild [endometriosis](/sexual-health/reproductive-health/endometriosis), [diminished ovarian reserve](/sexual-health/fertility-infertility/diminished-ovarian-reserve), subtle sperm problems, and difficulties with intercourse (see [sexual difficulties linked to fertility problems](/sexual-health/fertility-infertility/fertility-related-sexual-difficulties)).

## Conventional medical treatment

Options are discussed with a fertility specialist, taking into account the couple's prognosis and preferences:

- **Expectant management (continuing to try naturally):** NICE advises trying for a total of two years before treatment. NICE notes that over 80% of couples (with the woman under 40) conceive within a year, and about half of the rest conceive in the second year. The Australian guideline notes that many younger couples conceive with time, lifestyle changes and well-timed intercourse.
- **Intrauterine insemination (IUI) with ovarian stimulation:** NICE suggests considering up to four cycles of IUI with fertility medicines (gonadotrophins) before IVF, or offering IVF directly. ESHRE recommends IUI with ovarian stimulation as first-line treatment, with careful monitoring to avoid multiple pregnancy.
- **In vitro fertilisation (IVF):** offered if IUI is unsuccessful or as an alternative. NICE advises against using ICSI when semen results are normal, and ESHRE does not recommend ICSI over conventional IVF.
- **Not recommended:** NICE advises against fertility tablets or injections to stimulate the ovaries on their own without insemination. ESHRE does not recommend endometrial scratching.
- **Psychological support:** recommended by ESHRE as good practice when needed, and NICE advises offering counselling.

The ESHRE guideline notes that none of its evidence-based recommendations were supported by high-quality evidence, so treatment choices involve weighing uncertain benefits, risks and costs. No treatment can promise a pregnancy.

## Lifestyle and prevention

- **Healthy diet and regular exercise:** recommended by ESHRE as good practice.
- **Weight:** NICE notes that a BMI of 30 or more is linked with taking longer to conceive in women and reduced fertility in men.
- **Smoking:** stopping helps both partners; healthdirect notes that the negative effects on fertility generally fade about a year after quitting.
- **Alcohol:** NICE advises that avoiding alcohol is the safest approach for anyone trying to become pregnant, and that men should stay within low-risk guidance.
- **Frequency of sex:** the NHS suggests sex every two to three days.
- **Folate:** healthdirect notes that folate supplements may improve the chance of pregnancy for women; ask a doctor or pharmacist for advice.
- **Emotional wellbeing:** support from counsellors and support organisations can help; healthdirect notes doctors can refer couples to a counsellor.

${traditional({
  topic: "unexplained infertility",
  outcome: "pregnancy or live-birth rates in couples with unexplained infertility",
  ay: "That review did not identify good-quality trials in couples with unexplained infertility.",
  herbT: "Herbs and supplements are widely used by couples trying to conceive, often alongside traditional systems such as Ayurveda or traditional Chinese medicine. Antioxidant supplements, inositol and ashwagandha (Withania somnifera) are among those commonly promoted.",
  herbS: "The 2023 ESHRE guideline on unexplained infertility advises that oral antioxidants for women and men, acupuncture and inositol are probably not recommended for improving the chance of pregnancy. NICE advises that the effectiveness of complementary therapies for fertility problems has not been properly evaluated. A 2022 Cochrane review of antioxidants for men rated the evidence on live birth as very low certainty.",
  herbBox: "Herbal products are not a substitute for fertility assessment or treatment for unexplained infertility. The NHS advises against herbal medicines during pregnancy and breastfeeding, which matters for anyone who may become pregnant, and warns of interactions with medicines such as antidepressants, statins and warfarin. NCCIH advises avoiding ashwagandha in pregnancy and breastfeeding and notes rare liver injury. Tell your fertility team about every product you use, because some may interfere with treatment.",
})}

## When to see a doctor

- **Routine visit:** after a year of regular unprotected sex without conceiving, or after six months if the female partner is 35–36 or older (thresholds differ slightly between countries).
- **Sooner:** if either partner has a known risk factor, such as irregular periods, endometriosis, past pelvic infection, testicular problems or cancer treatment.
- **Review of plan:** if expectant management has continued for a while without success, discuss your prognosis and options with a specialist.
- **Promptly:** new pelvic pain, very heavy or painful periods, or testicular lumps.
- **Emergency:** severe abdominal pain, especially in early pregnancy, needs emergency care. Call 112 in India, 000 in Australia, or your local emergency number.

## Frequently asked questions

### Does unexplained infertility mean nothing can be done?

No. Many couples conceive naturally with more time, and treatments such as IUI with ovarian stimulation and IVF are available. A specialist can discuss your individual outlook.

### How common is unexplained infertility?

Estimates vary: the NHS says around one in four cases in the UK, while ESHRE and the Australian guideline estimate about 30% of infertile couples.

### Why can't doctors find a cause?

Current tests check the main factors such as ovulation, tubes, uterus and semen. Subtler problems with egg or sperm function, fertilisation or implantation cannot yet be reliably measured.

### How long should we keep trying before treatment?

NICE advises a total of two years of regular unprotected intercourse before treatment, but younger age, shorter duration or previous pregnancy may change the advice. Older couples may be advised to start earlier.

### Is IVF better than IUI?

Guidelines differ slightly. ESHRE recommends IUI with ovarian stimulation first, while NICE suggests considering up to four cycles of IUI or offering IVF. Your age, preferences and local services influence the choice.

### Do we need ICSI?

Not usually. NICE advises against ICSI when semen results are normal, and ESHRE does not recommend ICSI over conventional IVF for unexplained infertility.

### Can stress cause unexplained infertility?

Stress can reduce desire and how often couples have sex, which may lower the chance of conceiving. Whether stress directly causes infertility is less clear. Support and counselling can help.

### Should the male partner be tested even if he has children?

Yes. NICE recommends that both partners are assessed together. A semen analysis is part of the basic tests before infertility can be called unexplained.

### Are supplements or acupuncture worth trying?

The ESHRE guideline advises that antioxidants, acupuncture and inositol are probably not recommended. Talk to your doctor before taking any supplement.`,
    references: refs(R.eshre, R.mja, R.nice, R.nhsCauses, R.nhsInf, R.hdInf, R.whoInf, R.cochrane, R.nhsHerbal, R.nccihHom),
    related: ["male-infertility", "female-infertility", "fertility-related-sexual-difficulties", "ovulation-disorders", "endometriosis"],
  },
];
